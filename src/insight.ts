type Shape = {
  id: number;
  rows: { id: number; branch: number }[];
  counts: number[];
};
type Natal = Shape & {
  birthYear: number;
  cycles: { age: number; korean: string }[];
};
export function balance(counts: number[]) {
  const at = (n: number) => counts.flatMap((v, i) => (v === n ? [i] : []));
  return [at(Math.max(...counts)), at(Math.min(...counts))];
}
// Branches in calendar order, starting at Rat. Indices follow wood through water.
const branchElements = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
type Copy = typeof import("./copy/ko").default;
// Only number agreement varies inside a template. Counts run from zero to eight.
// Two forms represent singular/plural, three represent Russian one/few/many.
function fill(template: string, fields: Record<string, number | string>) {
  return template.replace(/\{([^{}]+)\}/g, (_, key: string) => {
    if (!key.includes("|")) return String(fields[key]);
    const forms = key.split("|");
    const n = Number(fields.n);
    return forms[
      n === 1
        ? 0
        : forms.length === 3 && n >= 2 && n <= 4
          ? 1
          : forms.length - 1
    ];
  });
}
function russianYears(age: number) {
  if (age % 100 >= 11 && age % 100 <= 14) return "лет";
  return age % 10 === 1
    ? "год"
    : age % 10 >= 2 && age % 10 <= 4
      ? "года"
      : "лет";
}
export function report(
  c: Natal,
  topic: number,
  copy: Copy,
  traits: string[],
  annual: number,
  year = new Date().getFullYear(),
) {
  const { headers, elements, themes, reports } = copy;
  const [high, low] = balance(c.counts);
  const branch = c.rows[2].branch;
  const axes = [
    c.id >> 1,
    branchElements[branch],
    high[(branch + topic) % high.length],
    low[(c.id + topic) % low.length],
  ];
  const next = c.cycles.find((x) => x.age > year - c.birthYear);
  const nextStem = next ? "갑을병정무기경신임계".indexOf(next.korean[0]) : -1;
  return axes.map((axis, slot) => {
    const { lead, body, beyond } = reports[topic][axis][slot];
    const text = !next && beyond ? beyond : body;
    return {
      axis,
      lead,
      body: fill(text, {
        e: elements[axis],
        n: c.counts[axis],
        few:
          c.counts[axis] === 0
            ? "하나도 없어서"
            : c.counts[axis] === 1
              ? "하나뿐이라서"
              : c.counts[axis] + "개뿐이라서",
        m: elements[c.rows[1].id >> 1],
        character: traits[c.id].split(/ · |・/)[0],
        annual: elements[annual >> 1],
        age: next?.age ?? "",
        years: russianYears(next?.age ?? 0),
        nextElement: elements[nextStem >> 1] ?? "",
      }),
      title: headers[2 + slot],
      phase: topic === 3 ? headers[6 + slot] : "",
      theme: topic === 3 && slot === 0 ? traits[annual] : "",
      focus: themes[annual >> 1],
    };
  });
}
export function compare(a: Shape, b: Shape) {
  const pairs = a.rows.slice(0, b.rows.length).map((x, i) => {
    const y = b.rows[i],
      gap = Math.abs((x.id >> 1) - (y.id >> 1));
    const stems = gap === 0 ? 85 : gap === 1 || gap === 4 ? 95 : 65;
    const distance = Math.abs(x.branch - y.branch);
    const branches =
      distance === 6
        ? 45
        : distance % 4 === 0
          ? 95
          : distance % 3 === 0
            ? 65
            : 80;
    return { stems, branches };
  });
  const [year, month, day, hour] = pairs;
  const mean = (...xs: number[]) =>
    Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
  const scores = [
    mean(day.stems, month.stems, month.branches),
    mean(day.branches, day.branches, day.stems),
    mean(month.branches, year.stems, month.stems),
    mean(
      year.branches,
      day.branches,
      ...(hour ? [hour.stems, hour.branches] : []),
    ),
  ];
  const best = scores.indexOf(Math.max(...scores)),
    risk = scores.indexOf(Math.min(...scores));
  const total = mean(...scores);
  const relation = ((b.id >> 1) - (a.id >> 1) + 5) % 5;
  const kind = [0, 1, 3, 4, 2][relation];
  const band = total < 70 ? 0 : total < 83 ? 1 : 2;
  return {
    scores,
    total,
    best,
    risk,
    kind,
    band,
  };
}

export function chemistry(a: Shape, b: Shape, copy: Copy, score?: number) {
  const result = compare(a, b);
  if (score !== undefined) {
    result.total = score;
    result.band = score < 70 ? 0 : score < 83 ? 1 : 2;
  }
  const summary = fill(copy.summaries[result.band], {
    a: copy.elements[a.id >> 1],
    b: copy.elements[b.id >> 1],
    s: result.total,
  });
  return { ...result, summary, lines: copy.pairs[result.kind] };
}
