import { lunarToSolar } from "manseryeok";
import type { Birth } from "./chart";
export const cities: [string, number][] = [
  ["Asia/Seoul", 126.978],
  ["Asia/Seoul", 129.076],
  ["Asia/Tokyo", 139.69],
  ["Asia/Shanghai", 121.47],
  ["Europe/Madrid", -3.7],
  ["America/Mexico_City", -99.13],
  ["America/New_York", -74],
  ["America/Sao_Paulo", -46.63],
  ["Europe/Paris", 2.35],
  ["Europe/Berlin", 13.4],
  ["Europe/Moscow", 37.62],
];
const extra: Record<string, number> = {
  "Europe/London": -0.128,
  "America/Los_Angeles": -118.24,
  "America/Chicago": -87.63,
  "America/Denver": -104.99,
  "Asia/Taipei": 121.56,
  "Asia/Hong_Kong": 114.17,
  "Asia/Singapore": 103.82,
  "Asia/Kolkata": 88.36,
  "Asia/Calcutta": 88.36,
  "Australia/Sydney": 151.21,
  "Europe/Lisbon": -9.14,
  UTC: 0,
};
export function locationFor(
  zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  minutes = -new Date().getTimezoneOffset(),
) {
  const lon =
    cities.find(([z]) => z === zone)?.[1] ?? extra[zone] ?? minutes / 4;
  return {
    zone,
    longitude: String(lon > 180 ? lon - 360 : lon < -180 ? lon + 360 : lon),
  };
}
export function lastDay(y: number, m: number, lunar = false, leap = false) {
  if (!lunar) return new Date(y, m, 0).getDate();
  try {
    lunarToSolar(y, m, 30, leap);
    return 30;
  } catch {
    return 29;
  }
}
export function updateProfile<
  T extends Birth & { key: string; open: number[] },
>(profiles: T[], key: string, b: Birth) {
  return profiles.map((x) =>
    x.key === key ? { ...x, ...b, key: x.key, open: x.open } : x,
  );
}
export function portraitIndex(stem: number, male: boolean) {
  return [stem >> 1, male ? 1 : 0] as const;
}

// FNV-1a over UTF-16 code units, with a final mix to spread similar names
// and adjacent birth times across the six slots. Never persist the seed.
function mix(value: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++)
    h = Math.imul(h ^ value.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

type Pillar = { id: number; branch: number };
export function portraitSeed(p: Birth, rows: Pillar[]) {
  const [year, , day] = rows;
  return mix(
    JSON.stringify([
      p.date,
      p.unknown ? null : p.time,
      p.lunar,
      p.lunar && p.leap,
      day.id,
      day.branch,
      year.id,
      year.branch,
      p.name.trim().normalize("NFC"),
    ]),
  );
}

export function portraitPair<T>(
  p: Birth,
  rows: Pillar[],
  age: string,
  mate: number,
  pairMale: boolean,
  group: T[][][],
  day = 0,
) {
  const seed = portraitSeed(p, rows);
  const [axis, sex] = portraitIndex(rows[2].id, p.male);
  const [other, partnerSex] = portraitIndex(mate, pairMale);
  const own = group[axis][sex],
    matches = group[other][partnerSex];
  const portrait = own[seed % own.length];
  const index =
    (mix(JSON.stringify(["partner", seed, age, axis, other, partnerSex])) +
      day) %
    matches.length;
  // partnerStem normally selects a different element. Guard against same-group pairs too.
  const partner =
    matches[index] === portrait
      ? matches[(index + 1) % matches.length]
      : matches[index];
  return { portrait, partner };
}
