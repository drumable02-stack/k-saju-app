export type Visit = {
  day: number;
  streak: number;
  longest: number;
  vote?: number;
};
export function localDay(now: Date) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
export function attend(last: Visit | undefined, day: number): Visit {
  if (last?.day === day) return last;
  const streak = last && last.day === day - 1 ? last.streak + 1 : 1;
  return { day, streak, longest: Math.max(last?.longest ?? 0, streak) };
}
export const themeLevel = (longest: number) =>
  longest >= 7 ? 2 : longest >= 3 ? 1 : 0;
export function distribution(weights: number[]) {
  const total = weights.reduce((x, y) => x + y, 0);
  let cumulative = 0,
    prev = 0;
  return weights.map((v) => {
    cumulative += v;
    const n = Math.round((cumulative * 100) / total),
      delta = n - prev;
    prev = n;
    return delta;
  });
}
export interface CommunitySource {
  poll(day: number, vote?: number): Promise<number[]>;
  world(day: number): Promise<number[]>;
}
export const demo: CommunitySource = {
  async poll(day, vote) {
    return distribution(
      [14 + (day % 17), 17 + (day % 11)].map((n, i) => n + Number(i === vote)),
    );
  },
  async world(day) {
    return distribution([0, 1, 2, 3, 4].map((i) => 13 + ((day + i * 7) % 16)));
  },
};
export function displayName(p: { name: string; date: string }) {
  return (
    Array.from(
      p.name === p.date
        ? ""
        : p.name
            .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "")
            .trim(),
    )
      .slice(0, 30)
      .join("") || "K-Saju"
  );
}
export const friendLink = (p: { name: string; date: string }, id: number) =>
  "sajumoa:///?friend=" + encodeURIComponent(displayName(p)) + "&stem=" + id;
export function invitation(name: unknown, id: unknown) {
  if (
    typeof name !== "string" ||
    typeof id !== "string" ||
    !/^\d$/.test(id) ||
    Array.from(name).length > 30 ||
    !name.trim()
  )
    return null;
  return { name: displayName({ name, date: "" }), id: Number(id) };
}
export const relation = (first: number, second: number) =>
  [0, 1, 3, 4, 2][((second >> 1) - (first >> 1) + 5) % 5];
export const partnerStem = (id: number, counts: number[]) => {
  const candidates = counts.map((_, i) => i).filter((i) => i !== id >> 1);
  const min = Math.min(...candidates.map((i) => counts[i]));
  const preferred = ((id >> 1) + 4) % 5;
  return (
    (counts[preferred] === min
      ? preferred
      : candidates.find((i) => counts[i] === min)!) *
      2 +
    1 -
    (id % 2)
  );
};
export const modes = [
  [1, 1, 1, 1],
  [3, 2, 1, 1],
  [2, 1, 3, 2],
];
export function matchScore(scores: number[], mode: number) {
  const weights = modes[mode];
  return Math.round(
    scores.reduce((sum, x, i) => sum + x * weights[i], 0) /
      weights.reduce((x, y) => x + y),
  );
}
export const menuIds = [0, 1, 2, 4, 5, 3, 6, 7] as const;
export const reelTopics = [-1, 0, 1, 2, 3] as const;

export async function gated<T>(
  watch: () => Promise<boolean>,
  create: () => Promise<T>,
) {
  if ((await watch()) !== true) return null;
  return create();
}

export function portraitAge(
  birthYear: number,
  currentYear = new Date().getFullYear(),
) {
  const age = currentYear - birthYear;
  if (age < 20) return "t";
  return age < 30 ? "y" : age < 50 ? "m" : age < 70 ? "s" : "e";
}
