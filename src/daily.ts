export type DailyAccess = { love?: string; insight?: string };
export function dateKey(day: number) {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}
export function dailyOpen(
  access: DailyAccess | undefined,
  kind: keyof DailyAccess,
  day: number,
) {
  return access?.[kind] === dateKey(day);
}
export function dailyPlan(hash: number, day: number) {
  const date = dateKey(day);
  let seed = hash;
  for (const ch of date) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  seed = (seed ^ (seed >>> 16)) >>> 0;
  // A calendar offset cycles through the preferred pool without consecutive repeats.
  const phase = (hash + day) % 3;
  const hour = 9 + ((seed >>> 8) % 12);
  return {
    date,
    phase,
    score: 70 + (seed % 29),
    meeting: (seed >>> 5) % 3,
    caution: String(hour).padStart(2, "0") + ":00–" + (hour + 1) + ":00",
    tips: [phase, (seed >>> 12) % 3, (seed >>> 16) % 3],
  };
}
