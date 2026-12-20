import * as Picker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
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
const keyFor = (id: string) => "saju.photo." + id;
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
  if (FS.cacheDirectory && uri.startsWith(FS.cacheDirectory))
    await FS.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
export async function choosePhoto(camera: boolean): Promise<Photo | undefined> {
  if (
    camera &&
    Platform.OS !== "web" &&
    !(await Picker.requestCameraPermissionsAsync()).granted
  )
    throw Error();
  const options: Picker.ImagePickerOptions = {
    mediaTypes: ["images"],
    cameraType: Picker.CameraType.front,
    quality: 1,
    exif: false,
  };
  const selection = await (camera
    ? Picker.launchCameraAsync(options)
    : Picker.launchImageLibraryAsync(options));
  return preparePhoto(selection);
}

export async function pendingPhoto() {
  if (Platform.OS !== "android") return;
  const selection = await Picker.getPendingResultAsync();
  if (!selection || "code" in selection) return;
  return preparePhoto(selection);
}
async function preparePhoto(
  selection: Picker.ImagePickerResult,
): Promise<Photo | undefined> {
  if (selection.canceled) return;
  const asset = selection.assets[0];
  let temp = "";
  try {
    if (Platform.OS === "web" && !/^(data:image\/|blob:)/.test(asset.uri))
      throw Error();
    if (Platform.OS !== "web" && !/^(file:|content:)/.test(asset.uri))
      throw Error();
    const scale = Math.min(1, 960 / Math.max(asset.width, asset.height));
    const image = await manipulateAsync(
      asset.uri,
      [
        {
          resize: {
            width: Math.round(asset.width * scale),
            height: Math.round(asset.height * scale),
          },
        },
      ],
      { format: SaveFormat.JPEG, compress: 0.84, base64: true },
    );
    temp = image.uri;
    if (!image.base64 || image.base64.length > 1600000) throw Error();
    return {
      uri: "data:image/jpeg;base64," + image.base64,
      enabled: true,
      width: image.width,
      height: image.height,
    };
  } finally {
    if (Platform.OS !== "web") {
      await clearTemp(asset.uri);
      if (temp) await clearTemp(temp);
    } else if (asset.uri.startsWith("blob:")) URL.revokeObjectURL(asset.uri);
  }
}
