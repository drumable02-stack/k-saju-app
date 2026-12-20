import { CameraView, type CameraType } from "expo-camera";
import { useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Ellipse, Line } from "react-native-svg";
import { faceCopy } from "./localPhoto";
import { champagne, ink, notice } from "./ui";

type Actions = { lang: string; close: () => void; album: () => void };
export function CameraFrame({
  lang,
  close,
  album,
  flip,
  shoot,
  ready,
  busy,
  children,
}: Actions & {
  flip: () => void;
  shoot: () => void;
  ready: boolean;
  busy: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { camera: t, ui } = faceCopy(lang);
  const [size, resize] = useState({ width: 0, height: 0 });
  const x = size.width / 2,
    y = size.height / 2,
    rx = Math.min(x * 0.74, y * 0.61),
    ry = rx * 1.34;
  const eye = y - 0.14 * ry;
  function control(title: string, on: () => void, path: string) {
    return (
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        accessibilityLabel={title}
        onPress={on}
        style={{ flex: 1, alignItems: "center", gap: 6, padding: 4 }}
      >
        <Svg width={26} height={26} viewBox="0 0 24 24">
          <Path
            d={path}
            stroke={ink}
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
        <Text style={{ color: ink, fontSize: 13, textAlign: "center" }}>
          {title}
        </Text>
      </Pressable>
    );
  }
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#0E1015",
        paddingTop: insets.top,
        paddingBottom: Math.max(insets.bottom, 16) + 16,
      }}
    >
      <View style={{ alignItems: "center", padding: 20, gap: 10 }}>
        <Text style={{ color: champagne, fontSize: 12, letterSpacing: 3 }}>
          K-SAJU
        </Text>
        <Text
          style={{
            color: ink,
            fontSize: 18,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {t.guide}
        </Text>
      </View>
      <View
        style={{ flex: 1, overflow: "hidden" }}
        onLayout={(event) => resize(event.nativeEvent.layout)}
      >
        {children}
        {rx > 0 && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg width={size.width} height={size.height}>
              <Path
                fill="#080A12"
                fillOpacity={0.63}
                fillRule="evenodd"
                d={`M0 0 H${2 * x} V${2 * y} H0 Z M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`}
              />
              <Ellipse
                cx={x}
                cy={y}
                rx={rx}
                ry={ry}
                stroke={champagne}
                strokeWidth={2}
                fill="none"
              />
              <Line
                x1={x - rx}
                x2={x + rx}
                y1={eye}
                y2={eye}
                stroke={ink}
                strokeOpacity={0.8}
                strokeDasharray="6 6"
              />
              <Line
                x1={x}
                x2={x}
                y1={y - ry}
                y2={y + ry}
                stroke={champagne}
                strokeOpacity={0.6}
                strokeDasharray="4 8"
              />
              {[-1, 1].map((i) => (
                <Line
                  key={i}
                  x1={x + i * (rx - 16)}
                  x2={x + i * (rx + 10)}
                  y1={eye}
                  y2={eye}
                  stroke={champagne}
                  strokeWidth={3}
                />
              ))}
            </Svg>
          </View>
        )}
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          paddingTop: 18,
        }}
      >
        {control(ui[3], album, "M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1")}
        <Pressable
          disabled={!ready || busy}
          accessibilityRole="button"
          accessibilityLabel={t.shutter}
          onPress={shoot}
          style={{
            padding: 5,
            borderRadius: 50,
            borderColor: champagne,
            borderWidth: 2,
          }}
        >
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: ready && !busy ? ink : "#303442",
              justifyContent: "center",
            }}
          >
            {(!ready || busy) && <ActivityIndicator color={champagne} />}
          </View>
        </Pressable>
        {control(
          t.flip,
          flip,
          "M20 10a8 8 0 0 0-14-3L4 10m0-6v6h6m-6 4a8 8 0 0 0 14 3l2-3m0 6v-6h-6",
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={close}
        style={{
          alignSelf: "center",
          paddingHorizontal: 26,
          paddingVertical: 10,
          marginTop: 7,
          borderRadius: 30,
          backgroundColor: "#181B24",
          borderWidth: 1,
          borderColor: "#2E3342",
        }}
      >
        <Text style={{ color: ink, fontSize: 15 }}>{t.close}</Text>
      </Pressable>
    </View>
  );
}

export function GuidedCamera({
  lang,
  close,
  album,
  captured,
}: Actions & { captured: (uri: string) => void }) {
  const camera = useRef<CameraView>(null);
  const [facing, face] = useState<CameraType>("front");
  const [ready, setReady] = useState(false),
    [busy, wait] = useState(false);
  const locked = useRef(false);
  function fallback() {
    if (locked.current) return;
    locked.current = true;
    album();
  }
  async function shoot() {
    if (locked.current || !camera.current || !ready) return;
    locked.current = true;
    wait(true);
    try {
      const result = await camera.current.takePictureAsync({
        quality: 0.92,
        skipProcessing: false,
        exif: false,
      });
      if (!result?.uri) throw Error();
      captured(result.uri);
    } catch {
      locked.current = false;
      wait(false);
      notice(faceCopy(lang).camera.errors.ERROR);
    }
  }
  return (
    <Modal
      visible
      onRequestClose={() => {
        if (!locked.current) close();
      }}
    >
      <CameraFrame
        lang={lang}
        close={close}
        album={fallback}
        ready={ready}
        busy={busy}
        shoot={shoot}
        flip={() => {
          setReady(false);
          face(facing === "front" ? "back" : "front");
        }}
      >
        <CameraView
          key={facing}
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="picture"
          onCameraReady={() => setReady(true)}
          onMountError={fallback}
        />
      </CameraFrame>
    </Modal>
  );
}
