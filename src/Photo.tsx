import { Camera } from "expo-camera";
import { GuidedCamera } from "./GuidedCamera";
import type { Destination } from "./photoRecovery";
import { useId, useState } from "react";
import {
  Platform,
  View,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import Svg, { Defs, Rect, Stop, RadialGradient, Line } from "react-native-svg";
import { Btn, Label, notice, champagne } from "./ui";
import { acquirePhoto, faceCopy, type Photo } from "./localPhoto";
import type { Result } from "./geometry";

export type PhotoProps = {
  lang: string;
  target: Destination;
  photo?: Photo;
  setPhoto: (v?: Photo) => void;
  skip?: () => void;
};
export function PhotoControls({
  lang,
  target,
  photo,
  setPhoto,
  skip,
  compact,
}: PhotoProps & { compact?: boolean }) {
  const [collapsed, collapse] = useState(false);
  const [pending, wait] = useState(false);
  const { ui: t } = faceCopy(lang);
  const [open, show] = useState(false);
  async function choose(camera: boolean, uri?: string) {
    if (pending) return;
    wait(true);
    show(false);
    try {
      if (camera && Platform.OS !== "web") {
        const permission = await Camera.requestCameraPermissionsAsync();
        if (permission.granted) {
          show(true);
          return;
        }
      }
      await acquirePhoto(target, setPhoto, uri);
    } catch {
      notice(t[40]);
    } finally {
      wait(false);
    }
  }
  if (collapsed && !photo)
    return <Btn title={t[1]} on={() => collapse(false)} />;
  return (
    <View style={{ gap: 12 }}>
      {open && (
        <GuidedCamera
          lang={lang}
          close={() => show(false)}
          album={() => choose(false)}
          captured={(uri) => choose(false, uri)}
        />
      )}
      {!compact && (
        <>
          <Label bold>{t[1]}</Label>
          <Label size={13} color="#A6AEBF">
            {t[38]}
          </Label>
          {photo && (
            <Image
              source={{ uri: photo.uri }}
              style={{
                width: 76,
                height: 94,
                borderRadius: 12,
                alignSelf: "center",
                opacity: photo.enabled ? 1 : 0.45,
              }}
            />
          )}
        </>
      )}
      {pending ? (
        <ActivityIndicator color="#F5F2EA" />
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {[true, false].map((camera, i) => (
              <View key={i} style={{ flex: 1 }}>
                <Btn title={t[2 + i]} on={() => choose(camera)} />
              </View>
            ))}
          </View>
          {photo && (
            <>
              <Btn
                title={t[photo.enabled ? 5 : 7]}
                on={() => setPhoto({ ...photo, enabled: !photo.enabled })}
              />
              <Btn title={t[6]} on={() => setPhoto(undefined)} />
            </>
          )}
          {(!photo || skip) && (
            <Btn
              title={t[4]}
              on={() => {
                if (skip) skip();
                else collapse(true);
              }}
            />
          )}
        </>
      )}
    </View>
  );
}

const tones = ["#638E71", "#D57A5D", "#BE9562", "#A3A9BD", "#497B99"];
export function Film({
  axis,
  guides,
}: {
  axis: number;
  guides?: Result["guides"];
}) {
  const id = "vignette" + useId().replace(/[^a-z0-9]/gi, "");
  const percent = (v: number, total: number): `${number}%` =>
    `${(100 * v) / total}%`;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden", borderRadius: 18 },
      ]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="43%" rx="70%" ry="68%">
            <Stop offset="0" stopColor="#100F14" stopOpacity={0} />
            <Stop offset=".55" stopColor="#100F14" stopOpacity={0.02} />
            <Stop offset="1" stopColor="#100F14" stopOpacity={0.36} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={tones[axis]} opacity={0.115} />
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
        {guides &&
          guides.ys.map((y, i) => (
            <Line
              key={i}
              x1={percent(guides.left, guides.width)}
              x2={percent(guides.right, guides.width)}
              y1={percent(y, guides.height)}
              y2={percent(y, guides.height)}
              stroke={champagne}
              strokeWidth={1}
            />
          ))}
        {guides && (
          <Line
            x1={percent(guides.center, guides.width)}
            x2={percent(guides.center, guides.width)}
            y1={percent(guides.ys[0], guides.height)}
            y2={percent(guides.ys[3], guides.height)}
            stroke={champagne}
            strokeWidth={1}
          />
        )}
      </Svg>
    </View>
  );
}
