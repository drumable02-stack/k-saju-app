type Shape = {
  id: number;
  rows: { id: number; branch: number }[];
  counts: number[];
};
export function balance(counts: number[]) {
  const at = (n: number) => counts.flatMap((v, i) => (v === n ? [i] : []));
  return [at(Math.max(...counts)), at(Math.min(...counts))];
}
export function report(
  c: Shape,
  topic: number,
  copy: string[][],
  traits: string[],
  annual: number,
) {
  const [high, low] = balance(c.counts);
  const branch = c.rows[2].branch;
  const strong = high[(branch + topic) % high.length],
    weak = low[(c.id + topic) % low.length];
  const leads = [
    traits[c.id],
    copy[1][branch],
    copy[10][topic * 5 + strong],
    copy[3][weak],
  ];
  const example = copy[4 + topic];
  return example.map((body, i) => ({
    title: copy[0][2 + i],
    phase: topic === 3 ? copy[0][6 + i] : "",
    lead: leads[i],
    focus: copy[9][topic * 5 + (topic === 3 ? annual >> 1 : weak)],
    body,
    theme: topic === 3 && i === 0 ? traits[annual] : "",
  }));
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
  return {
    scores,
    total: mean(...scores),
    best,
    risk,
    lines: [day.stems === 85 ? 0 : 1, risk >= 2 ? 2 : 3, risk >= 2 ? 4 : 5],
  };
}
