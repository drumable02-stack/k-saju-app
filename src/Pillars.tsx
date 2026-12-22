import { pillarValues, type PillarBirth } from "./pillarBirth";
import { Pressable, Text, View } from "react-native";
import { icons, type chart } from "./chart";
import { supportingElement } from "./daily";
import { dailyCopy } from "./DayCards";
import { colors } from "./experience";
import copy from "./pillarCopy.json";
import { Label, champagne } from "./ui";

type Props = {
  birth?: PillarBirth;
  rows: ReturnType<typeof chart>["rows"];
  lang: string;
  w: string[];
  active?: number;
  choose: (index?: number) => void;
};
const animals = Array.from("🐀🐂🐅🐇🐉🐍🐎🐑🐒🐕🐖");
const words = (lang: string) => copy[lang as keyof typeof copy] ?? copy.en;
const name = (lang: string, w: string[], i: number) =>
  lang === "ko" ? ["연주", "월주", "일주", "시주"][i] : w[41 + i];

function BirthValue({ value }: { value?: string }) {
  return value ? (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      style={{
        color: "#A6AEBF",
        fontSize: 11,
        lineHeight: 16,
        maxWidth: "100%",
      }}
    >
      {value}
    </Text>
  ) : null;
}

export function Pillars({ birth, rows, lang, w, active, choose }: Props) {
  const t = words(lang);
  const values = pillarValues(lang, t.unknownTime, birth);
  return (
    <View style={{ flexDirection: "row", gap: 6, width: "100%" }}>
      {rows.map(({ id, branch }, i) => {
        const open = active === i,
          e = id >> 1;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={[
              name(lang, w, i),
              values[i],
              t.animals[branch][0],
              w[36 + e],
            ]
              .filter(Boolean)
              .join(", ")}
            accessibilityState={{ expanded: open }}
            onPress={() => choose(open ? undefined : i)}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 6,
              borderRadius: 12,
              backgroundColor: open ? "#372F24" : "#202532",
              borderWidth: 1,
              borderColor: open ? champagne : "transparent",
            }}
          >
            <BirthValue value={values[i]} />
            <Label bold size={13}>
              {name(lang, w, i)}
            </Label>
            <Label size={18}>
              {icons[id]}
              {animals[branch]}
            </Label>
            <Label bold size={12} color={colors[e]}>
              {w[36 + e]}
            </Label>
          </Pressable>
        );
      })}
      {birth && rows.length === 3 && (
        <View
          accessible
          accessibilityLabel={[name(lang, w, 3), t.unknownTime].join(", ")}
          style={{
            flex: 1,
            alignItems: "center",
            paddingVertical: 7,
            borderRadius: 12,
            backgroundColor: "#202532",
          }}
        >
          <BirthValue value={t.unknownTime} />
          <Label bold size={13}>
            {name(lang, w, 3)}
          </Label>
          <Label color="#A6AEBF">—</Label>
        </View>
      )}
    </View>
  );
}

export function PillarDetail({ birth, rows, lang, w, active, choose }: Props) {
  const t = words(lang);
  const values = pillarValues(lang, t.unknownTime, birth);
  if (active === undefined || !rows[active])
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => choose(2)}
        style={{ paddingVertical: 9 }}
      >
        <Label color={champagne} size={14}>
          ⓘ {t.hint}
        </Label>
      </Pressable>
    );
  const { id, branch } = rows[active],
    e = id >> 1;
  const [animal, meaning] = t.animals[branch];
  const copyDay = dailyCopy(lang);
  return (
    <View
      style={{
        backgroundColor: "#171C26",
        padding: 16,
        borderRadius: 16,
        gap: 9,
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => choose(undefined)}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }}>
          <Label color={champagne} bold>
            {[t.title, name(lang, w, active), values[active]]
              .filter(Boolean)
              .join(" · ")}
          </Label>
        </View>
        <Label>−</Label>
      </Pressable>
      <Label size={15}>{t.roles[active]}</Label>
      <View
        style={{
          borderTopWidth: 1,
          borderColor: "#303643",
          paddingTop: 10,
          gap: 4,
        }}
      >
        <Label bold>
          {animals[branch]} {animal}
        </Label>
        <Label size={15}>{meaning}</Label>
      </View>
      <View
        style={{
          borderTopWidth: 1,
          borderColor: "#303643",
          paddingTop: 10,
          gap: 5,
        }}
      >
        <Label color={colors[e]} bold>
          {icons[id]} {copyDay.legend[id][0]} · {w[36 + e]}
        </Label>
        <Label size={15}>{t.traits[e]}</Label>
        <Label color="#BCC6D6" size={14}>
          {t.support} · {w[36 + supportingElement(id)]} {"  |  "}
          {t.nourish} · {w[36 + ((e + 1) % 5)]}
        </Label>
      </View>
      <Label color="#A6AEBF" size={12}>
        {copyDay.calendar.note}
      </Label>
    </View>
  );
}
