import { dayText } from "./daily";
import { dailyCopy, planFor } from "./DayCards";
import { ClipPreview } from "./ClipPreview";
import { menuCopy } from "./Options";
import { cacheDirectory } from "expo-file-system/legacy";
import { profiles } from "./editorial";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Switch,
  NativeModules,
  Platform,
  Image,
  View,
} from "react-native";
import { Asset } from "expo-asset";
import { Card, Btn, Label, Row, ink, notice } from "./ui";
import { reward } from "./services";
import { sage } from "./portraits";
import { visual, type Context } from "./experience";
import { displayName, gated, reelTopics, themeLevel } from "./features";
import { library } from "./library";
import { report } from "./insight";
import { yearStem } from "./chart";

interface ReelModule {
  preview(play: boolean): void;
  supported(): Promise<boolean>;
  render(input: Record<string, unknown>): Promise<string>;
  share(token: string, target: string, caption: string): Promise<boolean>;
}
const native: ReelModule | undefined =
  Platform.OS === "android" ? NativeModules.KSajuReels : undefined;
async function path(src: number) {
  const asset = await Asset.fromModule(src).downloadAsync();
  if (!asset.localUri) throw Error("Missing image");
  return asset.localUri;
}
export function Reels({
  ctx,
  lock,
}: {
  ctx: Context;
  lock: (busy: boolean) => void;
}) {
  const { w, r, p, lang, visit } = ctx;
  const { ui, c, portrait, partner, weak, labels } = visual(ctx);
  const [choice, select] = useState(0),
    [frame, theme] = useState(0);
  const [busy, setBusy] = useState(false),
    running = useRef(false);
  const [bgm, setBgm] = useState(true);
  useEffect(() => {
    if (!native) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") native.preview(false);
    });
    return () => {
      sub.remove();
      native.preview(false);
    };
  }, []);
  const [viewing, view] = useState(false);
  const [clip, setClip] = useState<string>();
  const plan = planFor(ctx),
    today = dailyCopy(lang);
  const titles = [ui[15], w[22], w[23], w[24], "2026 · " + ui[16]];
  const hook = ui[36].replace("{e}", labels[weak]);
  const caption = hook + " #KSaju #FourPillars #EnergyDNA #Korea #Shorts";
  async function create() {
    if (!native || running.current) return;
    native.preview(false);
    running.current = true;
    lock(true);
    setBusy(true);
    setClip(undefined);
    try {
      if (!(await native.supported())) throw Error("AVC unavailable");
      const topic = reelTopics[choice];
      const [background, person] = await Promise.all([
        path(sage),
        path(portrait),
      ]);
      const token = await gated(reward, async () => {
        const [type] = profiles[lang][c.id >> 1];
        const points =
          topic < 0
            ? [
                type,
                library[lang].headers[1] + " · " + labels[weak],
                ctx.r[10 + weak],
              ]
            : report(
                c,
                topic,
                library[lang],
                r,
                yearStem(new Date(2026, 6, 1)),
                2026,
              )
                .slice(0, 3)
                .map((x) => x.lead);
        return native.render({
          bgm,
          sage: background,
          portrait: person,
          partner: topic === 1 ? await path(partner) : null,
          intro: ui[37]
            .replace("{type}", type)
            .replace("{name}", () => displayName(p)),
          trait: plan.date + " · " + dayText(today, lang, plan, "reel"),
          title: titles[choice],
          dna: ui[0],
          points,
          labels,
          weak,
          ratios: c.counts.map((n) => n / (2 * c.rows.length)),
          frame,
          hook,
        });
      });
      if (token) {
        setClip(token);
        view(true);
      }
    } catch {
      notice(w[33]);
    } finally {
      running.current = false;
      lock(false);
      setBusy(false);
    }
  }
  return (
    <Card>
      <Label bold size={21}>
        12 · {ui[14]}
      </Label>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[sage, portrait].map((src, i) => (
          <Image
            source={src}
            key={i}
            style={{
              flex: 1,
              aspectRatio: i ? 3 / 4 : 9 / 16,
              borderRadius: 16,
              borderWidth: 3,
              borderColor: ["#badbff", "#dba839", "#5ac4ac"][frame],
            }}
          />
        ))}
      </View>
      {!native ? (
        <Label>{ui[20]}</Label>
      ) : busy ? (
        <>
          <ActivityIndicator color={ink} />
          <Label>{ui[35]}</Label>
        </>
      ) : (
        <>
          <Row>
            {titles.map((title, i) => (
              <Btn
                key={i}
                title={title}
                active={choice === i}
                on={() => {
                  if (choice !== i) {
                    select(i);
                    setClip(undefined);
                  }
                }}
              />
            ))}
          </Row>
          <Row>
            {[0, 1, 2].map((i) =>
              i <= themeLevel(visit.longest) ? (
                <Btn
                  key={i}
                  title={ui[17 + i]}
                  active={frame === i}
                  on={() => {
                    if (i !== frame) {
                      theme(i);
                      setClip(undefined);
                    }
                  }}
                />
              ) : (
                <Label key={i}>
                  🔒 {ui[17 + i]} · {i === 1 ? 3 : 7} {ui[24]}
                </Label>
              ),
            )}
          </Row>
          <Row>
            <Label>BGM · {bgm ? "ON" : "OFF"}</Label>
            <Switch
              trackColor={{ false: "#323642", true: ink }}
              thumbColor={bgm ? "#A6AEBF" : "#A6AEBF"}
              accessibilityLabel="BGM"
              value={bgm}
              onValueChange={(enabled) => {
                native.preview(enabled);
                setBgm(enabled);
                setClip(undefined);
              }}
            />
            {bgm && (
              <>
                <Btn title="▶ 15s" on={() => native.preview(true)} />
                <Btn title="■" on={() => native.preview(false)} />
              </>
            )}
          </Row>
          {clip && (
            <Label size={13} color="#C8AE7D">
              {today.reset}
            </Label>
          )}
          {clip ? (
            <>
              <Btn
                active
                title={menuCopy(lang).video[0]}
                on={() => {
                  native.preview(false);
                  view(true);
                }}
              />
              {viewing && (
                <ClipPreview
                  uri={cacheDirectory + "reels/" + clip}
                  lang={lang}
                  w={w}
                  other={ui[22]}
                  close={() => view(false)}
                  share={(target) => native.share(clip, target, caption)}
                />
              )}
            </>
          ) : (
            <Btn title={"▷ " + ui[21]} active on={create} />
          )}
        </>
      )}
    </Card>
  );
}
