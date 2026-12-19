import { useState, useEffect, useRef } from "react";
import { View, Image, Share, Platform } from "react-native";
import { Btn, Card, Label, Row, blue, notice } from "./ui";
import { portraits } from "./portraits";
import type { Profile } from "./views";
import { chart, months, daily, stem, icons } from "./chart";
import { balance } from "./insight";
import { library } from "./library";
import {
  demo,
  displayName,
  friendLink,
  partnerStem,
  portraitAge,
  relation,
  type Visit,
  type CommunitySource,
} from "./features";
import extra from "./extra.json";
import { png } from "./services";

export type Context = {
  p: Profile;
  lang: string;
  now: Date;
  r: string[];
  w: string[];
  pairMale: boolean;
  visit: Visit;
};
export const colors = ["#187758", "#BE4435", "#956113", "#435878", "#255FC7"];
export function vocabulary(lang: string) {
  const d = extra[lang as keyof typeof extra],
    names = library[lang].elements;
  const labels = ["ko", "ja", "zh"].includes(lang)
    ? names
    : names.map((name, i) => name + " · " + d.keywords[i]);
  return { ...d, labels };
}
export function visual(props: Context) {
  const { p, lang, pairMale } = props,
    c = chart(p),
    group = portraits[portraitAge(Number(p.date.slice(0, 4)))],
    mate = partnerStem(c.id, c.counts);
  const [strong, weak] = balance(c.counts);
  return {
    ...vocabulary(lang),
    c,
    mate,
    strong: strong[0],
    weak: weak[0],
    portrait: group[c.id >> 1][+p.male],
    partner: group[mate >> 1][+pairMale],
  };
}
export function Bars({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  return (
    <>
      {values.map((v, i) => (
        <View key={i} style={{ gap: 5 }}>
          <Label size={15} color={colors[i]} bold>
            {labels[i]} · {v}%
          </Label>
          <View
            style={{ height: 9, borderRadius: 8, backgroundColor: "#EDF1F6" }}
          >
            <View
              style={{
                width: `${v}%`,
                height: 9,
                borderRadius: 8,
                backgroundColor: colors[i],
              }}
            />
          </View>
        </View>
      ))}
    </>
  );
}
async function shareText(message: string) {
  if (Platform.OS === "web") {
    if (navigator.share) await navigator.share({ text: message });
    else window.prompt("K-Saju", message);
  } else await Share.share({ message });
}
export function PortraitCard({
  ctx,
  mode,
  badge,
}: {
  ctx: Context;
  mode: "self" | "love" | "career";
  badge: string;
}) {
  const ref = useRef<View>(null);
  const { c, ui, mate, labels, settings, keywords, roles, portrait, partner } =
    visual(ctx);
  const { r, p, w } = ctx;
  const duo = mode === "love",
    work = mode === "career";
  const axis = work ? c.rows[1].id >> 1 : c.id >> 1;
  const title = ui[duo ? 3 : work ? 2 : 1];
  const assets = duo ? [portrait, partner] : [portrait];
  return (
    <View style={{ gap: 12 }}>
      <View
        ref={ref}
        collapsable={false}
        style={{
          backgroundColor: colors[axis],
          shadowColor: colors[axis],
          shadowOpacity: 0.44,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 7,
          borderRadius: 22,
          padding: 10,
          gap: 8,
        }}
      >
        <Label color="white" size={14} bold>
          ✦ K-Saju · {title}
        </Label>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {assets.map((src, i) => (
            <View key={i} style={{ flex: 1 }}>
              <Image
                source={src}
                style={{ width: "100%", aspectRatio: 3 / 4, borderRadius: 16 }}
                resizeMode="cover"
              />
              {!work && !duo && (
                <View
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    backgroundColor: "white",
                    borderColor: colors[axis],
                    borderWidth: 3,
                    padding: 6,
                    borderRadius: 40,
                  }}
                >
                  <Label size={25}>{badge}</Label>
                </View>
              )}
              <View
                style={{
                  position: "absolute",
                  bottom: 6,
                  left: 6,
                  right: 6,
                  borderRadius: 12,
                  backgroundColor: "#081528CF",
                  padding: 9,
                }}
              >
                <Label color="white" bold size={duo ? 13 : 16}>
                  {work
                    ? keywords[axis] + " · " + roles[axis]
                    : i
                      ? icons[mate] + " " + labels[mate >> 1]
                      : (duo ? badge : icons[c.id]) + " " + displayName(p)}
                </Label>
                {work && (
                  <Label color="white" size={14}>
                    {settings[axis]}
                  </Label>
                )}
              </View>
            </View>
          ))}
        </View>
        <Label color="white" size={15}>
          {duo
            ? labels[axis] + " × " + labels[mate >> 1]
            : work
              ? labels[axis]
              : r[c.id]}
        </Label>
      </View>
      <Row>
        <Btn
          title={w[28]}
          on={() => png(ref, true, false, true).catch(() => notice(w[33]))}
        />
        {duo && (
          <Btn
            title={ui[4]}
            on={() =>
              shareText(
                ui[36].replace("{e}", labels[mate >> 1]) +
                  "\n" +
                  friendLink(p, c.id),
              ).catch(() => notice(w[33]))
            }
          />
        )}
      </Row>
    </View>
  );
}
export function Reading({ ctx, id }: { ctx: Context; id: number }) {
  const { now, w, lang, r } = ctx;
  const { ui, c, strong, weak, labels, missions, luck, flow, risks, allies } =
    visual(ctx);
  const copy = library[lang],
    year = now.getFullYear(),
    age = year - c.birthYear;
  const day = daily(now);
  const target = (weak + (day >> 1)) % 5;
  if (id === 3)
    return (
      <>
        {months(year).map((s, i) => (
          <View
            key={i}
            style={{
              backgroundColor: now.getMonth() === i ? "#EAF3FF" : "#F6F8FA",
              borderRadius: 15,
              padding: 14,
              gap: 6,
            }}
          >
            <Label bold>
              {new Intl.DateTimeFormat(lang, {
                month: "long",
                year: "numeric",
              }).format(new Date(year, i, 15))}{" "}
              {icons[s]} {labels[s >> 1]}
            </Label>
            <Label>{flow[s >> 1]}</Label>
            <Label color={blue}>{missions[((s >> 1) + weak) % 5]}</Label>
          </View>
        ))}
      </>
    );
  if (id === 4)
    return (
      <>
        <Label bold>
          {copy.headers[0]} · {labels[strong]}
        </Label>
        <Label>{vocabulary(lang).rest[strong]}</Label>
        <Label bold>
          {copy.headers[1]} · {labels[weak]}
        </Label>
        <Label>{missions[weak]}</Label>
        <Label size={14}>{ui[38]}</Label>
      </>
    );
  if (id === 5)
    return (
      <>
        <Label bold>
          {ui[32]} · {labels[weak]}
        </Label>
        <Label>{allies[weak]}</Label>
        <Label bold>
          {ui[33]} · {labels[strong]}
        </Label>
        <Label>{risks[strong]}</Label>
      </>
    );
  if (id === 6)
    return (
      <>
        {c.cycles.map((x) => {
          const s = stem(x.korean),
            current = age >= x.age && age < x.age + 10;
          return (
            <View
              key={x.age}
              style={{
                borderLeftWidth: 5,
                borderColor: colors[s >> 1],
                padding: 12,
                gap: 6,
                backgroundColor: current ? "#EAF3FF" : "#F7F9FC",
              }}
            >
              <Label bold color={current ? blue : "#21334B"}>
                {current ? "● " : ""}
                {x.age}–{x.age + 9} {w[48]} · {icons[s]} {copy.themes[s >> 1]}
              </Label>
              <Label>{r[s]}</Label>
              <Label>{flow[s >> 1]}</Label>
            </View>
          );
        })}
      </>
    );
  return (
    <>
      <Label bold color={colors[target]} size={21}>
        {luck[target]} · {1 + ((day + c.id + weak) % 9)}
      </Label>
      <Label bold>{ui[31]}</Label>
      <Label>{missions[target]}</Label>
    </>
  );
}

