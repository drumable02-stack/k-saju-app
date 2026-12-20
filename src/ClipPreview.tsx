import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEvent } from "expo";
import { VideoView, useVideoPlayer } from "expo-video";
import {
  useWindowDimensions,
  View,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import * as Media from "expo-media-library";
import { Btn, Label, Row, notice } from "./ui";
import { menuCopy } from "./Options";

export function ClipPreview({
  uri,
  lang,
  w,
  other,
  close,
  share,
}: {
  uri: string;
  lang: string;
  w: string[];
  other: string;
  close: () => void;
  share: (target: string) => Promise<boolean>;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const t = menuCopy(lang).video;
  const player = useVideoPlayer(uri, (video) => {
    video.muted = false;
    video.volume = 1;
    video.loop = false;
    video.play();
  });
  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });
  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });
  async function save() {
    player.pause();
    try {
      if (
        Number(Platform.Version) < 29 &&
        !(await Media.requestPermissionsAsync(true)).granted
      )
        throw Error();
      await Media.saveToLibraryAsync(uri);
      notice(w[34]);
    } catch {
      notice(w[33]);
    }
  }
  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <ScrollView
        style={{ backgroundColor: "#0E1015" }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 34,
          paddingBottom: Math.max(insets.bottom, 16) + 16,
          gap: 14,
          maxWidth: 560,
          width: "100%",
          alignSelf: "center",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1 }}>
            <Label bold size={19}>
              {t[0]}
            </Label>
          </View>
          <Btn title={w[57]} on={close} />
        </View>
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="contain"
          style={{
            width: Math.min(width - 40, height * 0.31, 310),
            aspectRatio: 9 / 16,
            alignSelf: "center",
          }}
        />
        {status === "error" && <Label>{w[33]}</Label>}
        <Row>
          <Btn
            title={isPlaying ? t[4] : t[3]}
            on={() => (isPlaying ? player.pause() : player.play())}
          />
          <Btn title={t[1]} on={() => player.replay()} />
        </Row>
        <Row>
          {["TikTok", "Instagram", "Shorts", ""].map((target) => (
            <Btn
              key={target}
              title={target === "Shorts" ? "YouTube Shorts" : target || other}
              on={() => {
                player.pause();
                share(target).catch(() => notice(w[33]));
              }}
            />
          ))}
        </Row>
        <Btn title={t[2]} active on={save} />
      </ScrollView>
    </Modal>
  );
}
