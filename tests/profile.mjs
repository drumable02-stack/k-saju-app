import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import {
  portraitIndex,
  updateProfile,
  lastDay,
  locationFor,
} from "../src/profile.ts";
import { initial } from "../src/chart.ts";
import { detectLanguage, appName, languages, words } from "../src/words.ts";

test("50개 사진의 실제 연령대 키와 남녀 인덱스가 두 일간 모두에 맞아요", () => {
  const source = readFileSync("src/portraits.ts", "utf8");
  const portraits = runInNewContext(
    source.replaceAll("export const", "const") + "\nportraits",
    { require: (path) => path },
  );
  for (const age of "tymse")
    for (const male of [true, false])
      for (let id = 0; id < 10; id++) {
        const [axis, sex] = portraitIndex(id, male);
        const name = ["wood", "fire", "earth", "metal", "water"][
          Math.floor(id / 2)
        ];
        assert.equal(
          portraits[age][axis][sex],
          `../assets/characters-v2/el-${name}-${male ? "m" : "f"}-${age}.webp`,
        );
      }
});
test("신규 성별은 미지정이고 수정하면 사진이 바뀌고 해금과 ID는 유지돼요", () => {
  assert.equal(initial.male, undefined);
  const profile = { ...initial, key: "p", open: [1, 2], male: false };
  let list = [profile];
  for (const male of [true, false]) {
    list = updateProfile(list, "p", { ...initial, male });
    assert.equal(list.length, 1);
    assert.deepEqual(list[0], { ...profile, male });
    assert.equal(portraitIndex(7, list[0].male)[1], male ? 1 : 0);
  }
});
test("기기의 지원 언어를 순서대로 찾아요", () => {
  for (const tag of [
    "ko-KR",
    "en-US",
    "ja-JP",
    "zh-TW",
    "es-MX",
    "pt-BR",
    "fr-FR",
    "de-DE",
    "ru-RU",
  ])
    assert.equal(detectLanguage([tag]), tag.slice(0, 2));
  assert.equal(detectLanguage(["vi-VN"]), "en");
  assert.equal(detectLanguage(["vi-VN", "pt-PT", "en"]), "pt");
  assert.equal(detectLanguage([]), "en");
});
test("한국어 최초 화면 제목, 이름, 성별, 날짜, 시간, 저장은 한국어예요", () => {
  const lang = detectLanguage(["ko-KR", "en-US"]);
  assert.equal(appName(lang), "케이사주");
  const w = words[languages.indexOf(lang)];
  assert.deepEqual(
    [14, 4, 58, 10, 11, 5, 47, 13, 52].map((i) => w[i]),
    [
      "프로필 추가",
      "이름",
      "성별",
      "여성",
      "남성",
      "생년월일",
      "출생 시간",
      "저장",
      "성별을 선택해 주세요",
    ],
  );
});
test("서울과 다른 도시, 매핑 없는 시간대의 경도를 추정해요", () => {
  assert.equal(locationFor("Asia/Seoul").longitude, "126.978");
  assert.equal(locationFor("America/New_York").longitude, "-74");
  assert.equal(locationFor("Asia/Kathmandu", 345).longitude, "86.25");
  assert.equal(locationFor("America/Halifax", -240).longitude, "-60");
});
test("윤년, 평년, 월말, 음력의 마지막 날을 보정해요", () => {
  for (const [y, m, day] of [
    [2000, 2, 29],
    [2023, 2, 28],
    [2024, 2, 29],
    [2025, 4, 30],
    [2025, 12, 31],
  ])
    assert.equal(lastDay(y, m), day);
  assert.equal(lastDay(2024, 1, true), 29);
  assert.equal(lastDay(2024, 2, true), 30);
});

test("모든 지원 언어에 오행별 제목과 설명이 있어요", async () => {
  const { profiles } = await import("../src/editorial.ts");
  for (const lang of languages) {
    const rows = profiles[lang];
    assert.equal(rows.length, 5);
    assert.equal(new Set(rows.map(([title]) => title)).size, 5);
    for (const [title, subtitle] of rows) {
      assert.ok(title.trim() && subtitle.trim());
      assert.doesNotMatch(title + subtitle, /[·|\n]/);
    }
  }
});
