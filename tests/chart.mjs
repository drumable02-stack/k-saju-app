import test from "node:test";
import assert from "node:assert/strict";
import { chart, initial } from "../src/chart.ts";
const read = (date, time = "12:00", extra = {}) =>
  chart({ ...initial, date, time, ...extra });
test("입춘 17:27 KST", () => {
  assert.equal(read("2024-02-04", "17:26").rows[0].han, "癸卯");
  assert.equal(read("2024-02-04", "17:27").rows[0].han, "甲辰");
  assert.equal(
    read("2024-02-04", "09:27", { zone: "Europe/Madrid", longitude: "-3.7" })
      .rows[0].han,
    "甲辰",
  );
});
test("음력과 윤달", () => {
  assert.deepEqual(
    read("2024-01-01", undefined, { lunar: true }),
    read("2024-02-10"),
  );
  assert.deepEqual(
    read("2023-02-01", undefined, { lunar: true, leap: true }),
    read("2023-03-22"),
  );
});
test("시간 모름", () => {
  const r = read("1990-05-15", "", { unknown: true });
  assert.equal(r.rows.length, 3);
  assert.equal(
    r.counts.reduce((a, b) => a + b),
    6,
  );
});
test("서울 진태양시", () =>
  assert.equal(read("1990-05-15", "07:05").rows[3].branch, 3));
import { yearStem } from "../src/chart.ts";
import { words, readings } from "../src/words.ts";
test("연초 세운 입춘 기준", () => {
  assert.equal(yearStem(new Date("2024-02-04T08:26Z")), 9);
  assert.equal(yearStem(new Date("2024-02-04T08:27Z")), 0);
});
test("존재하지 않는 날짜와 윤달, DST 공백 거부", () => {
  assert.throws(() => read("2023-02-29"));
  assert.throws(() =>
    read("2024-02-01", undefined, { lunar: true, leap: true }),
  );
  assert.throws(() =>
    read("2024-03-10", "02:30", { zone: "America/New_York", longitude: "-74" }),
  );
});
test("9개 언어의 화면 및 해석 문구", () => {
  for (const rows of [words, readings]) {
    assert.equal(rows.length, 9);
    for (const row of rows) {
      assert.equal(row.length, rows[0].length);
      assert.ok(row.every(Boolean));
    }
  }
});
import { appName, languages } from "../src/words.ts";
import { readFileSync } from "node:fs";
test("앱과 홈 화면 표시명", () => {
  const { expo } = JSON.parse(readFileSync("app.json", "utf8"));
  for (const lang of languages) {
    const expected = lang === "ko" ? "케이사주" : "K-Saju";
    assert.equal(appName(lang), expected);
    if (!expo.locales[lang]) assert.equal(expo.name, expected);
    else {
      const { ios, android } = JSON.parse(
        readFileSync(expo.locales[lang], "utf8"),
      );
      assert.equal(ios.CFBundleDisplayName, expected);
      assert.equal(android.app_name, expected);
    }
  }
});
