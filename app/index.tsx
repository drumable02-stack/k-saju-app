import { Face, faceUnlock } from "../src/Face";
import { PhotoControls } from "../src/Photo";
import { faceCopy, usePhoto, deletePhoto, type Photo } from "../src/localPhoto";
import { LineIcon, serif } from "../src/Artwork";
import { attend, localDay, invitation, type Visit } from "../src/features";
import { Friend, Community, vocabulary } from "../src/experience";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
  names,
  words,
  readings,
} from "../src/words";
import { Banner, remind, reward } from "../src/services";
import { validTime } from "../src/chart";
import {
  Card,
  Label,
  Row,
  Btn,
  Advanced,
  Gender,
  Picker,
  Toggle,
  Form,
  ink,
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
  const [editing, change] = useState<Profile>();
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
  const tags =
    Platform.OS === "web" && typeof navigator !== "undefined"
      ? [...(navigator.languages || []), navigator.language].filter(Boolean)
      : getLocales().map((locale) => locale.languageTag);
  const l = languages.indexOf(
      detectLanguage(data.language ? [data.language] : tags),
    ),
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
  const controls = { lang, photo, setPhoto: (v?: Photo) => void store(v) };
  const ft = faceCopy(lang).ui;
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
  function unlock(i: number) {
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
  const [chooseLanguage, showLanguages] = useState(false);
  const language = (
    <Card>
      <Pressable
        accessibilityRole="button"
        onPress={() => showLanguages(!chooseLanguage)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Label bold>{w[18]}</Label>
        <Label color={ink}>
          {names[l]} {chooseLanguage ? "⌃" : "⌄"}
        </Label>
      </Pressable>
      <Row>
        {(chooseLanguage ? ["", ...languages] : [""]).map((code, i) => (
          <Btn
            key={code}
            active={code === data.language}
            title={i ? names[i - 1] : w[19]}
            on={() => {
              save({ language: code });
              showLanguages(false);
            }}
          />
        ))}
      </Row>
    </Card>
  );
  if (!ready) return <ActivityIndicator />;
  const browsing = !!p && !adding && !editing;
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
          {browsing && (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tab === 3 ? w[1] : w[3]}
                onPress={() => go(tab === 3 ? 1 : 3)}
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
            paddingTop: browsing && tab === 1 ? 0 : 22,
            paddingBottom: 40,
            gap: 20,
          }}
        >
          {(!browsing || (tab !== 1 && tab !== 4)) && (
            <Label bold size={28}>
              {!browsing ? (editing ? w[51] : w[14]) : w[tab]}
            </Label>
          )}
          {!p || adding || editing ? (
            <>
              <Form
                initialValue={editing}
                extra={(skip) =>
                  editing ? (
                    <PhotoControls {...controls} />
                  ) : (
                    <PhotoControls
                      lang={lang}
                      photo={draft}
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
              {!editing && language}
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
              {tab !== 3 && tab !== 1 && tab !== 4 && (
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Pressable style={{ flex: 1 }} onPress={() => go(3)}>
                    <Label color="#A6AEBF">
                      {p.name} · {p.date} ›
                    </Label>
                  </Pressable>
                </View>
              )}
              {tab === 4 ? (
                <Face
                  ctx={props}
                  controls={controls}
                  unlock={() => unlock(faceUnlock)}
                />
              ) : tab === 0 ? (
                <>
                  <Label color={ink} bold>
                    ✦ {ui[23]} · {visit.streak} {ui[24]}
                  </Label>
                  <Btn title={ft[0] + "  ›"} on={() => go(4)} />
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
                  unlock={unlock}
                  controls={controls}
                  openFace={() => go(4)}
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
                            remove("");
                          }}
                        />
                        {deleting === x.key && (
                          <Btn title={w[50]} on={() => remove("")} />
                        )}
                      </Row>
                    ))}
                    <Btn title={"+ " + w[14]} on={() => add(true)} />
                  </Card>
                  <Card>
                    <Toggle
                      title={w[17]}
                      value={!!data.alarm}
                      on={(on) => schedule(on ? time : "")}
                    />
                    {data.alarm && (
                      <Picker w={w} title={w[17]} value={time} on={edit} />
                    )}
                    {data.alarm && (
                      <Btn title={w[13]} on={() => schedule(time)} />
                    )}

                    <Label size={14} color="#A6AEBF">
                      {w[59]}
                    </Label>
                    <Gender
                      w={w}
                      value={data.pairMale}
                      on={(pairMale) => save({ pairMale })}
                    />
                  </Card>
                  {language}
                  <Card>
                    <PhotoControls {...controls} />
                  </Card>
                  <Card>
                    <Label size={14} color="#A6AEBF">
                      {w[20]}
                    </Label>
                    <Row>
                      <Link
                        href={{ pathname: "/privacy", params: { lang } }}
                        style={{ color: ink, fontSize: 17 }}
                      >
                        {w[21]}
                      </Link>
                      <Label color="#A6AEBF" size={12}>
                        v1.0.0
                      </Label>
                    </Row>
                  </Card>
                  <Advanced
                    details={data.details}
                    toggle={toggle}
                    key={p.key + p.zone + p.longitude}
                    w={w}
                    p={p}
                    save={(b) =>
                      save({ profiles: updateProfile(data.profiles, p.key, b) })
                    }
                  />
                </>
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
              {(["calendar", "chart", "love", "person", "face"] as const).map(
                (icon, i) => (
                  <Pressable
                    key={i}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: tab === i }}
                    style={{ flex: 1, alignItems: "center" }}
                    onPress={() => go(i)}
                  >
                    <LineIcon name={icon} color={tab === i ? ink : "#6D7487"} />
                    <Text
                      style={{
                        marginTop: 5,
                        fontSize: 12,
                        fontWeight: "600",
                        textAlign: "center",
                        color: tab === i ? ink : "#6D7487",
                      }}
                    >
                      {i === 4 ? faceCopy(lang).tab : w[i]}
                    </Text>
                  </Pressable>
                ),
              )}
            </View>
            <Banner />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
