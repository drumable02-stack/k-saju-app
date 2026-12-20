import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Film } from "./Photo";
import type { Photo } from "./localPhoto";
import { Glow, serif } from "./Artwork";
import { profiles } from "./editorial";
import { useState, useEffect, useRef } from "react";
import { portraitPair } from "./profile";
import {
  Text,
  useWindowDimensions,
  Modal,
  Pressable,
  View,
  Image,
  Share,
  Platform,
} from "react-native";
import { Btn, Card, Label, Row, champagne, ink, notice } from "./ui";
import { portraitVariants } from "./portraits";
import type { Profile } from "./views";
import { chart, months, daily, stem } from "./chart";
import { balance } from "./insight";
import { library } from "./library";
import {
  demo,
  displayName,
  friendLink,
  localDay,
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
export const colors = ["#67DBB1", "#FF897D", "#DDA78B", "#C0CBE6", "#77BBFF"];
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
    age = portraitAge(Number(p.date.slice(0, 4)), props.now.getFullYear()),
    mate = partnerStem(c.id, c.counts);
  const { portrait, partner } = portraitPair(
    p,
    c.rows,
    age,
    mate,
    pairMale,
    portraitVariants[age],
    localDay(props.now),
  );
  const [strong, weak] = balance(c.counts);
  return {
    ...vocabulary(lang),
    c,
    mate,
    strong: strong[0],
    weak: weak[0],
    portrait,
    partner,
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
            style={{ height: 9, borderRadius: 8, backgroundColor: "#232734" }}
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
export async function shareText(message: string) {
  if (Platform.OS === "web") {
    if (navigator.share) await navigator.share({ text: message });
    else window.prompt("K-Saju", message);
  } else await Share.share({ message });
}
export function PortraitCard({
  ctx,
  mode,
  photo,
}: {
  photo?: Photo;
  ctx: Context;
  mode: "self" | "love" | "career";
}) {
  const ref = useRef<View>(null);
  const insets = useSafeAreaInsets();
  const [zoom, preview] = useState<number>();
  const { width, height } = useWindowDimensions();
  const { c, ui, mate, settings, roles, portrait, partner } = visual(ctx);
  const { p, w, lang } = ctx;
  const duo = mode === "love",
    work = mode === "career";
  const axis = work ? c.rows[1].id >> 1 : c.id >> 1;
  const [title, subtitle] = profiles[lang][axis];
  const elements = library[lang].elements;
  const photoWidth = Math.min(width * 0.625, Math.max(192, height * 0.3), 300);
  const own = mode === "self" && photo?.enabled;
  const assets = duo
    ? [portrait, partner]
    : [own ? { uri: photo.uri } : portrait];
  const name = displayName(p);
  const type = elements[axis].toUpperCase();
  const heading = work ? roles[axis] : title;
  return (
    <View>
      <View
        ref={ref}
        collapsable={false}
        style={{
          backgroundColor: "#0E1015",
          paddingTop: duo ? 6 : 32,
          paddingBottom: duo ? 22 : 26,
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: duo ? "100%" : photoWidth,
            flexDirection: "row",
            gap: 14,
          }}
        >
          <Glow cool={own && axis >= 3} />
          {assets.map((src, i) => (
            <View key={i} style={{ flex: 1, gap: 13, alignItems: "center" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={duo ? w[54 + i] : ui[work ? 2 : 1]}
                onPress={() => preview(i)}
                style={{ width: "100%", aspectRatio: duo ? 0.7 : 0.65 }}
              >
                <Image
                  source={src}
                  resizeMode="cover"
                  style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    borderRadius: 18,
                  }}
                />
                {own && <Film axis={axis} />}
              </Pressable>
              {duo && (
                <>
                  <Text
                    style={{
                      textAlign: "center",
                      color: ink,
                      fontWeight: "600",
                      fontSize: 16,
                    }}
                  >
                    {w[54 + i]}
                  </Text>
                  <Text
                    style={{
                      marginTop: -7,
                      textAlign: "center",
                      color: champagne,
                      fontSize: 12,
                      letterSpacing: 1.5,
                    }}
                  >
                    {elements[i ? mate >> 1 : axis].toUpperCase()}
                  </Text>
                </>
              )}
            </View>
          ))}
        </View>
        {!duo && (
          <>
            <Text
              style={{
                color: champagne,
                fontSize: 13,
                letterSpacing: 1.65,
                fontWeight: "500",
                textAlign: "center",
                marginTop: 25,
              }}
            >
              {type} · {p.date.slice(0, 4)}
              {name && name !== p.date ? "   /   " + name : ""}
            </Text>
            <Text
              style={{
                fontFamily: serif,
                fontSize: lang === "ko" ? Math.min(28, width * 0.072) : 32,
                letterSpacing: -0.8,
                fontWeight: "700",
                color: "#FAFAFA",
                textAlign: "center",
                lineHeight: 39,
                marginTop: 10,
              }}
            >
              {heading}
            </Text>
            <Text
              style={{
                color: "#A6AEBF",
                textAlign: "center",
                fontSize: 16,
                lineHeight: 24,
                marginTop: 10,
                maxWidth: lang === "ko" ? 276 : 390,
              }}
            >
              {work ? settings[axis] : subtitle}
            </Text>
          </>
        )}
      </View>
      <Modal
        animationType="fade"
        visible={zoom !== undefined}
        onRequestClose={() => preview(undefined)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#0E1015",
            padding: 20,
            paddingTop: 54,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
            gap: 12,
          }}
        >
          <Image
            style={{ flex: 1, width: "100%" }}
            resizeMode="contain"
            source={assets[zoom ?? 0]}
          />
          <Btn active title={w[57]} on={() => preview(undefined)} />
        </View>
      </Modal>
      <View
        style={{
          flexDirection: "row",
          gap: 16,
          borderTopWidth: 1,
          borderColor: "#232734",
          paddingTop: 24,
          paddingBottom: duo ? 16 : 52,
        }}
      >
        <View style={{ flex: 1 }}>
          <Btn
            active
            title={w[28]}
            on={() => png(ref, true, false, true).catch(() => notice(w[33]))}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Btn
            title={w[29]}
            on={() =>
              png(ref, false, false, true)
                .then(() => notice(w[34]))
                .catch(() => notice(w[33]))
            }
          />
        </View>
      </View>
      {duo && (
        <Btn
          title={ui[4]}
          on={() =>
            shareText(
              ui[36].replace("{e}", elements[mate >> 1]) +
                "\n" +
                friendLink(p, c.id),
            ).catch(() => notice(w[33]))
          }
        />
      )}
    </View>
  );
}
export function Reading({ ctx, id }: { ctx: Context; id: number }) {
  const { now, w, lang } = ctx;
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
              backgroundColor: now.getMonth() === i ? "#2E3342" : "#151821",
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
              {labels[s >> 1]}
            </Label>
            <Label>{flow[s >> 1]}</Label>
            <Label color={ink}>{missions[((s >> 1) + weak) % 5]}</Label>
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
                backgroundColor: current ? "#2E3342" : "#151821",
              }}
            >
              <Label bold color={current ? ink : "#F5F2EA"}>
                {current ? "● " : ""}
                {x.age}–{x.age + 9} {w[48]} · {copy.themes[s >> 1]}
              </Label>
              <Label>{profiles[lang][s >> 1][1]}</Label>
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
      <Label color={ink}>
        {labels[c.id >> 1]} + {labels[friend.id >> 1]}
      </Label>
      {row.map((s, i) => (
        <Label key={i}>{s}</Label>
      ))}
      <Btn title={ui[34]} on={close} />
    </Card>
  );
}
