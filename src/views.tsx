import { balance, compare, report } from "./insight";
import { library } from "./library";
import { appName } from "./words";
import { useRef, useState } from "react";
import { View, Text } from "react-native";
import { chart, icons, stem, daily, yearStem, type Birth } from "./chart";
import { Card, Row, Btn, Label, Form, Toggle, blue, notice } from "./ui";
import { png } from "./services";
export type Profile = Birth & { open: number[]; key: string };
type Props = {
  p: Profile;
  w: string[];
  r: string[];
  now: Date;
  lang: string;
  details: boolean;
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
const colors = ["#147456", "#C54435", "#946319", "#53647B", "#2367D9"];
export function Today({ p, w, r, now, lang }: Props) {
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
          backgroundColor: "#183F78",
          borderRadius: 26,
          padding: 26,
          gap: 12,
        }}
      >
        <Label color="#C1DAFF">
          {fmt(now, { month: "long", day: "numeric", weekday: "long" })}
        </Label>
        <Label size={46}>{icons[day]}</Label>
        <Label color="white" size={23} bold>
          {r[day].split(" · ")[0].split("・")[0]}
        </Label>
        <Label color="#EFF6FF" size={19}>
          {r[10 + energy(day)]}
        </Label>
      </View>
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
              style={{ width: "14.28%", textAlign: "center", color: "#68768A" }}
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
                      n > 0 && energy(x) === 4 ? "#DEF7EF" : "transparent",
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
        <Label color="#147456">
          ▣ {w[35]} · {w[36 + (((id >> 1) + 4) % 5)]}
        </Label>
      </Card>
    </>
  );
}
export function Mine({
  lang,
  p,
  w,
  r,
  now,
  details,
  toggle,
  unlock,
}: Props & { toggle: () => void; unlock: (i: number) => void }) {
  const [tall, set] = useState(false);
  const ref = useRef<View>(null);
  const c = chart(p),
    y = now.getFullYear(),
    annual = yearStem(now);
  const copy = library[lang],
    titles = copy[0];
  const age = y - c.birthYear;
  const next = c.cycles.find((x) => x.age > age);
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
      <Card>
        <Toggle title={w[16]} value={details} on={toggle} />
        <View
          ref={ref}
          collapsable={false}
          style={{
            aspectRatio: tall ? 9 / 16 : 1,
            width: "100%",
            backgroundColor: "#E5F1FF",
            padding: 18,
            justifyContent: "space-evenly",
            alignItems: "center",
            borderRadius: 18,
          }}
        >
          <Label color={blue} bold>
            ✦ {appName(lang)}
          </Label>
          <Label size={tall ? 74 : 48}>{icons[c.id]}</Label>
          <Text
            adjustsFontSizeToFit
            numberOfLines={3}
            style={{
              fontSize: 21,
              textAlign: "center",
              fontWeight: "700",
              color: "#153F74",
            }}
          >
            {r[c.id]}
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
        {details && (
          <>
            {c.rows.map((x, i) => (
              <Row key={i}>
                <Label>{w[41 + i]}</Label>
                <Label bold size={20}>
                  {x.han}
                </Label>
                <Label>{x.gods}</Label>
              </Row>
            ))}
            {c.counts.map((n, i) => (
              <View key={i}>
                <Label color={colors[i]}>
                  {w[36 + i]} {+((50 * n) / c.rows.length).toFixed(1)}%
                </Label>
                <View
                  style={{
                    backgroundColor: colors[i],
                    height: 5,
                    borderRadius: 4,
                    width: `${(50 * n) / c.rows.length}%`,
                  }}
                />
              </View>
            ))}
          </>
        )}
      </Card>
      <Card>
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
                  <Label color="white">{w[36 + n]}</Label>
                </View>
              ))}
            </Row>
          </View>
        ))}
      </Card>
      {[0, 1, 2, 3].map((i) => (
        <Card key={i}>
          <Label bold size={20}>
            {w[22 + i]}
          </Label>
          {!p.open.includes(i) ? (
            <Btn title={"▷  " + w[26]} on={() => unlock(i)} />
          ) : (
            <>
              {report(c, i, copy, r, annual).map((section, k) => (
                <View
                  key={k}
                  style={{
                    gap: 9,
                    paddingTop: 10,
                    borderTopWidth: 1,
                    borderColor: "#EAF0F6",
                  }}
                >
                  <Label bold color={blue} size={18}>
                    {k + 1} · {section.title}
                  </Label>
                  {section.phase && <Label bold>{section.phase}</Label>}
                  {k === 0 && i === 3 && (
                    <Label bold>
                      {y} · {section.focus} {icons[annual]} {section.theme}
                    </Label>
                  )}
                  {k === 3 && i !== 3 && <Label bold>{section.focus}</Label>}
                  <Label bold>
                    {k === 0
                      ? icons[c.id]
                      : k === 1
                        ? animals[c.rows[2].branch]
                        : ""}{" "}
                    {section.lead}
                  </Label>
                  <Label size={17}>{section.body}</Label>
                  {k === 3 && i === 3 && next && (
                    <Label color={blue}>
                      → {next.age} {w[48]} ·{" "}
                      {copy[9][15 + (stem(next.korean) >> 1)]} ·{" "}
                      {r[stem(next.korean)]}
                    </Label>
                  )}
                </View>
              ))}
              {i === 3 &&
                c.cycles.map((x) => (
                  <Label key={x.age} bold={age >= x.age && age < x.age + 10}>
                    {x.age}–{x.age + 9} {w[48]} {icons[stem(x.korean)]}{" "}
                    {copy[9][15 + (stem(x.korean) >> 1)]}
                  </Label>
                ))}
            </>
          )}
        </Card>
      ))}
    </>
  );
}
export function Match({
  lang,
  p,
  w,
  r,
  watch,
}: Props & { watch: (done: () => void) => void }) {
  const [other, set] = useState<Birth>();
  if (!other)
    return (
      <>
        <Label bold size={22}>
          {w[27]}
        </Label>
        <Form w={w} title={"▷  " + w[26]} submit={(b) => watch(() => set(b))} />
      </>
    );
  const a = chart(p),
    b = chart(other);
  const { total, scores, lines, best, risk } = compare(a, b);
  const copy = library[lang],
    t = copy[0];
  return (
    <>
      <Card>
        <Label bold>{t[10]}</Label>
        <Label bold size={36} color={blue}>
          {total} / 100
        </Label>
        <Label>
          {p.name} · {r[a.id]}
        </Label>
        <Label>
          {other.name} · {r[b.id]}
        </Label>
      </Card>
      <Card>
        {scores.map((score, i) => (
          <View key={i} style={{ gap: 7 }}>
            <Label bold>
              {t[11 + i]} · {score}/100
            </Label>
            <View
              style={{ height: 9, backgroundColor: "#EAF0F6", borderRadius: 9 }}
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
      {lines.map((idx, i) => (
        <Card key={i}>
          <Label bold size={20}>
            {t[15 + i]}
          </Label>
          {i < 2 && (
            <Label color={blue} bold>
              {t[11 + (i ? risk : best)]}
            </Label>
          )}
          <Label size={17}>{copy[8][idx]}</Label>
          {i === 0 && (
            <>
              <Label>
                {p.name} · {copy[1][a.rows[2].branch]}
              </Label>
              <Label>
                {other.name} · {copy[1][b.rows[2].branch]}
              </Label>
            </>
          )}
          {i === 1 && (
            <>
              <Label>
                {p.name} · {copy[2][balance(a.counts)[0][0]]}
              </Label>
              <Label>
                {other.name} · {copy[2][balance(b.counts)[0][0]]}
              </Label>
            </>
          )}
          {i === 2 && (
            <>
              <Label>
                {p.name} · {copy[3][balance(a.counts)[1][0]]}
              </Label>
              <Label>
                {other.name} · {copy[3][balance(b.counts)[1][0]]}
              </Label>
            </>
          )}
        </Card>
      ))}
      <Btn title={w[49]} on={() => set(undefined)} />
    </>
  );
}
