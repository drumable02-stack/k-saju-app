import { DeepDay, LoveLock, LoveReading } from "./DayCards";
import { dailyOpen, type DailyAccess } from "./daily";
import { localDay, menuIds, matchScore } from "./features";
import type { Draws } from "./lottery";
import { Film, PhotoControls, type PhotoProps } from "./Photo";
import { faceCopy } from "./localPhoto";
import { profiles } from "./editorial";
import {
  colors,
  PortraitCard,
  Reading,
  Bars,
  vocabulary,
  type Context,
} from "./experience";
import { Reels } from "./Reels";
import { balance, chemistry, compare, report } from "./insight";
import { library } from "./library";
import { appName } from "./words";
import { useRef, useState } from "react";
import { Image, View, Text, Pressable } from "react-native";
import { chart, icons, daily, yearStem, type Birth } from "./chart";
import { Card, Row, Btn, Label, Form, ink, notice } from "./ui";
import { png } from "./services";
export type Profile = Birth & {
  open: number[];
  key: string;
  daily?: DailyAccess;
  draws?: Draws;
};
type Props = Context & {
  p: Profile;
  w: string[];
  r: string[];
  now: Date;
  lang: string;
};
const animals = [
  "🐀",
  "🐂",
  "🐅",
  "🐇",
  "🐉",
  "🐍",
  "🐎",
  "🐑",
  "🐒",
  "🐓",
  "🐕",
  "🐖",
];
export function Today({ unlock, ...ctx }: Props & { unlock: () => void }) {
  const { p, w, r, now, lang } = ctx;
  const [offset, set] = useState(0);
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const id = chart(p).id,
    day = daily(now);
  const energy = (x: number) => ((x >> 1) - (id >> 1) + 5) % 5;
  const fmt = (d: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, options).format(d);
  return (
    <>
      <View
        style={{
          backgroundColor: "#151821",
          borderRadius: 26,
          padding: 26,
          gap: 12,
        }}
      >
        <Label color="#F5F2EA">
          {fmt(now, { month: "long", day: "numeric", weekday: "long" })}
        </Label>
        <Label size={46}>{icons[day]}</Label>
        <Label color="white" size={23} bold>
          {r[day].split(" · ")[0].split("・")[0]}
        </Label>
        <Label color="#F5F2EA" size={19}>
          {r[10 + energy(day)]}
        </Label>
      </View>
      <DeepDay ctx={ctx} unlock={unlock} />
      <Card>
        <Row>
          <Btn title="‹" on={() => set(offset - 1)} />
          <Label bold size={18}>
            {fmt(month, { year: "numeric", month: "long" })}
          </Label>
          <Btn title="›" on={() => set(offset + 1)} />
        </Row>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Array.from({ length: 7 }, (_, i) => (
            <Text
              key={i}
              style={{ width: "14.28%", textAlign: "center", color: "#A6AEBF" }}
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
              return (
                <View
                  key={i}
                  style={{
                    width: "14.28%",
                    alignItems: "center",
                    borderRadius: 12,
                    paddingVertical: 7,
                    backgroundColor:
                      n > 0 && energy(x) === 4 ? "#234743" : "transparent",
                  }}
                >
                  {n > 0 && (
                    <>
                      <Label
                        bold={offset === 0 && n === now.getDate()}
                        color={colors[x >> 1]}
                      >
                        {n}
                      </Label>
                      <Label size={15}>{icons[x]}</Label>
                    </>
                  )}
                </View>
              );
            },
          )}
        </View>
        <Label color="#67DBB1">
          ▣ {w[35]} · {w[36 + (((id >> 1) + 4) % 5)]}
        </Label>
      </Card>
    </>
  );
}
function Paragraph({ text }: { text: string }) {
  return (
    <Text style={{ fontSize: 17, lineHeight: 28, color: "#D5D8E1" }}>
      {text}
    </Text>
  );
}
export function Mine({
  lang,
  p,
  w,
  r,
  now,

  unlock,
  lock,
  controls,
  openFace,
  visit,
  pairMale,
}: Props & {
  controls: PhotoProps;
  openFace: () => void;
  unlock: (i: number) => void;
  lock: (busy: boolean) => void;
}) {
  const [tall, set] = useState(false);
  const ref = useRef<View>(null);
  const c = chart(p),
    y = now.getFullYear(),
    annual = yearStem(now);
  const copy = library[lang],
    titles = copy.headers;
  const ctx = { lang, p, w, r, now, visit, pairMale };
  const { ui, labels } = vocabulary(lang);
  const menu = [w[22], w[23], w[24], ui[8], ui[6], ui[7], ui[9], ui[10]];
  const day = localDay(now);
  const isOpen = (i: number) =>
    i === 1 ? dailyOpen(p.daily, "love", day) : p.open.includes(i);
  const [expanded, expand] = useState<number>();

  const exportCard = async (share: boolean) => {
    try {
      await png(ref, share, tall);
      if (!share) notice(w[34]);
    } catch {
      notice(w[33]);
    }
  };
  return (
    <>
      <PortraitCard ctx={ctx} mode="self" photo={controls.photo} />
      <Btn title={faceCopy(lang).ui[0] + "  ›"} on={openFace} />
      <Card>
        <PhotoControls {...controls} />
      </Card>
      <Card>
        <View
          ref={ref}
          collapsable={false}
          style={{
            aspectRatio: tall ? 9 / 16 : 1,
            width: "100%",
            backgroundColor: "#151821",
            padding: 18,
            justifyContent: "space-evenly",
            alignItems: "center",
            borderRadius: 18,
          }}
        >
          <Label color={ink} bold>
            ✦ {appName(lang)}
          </Label>
          {controls.photo?.enabled ? (
            <View style={{ height: tall ? "44%" : "34%", aspectRatio: 3 / 4 }}>
              <Image
                source={{ uri: controls.photo.uri }}
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  borderRadius: 18,
                }}
              />
              <Film axis={c.id >> 1} />
            </View>
          ) : (
            <Label size={tall ? 74 : 48}>{icons[c.id]}</Label>
          )}
          <Text
            adjustsFontSizeToFit
            numberOfLines={3}
            style={{
              fontSize: 21,
              textAlign: "center",
              fontWeight: "700",
              color: "#F5F2EA",
            }}
          >
            {profiles[lang][c.id >> 1][0]}
          </Text>
          <Row>
            {c.rows.map(({ id, branch }, i) => (
              <View style={{ alignItems: "center" }} key={i}>
                <Label size={13}>{w[41 + i]}</Label>
                <Label size={18}>
                  {icons[id]}
                  {animals[branch]}
                </Label>
              </View>
            ))}
          </Row>
        </View>
        <Row>
          {[false, true].map((v, i) => (
            <Btn
              key={i}
              active={tall === v}
              title={w[30 + i]}
              on={() => set(v)}
            />
          ))}
        </Row>
        <Row>
          <Btn title={w[28]} active on={() => exportCard(true)} />
          <Btn title={w[29]} on={() => exportCard(false)} />
        </Row>
        {p.unknown && <Label>{w[6]}</Label>}
      </Card>
      <Card>
        <Label bold size={21}>
          {ui[0]}
        </Label>
        <Bars
          labels={labels}
          values={c.counts.map((v) => +((50 * v) / c.rows.length).toFixed(1))}
        />
        {balance(c.counts).map((ids, i) => (
          <View key={i} style={{ gap: 8 }}>
            <Label bold>{titles[i]}</Label>
            <Row>
              {ids.map((n) => (
                <View
                  key={n}
                  style={{
                    backgroundColor: colors[n],
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    borderRadius: 18,
                  }}
                >
                  <Label color="#0E1015">{labels[n]}</Label>
                </View>
              ))}
            </Row>
          </View>
        ))}
      </Card>
      {menuIds.map((i, order) => (
        <Card key={i}>
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              alignItems: "center",
              paddingVertical: 6,
            }}
          >
            <View style={{ flex: 1 }}>
              <Label bold size={21}>
                {order + 3} · {menu[i]}
              </Label>
            </View>
            {expanded === i && isOpen(i) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={ui[34]}
                hitSlop={8}
                onPress={() => expand(undefined)}
              >
                <Label size={24} color="#A6AEBF">
                  ×
                </Label>
              </Pressable>
            )}
          </View>
          {i === 1 && !isOpen(i) ? (
            <LoveLock
              lang={lang}
              on={() => {
                expand(i);
                unlock(i);
              }}
            />
          ) : !isOpen(i) ? (
            <Btn
              title={"▷  " + w[26]}
              on={() => {
                expand(i);
                unlock(i);
              }}
            />
          ) : (
            <>
              {expanded !== i && (
                <Btn title={"+ " + menu[i]} on={() => expand(i)} />
              )}
              {expanded === i && (
                <>
                  {i === 1 && <LoveReading ctx={ctx} />}
                  {(i === 1 || i === 2) && (
                    <PortraitCard
                      ctx={ctx}

                      mode={i === 1 ? "love" : "career"}
                    />
                  )}
                  {i < 4 &&
                    report(c, i, copy, r, annual, y)
                      .slice(0, i === 3 ? 3 : 4)
                      .map((section, k) => (
                        <View
                          key={k}
                          style={{
                            gap: 9,
                            paddingTop: 10,
                            borderTopWidth: 1,
                            borderColor: "#232734",
                          }}
                        >
                          <Label bold color={ink} size={18}>
                            {k + 1} · {section.title}
                          </Label>
                          {section.phase && <Label bold>{section.phase}</Label>}
                          {k === 0 && i === 3 && (
                            <Label bold>
                              {y} · {section.focus}
                              {profiles[lang][annual >> 1][0]}
                            </Label>
                          )}

                          <Label bold size={19}>
                            {section.lead}
                          </Label>
                          <Paragraph text={section.body} />
                        </View>
                      ))}
                  {i === 6 && (
                    <>
                      <Label bold size={19}>
                        {copy.headers[9]}
                      </Label>
                      <Paragraph
                        text={report(c, 3, copy, r, annual, y)[3].body}
                      />
                    </>
                  )}
                  {i >= 3 && <Reading ctx={ctx} id={i} />}
                </>
              )}
            </>
          )}
        </Card>
      ))}
      <Reels key={day} ctx={ctx} lock={lock} />
    </>
  );
}
export function Match({
  lang,
  p,
  w,
  watch,
}: Props & { watch: (done: () => void) => void }) {
  const [other, set] = useState<Birth>();
  const [mode, setMode] = useState(0);
  const { ui } = vocabulary(lang);
  if (!other)
    return (
      <>
        <Row>
          {ui.slice(11, 14).map((title, i) => (
            <Btn
              key={i}
              title={title}
              active={mode === i}
              on={() => setMode(i)}
            />
          ))}
        </Row>
        <Label bold size={22}>
          {w[27]}
        </Label>
        <Form w={w} title={"▷  " + w[26]} submit={(b) => watch(() => set(b))} />
      </>
    );
  const a = chart(p),
    b = chart(other);
  const { total, scores, lines, summary, best, risk } = chemistry(
    a,
    b,
    library[lang],
    matchScore(compare(a, b).scores, mode),
  );
  const copy = library[lang],
    t = copy.headers;
  return (
    <>
      <Card>
        <Label bold>
          {ui[11 + mode]} · {t[10]}
        </Label>
        <Label>{ui[43 + mode]}</Label>
        <Label bold size={36} color={ink}>
          {total} / 100
        </Label>
        <Label>
          {p.name} · {profiles[lang][a.id >> 1][0]}
        </Label>
        <Label>
          {other.name} · {profiles[lang][b.id >> 1][0]}
        </Label>
        <Paragraph text={summary} />
      </Card>
      <Card>
        {scores.map((score, i) => (
          <View key={i} style={{ gap: 7 }}>
            <Label bold>
              {t[11 + i]} · {score}/100
            </Label>
            <View
              style={{ height: 9, backgroundColor: "#232734", borderRadius: 9 }}
            >
              <View
                style={{
                  width: `${score}%`,
                  height: 9,
                  borderRadius: 9,
                  backgroundColor: colors[i],
                }}
              />
            </View>
          </View>
        ))}
      </Card>
      {(mode === 0
        ? lines
        : mode === 1
          ? vocabulary(lang).friends
          : vocabulary(lang).work
      ).map((line, i) => (
        <Card key={i}>
          <Label bold size={20}>
            {t[15 + i]}
          </Label>
          {i < 2 && (
            <Label color={ink} bold>
              {t[11 + (i ? risk : best)]}
            </Label>
          )}
          <Paragraph text={line} />
        </Card>
      ))}
      <Btn title={w[49]} on={() => set(undefined)} />
    </>
  );
}
