// Pass the SDK enum through unchanged so Expo checks the discriminated union.
export function dailyTrigger<T extends "daily">(type: T, time: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw new RangeError("Invalid reminder time");
  const [hour, minute] = time.split(":").map(Number);
  return { type, hour, minute, channelId: "daily" };
}
