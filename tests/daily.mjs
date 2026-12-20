import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onboarding } from "../src/draft.ts";
import { initial, chart } from "../src/chart.ts";
import { dailyPlan, dailyOpen, dateKey } from "../src/daily.ts";
import { portraitPair, portraitSeed } from "../src/profile.ts";
import { gated, localDay, partnerStem } from "../src/features.ts";

const birth = {
  ...initial,
  name: "민준",
  male: false,
  time: "08:15",
  date: "2001-11-05",
};
test("Onboarding saves every change in order, restores after recreation and clears on completion", async () => {
  const data = new Map();
  const storage = {
    async getItem(k) {
      return data.get(k);
    },
    async setItem(k, v) {
      data.set(k, v);
    },
    async removeItem(k) {
      data.delete(k);
    },
  };
  const draft = onboarding(storage);
  assert.equal(await draft.restore(), undefined);
  const latest = { ...birth, lunar: true, leap: true, unknown: true };
  await Promise.all([
    draft.save(initial),
    draft.save(birth),
    draft.save(latest),
  ]);
  assert.equal(data.size, 1);
  assert.ok(data.has("saju.onboarding.draft"));
  assert.deepEqual(await onboarding(storage).restore(), latest);
  await Promise.all([draft.save(birth), draft.clear()]);
  assert.equal(await onboarding(storage).restore(), undefined);
});
test("Local midnight rotates the partner inside the preferred pool while the owner stays fixed", () => {
  const c = chart(birth),
    mate = partnerStem(c.id, c.counts);
  const group = Array.from({ length: 5 }, (_, e) =>
    [0, 1].map((g) => Array.from({ length: 6 }, (_, i) => [e, g, i].join("-"))),
  );
  const pair = (day) =>
    portraitPair(birth, c.rows, "y", mate, true, group, day);
  const day = localDay(new Date(2026, 0, 2, 23, 59));
  assert.equal(dateKey(day), "2026-01-02");
  assert.deepEqual(pair(day), pair(day));
  assert.equal(pair(day).portrait, pair(day + 1).portrait);
  assert.equal(
    new Set(Array.from({ length: 6 }, (_, i) => pair(day + i).partner)).size,
    6,
  );
  const plan = (d) => dailyPlan(portraitSeed(birth, c.rows), d);
  assert.deepEqual(plan(day), plan(day));
  assert.notEqual(plan(day).phase, plan(day + 1).phase);
});
test("Love ignores legacy permanent unlocks, closes at midnight and requires its own earned event", async () => {
  const p = { open: [1], daily: { insight: dateKey(100) } };
  const access = () => dailyOpen(p.daily, "love", 100);
  assert.equal(access(), false);
  const watch = (earned) =>
    gated(
      async () => earned,
      async () => (p.daily.love = dateKey(100)),
    );
  await watch(false);
  assert.equal(access(), false);
  await watch(true);
  assert.equal(access(), true);
  assert.equal(dailyOpen(p.daily, "love", 101), false);
  assert.equal(dailyOpen(p.daily, "insight", 101), false);
});
test("All nine daily translations have complete tips and numbered ad prompts", () => {
  const copy = JSON.parse(readFileSync("src/dailyCopy.json", "utf8"));
  assert.equal(Object.keys(copy).length, 9);
  for (const t of Object.values(copy)) {
    assert.ok(t.add.includes("{n}"));
    for (const k of ["money", "work", "love", "vibe", "reel", "timing", "tags"])
      assert.equal(new Set(t[k]).size, 3);
  }
});