export function Community({
  ctx,
  source = demo,
  vote,
}: {
  ctx: Context;
  source?: CommunitySource;
  vote: (i: number) => void;
}) {
  const { lang, visit, p, w } = ctx;
  const { ui, poll, labels } = vocabulary(lang);
  const [values, set] = useState<number[][]>([]);
  useEffect(() => {
    let live = true;
    Promise.all([source.poll(visit.day, visit.vote), source.world(visit.day)])
      .then((res) => {
        if (live) set(res);
      })
      .catch(() => notice(w[33]));
    return () => {
      live = false;
    };
  }, [source, visit.day, visit.vote, w]);
  return (
    <>
      <Card>
        <Label bold size={20}>
          {ui[25]}
        </Label>
        <Label>{poll[visit.day % 3]}</Label>
        <Row>
          {[0, 1].map((i) => (
            <Btn
              key={i}
              title={poll[3 + i]}
              active={visit.vote === i}
              on={() => vote(i)}
            />
          ))}
        </Row>
        {values[0] && <Bars values={values[0]} labels={poll.slice(3)} />}
        <Label size={13}>{ui[27]}</Label>
      </Card>
      <Card>
        <Label bold size={20}>
          {ui[26]}
        </Label>
        <Label size={13}>{ui[27]}</Label>
        {values[1] && <Bars values={values[1]} labels={labels} />}
        <Btn
          active
          title={ui[28]}
          on={() =>
            shareText(friendLink(p, chart(p).id)).catch(() => notice(w[33]))
          }
        />
        <Label size={13}>{ui[29]}</Label>
      </Card>
    </>
  );
}

export function Friend({
  ctx,
  friend,
  close,
}: {
  ctx: Context;
  friend: { name: string; id: number };
  close: () => void;
}) {
  const { ui, labels, c } = visual(ctx);
  const row = library[ctx.lang].pairs[relation(c.id, friend.id)];
  return (
    <Card>
      <Label bold size={20}>
        {ui[30]}
      </Label>
      <Label bold>
        {displayName(ctx.p)} × {friend.name}
      </Label>
      <Label color={blue}>
        {labels[c.id >> 1]} + {labels[friend.id >> 1]}
      </Label>
      {row.map((s, i) => (
        <Label key={i}>{s}</Label>
      ))}
      <Btn title={ui[34]} on={close} />
    </Card>
  );
}
