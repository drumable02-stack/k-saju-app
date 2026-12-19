import { toBlob } from "html-to-image";
export function Banner() {
  return null;
}
export async function reward(): Promise<boolean> {
  throw Error();
}
export async function remind() {
  throw Error();
}
export async function png(
  ref: { current: HTMLElement },
  share: boolean,
  tall: boolean,
  natural = false,
) {
  const blob = await toBlob(ref.current, {
    ...(natural
      ? { pixelRatio: 2 }
      : { canvasWidth: 1080, canvasHeight: tall ? 1920 : 1080, pixelRatio: 1 }),
  });
  if (!blob) throw Error();
  const files = [new File([blob], "saju.png", { type: "image/png" })];
  if (share && navigator.canShare?.({ files }))
    return navigator.share({ files });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "saju.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
