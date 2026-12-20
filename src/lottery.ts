import { dateKey } from "./daily.ts";
export const games = {
  kr: { name: "로또 6/45", count: 6, max: 45, extra: 0, limit: 0, ball: "" },
  power: {
    name: "Powerball",
    count: 5,
    max: 69,
    extra: 1,
    limit: 26,
    ball: "PB",
  },
  mega: {
    name: "Mega Millions",
    count: 5,
    max: 70,
    extra: 1,
    limit: 24,
    ball: "Mega Ball",
  },
  jp: { name: "ロト6", count: 6, max: 43, extra: 0, limit: 0, ball: "" },
  cn: { name: "双色球", count: 6, max: 33, extra: 1, limit: 16, ball: "蓝球" },
  euro: {
    name: "EuroMillions",
    count: 5,
    max: 50,
    extra: 2,
    limit: 12,
    ball: "Lucky Stars",
  },
  ru: { name: "Гослото 6/45", count: 6, max: 45, extra: 0, limit: 0, ball: "" },
};
export type Game = keyof typeof games;
export type Draws = Partial<Record<Game, { date: string; count: number }>>;
export function defaultGame(lang: string, region?: string): Game {
  const countries: Record<string, Game> = {
    KR: "kr",
    JP: "jp",
    US: "power",
    CN: "cn",
    RU: "ru",
    ES: "euro",
    FR: "euro",
    PT: "euro",
    DE: "euro",
  };
  const byLanguage: Record<string, Game> = {
    ko: "kr",
    ja: "jp",
    zh: "cn",
    ru: "ru",
    es: "euro",
    fr: "euro",
    pt: "euro",
    de: "euro",
  };
  return countries[region?.toUpperCase() ?? ""] ?? byLanguage[lang] ?? "power";
}
export function luckySeed(
  game: Game,
  date: string,
  chart: { id: number; counts: number[] },
  day: number,
  hash = 0,
) {
  const input = JSON.stringify([
    game,
    date,
    chart.id,
    chart.counts,
    hash,
    dateKey(day),
  ]);
  let seed = 2166136261;
  for (let i = 0; i < input.length; i++)
    seed = Math.imul(seed ^ input.charCodeAt(i), 16777619);
  return seed >>> 0;
}
export function drawNumbers(game: Game, seed: number, round: number) {
  let state = seed + Math.imul(round, 0x9e3779b9);
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  function sample(max: number, count: number) {
    const pool = Array.from({ length: max }, (_, i) => i + 1);
    return Array.from(
      { length: count },
      () => pool.splice(Math.floor(next() * pool.length), 1)[0],
    ).sort((a, b) => a - b);
  }
  const g = games[game];
  return { main: sample(g.max, g.count), bonus: sample(g.limit, g.extra) };
}
export function gameCount(draws: Draws | undefined, game: Game, day: number) {
  const entry = draws?.[game];
  return entry?.date === dateKey(day) && Number.isInteger(entry.count)
    ? Math.max(1, Math.min(5, entry.count))
    : 1;
}
export function nextDraw(draws: Draws, game: Game, day: number) {
  const count = gameCount(draws, game, day);
  if (count >= 5) return draws;
  return { ...draws, [game]: { date: dateKey(day), count: count + 1 } };
}
export function dailyGames(game: Game, seed: number, count: number) {
  const results: ReturnType<typeof drawNumbers>[] = [];
  for (let index = 0; index < Math.min(count, 5); index++) {
    let round = index;
    let draw = drawNumbers(game, seed, round);
    while (
      results.some((old) => JSON.stringify(old) === JSON.stringify(draw))
    ) {
      round += 5;
      draw = drawNumbers(game, seed, round);
    }
    results.push(draw);
  }
  return results;
}
