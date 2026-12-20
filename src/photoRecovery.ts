export type Destination =
  | { kind: "onboarding" }
  | { kind: "add" }
  | { kind: "face" | "mine" | "edit"; key: string };
export const keyFor = (key: string) => "saju.photo." + key;
export const pendingKey = "saju.photoTarget";
export async function recoverPhoto<T>(
  pending: { target?: Destination; photo: T },
  profiles: { key: string }[],
  current: string,
  write: (key: string, value: string) => Promise<void>,
) {
  const { photo, target } = pending;
  if (!profiles.length)
    return !target || target.kind === "onboarding"
      ? { draft: photo, adding: false }
      : undefined;
  if (target?.kind === "add") return { draft: photo, adding: true };
  if (target?.kind === "onboarding") return;
  const key = target?.key ?? (current || profiles[0].key);
  if (!profiles.some((p) => p.key === key)) return;
  await write(keyFor(key), JSON.stringify(photo));
  return {
    key,
    tab: target?.kind === "mine" ? 1 : target?.kind === "edit" ? 3 : 4,
    edit: target?.kind === "edit",
  };
}

export async function compressPhoto<T extends { base64?: string }>(
  encode: (edge: number, quality: number) => Promise<T>,
) {
  // Android AsyncStorage and the face bridge need the encoded string to fit.
  for (const [edge, quality] of [
    [960, 0.84],
    [800, 0.72],
    [640, 0.65],
  ]) {
    const result = await encode(edge, quality);
    if (result.base64 && result.base64.length <= 1600000)
      return { ...result, base64: result.base64 };
  }
  throw Error("JPEG too large");
}
