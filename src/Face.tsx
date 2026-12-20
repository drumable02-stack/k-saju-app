import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  NativeModules,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Glow, serif } from "./Artwork";
import { Btn, Label, Card, Toggle, notice, ink, champagne } from "./ui";
import { Film, PhotoControls, type PhotoProps } from "./Photo";
import { faceCopy } from "./localPhoto";
import { visual, type Context } from "./experience";
import {
  demo,
  measure,
  reading,
  type Result,
  type Observation,
} from "./geometry";
import { profiles } from "./editorial";
import { png } from "./services";

const detector: undefined | { detect: (jpeg: string) => Promise<Observation> } =
  NativeModules.KSajuFace;
const preview = Platform.OS !== "android" && !detector;
export const faceUnlock = 8;
const centered = {
  textAlign: "center" as const,
  color: "#A6AEBF",
  lineHeight: 21,
  fontSize: 14,
};

export function Face({
  ctx,
  controls,
  unlock,
}: {
  ctx: Context;
  controls: PhotoProps;
  unlock: () => void;
}) {
  const { lang, w, p } = ctx,
    { portrait, c } = visual(ctx);
  const axis = c.id >> 1;
  const copy = faceCopy(lang),
    t = copy.ui;
  const photo = controls.photo?.enabled ? controls.photo : undefined;
  const [lines, toggle] = useState(false);
  const [analysis, finish] = useState<{
    uri: string;
    result?: Result;
    code?: keyof typeof copy.camera.errors;
  }>();
  const card = useRef<View>(null);
  const uri = photo?.uri;
  useEffect(() => {
    let active = true;
    finish(undefined);
    if (!uri || !detector) return;
    detector
      .detect(uri.slice(uri.indexOf(",") + 1))
      .then(measure)
      .then((result) => {
        if (active) finish({ uri, result });
      })
      .catch((error) => {
        const code = Object.prototype.hasOwnProperty.call(
          copy.camera.errors,
          error?.code,
        )
          ? error.code
          : "ERROR";
        if (active) finish({ uri, code });
      });
    return () => {
      active = false;
    };
  }, [uri, copy]);
  const measured = uri && analysis?.uri === uri ? analysis : undefined;
  const data = preview ? demo : measured?.result;
  const failed = !!measured && !data;
  const unlocked = !preview && !!data && p.open.includes(faceUnlock);
  const report =
    unlocked && data
      ? reading(data, axis, copy, profiles[lang][axis][1])
      : undefined;
  const aspect = photo ? photo.width / photo.height : 0.75;
  async function exportPortrait(share: boolean) {
    if (!unlocked || !card.current) return;
    try {
      await png(card, share, false, true);
      if (!share) notice(w[34]);
    } catch {
      notice(w[33]);
    }
  }
  return (
    <>
      <View style={{ alignItems: "center", gap: 5 }}>
        <Text style={{ letterSpacing: 2.4, fontSize: 11, color: champagne }}>
          {t[0]} · K-PHYSIOGNOMY
        </Text>
      </View>
      {(!uri || failed) && (
        <>
          <View
            accessibilityRole={failed ? "alert" : undefined}
            style={{
              gap: 16,
              padding: 20,
              borderRadius: 18,
              backgroundColor: failed ? "#251E17" : "#151821",
              borderWidth: 1,
              borderColor: failed ? "#EDBC79" : champagne,
            }}
          >
            <Label bold size={21} color={failed ? "#FFD294" : ink}>
              {failed ? copy.camera.retry : copy.guide.title}
            </Label>
            {failed ? (
              <Label color={ink}>
                {copy.camera.errors[measured?.code ?? "ERROR"]}
              </Label>
            ) : (
              <>
                {copy.guide.tips.map((tip, i) => (
                  <View key={tip} style={{ flexDirection: "row", gap: 12 }}>
                    <Text
                      style={{
                        color: champagne,
                        fontSize: 14,
                        lineHeight: 24,
                        fontWeight: "600",
                      }}
                    >
                      0{i + 1}
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        color: ink,
                        fontSize: 16,
                        lineHeight: 24,
                      }}
                    >
                      {tip}
                    </Text>
                  </View>
                ))}
                <View
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: "#303442",
                    paddingTop: 12,
                  }}
                >
                  <Label size={14} color={champagne}>
                    {t[38]}
                  </Label>
                </View>
              </>
            )}
          </View>
          <PhotoControls {...controls} compact />
        </>
      )}
      {preview && <Text style={centered}>{t[9]}</Text>}
      {data ? (
        <>
          <View style={{ gap: 14 }}>
            <View
              ref={card}
              collapsable={false}
              style={{
                backgroundColor: "#0E1015",
                alignItems: "center",
                gap: 9,
                paddingVertical: 10,
              }}
            >
              <View
                style={{
                  width: Math.min(260, 272 * aspect),
                  maxWidth: "100%",
                  aspectRatio: aspect,
                  marginBottom: 5,
                }}
              >
                <Glow cool={axis >= 3} />
                <Image
                  source={photo ? { uri: photo.uri } : portrait}
                  resizeMode="contain"
                  style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    borderRadius: 18,
                  }}
                />
                <Film axis={axis} guides={lines ? data.guides : undefined} />
              </View>
              <Text
                style={{
                  ...centered,
                  color: champagne,
                  letterSpacing: 1.5,
                  fontSize: 12,
                }}
              >
                {copy.keywords[data.dominant]}
              </Text>
              <Text
                style={{
                  ...centered,
                  fontFamily: serif,
                  fontSize: 25,
                  lineHeight: 32,
                  color: ink,
                  fontWeight: "700",
                }}
              >
                {copy.titles[data.dominant]}
              </Text>
              <Text style={centered}>
                {t[36]} {data.parts.join(" : ")}
                {"\n"}
                {t[23]} {data.balance} / 100
              </Text>
              {unlocked && <Text style={centered}>K-SAJU · {t[22]}</Text>}
            </View>
            <Toggle value={lines} title={t[8]} on={toggle} />
            <Text style={{ ...centered, fontSize: 12, lineHeight: 18 }}>
              {t[12]}
            </Text>
          </View>
          {!report ? (
            <Card>
              <Label bold>
                {t[20]} · {t[21]}
              </Label>
              <Btn
                active
                title={(preview ? "Android · " : "") + t[41]}
                on={preview ? () => notice(t[11]) : unlock}
              />
            </Card>
          ) : (
            <>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Btn active title={w[28]} on={() => exportPortrait(true)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Btn title={w[29]} on={() => exportPortrait(false)} />
                </View>
              </View>
              {[report.phases, report.organs].map((paragraphs, group) => (
                <Card key={group}>
                  <Label bold size={22}>
                    {t[group ? 37 : 36]}
                  </Label>
                  {paragraphs.map((body, i) => (
                    <View key={i} style={{ gap: 6 }}>
                      <Label color={champagne} size={14}>
                        {t[13 + 3 * group + i]}
                      </Label>
                      <Label>{body}</Label>
                    </View>
                  ))}
                </Card>
              ))}
              <Card>
                <Label bold size={22}>
                  {t[19]}
                </Label>
                <Label>
                  {report.synergy.join(
                    lang === "zh" || lang === "ja" ? "" : " ",
                  )}
                </Label>
              </Card>
            </>
          )}
          <Card>
            <Label bold>
              {t[37]} · {t[31]} {t[32 + data.shape]}
            </Label>
            <Label size={14} color="#A6AEBF">
              {copy.legend}
            </Label>
            {[...data.metrics, data.smile].map((v, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Label size={14}>{t[24 + i]}</Label>
                <Label size={14}>{v === null ? "—" : v + "%"}</Label>
              </View>
            ))}
          </Card>
        </>
      ) : !uri || failed ? null : !detector ? (
        <Label>{t[11]}</Label>
      ) : (
        <View
          accessibilityLiveRegion="polite"
          style={{ alignItems: "center", gap: 14, paddingVertical: 32 }}
        >
          <ActivityIndicator color={champagne} size="large" />
          <Label bold color={ink}>
            {copy.camera.analyzing}
          </Label>
        </View>
      )}
      {!!uri && !failed && <PhotoControls {...controls} />}
    </>
  );
}
