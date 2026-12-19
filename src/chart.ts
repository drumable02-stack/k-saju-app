import {
  calculateFourPillars as calc,
  lunarToSolar,
  isValidSolarDate,
  equationOfTimeMinutes,
  TEN_GOD_HANJA,
  getTenGodChart,
  getEarthlyBranchElement,
} from "manseryeok";
export const initial = {
  name: "",
  date: "",
  time: "",
  unknown: false,
  lunar: false,
  leap: false,
  zone: "Asia/Seoul",
  longitude: "126.978",
};
export type Birth = typeof initial & { male: boolean };
export const stem = (s: string) => "갑을병정무기경신임계".indexOf(s[0]);
export const icons = [
  "🌲",
  "🌿",
  "☀️",
  "🕯️",
  "⛰️",
  "🌾",
  "⚔️",
  "💎",
  "🌊",
  "💧",
];
export const validTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export function daily(d: Date) {
  return stem(
    calc({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      hour: 12,
      minute: 0,
    }).toObject().day,
  );
}
function fields(ms: number) {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}
export function chart(b: Birth) {
  const [y, m, d] = b.date.split("-").map(Number);
  const lon = Number(b.longitude);
  if (
    !/^\d{4}-\d\d-\d\d$/.test(b.date) ||
    y < 1801 ||
    (!b.unknown && !validTime(b.time)) ||
    !b.longitude.trim() ||
    !(Math.abs(lon) <= 180)
  )
    throw Error();
  const { year, month, day } = b.lunar
    ? lunarToSolar(y, m, d, b.leap)
    : { year: y, month: m, day: d };
  if (
    !isValidSolarDate(year, month, day) ||
    new Date(year, month - 1, day) > new Date()
  )
    throw Error();
  const [h, min] = (b.unknown ? "12:00" : b.time).split(":").map(Number);
  const wall = Date.UTC(year, month - 1, day, h, min);
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: b.zone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  });
  let utc = wall;
  for (let i = 0; i < 4; i++) {
    const p = Object.fromEntries(
      fmt.formatToParts(utc).map((x) => [x.type, Number(x.value)]),
    );
    const delta = wall - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    if (!delta) break;
    if (i === 3) throw Error();
    utc += delta;
  }
  // Solar terms use the absolute instant in fixed KST. Day/hour use apparent solar time.
  const season = calc({
    ...fields(utc + 9 * 3600000),
    gender: b.male ? "male" : "female",
  });
  const local = calc({
    ...fields(utc + Math.round(lon * 4 + equationOfTimeMinutes(utc)) * 60000),
    dayBoundary: "splitJasi",
  });
  const pillars = {
    year: season.year,
    month: season.month,
    day: local.day,
    hour: local.hour,
  };
  const gods = getTenGodChart(pillars);
  const counts = [0, 0, 0, 0, 0];
  const rows = (["year", "month", "day", "hour"] as const)
    .slice(0, b.unknown ? 3 : 4)
    .map((k) => {
      const { heavenlyStem: s, earthlyBranch: t } = pillars[k];
      const id = stem(s),
        branch = "자축인묘진사오미신유술해".indexOf(t);
      counts[id >> 1]++;
      counts["목화토금수".indexOf(getEarthlyBranchElement(t))]++;
      const g = gods[k];
      return {
        id,
        branch,
        han: "甲乙丙丁戊己庚辛壬癸"[id] + "子丑寅卯辰巳午未申酉戌亥"[branch],
        gods:
          (g.stem === "일간" ? "日主" : TEN_GOD_HANJA[g.stem]) +
          " · " +
          TEN_GOD_HANJA[g.branch],
      };
    });
  return {
    birthYear: year,
    rows,
    counts,
    id: rows[2].id,
    cycles: season.luckPillars!.pillars,
  };
}
export function yearStem(date: Date) {
  return stem(calc(fields(date.getTime() + 9 * 3600000)).toObject().year);
}
export function months(year: number) {
  return Array.from({ length: 12 }, (_, i) =>
    stem(
      calc({ year, month: i + 1, day: 15, hour: 12, minute: 0 }).toObject()
        .month,
    ),
  );
}
