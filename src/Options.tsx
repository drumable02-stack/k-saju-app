import dashboard from "./dashboardCopy.json";
import { useState } from "react";
import { View, Text, Pressable, Switch } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Picker, Btn, Label, notice, champagne, ink } from "./ui";
import { LineIcon, serif } from "./Artwork";
import { dailyGames, gameCount, games, luckySeed, type Game } from "./lottery";
import { portraitSeed } from "./profile";
import { dailyCopy } from "./DayCards";
import { localDay } from "./features";
import { chart } from "./chart";
import { shareText } from "./experience";
import type { Profile } from "./views";
import menu from "./menu.json";

export const menuCopy = (lang: string) => menu[lang as keyof typeof menu];

export const dashboardCopy = (lang: string) =>
  dashboard[lang as keyof typeof dashboard] ?? dashboard.en;
export function Settings({
  w,
  enabled,
  time,
  toggle,
  changeTime,
  p,
  lang,
  edit,
  privacy,
}: {
  w: string[];
  enabled: boolean;
  time: string;
  toggle: (on: boolean) => void;
  changeTime: (v: string) => void;
  p: Profile;
  lang: string;
  edit: () => void;
  privacy: () => void;
}) {
  const { settings: t } = menuCopy(lang);
  return (
    <View>
      {(
        [
          ["edit", t[0], edit],
          ["person", t[1], () => notice(t[4])],
          ["shield", t[5], privacy],
        ] as const
      ).map(([icon, title, on], i) => (
        <Pressable
          key={icon}
          accessibilityRole="button"
          onPress={on}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 15,
            paddingVertical: 23,
            borderBottomWidth: 1,
            borderColor: "#232734",
            opacity: pressed ? 0.65 : 1,
          })}
        >
          <LineIcon name={icon} color={ink} />
          <View style={{ flex: 1, gap: 6 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 7,
              }}
            >
              <Label bold size={17}>
                {title}
              </Label>
              {i === 1 && (
                <View
                  style={{
                    backgroundColor: "#29251D",
                    paddingVertical: 3,
                    paddingHorizontal: 9,
                    borderRadius: 999,
                  }}
                >
                  <Label size={11} bold color={champagne}>
                    {t[2]}
                  </Label>
                </View>
              )}
            </View>
            {i !== 2 && (
              <Label color="#A6AEBF" size={13}>
                {i === 0
                  ? [p.name !== p.date ? p.name : "", p.date]
                      .filter(Boolean)
                      .join(" · ")
                  : t[3]}
              </Label>
            )}
          </View>
          <Label size={22} color="#A6AEBF">
            ›
          </Label>
        </Pressable>
      ))}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "center",
          paddingVertical: 18,
        }}
      >
        <View style={{ flex: 1 }}>
          <Label bold size={16}>
            {dashboardCopy(lang).alarm}
          </Label>
        </View>
        <Picker
          compact
          title={dashboardCopy(lang).time}
          w={w}
          value={time}
          on={changeTime}
        />
        <Switch
          accessibilityLabel={dashboardCopy(lang).alarm}
          value={enabled}
          onValueChange={toggle}
          trackColor={{ true: champagne, false: "#353A48" }}
          thumbColor={ink}
        />
      </View>
    </View>
  );
}

function Balls({
  count,
  values,
  bonus = false,
}: {
  count: number;
  values?: number[];
  bonus?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
        width: "100%",
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            width: 42,
            maxWidth: "14%",
            aspectRatio: 1,
            borderRadius: 99,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: values ? (bonus ? champagne : ink) : "#181B24",
            borderWidth: 1,
            borderColor: values ? "transparent" : bonus ? champagne : "#444957",
          }}
        >
          <Text
            style={{
              fontWeight: "700",
              fontSize: 17,
              color: values ? "#0E1015" : bonus ? champagne : "#A6AEBF",
            }}
          >
            {values?.[i] ?? "·"}
          </Text>
        </View>
      ))}
    </View>
  );
}

