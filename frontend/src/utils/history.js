import { historyBetween } from "../mocks/history";
const day = 86400000,
  offset = 7 * 3600000;
export const periods = [
  "Hôm nay",
  "Hôm qua",
  "Tuần này",
  "Tháng này",
  "7 ngày qua",
  "30 ngày qua",
];

export function report(period, now, s) {
  const local = new Date(+now + offset);
  const midnight = Math.floor(+local / day) * day - offset;
  const start = [
    midnight,
    midnight - day,
    midnight - ((local.getUTCDay() + 6) % 7) * day,
    midnight - (local.getUTCDate() - 1) * day,
    +now - 7 * day,
    +now - 30 * day,
  ][period];
  const rows =
    period === 1
      ? historyBetween(start, midnight - 900000)
      : historyBetween(start, +now, s.t, s.h);
  const stamp = (r) =>
    new Date(r.label + offset)
      .toISOString()
      .slice(5, 16)
      .replace(/(\d+)-(\d+)T/, "$2/$1 ");
  function stats(key, title, unit) {
    const lo = rows.reduce((a, b) => (a[key] <= b[key] ? a : b));
    const hi = rows.reduce((a, b) => (a[key] >= b[key] ? a : b));
    const avg = rows.reduce((sum, r) => sum + r[key], 0) / rows.length;
    return [
      title,
      "Cao nhất " + hi[key] + unit + " · " + stamp(hi),
      "Thấp nhất " + lo[key] + unit + " · " + stamp(lo),
      "Trung bình " + avg.toFixed(1) + unit,
    ].join("\n");
  }
  const count = rows.filter((r) => r.a >= s.highT || r.b >= s.highH).length;
  return [
    "Báo cáo · " + periods[period] + " · Mô phỏng",
    stats("a", "Nhiệt độ", " °C"),
    stats("b", "Độ ẩm", "%"),
    count +
      "/" +
      rows.length +
      " mẫu đạt ngưỡng bật (" +
      s.highT +
      " °C hoặc " +
      s.highH +
      "%).",
  ].join("\n\n");
}
