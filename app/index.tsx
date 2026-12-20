import {
  recoverPhoto,
  pendingKey,
  type Destination,
} from "../src/photoRecovery";
import { onboarding, type Draft } from "../src/draft";
import { Settings, Lucky, menuCopy, dashboardCopy } from "../src/Options";
import { dailyOpen, dateKey, type DailyAccess } from "../src/daily";
import { cycle, defaultTime, reminderState } from "../src/dashboard";
import { Today } from "../src/Today";
import { defaultGame, gameCount, type Game, nextDraw } from "../src/lottery";
import { Face, faceUnlock } from "../src/Face";
import { PhotoControls } from "../src/Photo";
import {
  faceCopy,
  pendingPhoto,
  usePhoto,
  deletePhoto,
  type Photo,
} from "../src/localPhoto";
import { LineIcon, serif } from "../src/Artwork";
import {
  gated,
  attend,
  localDay,
  invitation,
  type Visit,
} from "../src/features";
import { Friend } from "../src/experience";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useEffect, useState } from "react";
import {
  AppState,
  Platform,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { updateProfile } from "../src/profile";
import {
  detectLanguage,
  appName,
  languages,
  words,
  readings,
} from "../src/words";
import { Banner, remind, reward } from "../src/services";
import { validTime } from "../src/chart";
import { Card, Label, Row, Btn, Gender, Form, ink, notice } from "../src/ui";
import { Mine, Match, type Profile } from "../src/views";
const defaults = {
  profiles: [] as Profile[],
  current: "",

  ...reminderState(),
  claimed: undefined as number | undefined,
  pairMale: false,
  visit: undefined as Visit | undefined,
};
const onboardingDraft = onboarding(AsyncStorage);
const storage = "saju.v1";
export default function App() {
  const [birthDraft, restoreBirth] = useState<Draft>();
  const [data, set] = useState(defaults);
  const [ready, load] = useState(false);
  const [tab, go] = useState(0);
  const [editing, change] = useState<Profile>();
  const [adding, add] = useState(false);
  const [now, date] = useState(new Date());
  const [chosen, select] = useState<Game>();
  const [busy, wait] = useState(false);
  const draftCleared = useRef(false);
  const watching = useRef(false);
  const [deleting, remove] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      AsyncStorage.getItem(storage)
        .then(async (raw) => {
          const saved = raw ? JSON.parse(raw) : undefined;
          if (!saved?.profiles?.length) {
            restoreBirth(
              await onboardingDraft.restore().catch(() => undefined),
            );
          }
          try {
            const pending = await pendingPhoto();
            if (pending) {
              const restored = await recoverPhoto(
                pending,
                saved?.profiles ?? [],
                saved?.current ?? "",
                (key, value) => AsyncStorage.setItem(key, value),
              );
              if (restored?.tab !== undefined) {
                saved.current = restored.key;
                go(restored.tab);
                if (restored.edit)
                  change(
                    saved.profiles.find((p: Profile) => p.key === restored.key),
                  );
              } else if (restored?.draft) {
                setDraft(restored.draft);
                add(restored.adding);
              }
            }
          } catch {
            notice(
              faceCopy(
                detectLanguage(
                  getLocales().map((locale) => locale.languageTag),
                ),
              ).ui[40],
            );
          } finally {
            if (Platform.OS === "android")
              await AsyncStorage.removeItem(pendingKey).catch(() => undefined);
          }
          if (raw) {
            delete saved.language;
            delete saved.details;
            set({ ...defaults, ...saved, ...reminderState(saved) });
          }
          load(true);
        })
        .catch(() => notice("Storage unavailable"));
    }
    const update = () => {
      if (AppState.currentState === "active" || Platform.OS === "web")
        date(new Date());
    };
    const sub = AppState.addEventListener("change", update);
    const id = setInterval(update, 30000);
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  const tags =
    Platform.OS === "web" && typeof navigator !== "undefined"
      ? [...(navigator.languages || []), navigator.language].filter(Boolean)
      : getLocales().map((locale) => locale.languageTag);
  const l = languages.indexOf(detectLanguage(tags)),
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
  const [draft, setDraft] = useState<Photo>();
  const { photo, store } = usePhoto(editing?.key ?? p?.key ?? "", () =>
    notice(w[33]),
  );
  const target: Destination = {
    kind: editing ? "edit" : tab === 4 ? "face" : "mine",
    key: editing?.key ?? p?.key ?? "",
  };
  const controls = { lang, photo, target, setPhoto: (v?: Photo) => store(v) };
  const { tabs } = menuCopy(lang);
  const region =
    Platform.OS === "web"
      ? tags[0]
          ?.split("-")
          .slice(1)
          .find((x) => x.length === 2)
      : (getLocales()[0]?.regionCode ?? undefined);
  const router = useRouter();
  const query = useLocalSearchParams();
  const friend = invitation(query.friend, query.stem);
  const day = localDay(now);
  useEffect(() => {
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const timer = setTimeout(
      () => {
        if (Platform.OS === "web" || AppState.currentState === "active")
          date(new Date());
      },
      Math.max(1, midnight.getTime() - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [now]);
  const visit = attend(data.visit, day);
  const game = chosen ?? defaultGame(lang, region);
  const t = dashboardCopy(lang);
  const { free } = cycle(visit, data.claimed);
  const [prompt, offer] = useState(false);
  const browsing = !!p && !adding && !editing;
  useEffect(() => {
    if (!browsing || tab !== 0) offer(false);
    if (!ready || !browsing || data.asked || tab !== 0 || Platform.OS === "web")
      return;
    const timer = setTimeout(() => {
      offer(true);
      set((old) => ({ ...old, asked: true }));
    }, 1800);
    return () => clearTimeout(timer);
  }, [ready, browsing, data.asked, tab]);
  useEffect(() => {
    if (!ready || !p || data.visit?.day === day) return;
    set((old) => ({ ...old, visit: attend(old.visit, day) }));
  }, [ready, p, day, data.visit?.day]);
  useEffect(() => {
    if (!data.profiles.length) draftCleared.current = false;
    if (ready)
      AsyncStorage.setItem(storage, JSON.stringify(data))
        .then(() => {
          if (data.profiles.length && !draftCleared.current) {
            return onboardingDraft.clear().then(() => {
              draftCleared.current = true;
              restoreBirth(undefined);
            });
          }
        })
        .catch(() => notice(w[33]));
  }, [ready, data, w]);
  const props = {
    p,
    pairMale: data.pairMale,
    visit,
    w,
    lang,
    now,
    r: readings[l],
  };

  async function watch(done: (earnedDay: number) => void) {
    if (busy || watching.current) return;
    watching.current = true;
    wait(true);
    try {
      await gated(reward, async () => {
        const earnedAt = new Date();
        date(earnedAt);
        done(localDay(earnedAt));
      });
    } catch {
      notice(w[33]);
    } finally {
      watching.current = false;
      wait(false);
    }
  }
  function unlockDaily(kind: keyof DailyAccess, after?: () => void) {
    if (dailyOpen(p.daily, kind, day)) return after?.();
    function grant(earnedDay: number, bonus = false) {
      set((old) => ({
        ...old,
        claimed: bonus ? earnedDay : old.claimed,
        profiles: old.profiles.map((x) =>
          x.key === p.key
            ? { ...x, daily: { ...x.daily, [kind]: dateKey(earnedDay) } }
            : x,
        ),
      }));
      after?.();
    }
    if (kind === "insight" && free && localDay(new Date()) === day)
      return grant(day, true);
    watch((earnedDay) => grant(earnedDay));
  }
  function draw(id: Game, after?: () => void) {
    if (gameCount(p.draws, id, day) >= 5) return after?.();
    watch((earnedDay) => {
      set((old) => ({
        ...old,
        profiles: old.profiles.map((x) =>
          x.key === p.key
            ? { ...x, draws: nextDraw(x.draws ?? {}, id, earnedDay) }
            : x,
        ),
      }));
      after?.();
    });
  }
  const lucky = { p, w, lang, now, game, select, onDraw: draw };
  function unlock(i: number) {
    if (i === 1) return unlockDaily("love");
    if (p.open.includes(i)) return;
    watch(() =>
      set((old) => ({
        ...old,
        profiles: old.profiles.map((x) =>
          x.key === p.key ? { ...x, open: [...new Set([...x.open, i])] } : x,
        ),
      })),
    );
  }
  async function schedule(alarm: string) {
    if (alarm && !validTime(alarm)) return notice(w[32]);
    offer(false);
    save({ asked: true });
    wait(true);
    try {
      await remind(alarm, appName(lang), t.body);
      save({ alarm, alarmTime: alarm || data.alarmTime });
    } catch {
      notice(t.error);
    } finally {
      wait(false);
    }
  }
  if (!ready) return <ActivityIndicator />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0E1015" }}>
      <View style={{ flex: 1 }} pointerEvents={busy ? "none" : "auto"}>
        <View
          style={{
            height: 62,
            alignItems: "center",
            justifyContent: "center",
            borderBottomWidth: 1,
            borderColor: "#232734",
          }}
        >
          <Text
            style={{
              color: "#FAFAFA",
              fontFamily: serif,
              fontWeight: "700",
              letterSpacing: 2.4,
              fontSize: 22,
            }}
          >
            K-SAJU
          </Text>
          {browsing && tab !== 3 && (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={w[3]}
                onPress={() => go(3)}
                style={{ position: "absolute", left: 9, padding: 11 }}
              >
                <LineIcon name="menu" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={w[51]}
                onPress={() => change(p)}
                style={{ position: "absolute", right: 9, padding: 11 }}
              >
                <LineIcon name="edit" />
              </Pressable>
            </>
          )}
        </View>
        <ScrollView
          key={
            lang +
            String(adding) +
            editing?.key +
            tab +
            p?.key +
            (friend?.name ?? "") +
            friend?.id
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            maxWidth: 580,
            width: "100%",
            alignSelf: "center",
            paddingHorizontal: 24,
            paddingTop:
              browsing && tab === 0 ? 10 : browsing && tab === 1 ? 0 : 22,
            paddingBottom: 40,
            gap: 20,
          }}
        >
          {(!browsing || tab === 2 || tab === 3) && (
            <Label bold size={28}>
              {!browsing ? (editing ? w[51] : w[14]) : w[tab]}
            </Label>
          )}
          {!p || adding || editing ? (
            <>
              <Form
                initialValue={editing ?? (!p ? birthDraft : undefined)}
                onDraft={
                  p
                    ? undefined
                    : (b) => {
                        void onboardingDraft.save(b).catch(() => notice(w[33]));
                      }
                }
                extra={(skip) =>
                  editing ? (
                    <PhotoControls {...controls} />
                  ) : (
                    <PhotoControls
                      lang={lang}
                      photo={draft}
                      target={{ kind: p ? "add" : "onboarding" }}
                      setPhoto={setDraft}
                      skip={skip}
                    />
                  )
                }
                onCancel={
                  p
                    ? () => {
                        setDraft(undefined);
                        add(false);
                        change(undefined);
                      }
                    : undefined
                }
                w={w}
                title={w[13]}
                submit={(b, skip) => {
                  if (editing) {
                    save({
                      profiles: updateProfile(data.profiles, editing.key, b),
                    });
                    change(undefined);
                    return;
                  }
                  const key = String(Date.now());
                  if (draft && !skip) void store(draft, key);
                  setDraft(undefined);
                  save({
                    profiles: [...data.profiles, { ...b, key, open: [] }],
                    current: key,
                  });
                  add(false);
                  go(0);
                }}
              />
              {editing && (
                <>
                  <Card>
                    {data.profiles.map((x) => (
                      <Row key={x.key}>
                        <Btn
                          active={p === x}
                          title={x.name + " · " + x.date}
                          on={() => {
                            save({ current: x.key });
                            change(undefined);
                          }}
                        />
                        <Btn title={w[51]} on={() => change(x)} />
                        <Btn
                          title={(deleting === x.key ? "✓ " : "") + w[15]}
                          on={async () => {
                            if (deleting !== x.key) return remove(x.key);
                            try {
                              await deletePhoto(x.key);
                            } catch {
                              return notice(w[33]);
                            }
                            const profiles = data.profiles.filter(
                              (a) => a !== x,
                            );
                            save({
                              profiles,
                              current: p === x ? profiles[0]?.key || "" : p.key,
                            });
                            change(undefined);
                            remove("");
                          }}
                        />
                        {deleting === x.key && (
                          <Btn title={w[50]} on={() => remove("")} />
                        )}
                      </Row>
                    ))}
                    <Btn
                      title={"+ " + w[14]}
                      on={() => {
                        change(undefined);
                        add(true);
                      }}
                    />
                  </Card>
                  <Card>
                    <Label size={14} color="#A6AEBF">
                      {w[59]}
                    </Label>
                    <Gender
                      w={w}
                      value={data.pairMale}
                      on={(pairMale) => save({ pairMale })}
                    />
                  </Card>
                </>
              )}
            </>
          ) : (
            <>
              {friend && tab === 0 && (
                <Friend
                  ctx={props}
                  friend={friend}
                  close={() => router.replace("/")}
                />
              )}
              {tab === 2 && (
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Pressable style={{ flex: 1 }} onPress={() => change(p)}>
                    <Label color="#A6AEBF">
                      {p.name} · {p.date} ›
                    </Label>
                  </Pressable>
                </View>
              )}
              {tab === 5 ? (
                <Lucky {...lucky} />
              ) : tab === 4 ? (
                <Face
                  ctx={props}
                  controls={controls}
                  unlock={() => unlock(faceUnlock)}
                />
              ) : tab === 0 ? (
                <>
                  <Today
                    key={day}
                    ctx={props}
                    lucky={lucky}
                    free={free}
                    unlock={unlockDaily}
                    prompt={prompt}
                    respond={(yes) => {
                      offer(false);
                      if (yes) void schedule(defaultTime);
                    }}
                  />
                </>
              ) : tab === 1 ? (
                <Mine
                  {...props}
                  lock={wait}
                  unlock={unlock}
                  controls={controls}
                  openFace={() => go(4)}
                />
              ) : tab === 2 ? (
                <Match {...props} watch={watch} />
              ) : (
                <Settings
                  w={w}
                  enabled={!!data.alarm}
                  time={data.alarmTime}
                  toggle={(on) => schedule(on ? data.alarmTime : "")}
                  changeTime={(v) =>
                    data.alarm ? schedule(v) : save({ alarmTime: v })
                  }
                  p={p}
                  lang={lang}
                  edit={() => change(p)}
                  privacy={() =>
                    router.push({ pathname: "/privacy", params: { lang } })
                  }
                />
              )}
            </>
          )}
        </ScrollView>
        {busy && <ActivityIndicator size="large" color={ink} />}
        {p && !adding && !editing && (
          <>
            <View
              style={{
                backgroundColor: "#0E1015",
                borderTopColor: "#1F2330",
                borderTopWidth: 1,
                flexDirection: "row",
                paddingVertical: 11,
              }}
            >
              {(
                [
                  ["calendar", 0],
                  ["chart", 1],
                  ["face", 4],
                  ["love", 2],
                  ["luck", 5],
                  ["person", 3],
                ] as const
              ).map(([icon, i], position) => (
                <Pressable
                  key={i}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === i }}
                  style={{ flex: 1, alignItems: "center" }}
                  onPress={() => go(i)}
                >
                  <LineIcon name={icon} color={tab === i ? ink : "#6D7487"} />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    maxFontSizeMultiplier={1.1}
                    style={{
                      width: "100%",
                      marginTop: 5,
                      fontSize: tabs[position].length >= 8 ? 10.5 : 11.5,
                      fontWeight: "600",
                      textAlign: "center",
                      color: tab === i ? ink : "#6D7487",
                    }}
                  >
                    {tabs[position]}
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
