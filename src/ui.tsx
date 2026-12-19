import { cities, lastDay, locationFor } from "./profile";
import { useRef, useEffect, useState, type ReactNode } from "react";
import {
  ScrollView,
  Modal,
  View,
  Text,
  Pressable,
  TextInput,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { initial, chart, type Birth } from "./chart";
export const champagne = "#C8AE7D",
  ink = "#F5F2EA";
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
        paddingBottom: 22,
        borderBottomColor: "#232734",
        borderBottomWidth: 1,
        gap: 14,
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
        alignItems: "center",
        opacity: pressed ? 0.65 : 1,
        paddingHorizontal: 13,
        paddingVertical: 10,
        minHeight: 46,
        justifyContent: "center",
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? ink : "#2E3342",
        backgroundColor: active ? ink : "#181B24",
      })}
    >
      <Label color={active ? "#0E1015" : ink} bold>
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
      <Switch
        {...(Platform.OS === "web" ? { activeThumbColor: "#181B24" } : {})}
        trackColor={{ false: "#323642", true: ink }}
        thumbColor={value ? "#181B24" : "#A6AEBF"}
        accessibilityLabel={title}
        value={value}
        onValueChange={on}
      />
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
      <Label size={14} color="#A6AEBF">
        {title}
      </Label>
      <TextInput
        accessibilityLabel={title}
        placeholderTextColor="#A6AEBF"
        autoCapitalize="none"
        placeholder={hint}
        value={value}
        onChangeText={on}
        style={{
          backgroundColor: "#151821",
          borderRadius: 14,
          fontSize: 18,
          padding: 14,
          color: ink,
        }}
      />
    </View>
  );
}
const rowHeight = 44;
const pad = (n: number) => String(n).padStart(2, "0");
function Wheel({
  min,
  max,
  value,
  on,
}: {
  min: number;
  max: number;
  value: number;
  on: (v: number) => void;
}) {
  const ref = useRef<ScrollView>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const initialOffset = useRef((value - min) * rowHeight);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pick(n: number) {
    clearTimeout(timer.current);
    ref.current?.scrollTo({ y: (n - min) * rowHeight, animated: false });
    on(n);
  }
  return (
    <ScrollView
      ref={ref}
      style={{ flex: 1, height: rowHeight * 5 }}
      contentContainerStyle={{ paddingVertical: rowHeight * 2 }}
      onContentSizeChange={() =>
        ref.current?.scrollTo({ y: initialOffset.current, animated: false })
      }
      snapToInterval={rowHeight}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
      onScroll={(e) => {
        const n = Math.max(
          min,
          Math.min(
            max,
            min + Math.round(e.nativeEvent.contentOffset.y / rowHeight),
          ),
        );
        on(n);
        if (Platform.OS === "web") {
          clearTimeout(timer.current);
          timer.current = setTimeout(
            () =>
              ref.current?.scrollTo({
                y: (n - min) * rowHeight,
                animated: false,
              }),
            120,
          );
        }
      }}
    >
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
        <Pressable
          key={n}
          onPress={() => pick(n)}
          style={{
            height: rowHeight,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Label
            bold={n === value}
            size={n === value ? 23 : 18}
            color={n === value ? ink : "#A6AEBF"}
          >
            {pad(n)}
          </Label>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export function Picker({
  w,
  title,
  value,
  on,
  date = false,
  lunar = false,
  leap = false,
}: {
  w: string[];
  title: string;
  value: string;
  on: (v: string) => void;
  date?: boolean;
  lunar?: boolean;
  leap?: boolean;
}) {
  const [open, show] = useState(false);
  const [first, setFirst] = useState(0),
    [second, setSecond] = useState(0),
    [selectedDay, setDay] = useState(1);
  const end = date && first ? lastDay(first, second, lunar, leap) : 31;
  const day = Math.min(selectedDay, end);
  useEffect(() => {
    if (selectedDay > end) setDay(end);
  }, [selectedDay, end]);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          const [x, y, z] = (value || (date ? "1995-01-01" : "12:00"))
            .split(/[-:]/)
            .map(Number);
          setFirst(x);
          setSecond(y);
          setDay(z || 1);
          show(true);
        }}
        style={{
          backgroundColor: "#151821",
          padding: 14,
          borderRadius: 14,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <Label size={15} color="#A6AEBF">
            {title}
          </Label>
        </View>
        <Label bold color={ink}>
          {value || "—"}
        </Label>
        <Label color={ink}>⌄</Label>
      </Pressable>
      <Modal
        visible={open}
        animationType="fade"
        transparent
        onRequestClose={() => show(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "#05060999",
          }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => show(false)} />
          <View
            style={{
              backgroundColor: "#151821",
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              padding: 22,
              paddingBottom: 36,
              gap: 16,
              width: "100%",
              alignSelf: "center",
              maxWidth: 580,
            }}
          >
            <Label size={21} bold>
              {title}
            </Label>
            <View style={{ flexDirection: "row", height: 220 }}>
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: 88,
                  height: 44,
                  width: "100%",
                  backgroundColor: "#F5F2EA0D",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#F5F2EA30",
                }}
              />
              <Wheel
                min={date ? 1930 : 0}
                max={date ? new Date().getFullYear() : 23}
                value={first}
                on={setFirst}
              />
              <Wheel
                min={date ? 1 : 0}
                max={date ? 12 : 59}
                value={second}
                on={setSecond}
              />
              {date && (
                <Wheel key={end} min={1} max={end} value={day} on={setDay} />
              )}
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Btn title={w[50]} on={() => show(false)} />
              <View style={{ flex: 1 }}>
                <Btn
                  active
                  title={w[56]}
                  on={() => {
                    on(
                      date
                        ? [first, pad(second), pad(day)].join("-")
                        : pad(first) + ":" + pad(second),
                    );
                    show(false);
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
export function Gender({
  w,
  value,
  on,
}: {
  w: string[];
  value?: boolean;
  on: (male: boolean) => void;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {[false, true].map((male, i) => (
        <View key={i} style={{ flex: 1 }}>
          <Btn
            title={(male === value ? "✓  " : "") + w[10 + i]}
            active={male === value}
            on={() => on(male)}
          />
        </View>
      ))}
    </View>
  );
}
export function Form({
  w,
  submit,
  title,
  initialValue,
  extra,
  onCancel,
}: {
  w: string[];
  submit: (b: Birth, skip?: boolean) => void;
  extra?: (skip: () => void) => ReactNode;
  title: string;
  initialValue?: Birth;
  onCancel?: () => void;
}) {
  const [b, set] = useState<Partial<Pick<Birth, "male">> & typeof initial>(
    () => initialValue ?? { ...initial, ...locationFor() },
  );
  const patch = (x: Partial<Birth>) => {
    const next = { ...b, ...x };
    if (next.date && ("lunar" in x || "leap" in x)) {
      const [year, month, day] = next.date.split("-").map(Number);
      const max = lastDay(year, month, next.lunar, next.leap);
      if (day > max) next.date = next.date.slice(0, 8) + pad(max);
    }
    set(next);
  };
  function confirmBirth(skip = false) {
    if (b.male === undefined) return notice(w[52]);
    try {
      const birth = { ...b, male: b.male, name: b.name.trim() || b.date };
      chart(birth);
      submit(birth, skip);
    } catch {
      notice(w[32]);
    }
  }
  return (
    <Card>
      <Field title={w[4]} value={b.name} on={(name) => patch({ name })} />
      <Label size={14} color="#A6AEBF">
        {w[58]}
      </Label>
      <Gender w={w} value={b.male} on={(male) => patch({ male })} />
      <Picker
        w={w}
        date
        title={w[5]}
        value={b.date}
        lunar={b.lunar}
        leap={b.leap}
        on={(date) => patch({ date })}
      />
      <Row>
        {[false, true].map((v, i) => (
          <Btn
            key={i}
            title={w[7 + i]}
            active={b.lunar === v}
            on={() => patch({ lunar: v, leap: false })}
          />
        ))}
        {b.lunar && (
          <Btn
            title={w[9]}
            active={b.leap}
            on={() => patch({ leap: !b.leap })}
          />
        )}
      </Row>
      {!b.unknown && (
        <Picker
          w={w}
          title={w[47]}
          value={b.time}
          on={(time) => patch({ time })}
        />
      )}
      <Toggle
        title={w[6]}
        value={b.unknown}
        on={(unknown) => patch({ unknown })}
      />
      {extra?.(() => confirmBirth(true))}
      <Btn active title={title} on={() => confirmBirth()} />
      {onCancel && <Btn title={w[50]} on={onCancel} />}
    </Card>
  );
}
export function Advanced({
  w,
  p,
  save,
  details,
  toggle,
}: {
  details: boolean;
  toggle: () => void;
  w: string[];
  p: Birth;
  save: (v: Birth) => void;
}) {
  const [open, show] = useState(false);
  const [zone, Z] = useState(p.zone),
    [longitude, L] = useState(p.longitude);
  return (
    <Card>
      <Pressable accessibilityRole="button" onPress={() => show(!open)}>
        <Label bold color={ink}>
          {open ? "−" : "＋"} {w[53]}
        </Label>
      </Pressable>
      {open && (
        <>
          <Toggle value={details} on={toggle} title={w[16]} />
          <Label>
            {w[12]} · {p.name}
          </Label>
          <Row>
            {cities.map(([z, lon], i) => (
              <Btn
                key={i}
                title={i === 1 ? "Busan" : z.split("/")[1].replaceAll("_", " ")}
                active={z === zone && Number(longitude) === lon}
                on={() => {
                  Z(z);
                  L(String(lon));
                }}
              />
            ))}
          </Row>
          <Field title={w[46]} value={zone} on={Z} />
          <Field title={w[45]} value={longitude} on={L} />
          <Btn
            active
            title={w[13]}
            on={() => {
              try {
                const b = { ...p, zone: zone.trim(), longitude };
                chart(b);
                save(b);
                show(false);
              } catch {
                notice(w[32]);
              }
            }}
          />
        </>
      )}
    </Card>
  );
}
export function notice(s: string) {
  if (Platform.OS === "web") window.alert(s);
  else Alert.alert(s);
}
