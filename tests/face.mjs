import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { measure, thirds, reading, demo } from "../src/geometry.ts";
import { profiles } from "../src/editorial.ts";
import { languages } from "../src/words.ts";

const copy = JSON.parse(readFileSync("src/faceCopy.json", "utf8"));
const sample = {
  width: 300,
  height: 360,
  smile: 0.7,
  outline: [
    [150, 30],
    [50, 160],
    [250, 160],
    [85, 250],
    [215, 250],
    [150, 300],
  ],
  browL: [[95, 120]],
  browR: [[205, 120]],
  eyeL: [
    [85, 140],
    [125, 150],
  ],
  eyeR: [
    [175, 140],
    [215, 150],
  ],
  nose: [
    [130, 210],
    [170, 210],
  ],
  bridge: [
    [150, 140],
    [150, 200],
  ],
  mouth: [
    [110, 240],
    [190, 240],
  ],
};
test("삼정 비율은 100으로 합산되고 사진 크기와 위치에 무관해요", () => {
  assert.deepEqual(thirds(30, 120, 210, 300), [33, 34, 33]);
  assert.deepEqual(thirds(0, 80, 200, 400), [20, 30, 50]);
  assert.equal(measure(sample).dominant, 1);
  const scaled = Object.fromEntries(
    Object.entries(sample).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.map(([x, y]) => [2 * x + 10, 2 * y + 20]) : v,
    ]),
  );
  const result = measure({ ...scaled, width: 620, height: 750 });
  assert.deepEqual(result.parts, measure(sample).parts);
  assert.deepEqual(result.metrics, measure(sample).metrics);
  assert.equal(result.balance, 100);
  assert.deepEqual(result.guides.ys, [80, 260, 440, 620]);
});
test("오관의 너비, 간격, 코 길이, 턱과 미소를 각각 측정해요", () => {
  const r = measure(sample);
  assert.deepEqual(r.metrics, [20, 45, 26, 20, 40, 65]);
  assert.equal(r.smile, 70);
  assert.equal(measure({ ...sample, smile: undefined }).smile, null);
  assert.deepEqual(r.choices, [1, 1, 1]);
  const narrow = measure({
    ...sample,
    eyeL: [
      [108, 130],
      [132, 140],
    ],
    eyeR: [
      [168, 130],
      [192, 140],
    ],
    bridge: [[150, 160]],
    mouth: [
      [128, 240],
      [184, 240],
    ],
    smile: 0.1,
  });
  assert.deepEqual(narrow.choices, [0, 0, 0]);
  assert.ok(narrow.balance < 100);
  assert.equal(r.shape, 0);
  assert.equal(
    measure({
      ...sample,
      outline: [
        [150, 30],
        [50, 160],
        [250, 160],
        [60, 250],
        [240, 250],
        [150, 300],
      ],
    }).shape,
    2,
  );
  assert.equal(
    measure({
      ...sample,
      outline: [
        [150, 30],
        [30, 160],
        [270, 160],
        [85, 250],
        [215, 250],
        [150, 300],
      ],
    }).shape,
    1,
  );
  assert.equal(
    measure({
      ...sample,
      outline: [
        [150, 30],
        [65, 160],
        [235, 160],
        [85, 250],
        [215, 250],
        [150, 300],
      ],
    }).shape,
    3,
  );
});
test("잘못된 경계와 누락된 얼굴 좌표를 시연값으로 대체하지 않아요", () => {
  assert.throws(() => thirds(10, 90, 90, 140));
  for (const patch of [
    { outline: [] },
    { eyeR: [] },
    { width: 200 },
    { mouth: [[5, 10]] },
    {
      nose: [
        [10, 110],
        [20, 115],
      ],
    },
  ])
    assert.throws(() => measure({ ...sample, ...patch }));
});
test("9개 언어의 키워드 세 개, 시기별 풀이, 오관 해석과 네 문장 시너지", () => {
  const doc = readFileSync("docs/index.html", "utf8");
  for (const lang of languages) {
    const c = copy[lang];
    assert.equal(c.ui.length, 42);
    assert.ok(doc.includes(c.privacy));
    assert.equal(c.phases.length, 6);
    assert.equal(c.organs.length, 6);
    for (const line of c.keywords) assert.equal(line.split(" · ").length, 3);
    const all = new Set();
    for (let axis = 0; axis < 5; axis++) {
      const a = reading(demo, axis, c, profiles[lang][axis][1]);
      assert.deepEqual(a.phases, [c.phases[0], c.phases[3], c.phases[4]]);
      assert.deepEqual(a.organs, [c.organs[1], c.organs[3], c.organs[5]]);
      assert.equal(a.synergy.length, 4);
      assert.ok(a.synergy.every((s) => s?.trim()));
      assert.equal(a.synergy.join(" ").match(/[.?!。？！]/g)?.length, 4, lang);
      all.add(a.synergy.join(" "));
      const b = reading(
        { ...demo, dominant: 2, shape: 3, choices: [0, 0, 0] },
        axis,
        c,
        profiles[lang][axis][1],
      );
      assert.notDeepEqual(a.synergy, b.synergy);
      assert.notDeepEqual(a.organs, b.organs);
    }
    assert.equal(all.size, 5);
  }
});
