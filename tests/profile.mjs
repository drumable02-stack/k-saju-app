import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import {
  portraitIndex,
  portraitSeed,
  portraitPair,
  updateProfile,
  lastDay,
  locationFor,
} from "../src/profile.ts";
import { chart, initial } from "../src/chart.ts";
import { detectLanguage, appName, languages, words } from "../src/words.ts";

const source = readFileSync("src/portraits.ts", "utf8");
const { portraits, portraitVariants } = runInNewContext(
  source.replaceAll("export const", "const") +
    "\n({portraits,portraitVariants})",
  { require: (path) => path },
);
test("기존 50개 기본 사진 호출과 신규 변주 300장의 오행·성별·연령대가 일치해요", () => {
  for (const age of "tymse")
    for (const male of [true, false])
      for (let id = 0; id < 10; id++) {
        const [axis, sex] = portraitIndex(id, male);
        const name = ["wood", "fire", "earth", "metal", "water"][
          Math.floor(id / 2)
        ];
        const variants = portraitVariants[age][axis][sex];
        assert.equal(variants.length, 6);
        for (let v = 0; v < 6; v++)
          assert.equal(
            variants[v],
            `../assets/characters-v2/el-${name}-${male ? "m" : "f"}-${age}${v ? "-v" + (v + 1) : ""}.webp`,
          );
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

const birth = {
  ...initial,
  date: "1989-01-13",
  time: "00:00",
  name: "민준",
  male: true,
};
const { rows } = chart(birth);
test("프로필 해시는 이름 표기와 시간 모름을 정규화하고 생년월일시·달력·연주·일주를 반영해요", () => {
  const seed = portraitSeed(birth, rows);
  assert.equal(seed, 3579093480);
  assert.equal(
    portraitSeed({ ...birth, name: " 민준 ".normalize("NFD") }, rows),
    seed,
  );
  const unknown = { ...birth, unknown: true };
  assert.equal(
    portraitSeed(unknown, rows),
    portraitSeed({ ...unknown, time: "19:53" }, rows),
  );
  for (const patch of [
    { name: "지우" },
    { date: "1988-01-13" },
    { date: "1989-02-13" },
    { date: "1989-01-14" },
    { time: "00:01" },
    { time: "01:00" },
    { unknown: true },
    { lunar: true },
  ]) {
    assert.notEqual(portraitSeed({ ...birth, ...patch }, rows), seed);
  }
  assert.notEqual(
    portraitSeed({ ...birth, lunar: true }, rows),
    portraitSeed({ ...birth, lunar: true, leap: true }, rows),
  );
  for (const index of [0, 2])
    for (const key of ["id", "branch"]) {
      const changed = rows.map((row, i) =>
        i === index ? { ...row, [key]: row[key] + 1 } : row,
      );
      assert.notEqual(portraitSeed(birth, changed), seed);
    }
});
test("동일한 생년월일시와 성별인 6000개 프로필에서 두 사람 모두 6가지로 고르게 분산돼요", () => {
  const own = Array(6).fill(0),
    other = Array(6).fill(0);
  const group = portraitVariants.m;
  for (let i = 0; i < 6000; i++) {
    const p = { ...birth, name: "민준" + i };
    const pair = portraitPair(p, rows, "m", 0, false, group);
    assert.deepEqual(portraitPair({ ...p }, rows, "m", 0, false, group), pair);
    const a = group[4][1].indexOf(pair.portrait),
      b = group[0][0].indexOf(pair.partner);
    assert.ok(a >= 0 && b >= 0);
    own[a]++;
    other[b]++;
  }
  for (const count of [...own, ...other])
    assert.ok(count >= 900 && count <= 1100, count);
});
test("투샷은 같은 연령대를 쓰고 상대 설정이 바뀌어도 내 사진은 유지되며 같은 사진은 피합니다", () => {
  for (const age of "tymse") {
    const group = portraitVariants[age];
    for (let i = 0; i < 100; i++) {
      const p = { ...birth, name: "Alex" + i };
      const a = portraitPair(p, rows, age, 0, false, group);
      const b = portraitPair(p, rows, age, 8, true, group);
      assert.ok(group[0][0].includes(a.partner));
      assert.ok(group[4][1].includes(b.partner));
      assert.equal(a.portrait, b.portrait);
      assert.notEqual(b.portrait, b.partner);
    }
  }
});
