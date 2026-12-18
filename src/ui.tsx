import { useState, type ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { initial, chart, type Birth } from "./chart";
export const blue = "#1767DB",
  ink = "#19283B";
export function Label({
  children,
  size = 16,
  color = ink,
  bold = false,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  bold?: boolean;
}) {
  return (
    <Text
      style={{
        color,
        fontSize: size,
        fontWeight: bold ? "700" : "500",
        lineHeight: size * 1.45,
      }}
    >
      {children}
    </Text>
  );
}
export function Card({ children }: { children: ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: "white",
        padding: 21,
        borderRadius: 24,
        gap: 16,
      }}
    >
      {children}
    </View>
  );
}
export function Row({ children }: { children: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
      }}
    >
      {children}
    </View>
  );
}
export function Btn({
  title,
  on,
  active = false,
}: {
  title: string;
  on: () => void;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={on}
      style={({ pressed }) => ({
        opacity: pressed ? 0.65 : 1,
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 15,
        backgroundColor: active ? blue : "#EBF3FF",
      })}
    >
      <Label color={active ? "white" : blue} bold>
        {title}
      </Label>
    </Pressable>
  );
}
export function Toggle({
  title,
  on,
  value,
}: {
  title: string;
  on: (v: boolean) => void;
  value: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View style={{ flex: 1 }}>
        <Label>{title}</Label>
      </View>
      <Switch accessibilityLabel={title} value={value} onValueChange={on} />
    </View>
  );
}
export function Field({
  title,
  value,
  on,
  hint = title,
}: {
  title: string;
  value: string;
  on: (v: string) => void;
  hint?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Label size={14} color="#526378">
        {title}
      </Label>
      <TextInput
        accessibilityLabel={title}
        placeholderTextColor="#718198"
        autoCapitalize="none"
        placeholder={hint}
        value={value}
        onChangeText={on}
        style={{
          backgroundColor: "#F2F4F6",
          borderRadius: 14,
          fontSize: 18,
          padding: 14,
          color: ink,
        }}
      />
    </View>
  );
}
const cities: [string, number][] = [
  ["Asia/Seoul", 126.978],
  ["Asia/Seoul", 129.076],
  ["Asia/Tokyo", 139.69],
  ["Asia/Shanghai", 121.47],
  ["Europe/Madrid", -3.7],
  ["America/Mexico_City", -99.13],
  ["America/New_York", -74],
  ["America/Sao_Paulo", -46.63],
  ["Europe/Paris", 2.35],
  ["Europe/Berlin", 13.4],
  ["Europe/Moscow", 37.62],
];
export function Form({
  w,
  submit,
  title,
}: {
  w: string[];
  submit: (b: Birth) => void;
  title: string;
}) {
  const [b, set] = useState(initial);
  const patch = (x: Partial<Birth>) => set({ ...b, ...x });
  const field = (
    key: "date" | "time" | "longitude" | "zone" | "name",
    id: number,
    hint?: string,
  ) => (
    <Field
      title={w[id]}
      value={b[key]}
      hint={hint}
      on={(v) => patch({ [key]: v })}
    />
  );
  return (
    <Card>
      {field("name", 4)}
      {field("date", 5, "YYYY-MM-DD")}
      <Row>
        {[false, true].map((v, i) => (
          <Btn
            key={i}
            title={w[7 + i]}
            active={b.lunar === v}
            on={() => patch({ lunar: v, leap: false })}
          />
        ))}
      </Row>
      {b.lunar && (
        <Toggle title={w[9]} value={b.leap} on={(leap) => patch({ leap })} />
      )}
      {!b.unknown && field("time", 47, "HH:MM")}
      <Toggle
        title={w[6]}
        value={b.unknown}
        on={(unknown) => patch({ unknown })}
      />
      <Row>
        {[false, true].map((v, i) => (
          <Btn
            key={i}
            title={w[10 + i]}
            active={b.male === v}
            on={() => patch({ male: v })}
          />
        ))}
      </Row>
      <Label bold>{w[12]}</Label>
      <Row>
        {cities.map(([zone, lon], i) => (
          <Btn
            key={i}
            title={i === 1 ? "Busan" : zone.split("/")[1].replaceAll("_", " ")}
            active={b.zone === zone && Number(b.longitude) === lon}
            on={() => patch({ zone, longitude: String(lon) })}
          />
        ))}
      </Row>
      {field("zone", 46, "Asia/Seoul")}
      {field("longitude", 45, "−180 … 180")}
      <Btn
        active
        title={title}
        on={() => {
          try {
            chart(b);
            submit({ ...b, name: b.name.trim() || b.date });
          } catch {
            notice(w[32]);
          }
        }}
      />
    </Card>
  );
}
export function notice(s: string) {
  if (Platform.OS === "web") window.alert(s);
  else Alert.alert(s);
}
