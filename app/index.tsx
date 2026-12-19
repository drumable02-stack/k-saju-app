import { attend, localDay, invitation, type Visit } from "../src/features";
import { Friend, Community, vocabulary } from "../src/experience";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  AppState,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { appName, languages, names, words, readings } from "../src/words";
import { Banner, remind, reward } from "../src/services";
import { validTime } from "../src/chart";
import {
  Card,
  Label,
  Row,
  Btn,
  Field,
  Toggle,
  Form,
  blue,
  notice,
} from "../src/ui";
import { Today, Mine, Match, type Profile } from "../src/views";
const defaults = {
  profiles: [] as Profile[],
  current: "",
  details: false,
  language: "",
  alarm: "",
  pairMale: false,
  visit: undefined as Visit | undefined,
};
const storage = "saju.v1";
export default function App() {
  const [data, set] = useState(defaults);
  const [ready, load] = useState(false);
  const [tab, go] = useState(0);
  const [adding, add] = useState(false);
  const [now, date] = useState(new Date());
  const [time, edit] = useState("08:00");
  const [busy, wait] = useState(false);
  const [deleting, remove] = useState("");
  useEffect(() => {
    AsyncStorage.getItem(storage)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw);
          set({ ...defaults, ...saved });
          edit(saved.alarm || "08:00");
        }
        load(true);
      })
      .catch(() => notice("Storage unavailable"));
    const update = () => date(new Date());
    const sub = AppState.addEventListener("change", update);
    const id = setInterval(update, 30000);
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  const index = languages.indexOf(
    data.language || getLocales()[0]?.languageCode || "en",
  );
  const l = index < 0 ? 1 : index,
    w = words[l],
    lang = languages[l];
  useEffect(() => {
    if (typeof document !== "undefined") document.title = appName(lang);
  }, [lang]);
  function save(changes: Partial<typeof defaults>) {
    set((old) => ({ ...old, ...changes }));
  }
  const p =
    data.profiles.find((x) => x.key === data.current) || data.profiles[0];
  const router = useRouter();
  const query = useLocalSearchParams();
  const friend = invitation(query.friend, query.stem);
  const day = localDay(now);
  const visit = attend(data.visit, day);
  const { ui } = vocabulary(lang);
  useEffect(() => {
    if (!ready || !p || data.visit?.day === day) return;
    set((old) => ({ ...old, visit: attend(old.visit, day) }));
  }, [ready, p, day, data.visit?.day]);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(storage, JSON.stringify(data)).catch(() =>
        notice(w[33]),
      );
  }, [ready, data, w]);
  const props = {
    p,
    pairMale: data.pairMale,
    visit,
    w,
    lang,
    now,
    r: readings[l],
    details: data.details,
  };
  const toggle = () => save({ details: !data.details });
  async function watch(done: () => void) {
    if (busy) return;
    wait(true);
    try {
      if (await reward()) done();
    } catch {
      notice(w[33]);
    } finally {
      wait(false);
    }
  }
  async function schedule(alarm: string) {
    if (alarm && !validTime(alarm)) return notice(w[32]);
    wait(true);
    try {
      await remind(alarm, appName(lang), w[0] + " · " + w[1]);
      save({ alarm });
      notice(w[34]);
    } catch {
      notice(w[33]);
    } finally {
      wait(false);
    }
  }
  const language = (
    <Card>
      <Label bold>{w[18]}</Label>
      <Row>
        {["", ...languages].map((code, i) => (
          <Btn
            key={code}
            active={code === data.language}
            title={i ? names[i - 1] : w[19]}
            on={() => save({ language: code })}
          />
        ))}
      </Row>
    </Card>
  );
  if (!ready) return <ActivityIndicator />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F2F4F6" }}>
      <View style={{ flex: 1 }} pointerEvents={busy ? "none" : "auto"}>
        <ScrollView
          key={
            String(adding) + tab + p?.key + (friend?.name ?? "") + friend?.id
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            maxWidth: 580,
            width: "100%",
            alignSelf: "center",
            padding: 18,
            paddingBottom: 40,
            gap: 16,
          }}
        >
          <Label color={blue} bold size={14}>
            ✦ {appName(lang)}
          </Label>
          <Label bold size={31}>
            {!p || adding
              ? w[14]
              : (tab === 3 ? "" : [1, 2, 11][tab] + " · ") + w[tab]}
          </Label>
          {!p || adding ? (
            <>
              {p && <Btn title={w[50]} on={() => add(false)} />}
              <Form
                w={w}
                title={w[13]}
                submit={(b) => {
                  const key = String(Date.now());
                  save({
                    profiles: [...data.profiles, { ...b, key, open: [] }],
                    current: key,
                  });
                  add(false);
                  go(0);
                }}
              />
              {language}
            </>
          ) : (
            <>
              {friend && (
                <Friend
                  ctx={props}
                  friend={friend}
                  close={() => router.replace("/")}
                />
              )}
              {tab !== 3 && (
                <Pressable onPress={() => go(3)}>
                  <Label color="#4D637C">
                    {p.name} · {p.date} ›
                  </Label>
                </Pressable>
              )}
              {tab === 0 ? (
                <>
                  <Label color={blue} bold>
                    ✦ {ui[23]} · {visit.streak} {ui[24]}
                  </Label>
                  <Today {...props} />
                  <Community
                    ctx={props}
                    vote={(vote) => save({ visit: { ...visit, vote } })}
                  />
                </>
              ) : tab === 1 ? (
                <Mine
                  {...props}
                  lock={wait}
                  toggle={toggle}
                  unlock={(i) =>
                    watch(() =>
                      save({
                        profiles: data.profiles.map((x) =>
                          x === p ? { ...x, open: [...x.open, i] } : x,
                        ),
                      }),
                    )
                  }
                />
              ) : tab === 2 ? (
                <Match {...props} watch={watch} />
              ) : (
                <>
                  <Card>
                    {data.profiles.map((x) => (
                      <Row key={x.key}>
                        <Btn
                          active={p === x}
                          title={x.name + " · " + x.date}
                          on={() => save({ current: x.key })}
                        />
                        <Btn
                          title={(deleting === x.key ? "✓ " : "") + w[15]}
                          on={() => {
                            if (deleting !== x.key) return remove(x.key);
                            const profiles = data.profiles.filter(
                              (a) => a !== x,
                            );
                            save({
                              profiles,
                              current: p === x ? profiles[0]?.key || "" : p.key,
                            });
                            remove("");
                          }}
                        />
                        {deleting === x.key && (
                          <Btn title={w[50]} on={() => remove("")} />
                        )}
                      </Row>
                    ))}
                    <Btn title={"+ " + w[14]} on={() => add(true)} />
                    <Toggle value={data.details} on={toggle} title={w[16]} />
                  </Card>
                  <Card>
                    <Toggle
                      title={w[17]}
                      value={!!data.alarm}
                      on={(on) => schedule(on ? time : "")}
                    />
                    <Field title="HH:MM" value={time} on={edit} />
                    <Btn title={w[13]} on={() => schedule(time)} />
                  </Card>
                  {language}
                  <Card>
                    <Label>{w[20]}</Label>
                    <Link href="/privacy" style={{ color: blue, fontSize: 17 }}>
                      {w[21]}
                    </Link>
                    <Label size={13}>v1.0.0</Label>
                  </Card>
                </>
              )}
            </>
          )}
        </ScrollView>
        {busy && <ActivityIndicator size="large" color={blue} />}
        {p && !adding && (
          <>
            <View
              style={{
                backgroundColor: "white",
                flexDirection: "row",
                paddingVertical: 11,
              }}
            >
              {["☀", "✦", "♡", "⚙"].map((icon, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === i }}
                  style={{ flex: 1, alignItems: "center" }}
                  onPress={() => go(i)}
                >
                  <Label size={22} color={tab === i ? blue : "#68788C"}>
                    {icon}
                  </Label>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      textAlign: "center",
                      color: tab === i ? blue : "#68788C",
                    }}
                  >
                    {w[i]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Banner />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
