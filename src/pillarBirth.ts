import type { Birth } from "./chart";

export type PillarBirth = Pick<Birth, "date" | "time" | "unknown">;

// Keep the entered calendar date and clock time, before any chart corrections.
export function pillarValues(
  lang: string,
  unknownTime: string,
  birth?: PillarBirth,
) {
  if (!birth) return [];
  const [year, month, day] = birth.date.split("-");
  const time = birth.unknown || !birth.time ? unknownTime : birth.time;
  return lang === "ko"
    ? [year + "년", Number(month) + "월", Number(day) + "일", time]
    : [year, month, day, time];
}
