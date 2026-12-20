import test from "node:test";
import assert from "node:assert/strict";
import {
  games,
  defaultGame,
  luckySeed,
  drawNumbers,
  nextDraw,
} from "../src/lottery.ts";
import { gated } from "../src/features.ts";
import { readFileSync } from "node:fs";
const menu = JSON.parse(
  readFileSync(new URL("../src/menu.json", import.meta.url), "utf8"),
);

test("Every lottery uses its own main and bonus pools without replacement", () => {
  const rules = {
    kr: [6, 45, 0, 0],
    power: [5, 69, 1, 26],
    mega: [5, 70, 1, 24],
    jp: [6, 43, 0, 0],
    cn: [6, 33, 1, 16],
    euro: [5, 50, 2, 12],
    ru: [6, 45, 0, 0],
  };
  assert.deepEqual(Object.keys(games).sort(), Object.keys(rules).sort());
  for (const [game, [n, max, b, limit]] of Object.entries(rules)) {
    const g = games[game];
    assert.deepEqual([g.count, g.max, g.extra, g.limit], [n, max, b, limit]);
    for (let round = 0; round < 250; round++) {
      const result = drawNumbers(game, 77, round);
      assert.deepEqual(result, drawNumbers(game, 77, round));
      for (const [pool, count, upper] of [
        [result.main, n, max],
        [result.bonus, b, limit],
      ]) {
        assert.equal(pool.length, count);
        assert.equal(new Set(pool).size, count);
        assert.ok(
          pool.every((x) => Number.isInteger(x) && x >= 1 && x <= upper),
        );
      }
    }
  }
});
test("Seed follows calendar, birth date, stem, elements and game", () => {
  const seed = (
    game = "kr",
    date = "1990-01-01",
    id = 1,
    counts = [1, 1, 1, 2, 3],
    day = 20000,
  ) => luckySeed(game, date, { id, counts }, day);
  assert.equal(seed(), seed());
  assert.equal(
    new Set([
      seed(),
      seed("jp"),
      seed("kr", "1990-01-02"),
      seed("kr", undefined, 2),
      seed("kr", undefined, 1, [1, 1, 2, 1, 3]),
      seed("kr", undefined, 1, undefined, 20001),
      seed("kr", undefined, 1, undefined, 20007),
    ]).size,
    7,
  );
});
test("Only earned rewards advance one selected game, new seed resets its round", async () => {
  let draws = {};
  const watch = (earned) =>
    gated(
      async () => earned,
      async () => {
        draws = nextDraw(draws, "kr", 7);
      },
    );
  await watch(false);
  assert.deepEqual(draws, {});
  await watch(true);
  assert.equal(draws.kr.round, 0);
  await assert.rejects(watch(Promise.reject(new Error("offline"))));
  assert.equal(draws.kr.round, 0);
  draws = nextDraw(draws, "jp", 8);
  await watch(true);
  assert.equal(draws.kr.round, 1);
  assert.equal(draws.jp.round, 0);
  assert.notDeepEqual(drawNumbers("kr", 7, 0), drawNumbers("kr", 7, 1));
  assert.equal(nextDraw(draws, "kr", 9).kr.round, 0);
});
test("Device defaults and local disclaimers cover all nine languages", () => {
  for (const [lang, game] of Object.entries({
    ko: "kr",
    en: "power",
    ru: "ru",
    zh: "cn",
    ja: "jp",
    es: "euro",
    de: "euro",
    pt: "euro",
    fr: "euro",
  })) {
    assert.equal(defaultGame(lang), game);
    assert.equal(menu[lang].tabs.length, 6);
    assert.ok(menu[lang].luck[8].length > 30);
  }
  assert.equal(defaultGame("en", "kr"), "kr");
  assert.equal(defaultGame("fr", "US"), "power");
  assert.equal(
    menu.ko.luck[8],
    "재미·행운용 참고 번호이며 당첨을 보장하지 않습니다. 실제 복권 구매 및 결과에 대한 책임은 본인에게 있습니다.",
  );
});
