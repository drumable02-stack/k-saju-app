import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Btn, Label, notice, champagne, ink } from "./ui";
import { LineIcon, serif } from "./Artwork";
import {
  defaultGame,
  drawNumbers,
  games,
  luckySeed,
  type Game,
} from "./lottery";
import { localDay } from "./features";
import { chart } from "./chart";
import { shareText } from "./experience";
import type { Profile } from "./views";
import menu from "./menu.json";

export const menuCopy = (lang: string) => menu[lang as keyof typeof menu];

export function Settings({
  p,
  lang,
  edit,
  privacy,
}: {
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

export function Lucky({
  p,
  lang,
  region,
  w,
  now,
  onDraw,
}: {
  p: Profile;
  lang: string;
  region?: string;
  w: string[];
  now: Date;
  onDraw: (game: Game, seed: number) => void;
}) {
  const t = menuCopy(lang).luck;
  const [game, select] = useState(() => defaultGame(lang, region));
  const [open, show] = useState(false);
  const g = games[game],
    c = chart(p);
  const seed = luckySeed(game, p.date, c, localDay(now));
  const entry = p.draws?.[game];
  const result =
    entry?.seed === seed ? drawNumbers(game, seed, entry.round) : null;
  const text = result
    ? [
        g.name,
        result.main.join(" · "),
        result.bonus.length ? g.ball + " " + result.bonus.join(" · ") : "",
        t[8],
      ]
        .filter(Boolean)
        .join("\n")
    : "";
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
      <View
        style={{
          gap: 15,
          alignItems: "center",
          paddingVertical: 22,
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
        <Balls count={g.count} values={result?.main} />
        {!!g.extra && <Balls count={g.extra} bonus values={result?.bonus} />}
      </View>
      <Btn active title={result ? t[3] : t[2]} on={() => onDraw(game, seed)} />
      {result && (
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
      )}
      <Label size={13} color="#A6AEBF">
        {t[8]}
      </Label>
    </>
  );
}
