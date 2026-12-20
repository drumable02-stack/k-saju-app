import type { Visit } from "./features";
export const defaultTime = "08:00";
export function reminderState(saved?: {
  alarm?: string;
  alarmTime?: string;
  asked?: boolean;
}) {
  const alarm = saved?.alarm || "";
  return {
    alarm,
    alarmTime: alarm || saved?.alarmTime || defaultTime,
    asked: !!(saved?.asked || alarm),
  };
}
export function cycle(visit: Visit, claimed?: number) {
  const progress = 1 + ((visit.streak - 1) % 7);
  return { progress, free: progress === 7 && claimed !== visit.day };
}
export function scores(hash: number, day: number) {
  // Alternate parity so even a coincidental repeat of the random part changes tomorrow.
  const parts = Array.from({ length: 4 }, (_, i) => {
    let x = hash ^ Math.imul(day, 0x9e3779b1) ^ Math.imul(i + 1, 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return 60 + 2 * (((x ^ (x >>> 16)) >>> 0) % 20) + ((day + hash + i) & 1);
  });
  const average = parts.reduce((a, b) => a + b, 0) / 4;
  const parity = (day + hash) & 1;
  return { parts, total: Math.round((average - parity) / 2) * 2 + parity };
}
