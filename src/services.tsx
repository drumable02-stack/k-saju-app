import { useState, useEffect } from "react";

import type { RefObject } from "react";
import { Platform, View } from "react-native";
import * as Notifications from "expo-notifications";
import * as Media from "expo-media-library";
import * as Sharing from "expo-sharing";
import { captureRef, releaseCapture } from "react-native-view-shot";
import mobileAds, {
  AdEventType,
  BannerAd,
  BannerAdSize,
  RewardedAd,
  RewardedAdEventType,
} from "react-native-google-mobile-ads";
const BANNER_UNIT_ID = "ca-app-pub-5616694974936244/6358039995";
const REWARDED_UNIT_ID = "ca-app-pub-5616694974936244/5044958320";
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export function Banner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    mobileAds()
      .initialize()
      .then(() => setReady(true))
      .catch(() => setReady(false));
  }, []);
  if (!ready) return null;
  return (
    <BannerAd
      unitId={BANNER_UNIT_ID}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
    />
  );
}
export function reward() {
  return new Promise<boolean>((resolve, reject) => {
    const ad = RewardedAd.createForAdRequest(REWARDED_UNIT_ID);
    let earned = false;
    const timeout = setTimeout(() => finish(true), 20000);
    function finish(error = false) {
      clearTimeout(timeout);
      ad.removeAllListeners();
      if (error) reject(Error());
      else resolve(earned);
    }
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      clearTimeout(timeout);
      ad.show().catch(() => finish(true));
    });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      earned = true;
    });
    ad.addAdEventListener(AdEventType.CLOSED, () => finish());
    ad.addAdEventListener(AdEventType.ERROR, () => finish(true));
    ad.load();
  });
}
export async function remind(time: string, title: string, body: string) {
  if (!time) return Notifications.cancelScheduledNotificationAsync("daily");
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("daily", {
      name: title,
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  if (
    !(await Notifications.getPermissionsAsync()).granted &&
    !(await Notifications.requestPermissionsAsync()).granted
  )
    throw Error();
  const [hour, minute] = time.split(":").map(Number);
  await Notifications.scheduleNotificationAsync({
    identifier: "daily",
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: "daily",
    },
  });
}
export async function png(
  ref: RefObject<View | null>,
  share: boolean,
  tall: boolean,
  natural = false,
) {
  const uri = await captureRef(ref.current!, {
    format: "png",
    ...(natural ? {} : { width: 1080, height: tall ? 1920 : 1080 }),
  });
  try {
    if (share) return await Sharing.shareAsync(uri, { mimeType: "image/png" });
    if (
      (Platform.OS === "ios" || Number(Platform.Version) < 29) &&
      !(await Media.requestPermissionsAsync(true)).granted
    )
      throw Error();
    await Media.saveToLibraryAsync(uri);
  } finally {
    // Some Android targets read the attachment after the chooser closes.
    if (share && Platform.OS === "android")
      setTimeout(() => releaseCapture(uri), 120000);
    else releaseCapture(uri);
  }
}
