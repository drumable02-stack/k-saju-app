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
import { balance, compare, report, chemistry } from "../src/insight.ts";
import policy from "../src/privacy.json" with { type: "json" };
test("강약 동률과 시간 미상", () => {
  assert.deepEqual(balance([2, 0, 2, 0, 2]), [
    [0, 2, 4],
    [1, 3],
  ]);
  const a = read("1990-05-15", "", { unknown: true }),
    b = read("1989-10-01");
  const match = compare(a, b);
  assert.deepEqual(
    { ...match, kind: [0, 2, 1, 4, 3][match.kind] },
    compare(b, a),
  );
  assert.deepEqual(match, compare(a, { ...b, rows: b.rows.slice(0, 3) }));
  assert.equal(match.scores.length, 4);
  assert.equal(
    match.total,
    Math.round(match.scores.reduce((x, y) => x + y) / 4),
  );
  assert.ok(match.scores.every((x) => x >= 0 && x <= 100));
});
test("9개 언어, 60가지 일주, 네 주제별 네 단락과 궁합", async () => {
  for (const [i, lang] of languages.entries()) {
    const copy = (await import("../src/copy/" + lang + ".ts")).default;
    assert.deepEqual(
      copy.map((x) => x.length),
      [18, 5, 5, 5, ...Array(20).fill(6), ...Array(8).fill(3), 4, 5, 10],
    );
    assert.ok(copy.flat().every((x) => x.trim()));
    const results = new Set();
    for (let d = 1; d <= 60; d++) {
      const a = read(new Date(Date.UTC(2000, 0, d)).toISOString().slice(0, 10));
      for (let k = 0; k < 4; k++) {
        const sections = report(a, k, copy, readings[i], 3);
        assert.equal(sections.length, 4);
        assert.ok(
          sections.every((x) => x.lead && x.body && x.focus && x.title),
        );
        assert.equal(
          sections[1].axis,
          [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4][a.rows[2].branch],
        );
        for (const x of sections) {
          assert.doesNotMatch(x.body, /undefined|[{}]|NaN/);
          assert.ok(x.body.split("\n").length >= 3);
          assert.ok(!x.body.split("\n").includes(x.lead));
        }
        if (k === 3) assert.equal(sections[0].theme, readings[i][3]);
        results.add(
          JSON.stringify(sections.map(({ lead, body }) => [lead, body])),
        );
      }
    }
    assert.equal(results.size, 240);
  }
});
test("개인정보처리방침 웹 문서와 앱 본문 일치", () => {
  const html = readFileSync("docs/index.html", "utf8");
  for (const value of Object.values(policy).flat(2))
    assert.ok(html.includes(value));
});
test("오행 분포에 따라 주제별 함정과 실천이 바뀐다", async () => {
  const copy = (await import("../src/copy/ko.ts")).default;
  const c = read("2001-03-14");
  for (let topic = 0; topic < 4; topic++) {
    const versions = Array.from({ length: 5 }, (_, i) =>
      report(
        {
          ...c,
          counts: Array.from({ length: 5 }, (_, j) =>
            i === j ? 4 : j === (i + 1) % 5 ? 0 : 1,
          ),
        },
        topic,
        copy,
        readings[0],
        2,
      ),
    );
    for (const k of [2, 3])
      assert.equal(new Set(versions.map((v) => v[k].lead)).size, 5);
  }
});
const samples = [
  read("1989-01-13", "00:00", { male: true }),
  read("1995-07-22", "14:30", { male: false }),
  read("2001-11-05", "08:15", { male: true }),
];
test("같은 일주도 월과 분포에 따라 네 주제의 네 본문 및 현실 사례가 달라진다", async () => {
  assert.equal(samples[0].rows[2].han, samples[2].rows[2].han);
  for (const [i, lang] of languages.entries()) {
    const copy = (await import("../src/copy/" + lang + ".ts")).default;
    for (let topic = 0; topic < 4; topic++) {
      const reports = samples.map((c) =>
        report(c, topic, copy, readings[i], 2, 2026),
      );
      for (let block = 0; block < 4; block++) {
        const bodies = reports.map((x) => x[block].body);
        assert.equal(new Set(bodies).size, 3);
        assert.equal(
          new Set(bodies.map((x) => x.split("\n").slice(-2).join("\n"))).size,
          3,
          lang + topic + block,
        );
      }
      if (topic === 3)
        samples.forEach((c, j) => {
          const next = c.cycles.find((x) => x.age > 2026 - c.birthYear);
          const element =
            copy[1]["갑을병정무기경신임계".indexOf(next.korean[0]) >> 1];
          const transition = reports[j][3].body.split("\n")[1];
          assert.ok(
            transition.includes(String(next.age)) &&
              transition.includes(element),
          );
        });
    }
  }
});
test("궁합 5가지 방향과 점수 3구간별 해석", async () => {
  const copy = (await import("../src/copy/ko.ts")).default;
  const a = samples[0];
  const kinds = new Set(),
    bands = new Set();
  for (let i = 0; i < 60; i++) {
    const b = read(
      new Date(Date.UTC(1990, 0, i + 1)).toISOString().slice(0, 10),
    );
    const m = chemistry(a, b, copy);
    kinds.add(m.kind);
    bands.add(m.band);
    assert.equal(m.total, compare(b, a).total);
    assert.equal(m.lines.length, 3);
    for (const [j, line] of m.lines.entries()) {
      assert.ok(line.startsWith(copy[24 + m.kind][j]));
      assert.ok(line.includes(copy[29 + m.band][j]));
    }
  }
  assert.equal(kinds.size, 5);
  assert.equal(bands.size, 3);
});
