import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attend } from "../src/features.ts";
import { cycle, scores, reminderState } from "../src/dashboard.ts";
test("모든 총점과 4개 분야 점수는 60~99 사이이며 같은 날 재현되고 다음 날 바뀌어요", () => {
  for (const hash of [0, 321080, 4294967295]) {
    let previous = [];
    for (let day = 20000; day < 21000; day++) {
      const current = scores(hash, day);
      assert.deepEqual(current, scores(hash, day));
      assert.equal(current.parts.length, 4);
      const all = [current.total, ...current.parts];
      assert.ok(
        all.every(
          (n, i) =>
            Number.isInteger(n) && n >= 60 && n <= 99 && n !== previous[i],
        ),
      );
      previous = all;
    }
  }
  assert.notDeepEqual(scores(1, 23001), scores(2, 23001));
});
test("연속 출석 7일마다 무료 1회, 사용 후 재실행해도 중복 지급 없이 다음 주기 시작", () => {
  let visit, claimed;
  for (let day = 1; day <= 15; day++) {
    visit = attend(visit, day);
    const result = cycle(visit, claimed);
    assert.equal(result.progress, ((day - 1) % 7) + 1);
    assert.equal(result.free, day === 7 || day === 14);
    if (result.free) claimed = day;
    const restored = JSON.parse(JSON.stringify({ visit, claimed }));
    assert.equal(
      cycle(attend(restored.visit, day), restored.claimed).free,
      false,
    );
  }
  visit = attend(visit, 17);
  assert.deepEqual(cycle(visit, claimed), { free: false, progress: 1 });
  assert.equal(visit.longest, 15);
});
test("기본 08:00은 동의 전까지 꺼져 있고 안내 및 예약 시간은 저장 후 복구돼요", () => {
  const state = reminderState();
  assert.deepEqual(state, { alarm: "", alarmTime: "08:00", asked: false });
  const restore = (s) => reminderState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restore({ ...state, asked: true }), {
    ...state,
    asked: true,
  });
  const active = restore({ alarm: "07:25" });
  assert.deepEqual(active, { alarm: "07:25", alarmTime: "07:25", asked: true });
  assert.deepEqual(restore({ ...active, alarm: "" }), { ...active, alarm: "" });
});
test("9개 언어 대시보드와 요약 10종", () => {
  const locales = JSON.parse(readFileSync("src/dashboardCopy.json", "utf8"));
  assert.deepEqual(Object.keys(locales).sort(), [
    "de",
    "en",
    "es",
    "fr",
    "ja",
    "ko",
    "pt",
    "ru",
    "zh",
  ]);
  for (const t of Object.values(locales)) {
    assert.deepEqual(Object.keys(t), Object.keys(locales.ko));
    assert.equal(new Set(t.summary).size, 10);
    assert.ok(Object.values(t).every(Boolean));
  }
});
