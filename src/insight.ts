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
const fill = (s: string, values: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
export function report(
  c: Natal,
  topic: number,
  copy: string[][],
  traits: string[],
  annual: number,
  year = new Date().getFullYear(),
) {
  const [headers, elements, reasons, themes] = copy;
  const [high, low] = balance(c.counts);
  const day = c.id >> 1,
    branch = c.rows[2].branch,
    month = c.rows[1].id >> 1;
  const strong = high[(branch + topic) % high.length],
    weak = low[(c.id + topic) % low.length];
  const axes = [day, branchElements[branch], strong, weak];
  const stories = copy.slice(4 + topic * 5, 9 + topic * 5);
  // Rows 4–23 contain one story per topic and element. The first four
  // columns give the conclusions, then a concrete opening and a cost.
  const used = new Set(axes.map((axis, i) => stories[axis][i]));
  const next = c.cycles.find((x) => x.age > year - c.birthYear);
  return axes.map((axis, i) => {
    const row = stories[axis];
    const metaphors = copy[33];
    const evidence = fill(reasons[i], {
      e: metaphors[axis],
      n: c.counts[axis],
    });
    const character = traits[c.id].split(/ · |・/)[0];
    const context = fill(copy[32][0], {
      e: elements[day] + " (" + character + ")",
      n: c.counts[day],
    });
    const reason = [
      i === 0 ? context : evidence,
      ...(i === 0 && month !== axis
        ? [fill(copy[34][0], { m: elements[month] })]
        : []),
      ...(topic === 3 && i === 0
        ? [fill(copy[32][2], { e: elements[annual >> 1] })]
        : []),
    ].join(" ");
    const lead = row[i];
    // Keep the primary reading fixed. If an example has appeared already,
    // draw from the chart's other present elements, never an invented count.
    const first = topic === 3 && i === 0 ? annual >> 1 : axis;
    const alternatives = [
      month,
      axis,
      day,
      branchElements[branch],
      strong,
      ...c.rows.map((x) => x.id >> 1),
      ...c.rows.map((x) => branchElements[x.branch]),
    ];
    function detail(primary: number, col: number) {
      const candidates = [primary, ...alternatives].map((e) => stories[e][col]);
      const text =
        candidates.find((x) => !used.has(x)) ??
        candidates.find((x) => x !== lead) ??
        row[5];
      used.add(text);
      return text;
    }
    const practical = [
      detail(first, i === 2 ? 5 : 4),
      detail(month, i === 0 ? 5 : i),
    ];
    if (practical[1] === practical[0] || practical[1] === lead)
      practical[1] = row[5] === practical[0] ? row[4] : row[5];
    if (topic === 3 && i === 3) {
      practical.unshift(
        next
          ? fill(reasons[4], {
              age: next.age,
              e: elements["갑을병정무기경신임계".indexOf(next.korean[0]) >> 1],
            })
          : copy[32][3],
      );
    }
    return {
      title: headers[2 + i],
      phase: topic === 3 ? headers[6 + i] : "",
      lead,
      body: [reason, ...practical].join("\n"),
      focus: themes[annual >> 1],
      theme: topic === 3 && i === 0 ? traits[annual] : "",
      axis,
      branch,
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

export function chemistry(a: Shape, b: Shape, copy: string[][]) {
  const result = compare(a, b);
  const { kind, band, total } = result;
  const reason = fill(copy[32][1], {
    a: copy[33][a.id >> 1],
    b: copy[33][b.id >> 1],
    s: total,
  });
  const lines = copy[24 + kind].map((lead, i) =>
    [lead, reason, copy[29 + band][i], copy[34][1 + band * 3 + i]].join("\n"),
  );
  return { ...result, lines };
}
