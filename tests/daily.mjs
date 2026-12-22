import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onboarding } from "../src/draft.ts";
import { initial, chart, daily, icons } from "../src/chart.ts";
import {
  dailyPlan,
  supportingElement,
  dayText,
  dayTags,
  topics,
  dailyOpen,
  dateKey,
} from "../src/daily.ts";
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
  const plan = (d) =>
    dailyPlan(
      portraitSeed(birth, c.rows),
      d,
      daily(new Date(2026, 0, 2 + d - day)),
    );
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
const messages = JSON.parse(readFileSync("src/dailyCopy.json", "utf8"));
test("Every calendar icon has a localized name and meaning, with complete daily pools", () => {
  assert.deepEqual(Object.keys(messages).sort(), [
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
  assert.equal(new Set(icons).size, 10);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.add.includes("{n}"));
    assert.equal(t.legend.length, icons.length);
    icons.forEach((icon, i) => {
      const [name, meaning] = t.legend[i];
      assert.ok(name.trim() && meaning.trim(), lang + icon);
    });
    for (const key of ["lead", ...topics, "end", "mood", "place", "moment"]) {
      assert.equal(t[key].length, 10);
      assert.equal(
        new Set(t[key].map((s) => s.trim()).filter(Boolean)).size,
        10,
        lang + key,
      );
    }
  }
});
test("Actual day stems yield reproducible, unique readings over 365 days and the full 1000-day cycle", () => {
  const hash = portraitSeed(birth, chart(birth).rows);
  const plans = Array.from({ length: 1000 }, (_, i) => {
    const date = new Date(2027, 10, 16 + i, 12);
    const args = [hash, localDay(date), daily(date)];
    const plan = dailyPlan(...args);
    assert.deepEqual(plan, dailyPlan(...args));
    return plan;
  });
  for (const [lang, t] of Object.entries(messages)) {
    for (const topic of [...topics, "tags"]) {
      const lines = plans.map((p) =>
        topic === "tags" ? dayTags(t, p) : dayText(t, lang, p, topic),
      );
      assert.equal(new Set(lines.slice(0, 365)).size, 365, lang + " " + topic);
      assert.equal(new Set(lines).size, 1000, lang + " " + topic);
      if (topic !== "tags")
        assert.ok(
          lines.every((line) => line.split(/[.!?。！？]/u).length === 4),
          lang + " " + topic,
        );
    }
  }
});

test("Each natal stem gets the two days that nourish its element", () => {
  // Wood → Fire → Earth → Metal → Water → Wood
  for (const [support, natal] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 0],
  ]) {
    for (const id of [2 * natal, 2 * natal + 1]) {
      assert.equal(supportingElement(id), support);
      for (let x = 0; x < 10; x++) {
        const energy = ((x >> 1) - (id >> 1) + 5) % 5;
        assert.equal(x >> 1 === supportingElement(id), energy === 4);
      }
    }
  }
});

test("All nine calendar translations explain five distinct pairs and every legend key", () => {
  for (const [lang, { calendar }] of Object.entries(messages)) {
    for (const key of [
      "birth",
      "selected",
      "favorable",
      "why",
      "cycle",
      "tip",
      "note",
    ]) {
      assert.ok(calendar[key]?.trim(), lang + "." + key);
    }
    assert.equal(calendar.reasons.length, 5, lang);
    assert.equal(new Set(calendar.reasons).size, 5, lang);
    for (const reason of calendar.reasons) assert.ok(reason.trim(), lang);
  }
});

test("Nine languages cover every birth pillar, animal and element", () => {
  const guides = JSON.parse(readFileSync("src/pillarCopy.json", "utf8"));
  assert.deepEqual(Object.keys(guides).sort(), Object.keys(messages).sort());
  for (const [lang, g] of Object.entries(guides)) {
    for (const k of ["title", "hint", "support", "nourish"])
      assert.ok(g[k]?.trim(), lang + k);
    for (const [entries, n] of [
      [g.roles, 4],
      [g.animals, 12],
      [g.traits, 5],
    ]) {
      assert.equal(entries.length, n, lang);
      assert.equal(
        new Set(entries.map((x) => (Array.isArray(x) ? x[0] : x))).size,
        n,
        lang,
      );
      for (const value of entries.flat()) assert.ok(value.trim(), lang);
    }
    for (const animal of g.animals) assert.equal(animal.length, 2, lang);
  }
});

test("Pillars show entered birth values and hide stale times in nine languages", async () => {
  const { pillarValues } = await import("../src/pillarBirth.ts");
  const guides = JSON.parse(readFileSync("src/pillarCopy.json", "utf8"));
  const input = { date: "1989-01-13", time: "00:30", unknown: false };
  for (const [lang, { unknownTime }] of Object.entries(guides)) {
    assert.ok(unknownTime?.trim(), lang);
    const date =
      lang === "ko" ? ["1989년", "1월", "13일"] : ["1989", "01", "13"];
    assert.deepEqual(pillarValues(lang, unknownTime, input), [
      ...date,
      "00:30",
    ]);
    for (const change of [{ unknown: true }, { time: "" }]) {
      assert.deepEqual(
        pillarValues(lang, unknownTime, { ...input, ...change }),
        [...date, unknownTime],
      );
    }
  }
});
