const day = 86400000,
  offset = 7 * 3600000;

function sample(label) {
  const d = (label + offset) / day;
  const x = ((d % 1) - 0.33) * Math.PI * 2;
  return {
    label,
    a: +(
      28 +
      3 * Math.sin(x) +
      1.6 * Math.sin(d * 1.31) +
      0.6 * Math.sin(d * 33)
    ).toFixed(1),
    b: Math.round(
      67 - 10 * Math.sin(x) + 5 * Math.sin(d * 2.8) + 3 * Math.cos(d * 29),
    ),
  };
}
export function historyBetween(start, end, t, h) {
  const data = [];
  const step = 900000;
  for (let stamp = Math.ceil(start / step) * step; stamp < end; stamp += step)
    data.push(sample(stamp));
  data.push(t == null ? sample(end) : { label: end, a: t, b: h });
  return data;
}
