import { View, Text } from "react-native";
import { Btn, Label, Card, champagne, ink } from "./ui";
import { localDay } from "./features";
import { dailyOpen, dailyPlan, dayText, dayTags } from "./daily";
import { portraitSeed } from "./profile";
import { daily, chart } from "./chart";
import type { Context } from "./experience";
import messages from "./dailyCopy.json";

export const dailyCopy = (lang: string) =>
  messages[lang as keyof typeof messages] ?? messages.en;
export function planFor({ p, now }: Context) {
  return dailyPlan(portraitSeed(p, chart(p).rows), localDay(now), daily(now));
}
export function LoveLock({ lang, on }: { lang: string; on: () => void }) {
  const t = dailyCopy(lang);
  return (
    <View
      style={{
        backgroundColor: "#151821",
        borderRadius: 22,
        padding: 18,
        gap: 16,
      }}
    >
      <View
        style={{
          alignItems: "center",
          overflow: "hidden",
          height: 174,
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            width: 92,
            height: 112,
            backgroundColor: "#292D39",
            borderRadius: 52,
          }}
        />
        <View
          style={{
            width: 208,
            height: 76,
            borderTopLeftRadius: 110,
            borderTopRightRadius: 110,
            backgroundColor: "#292D39",
            marginTop: -6,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 18,
            alignItems: "center",
            backgroundColor: "#0E1015",
            paddingHorizontal: 22,
            paddingVertical: 10,
            borderRadius: 30,
            flexDirection: "row",
            gap: 10,
          }}
        >
          <View
            style={{
              width: 14,
              height: 12,
              borderColor: champagne,
              borderWidth: 1.5,
              borderRadius: 3,
              marginTop: 5,
            }}
          >
            <View
              style={{
                position: "absolute",
                width: 9,
                height: 8,
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6,
                borderColor: champagne,
                borderWidth: 1.5,
                borderBottomWidth: 0,
                top: -9,
                left: 1,
              }}
            />
          </View>
          <Text style={{ color: champagne, fontSize: 14, fontWeight: "600" }}>
            {t.locked}
          </Text>
        </View>
      </View>
      <Btn title={t.meet} active on={on} />
    </View>
  );
}
export function LoveReading({ ctx }: { ctx: Context }) {
  const t = dailyCopy(ctx.lang),
    d = planFor(ctx);
  return (
    <View style={{ gap: 10 }}>
      <Label color={champagne} size={14}>
        {d.date} · {dayTags(t, d)}
      </Label>
      <Label bold size={24}>
        {t.chem} {d.score} / 100
      </Label>
      <Label color={ink}>{dayText(t, ctx.lang, d, "vibe")}</Label>
      <Label color={champagne} bold>
        {t.hint}
      </Label>
      <Label color={ink}>{dayText(t, ctx.lang, d, "timing")}</Label>
      <Label size={13} color={champagne}>
        {t.reset}
      </Label>
    </View>
  );
}
export function DeepDay({ ctx, unlock }: { ctx: Context; unlock: () => void }) {
  const t = dailyCopy(ctx.lang),
    d = planFor(ctx);
  return (
    <Card>
      <Label bold size={21}>
        {t.deep}
      </Label>
      {dailyOpen(ctx.p.daily, "insight", localDay(ctx.now)) ? (
        <>
          {(["money", "work", "love", "health"] as const).map((k, i) => (
            <View key={k} style={{ gap: 4 }}>
              <Label bold color={champagne}>
                {k === "health" ? t.healthTitle : ctx.w[[22, 24, 23][i]]}
              </Label>
              <Text style={{ color: ink, fontSize: 16, lineHeight: 25 }}>
                {dayText(t, ctx.lang, d, k)}
              </Text>
            </View>
          ))}
          <Label>
            {t.caution} · {d.caution}
          </Label>
          <Label color={champagne} size={13}>
            {t.reset}
          </Label>
        </>
      ) : (
        <Btn title={ctx.w[26]} on={unlock} />
      )}
    </Card>
  );
}
