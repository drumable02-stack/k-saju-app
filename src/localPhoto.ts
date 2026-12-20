import {
  keyFor,
  pendingKey,
  compressPhoto,
  type Destination,
} from "./photoRecovery";
import * as Picker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as FS from "expo-file-system/legacy";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect, useRef } from "react";
import copy from "./faceCopy.json";

export const faceCopy = (lang: string) =>
  copy[lang as keyof typeof copy] ?? copy.en;
export type Photo = {
  uri: string;
  enabled: boolean;
  width: number;
  height: number;
};

export const deletePhoto = (id: string) => AsyncStorage.removeItem(keyFor(id));

// Never put an image into the general profile, deep link, or ad payload.
export function usePhoto(id: string, error: () => void) {
  const [entry, setEntry] = useState<{ id: string; value?: Photo }>();
  const failure = useRef(error);
  failure.current = error;
  const generation = useRef(0);
  useEffect(() => {
    let active = true;
    const token = ++generation.current;
    setEntry(undefined);
    if (!id) return;
    AsyncStorage.getItem(keyFor(id))
      .then((raw) => {
        if (!active || token !== generation.current) return;
        const value: Photo | undefined = raw ? JSON.parse(raw) : undefined;
        if (value && !value.uri.startsWith("data:image/jpeg;base64,"))
          throw Error();
        setEntry({ id, value });
      })
      .catch(() => failure.current());
    return () => {
      active = false;
    };
  }, [id]);
  async function store(value?: Photo, owner = id) {
    if (!owner) return;
    ++generation.current;
    try {
      if (value)
        await AsyncStorage.setItem(keyFor(owner), JSON.stringify(value));
      else await deletePhoto(owner);
      setEntry({ id: owner, value });
    } catch {
      failure.current();
    }
  }
  return { photo: entry?.id === id ? entry.value : undefined, store };
}

async function clearTemp(uri: string) {
  if (Platform.OS === "web" && uri.startsWith("blob:")) {
    URL.revokeObjectURL(uri);
    return;
  }
  if (FS.cacheDirectory && uri.startsWith(FS.cacheDirectory))
    await FS.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
type Pending = { target: Destination; uri?: string };
export async function acquirePhoto(
  target: Destination,
  save: (value: Photo) => void | Promise<void>,
  captureUri?: string,
) {
  const android = Platform.OS === "android";
  if (android)
    await AsyncStorage.setItem(
      pendingKey,
      JSON.stringify({ target, uri: captureUri }),
    );
  try {
    let uri = captureUri;
    if (!uri) {
      const pick = await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
        exif: false,
      });
      if (pick.canceled) return;
      uri = pick.assets[0].uri;
      if (android)
        await AsyncStorage.setItem(pendingKey, JSON.stringify({ target, uri }));
    }
    const photo = await preparePhoto(uri);
    await save(photo);
  } finally {
    if (android) await AsyncStorage.removeItem(pendingKey);
  }
}

export async function pendingPhoto() {
  if (Platform.OS !== "android") return;
  const [raw, result] = await Promise.all([
    AsyncStorage.getItem(pendingKey),
    Picker.getPendingResultAsync(),
  ]);
  const source: Pending | undefined = raw ? JSON.parse(raw) : undefined;
  const uri =
    source?.uri ??
    (result && !("code" in result) && !result.canceled
      ? result.assets[0].uri
      : undefined);
  if (!uri) return;
  return { target: source?.target, photo: await preparePhoto(uri) };
}

async function preparePhoto(uri: string): Promise<Photo> {
  if (
    Platform.OS === "web"
      ? !/^(data:image\/|blob:)/.test(uri)
      : !/^(file:|content:)/.test(uri)
  )
    throw Error("Invalid photo URI");
  // Expo's Android image loader uses Glide, which applies EXIF orientation
  // on decode. Size the upright bitmap, never the unrotated picker metadata.
  const source = ImageManipulator.manipulate(uri);
  try {
    const decoded = await source.renderAsync();
    try {
      const image = await compressPhoto(async (edge, compress) => {
        const ctx = ImageManipulator.manipulate(decoded);
        try {
          if (Math.max(decoded.width, decoded.height) > edge)
            ctx.resize(
              decoded.width >= decoded.height
                ? { width: edge }
                : { height: edge },
            );
          const resized = await ctx.renderAsync();
          try {
            const result = await resized.saveAsync({
              format: SaveFormat.JPEG,
              compress,
              base64: true,
            });
            await clearTemp(result.uri);
            return result;
          } finally {
            resized.release();
          }
        } finally {
          ctx.release();
        }
      });
      return {
        uri: "data:image/jpeg;base64," + image.base64,
        width: image.width,
        height: image.height,
        enabled: true,
      };
    } finally {
      decoded.release();
    }
  } finally {
    source.release();
    if (Platform.OS !== "web") await clearTemp(uri);
    else if (uri.startsWith("blob:")) URL.revokeObjectURL(uri);
  }
}
