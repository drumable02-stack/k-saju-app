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

type Copy = typeof import("./dailyCopy.json").ko;
export const topics = [
  "money",
  "work",
  "love",
  "health",
  "vibe",
  "timing",
  "reel",
] as const;
type Topic = (typeof topics)[number];
const mod = (n: number, base: number) => ((n % base) + base) % base;

export function dailyPlan(hash: number, day: number, stem: number) {
  const date = dateKey(day);
  let seed = hash;
  for (const ch of date) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  seed = (seed ^ (seed >>> 16)) >>> 0;
  const hour = 9 + ((seed >>> 8) % 12);
  // Each stem occurs once every ten civil days. For a given stem, 37 is
  // coprime to 100, so all 100 action/ending pairs occur before any repeat.
  const cycle = Math.floor(day / 10);
  const phase = mod(stem + hash, 10);
  const pair = mod(37 * cycle + 13 * stem + (hash >>> 4), 100);
  return {
    date,
    phase,
    pair,
    score: 70 + (seed % 29),
    caution: String(hour).padStart(2, "0") + ":00–" + (hour + 1) + ":00",
  };
}

export function dayText(
  copy: Copy,
  lang: string,
  plan: ReturnType<typeof dailyPlan>,
  topic: Topic,
) {
  const offset = topics.indexOf(topic);
  const first = (plan.phase + offset * 3) % 10;
  const action = (plan.pair + offset * 7) % 10;
  const last = (Math.floor(plan.pair / 10) + offset * 3) % 10;
  const closing =
    topic === "money" || topic === "work" || topic === "health"
      ? copy.closing[topic]
      : topic === "love" || topic === "vibe"
        ? copy.closing.love
        : copy.end;
  return [copy.lead[first], copy[topic][action], closing[last]].join(
    lang === "ja" || lang === "zh" ? "" : " ",
  );
}
export function dayTags(copy: Copy, plan: ReturnType<typeof dailyPlan>) {
  return [
    copy.mood[plan.phase],
    copy.place[plan.pair % 10],
    copy.moment[Math.floor(plan.pair / 10)],
  ].join(" · ");
}

// Stem pairs run from Wood to Water. The preceding element nourishes the natal one.
export function supportingElement(id: number) {
  return ((id >> 1) + 4) % 5;
}
