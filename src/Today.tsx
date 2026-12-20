import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { daily, icons } from "./chart";
import { localDay } from "./features";
import { cycle, scores } from "./dashboard";
import { dailyOpen, dayText, type DailyAccess } from "./daily";
import { dailyCopy, DeepDay, LoveReading, LoveLock, planFor } from "./DayCards";
import { dashboardCopy, Lucky, type LuckyProps } from "./Options";
import { portraitSeed } from "./profile";
import { gameCount } from "./lottery";
import {
  colors,
  PortraitCard,
  visual,
  shareText,
  type Context,
} from "./experience";
import { Card, Btn, Label, ink, champagne, notice, Row } from "./ui";

type Sheet = "summary" | "insight" | "love" | "lucky";
type Props = {
  ctx: Context;
  free: boolean;
  prompt: boolean;
  respond: (accept: boolean) => void;
  lucky: LuckyProps;
  unlock: (kind: keyof DailyAccess, after?: () => void) => void;
};
const muted = "#A6AEBF";
const horizontal = {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
} as const;
const chip = {
  backgroundColor: "#222631",
  borderRadius: 99,
  paddingHorizontal: 10,
  paddingVertical: 5,
};
export function Today({ ctx, free, prompt, respond, lucky, unlock }: Props) {
  const { now, lang, p, w, visit } = ctx;
  const { c, weak, luck } = visual(ctx),
    day = daily(now),
    today = localDay(now);
  const points = scores(portraitSeed(p, c.rows), today);
  const target = (weak + (day >> 1)) % 5;
  const copy = dailyCopy(lang),
    t = dashboardCopy(lang);
  const { progress } = cycle(visit);
  const count = gameCount(p.draws, lucky.game, today);
  const insight = dailyOpen(p.daily, "insight", today),
    love = dailyOpen(p.daily, "love", today);
  const [offset, set] = useState(0);
  const [expanded, toggle] = useState(false);
  const [selected, pick] = useState<Date>();
  const [sheet, show] = useState<Sheet>();
  const insets = useSafeAreaInsets();
  const selectedDay = localDay(selected ?? now);
  const selectedStem = daily(selected ?? now);
  const close = () => show(undefined);
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const id = c.id;
  const energy = (x: number) => ((x >> 1) - (id >> 1) + 5) % 5;
  const fmt = (d: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, options).format(d);
  const date = fmt(now, {
    month: "long",
    day: "numeric",
    weekday: lang === "ko" ? "long" : "short",
  });
  const summary = (x: number) => t.summary[x];
  const week = Array.from(
    { length: 7 },
    (_, i) =>
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - now.getDay() + i,
      ),
  );
  function open(kind: Exclude<Sheet, "summary">) {
    if (kind === "lucky") return lucky.onDraw(lucky.game, () => show(kind));
    unlock(kind, () => show(kind));
  }
  function share() {
    const plan = planFor(ctx);
    const lines = (["money", "love", "work", "health"] as const).map(
      (k) => t[k] + " · " + dayText(copy, lang, plan, k),
    );
    shareText(
      [
        "K-Saju · " + date,
        t.deep,
        ...lines,
        copy.caution + " · " + plan.caution,
      ].join("\n\n"),
    ).catch(() => notice(w[33]));
  }
  return (
    <>
      <View style={{ gap: 13 }}>
        <View style={{ ...horizontal, flexWrap: "wrap" }}>
          <Label size={15} bold>
            {date}
          </Label>
          <View style={{ ...chip, backgroundColor: "#252119" }}>
            <Label color={champagne} bold size={12}>
              🔥 {progress}/7 · {t.reward}
            </Label>
          </View>
        </View>
        <View
          style={{
            backgroundColor: "#171A23",
            borderRadius: 22,
            paddingHorizontal: 18,
            paddingVertical: 15,
            gap: 10,
          }}
        >
          <View style={horizontal}>
            <View>
              <Label size={13} color={muted}>
                {t.title}
              </Label>
              <Text
                style={{
                  fontSize: 48,
                  lineHeight: 54,
                  color: ink,
                  fontWeight: "700",
                }}
              >
                {points.total}
                <Text style={{ fontSize: 16, color: champagne }}>
                  {" "}
                  {t.unit}
                </Text>
              </Text>
            </View>
            <View style={{ alignItems: "flex-end", flex: 1 }}>
              <Label size={17} bold>
                {icons[day]} {copy.legend[day][0]}
              </Label>
              <Label size={13} color={champagne}>
                {copy.legend[day][1]}
              </Label>
            </View>
          </View>
          <Label size={15}>{summary(day)}</Label>
          <Row>
            <View style={{ ...chip, ...horizontal }}>
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 6,
                  backgroundColor: [
                    "#59B58A",
                    "#FF8068",
                    "#D5A04B",
                    "#D3D6DE",
                    "#5069AF",
                  ][target],
                }}
              />
              <Label size={13}>
                {t.color} · {luck[target].split(" · ")[0]}
              </Label>
            </View>
            <View style={chip}>
              <Label size={13}>
                {t.number} · {1 + ((day + id + weak) % 9)}
              </Label>
            </View>
          </Row>
        </View>
        {prompt && (
          <View
            style={{
              backgroundColor: "#191C26",
              padding: 14,
              gap: 9,
              borderRadius: 16,
            }}
          >
            <Label size={14}>{t.body}</Label>
            <Row>
              <Btn title={t.yes} active on={() => respond(true)} />
              <Btn title={t.no} on={() => respond(false)} />
            </Row>
          </View>
        )}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            rowGap: 10,
          }}
        >
          {[t.money, t.love, t.work, t.health].map((label, i) => (
            <View key={label} style={{ width: "47%", gap: 5 }}>
              <View style={horizontal}>
                <Label size={14}>{label}</Label>
                <Label size={15} bold>
                  {points.parts[i]}
                </Label>
              </View>
              <View
                style={{
                  backgroundColor: "#272B37",
                  height: 4,
                  borderRadius: 4,
                }}
              >
                <View
                  style={{
                    backgroundColor: i === 0 || i === 3 ? champagne : ink,
                    width: (points.parts[i] + "%") as `${number}%`,
                    height: 4,
                    borderRadius: 4,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
        <View style={{ gap: 3, paddingTop: 5 }}>
          <Label bold size={17}>
            {t.checklist}
          </Label>
          {(["insight", "love", "lucky"] as const).map((kind, i) => {
            const done = [insight, love, count === 5][i];
            const review = kind === "lucky" && count > 1 && count < 5;
            const name = [t.deep, t.date, t.lucky + "  " + count + "/5"][i];
            const action = done
              ? t.done
              : kind === "insight" && free
                ? t.free
                : t.ad;
            return (
              <View
                key={kind}
                style={{
                  ...horizontal,
                  minHeight: 44,
                  paddingVertical: 6,
                  borderBottomWidth: 1,
                  borderColor: "#232734",
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => (review ? show("lucky") : open(kind))}
                  style={{ ...horizontal, flex: 1, minHeight: 35 }}
                >
                  <Text
                    style={{
                      color: done || review ? champagne : muted,
                      fontSize: 17,
                    }}
                  >
                    {done || review ? "✓" : "○"}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Label size={14}>{name}</Label>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={() => open(kind)}
                  style={{
                    ...chip,
                    maxWidth: "44%",
                    backgroundColor: done ? "#252119" : "#1C202B",
                  }}
                >
                  <Label
                    size={12}
                    bold
                    color={done || action === t.free ? champagne : ink}
                  >
                    {action} ›
                  </Label>
                </Pressable>
              </View>
            );
          })}
        </View>
        <View style={horizontal}>
          <Label bold size={16}>
            {t.week}
          </Label>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toggle(!expanded);
              set(0);
            }}
            hitSlop={6}
          >
            <Label size={13} color={champagne}>
              {expanded ? t.collapse + "  −" : t.expand + "  +"}
            </Label>
          </Pressable>
        </View>
        <View style={{ flexDirection: "row", gap: 3 }}>
          {week.map((d) => {
            const x = daily(d),
              n = localDay(d),
              active = n === selectedDay;
            return (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={
                  fmt(d, { month: "long", day: "numeric" }) +
                  " · " +
                  copy.legend[x][0]
                }
                onPress={() => pick(d)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 5,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: n === today ? champagne : "transparent",
                  backgroundColor: active ? "#342E24" : "#151821",
                }}
              >
                <Label size={11} color={muted}>
                  {fmt(d, { weekday: "narrow" })}
                </Label>
                <Label size={15} bold>
                  {d.getDate()}
                </Label>
                <Label size={16}>{icons[x]}</Label>
              </Pressable>
            );
          })}
        </View>
        {selected && (
          <View style={{ gap: 4 }}>
            <Label size={14} bold color={champagne}>
              {fmt(selected, { month: "short", day: "numeric" })} ·{" "}
              {copy.legend[selectedStem][0]}
            </Label>
            <Label size={14}>{summary(selectedStem)}</Label>
          </View>
        )}
      </View>
      {expanded && (
        <>
          <View
            style={{
              gap: 9,
              borderBottomWidth: 1,
              borderBottomColor: "#232734",
              paddingBottom: 13,
            }}
          >
            <Row>
              <Btn title="‹" on={() => set(offset - 1)} />
              <Label bold size={18}>
                {fmt(month, { year: "numeric", month: "long" })}
              </Label>
              <Btn title="›" on={() => set(offset + 1)} />
            </Row>
            <Label color="#A6AEBF" size={14}>
              {copy.tap}
            </Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {Array.from({ length: 7 }, (_, i) => (
                <Text
                  key={i}
                  style={{
                    width: "14.28%",
                    textAlign: "center",
                    color: "#A6AEBF",
                  }}
                >
                  {fmt(new Date(2024, 0, 7 + i), { weekday: "narrow" })}
                </Text>
              ))}
              {Array.from(
                {
                  length:
                    month.getDay() +
                    new Date(
                      month.getFullYear(),
                      month.getMonth() + 1,
                      0,
                    ).getDate(),
                },
                (_, i) => {
                  const n = i - month.getDay() + 1,
                    d = new Date(month.getFullYear(), month.getMonth(), n),
                    x = daily(d);
                  if (n < 1)
                    return <View key={i} style={{ width: "14.28%" }} />;
                  const active = localDay(d) === selectedDay;
                  return (
                    <Pressable
                      key={i}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={
                        fmt(d, { month: "long", day: "numeric" }) +
                        " · " +
                        copy.legend[x][0]
                      }
                      onPress={() => {
                        pick(d);
                        show("summary");
                      }}
                      style={{
                        width: "14.28%",
                        alignItems: "center",
                        borderRadius: 12,
                        paddingVertical: 2,
                        borderWidth: 1,
                        borderColor:
                          localDay(d) === today ? champagne : "transparent",
                        backgroundColor: active
                          ? "#372F24"
                          : energy(x) === 4
                            ? "#234743"
                            : "transparent",
                      }}
                    >
                      <Label
                        bold={active || (offset === 0 && n === now.getDate())}
                        color={active ? ink : colors[x >> 1]}
                      >
                        {n}
                      </Label>
                      <Label size={15}>{icons[x]}</Label>
                    </Pressable>
                  );
                },
              )}
            </View>
            <Label color="#67DBB1">
              ▣ {w[35]} · {w[36 + (((id >> 1) + 4) % 5)]}
            </Label>
          </View>
          <Card>
            <Label bold size={19}>
              {copy.guide}
            </Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 7 }}>
              {copy.legend.map(([name, meaning], i) => (
                <View
                  key={name}
                  style={{
                    width: "50%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    paddingRight: 5,
                  }}
                >
                  <Label size={21}>{icons[i]}</Label>
                  <View style={{ flex: 1 }}>
                    <Label bold size={15}>
                      {name}
                    </Label>
                    <Label size={13} color="#A6AEBF">
                      {meaning}
                    </Label>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </>
      )}{" "}
      <Modal
        visible={!!sheet}
        transparent
        animationType="slide"
        onRequestClose={close}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#0009",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={close}
            accessibilityLabel={w[57]}
          />
          <View
            style={{
              maxHeight: "88%",
              backgroundColor: "#151821",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 22,
              gap: 14,
              paddingBottom: Math.max(insets.bottom, 16) + 16,
            }}
          >
            <ScrollView contentContainerStyle={{ gap: 14 }}>
              {sheet === "summary" ? (
                <>
                  <Label color={champagne}>
                    {fmt(selected ?? now, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      weekday: "long",
                    })}
                  </Label>
                  <Label bold size={24}>
                    {icons[selectedStem]} {copy.legend[selectedStem][0]}
                  </Label>
                  <Label>
                    {copy.legend[selectedStem][1]} · {summary(selectedStem)}
                  </Label>
                  <Btn active title={copy.more} on={() => show("insight")} />
                </>
              ) : sheet === "insight" ? (
                <>
                  <Label color={champagne}>
                    {fmt(now, {
                      month: "long",
                      day: "numeric",
                      weekday: "long",
                    })}
                  </Label>
                  {insight ? (
                    <>
                      <DeepDay ctx={ctx} unlock={() => unlock("insight")} />
                    </>
                  ) : (
                    <Btn
                      active
                      title={free ? t.free : t.ad}
                      on={() => open("insight")}
                    />
                  )}
                </>
              ) : sheet === "love" ? (
                love ? (
                  <>
                    <LoveReading ctx={ctx} />
                    <PortraitCard ctx={ctx} mode="love" />
                  </>
                ) : (
                  <LoveLock lang={lang} on={() => open("love")} />
                )
              ) : sheet === "lucky" ? (
                <Lucky {...lucky} />
              ) : null}
            </ScrollView>
            <View style={horizontal}>
              <View style={{ flex: 1 }}>
                <Btn title={w[57]} on={close} />
              </View>
              {sheet === "insight" && insight && (
                <View style={{ flex: 1 }}>
                  <Btn active title={w[28]} on={share} />
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
