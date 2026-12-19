type Point = [number, number];
export type Observation = {
  width: number;
  height: number;
  smile?: number;
  outline: Point[];
  browL: Point[];
  browR: Point[];
  eyeL: Point[];
  eyeR: Point[];
  nose: Point[];
  bridge: Point[];
  mouth: Point[];
};
function box(points: Point[]) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...ys),
    b = Math.max(...ys);
  if (!Number.isFinite(l + r + t + b)) throw Error("contour");
  return { l, r, t, b, x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t };
}
export function thirds(top: number, brow: number, nose: number, chin: number) {
  if (!(top < brow && brow < nose && nose < chin)) throw Error("thirds");
  const first = Math.round((100 * (brow - top)) / (chin - top)),
    second = Math.round((100 * (nose - top)) / (chin - top));
  return [first, second - first, 100 - second];
}
export function measure(o: Observation) {
  const f = box(o.outline),
    left = box(o.eyeL),
    right = box(o.eyeR),
    mouth = box(o.mouth),
    nose = box(o.nose);
  const brow = (box(o.browL).y + box(o.browR).y) / 2;
  // ML Kit does not provide the hairline. Use the visible top of the face oval.
  const parts = thirds(f.t, brow, nose.b, f.b);
  if (
    f.w <= 0 ||
    f.l < 0 ||
    f.t < 0 ||
    f.r > o.width ||
    f.b > o.height ||
    parts.some((n) => n < 10 || n > 60) ||
    Math.min(left.w, right.w, nose.w, mouth.w) <= 0
  )
    throw Error("framing");
  const jaw = box(o.outline.filter(([, y]) => y >= f.t + 0.77 * f.h)).w / f.w;
  const aspect = f.h / f.w;
  const shape = aspect > 1.49 ? 3 : jaw > 0.79 ? 2 : aspect < 1.23 ? 1 : 0;
  const eye = (left.w + right.w) / (2 * f.w),
    distance = Math.abs(left.x - right.x) / f.w;
  const length = (nose.b - box(o.bridge).t) / f.h;
  const smile = o.smile == null ? null : Math.round(o.smile * 100);
  const dx =
    Math.abs((left.x + right.x) / 2 - f.x) +
    Math.abs(mouth.x - f.x) +
    Math.abs(nose.x - f.x);
  const error =
    dx / f.w +
    Math.abs(left.y - right.y) / f.h +
    Math.abs(left.w - right.w) / f.w;
  const balance = Math.max(0, Math.round(100 * (1 - error / 2)));
  const dominant = parts.indexOf(Math.max(...parts));
  const metrics = [eye, distance, length, nose.w / f.w, mouth.w / f.w, jaw].map(
    (n) => Math.round(n * 100),
  );
  if (metrics.some((n) => !Number.isFinite(n) || n <= 0 || n > 100))
    throw Error("geometry");
  const choices = [
    Number(length >= 0.24 || metrics[3] >= 23),
    Number((smile ?? 0) > 50 || metrics[4] >= 39),
    Number(distance >= 0.44 || eye >= 0.21),
  ];
  return {
    parts,
    dominant,
    metrics,
    smile,
    shape,
    balance,
    choices,
    guides: {
      width: o.width,
      height: o.height,
      left: f.l,
      right: f.r,
      center: f.x,
      ys: [f.t, brow, nose.b, f.b],
    },
  };
}
export type Result = ReturnType<typeof measure>;
export const demo: Result = {
  parts: [32, 36, 32],
  dominant: 1,
  metrics: [20, 44, 25, 23, 39, 69],
  smile: 64,
  shape: 0,
  balance: 94,
  choices: [1, 1, 1],
  guides: {
    width: 720,
    height: 960,
    left: 252,
    right: 442,
    center: 335,
    ys: [186, 270, 365, 449],
  },
};
export function reading(
  result: Result,
  axis: number,
  copy: {
    phases: string[];
    organs: string[];
    prompts: string[];
    closing: string[];
  },
  elementLine: string,
) {
  const phases = result.parts.map(
    (n, i) => copy.phases[i * 2 + Number(n >= 34)],
  );
  const organs = result.choices.map((c, i) => copy.organs[i * 2 + c]);
  const synergy = [
    elementLine,
    copy.prompts[result.dominant],
    copy.closing[result.shape],
    copy.closing[4 + axis],
  ];
  return { phases, organs, synergy };
}
