import test from "node:test";
import assert from "node:assert/strict";
import { chart, initial, yearStem } from "../src/chart.ts";
import { words, readings, appName, languages } from "../src/words.ts";
import { readFileSync } from "node:fs";
import { balance, compare, report, chemistry } from "../src/insight.ts";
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
          assert.equal(sentences(x.body).length, 4);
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
  const policy = JSON.parse(readFileSync("src/privacy.json", "utf8"));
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

const sentences = (text) =>
  text
    .split(/[.。]/u)
    .map((x) => x.trim())
    .filter(Boolean);
test("한국어 해요체 및 네 문장 형식", async () => {
  const ko = readFileSync("src/copy/ko.ts", "utf8");
  assert.doesNotMatch(ko, /입니다|습니다/);
  for (const x of (await import("../src/copy/ko.ts")).default.reports.flat(2)) {
    assert.ok(x.body.length >= 100);
    for (const sentence of sentences(x.body))
      assert.match(sentence, /(요|죠)$/u);
  }
});
test("720개 문단은 선택한 주제·오행·블록의 원문만 사용한다", async () => {
  let checked = 0;
  for (const [i, lang] of languages.entries()) {
    const copy = (await import("../src/copy/" + lang + ".ts")).default;
    const seen = new Set();
    for (let topic = 0; topic < 4; topic++)
      for (let slot = 0; slot < 4; slot++)
        for (let axis = 0; axis < 5; axis++) {
          const original = samples[0];
          const c = {
            ...original,
            id: axis * 2,
            counts: Array.from({ length: 5 }, (_, j) =>
              j === axis ? (slot === 3 ? 0 : 4) : slot === 3 ? 2 : 1,
            ),
            rows: original.rows.map((r, j) =>
              j === 2
                ? { ...r, id: axis * 2, branch: [2, 5, 4, 8, 0][axis] }
                : r,
            ),
          };
          const entry = copy.reports[topic][axis][slot];
          const result = report(c, topic, copy, readings[i], 2, 2026)[slot];
          const values = {
            character: readings[i][c.id].split(/ · |・/)[0],
            e: copy.elements[axis],
            m: copy.elements[0],
            n: c.counts[axis],
            annual: copy.elements[1],
            age: 47,
            years: "лет",
            few: "하나도 없어서",
            nextElement: copy.elements[3],
          };
          assert.equal(result.axis, axis);
          assert.equal(result.lead, entry.lead);
          assert.equal(
            result.body,
            entry.body.replace(/\{([^{}]+)\}/g, (_, key) =>
              key.includes("|")
                ? key.split("|")[values.n === 4 ? 1 : key.split("|").length - 1]
                : values[key],
            ),
          );
          assert.doesNotMatch(result.body, /undefined|[{}\n]/);
          assert.ok(
            result.body.length >=
              (lang === "ko"
                ? 100
                : lang === "zh"
                  ? 45
                  : lang === "ja"
                    ? 65
                    : 110),
            lang + topic + slot + axis,
          );
          assert.equal(new Set(sentences(result.body)).size, 4);
          assert.equal(sentences(result.body).length, 4);
          seen.add(result.body);
          checked++;
        }
    assert.equal(seen.size, 80);
  }
  assert.equal(checked, 720);
});
test("서울 출생 세 사례의 본문과 실제 다음 대운, 범위 밖 처리", async () => {
  assert.equal(samples[0].rows[2].han, samples[2].rows[2].han);
  for (const [i, lang] of languages.entries()) {
    const copy = (await import("../src/copy/" + lang + ".ts")).default;
    for (let topic = 0; topic < 4; topic++) {
      const reports = samples.map((c) =>
        report(c, topic, copy, readings[i], 2, 2026),
      );
      for (let slot = 0; slot < 4; slot++) {
        const bodies = reports.map((x) => x[slot].body);
        assert.equal(new Set(bodies).size, 3, lang + topic + slot);
      }
      for (const sections of reports) {
        const lines = sections.flatMap((x) => sentences(x.body));
        assert.equal(new Set(lines).size, 16, lang + topic);
      }
      if (topic === 3)
        samples.forEach((c, j) => {
          const next = c.cycles.find((x) => x.age > 2026 - c.birthYear);
          const element =
            copy.elements["갑을병정무기경신임계".indexOf(next.korean[0]) >> 1];
          const transition = reports[j][3].body;
          assert.ok(
            transition.includes(String(next.age)) &&
              transition.includes(element),
          );
          const last = report(
            { ...c, cycles: [] },
            3,
            copy,
            readings[i],
            2,
            2026,
          )[3];
          assert.doesNotMatch(last.body, /undefined|[{}]|NaN/);
          assert.equal(sentences(last.body).length, 4);
        });
    }
  }
});
test("궁합 다섯 관계와 세 점수 구간은 각자 완결된 문단을 쓴다", async () => {
  for (const lang of languages) {
    const copy = (await import("../src/copy/" + lang + ".ts")).default;
    const kinds = new Set(),
      bands = new Set();
    for (let i = 0; i < 60; i++) {
      const a = samples[0],
        b = read(new Date(Date.UTC(1990, 0, i + 1)).toISOString().slice(0, 10));
      const m = chemistry(a, b, copy);
      kinds.add(m.kind);
      bands.add(m.band);
      assert.equal(m.total, compare(b, a).total);
      assert.equal(m.lines.length, 3);
      assert.ok(m.summary.includes(String(m.total)));
      for (const line of [m.summary, ...m.lines]) {
        assert.doesNotMatch(line, /[{}\n]/);
        assert.ok([3, 4].includes(sentences(line).length));
      }
    }
    assert.equal(kinds.size, 5);
    assert.equal(bands.size, 3);
  }
});
