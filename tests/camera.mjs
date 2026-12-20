import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { recoverPhoto, compressPhoto } from "../src/photoRecovery.ts";
import { dailyTrigger } from "../src/notificationTrigger.ts";
const read = (p) => readFileSync(p, "utf8");
const photo = {
  uri: "data:image/jpeg;base64,AA==",
  width: 640,
  height: 800,
  enabled: true,
};
test("기존 프로필의 관상 사진은 촬영을 시작한 프로필에 저장하고 관상 탭으로 돌아와요", async () => {
  const storage = new Map();
  const profiles = [{ key: "p1" }, { key: "p2" }];
  const recover = (target) =>
    recoverPhoto({ target, photo }, profiles, "p1", async (k, v) =>
      storage.set(k, v),
    );
  assert.deepEqual(await recover({ kind: "face", key: "p2" }), {
    key: "p2",
    tab: 4,
    edit: false,
  });
  assert.deepEqual(JSON.parse(storage.get("saju.photo.p2")), photo);
  assert.equal(storage.has("saju.photo.p1"), false);
  assert.equal(await recover({ kind: "face", key: "deleted" }), undefined);
  assert.deepEqual(await recover({ kind: "add" }), {
    draft: photo,
    adding: true,
  });
  assert.equal(storage.size, 1);
  assert.equal((await recover()).key, "p1");
  assert.equal((await recover({ kind: "edit", key: "p2" })).edit, true);
  assert.equal((await recover({ kind: "mine", key: "p2" })).tab, 1);
  assert.deepEqual(
    await recoverPhoto({ photo, target: { kind: "onboarding" } }, [], "", () =>
      assert.fail(),
    ),
    { draft: photo, adding: false },
  );
});
test("큰 JPEG는 허용 크기에 맞을 때까지 압축해요", async () => {
  const calls = [];
  const image = await compressPhoto(async (edge, q) => {
    calls.push([edge, q]);
    return { base64: edge > 640 ? "a".repeat(1600001) : "ok" };
  });
  assert.equal(image.base64, "ok");
  assert.deepEqual(calls, [
    [960, 0.84],
    [800, 0.72],
    [640, 0.65],
  ]);
});
test("관상 실패 코드 6종과 촬영 안내가 9개 언어에 모두 있어요", () => {
  const all = JSON.parse(read("src/faceCopy.json"));
  const java = read("plugins/reels/FaceModule.java");
  const codes = [
    "NO_FACE",
    "MULTI_FACE",
    "TOO_SMALL",
    "ANGLE",
    "DARK",
    "ERROR",
  ];
  for (const code of codes) assert.ok(java.includes('reject("' + code + '"'));
  for (const lang of ["ko", "en", "es", "fr", "de", "pt", "ru", "ja", "zh"]) {
    const { camera } = all[lang];
    assert.equal(
      new Set(codes.map((key) => camera.errors[key].trim()).filter(Boolean))
        .size,
      6,
    );
    for (const key of [
      "guide",
      "flip",
      "shutter",
      "close",
      "analyzing",
      "retry",
    ])
      assert.ok(camera[key].trim());
  }
});
test("오늘 탭에서 투표 영역을 렌더링하지 않아요", () => {
  for (const path of ["app/index.tsx", "src/Today.tsx"])
    assert.doesNotMatch(
      read(path),
      /<Community\b|오늘의 한 줄 투표|\.poll\b|\bvote=/,
    );
});
test("Expo DAILY 알림은 현지 시와 분, 채널을 사용해요", () => {
  assert.match(
    read("src/services.tsx"),
    /dailyTrigger\(\s*Notifications\.SchedulableTriggerInputTypes\.DAILY/,
  );
  assert.deepEqual(dailyTrigger("daily", "08:00"), {
    type: "daily",
    hour: 8,
    minute: 0,
    channelId: "daily",
  });
  assert.equal(dailyTrigger("daily", "23:59").minute, 59);
  assert.throws(() => dailyTrigger("daily", "24:00"), RangeError);
});