export type LuckyProps = {
  p: Profile;
  lang: string;
  game: Game;
  select: (id: Game) => void;
  w: string[];
  now: Date;
  onDraw: (game: Game, after?: () => void) => void;
};
export function Lucky({ p, lang, game, select, w, now, onDraw }: LuckyProps) {
  const t = menuCopy(lang).luck;
  const [open, show] = useState(false);
  const g = games[game],
    c = chart(p);
  const day = localDay(now),
    copy = dailyCopy(lang);
  const seed = luckySeed(game, p.date, c, day, portraitSeed(p, c.rows));
  const count = gameCount(p.draws, game, day);
  const results = dailyGames(game, seed, count);
  const text = [
    g.name,
    ...results.map(({ main, bonus }, i) =>
      [
        String(i + 1) + ".",
        main.join(" · "),
        bonus.length ? g.ball + " " + bonus.join(" · ") : "",
      ]
        .join(" ")
        .trim(),
    ),
    t[8],
  ].join("\n");
  return (
    <>
      <View style={{ gap: 9, paddingTop: 9 }}>
        <Text style={{ letterSpacing: 2, color: champagne, fontSize: 12 }}>
          {new Intl.DateTimeFormat(lang, {
            year: "numeric",
            month: "long",
            day: "numeric",
          }).format(now)}{" "}
          · {w[36 + (c.id >> 1)]}
        </Text>
        <Text
          style={{
            fontFamily: serif,
            fontWeight: "700",
            fontSize: 29,
            color: ink,
          }}
        >
          {t[0]}
        </Text>
        <Label color="#A6AEBF" size={15}>
          {t[1]}
        </Label>
      </View>
      <View style={{ gap: 9 }}>
        <Label size={13} color="#A6AEBF">
          {t[7]}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => show(!open)}
          style={{
            paddingHorizontal: 18,
            paddingVertical: 15,
            backgroundColor: "#181B24",
            borderColor: "#2E3342",
            borderWidth: 1,
            borderRadius: 16,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Label bold>{g.name}</Label>
          <Label>{open ? "⌃" : "⌄"}</Label>
        </Pressable>
        {open && (
          <View
            style={{
              backgroundColor: "#151821",
              borderRadius: 16,
              paddingHorizontal: 15,
            }}
          >
            {(Object.keys(games) as Game[]).map((id) => (
              <Pressable
                key={id}
                accessibilityRole="button"
                onPress={() => {
                  select(id);
                  show(false);
                }}
                style={{ paddingVertical: 12 }}
              >
                <Label color={game === id ? champagne : ink}>
                  {game === id ? "✓  " : ""}
                  {games[id].name}
                </Label>
              </Pressable>
            ))}
          </View>
        )}
      </View>
      <Label size={13} color="#A6AEBF">
        {t[8]}
      </Label>
      <View
        style={{
          gap: 12,
          alignItems: "center",
          paddingVertical: 4,
          borderBottomColor: "#232734",
          borderBottomWidth: 1,
        }}
      >
        <Label color={champagne} size={13}>
          {g.count} × (1–{g.max})
          {g.extra
            ? "   +   " + g.ball + "  " + g.extra + " × (1–" + g.limit + ")"
            : ""}
        </Label>
        {results.map(({ main, bonus }, i) => (
          <View key={i} style={{ width: "100%", alignItems: "center", gap: 7 }}>
            <Balls count={g.count} values={main} />
            {!!g.extra && <Balls count={g.extra} bonus values={bonus} />}
          </View>
        ))}
        <Label color={champagne} size={14}>
          {count} / 5{count < 5 ? "   ·   " + copy.reset : ""}
        </Label>
      </View>
      {count < 5 ? (
        <Btn
          active
          title={copy.add.replace("{n}", String(count + 1))}
          on={() => onDraw(game)}
        />
      ) : (
        <Label bold>
          {copy.full} · {copy.reset}
        </Label>
      )}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Btn
            title={t[4]}
            on={() =>
              Clipboard.setStringAsync(text)
                .then((ok) => notice(ok ? t[5] : w[33]))
                .catch(() => notice(w[33]))
            }
          />
        </View>
        <View style={{ flex: 1 }}>
          <Btn
            title={t[6]}
            on={() => shareText(text).catch(() => notice(w[33]))}
          />
        </View>
      </View>
    </>
  );
}
