import { useEffect, useState } from "react";
import { time, zone } from "../utils/time";
import { initialFan } from "../mocks/fan";
export default function useFan() {
  const [s, set] = useState(
    () => JSON.parse(localStorage.fanDemo || "null") || initialFan,
  );
  const update = (o) => set((old) => ({ ...old, ...o }));
  useEffect(() => {
    if (!s.date)
      update({
        date: new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10),
      });
  }, []);

  const [now, tick] = useState(new Date());
  useEffect(() => {
    localStorage.fanDemo = JSON.stringify(s);
  }, [s]);
  useEffect(() => {
    let id = setInterval(() => tick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const day = (offset) =>
    new Date(+now + (7 + 24 * offset) * 3600000).toISOString().slice(0, 10);
  const today = day(0);
  const date = s.date || today;
  const label =
    (s.daily ? "Hằng ngày từ " : "") + date.split("-").reverse().join("/");
  const overnight = s.end < s.start;
  const runDate = time(now) === s.end && overnight ? day(-1) : today;
  const expired =
    !s.daily &&
    (overnight ? day(-1) : today) + "T" + time(now) > date + "T" + s.end;
  const limits = { highT: 32, highH: 80, lowT: 30, lowH: 75, ...s };
  const hot = s.t >= limits.highT || s.h >= limits.highH;
  useEffect(() => {
    if (
      s.m === 1 &&
      !s.paused &&
      (hot || (s.t < limits.lowT && s.h < limits.lowH))
    )
      update({ p: hot ? s.d : 0 });
    if (
      s.m === 2 &&
      s.enabled &&
      (s.daily ? runDate >= date : runDate === date) &&
      [s.start, s.end].includes(time(now)) &&
      s.last !== now.toISOString().slice(0, 16)
    )
      update({
        p: time(now) === s.start ? s.level : 0,
        last: now.toISOString().slice(0, 16),
      });
  }, [
    time(now),
    s.m,
    s.paused,
    hot,
    limits.lowT,
    limits.lowH,
    s.d,
    s.t,
    s.h,
    s.enabled,
    date,
    s.daily,
    s.start,
    s.end,
    today,
  ]);
  function power(p) {
    if (!p && s.p && hot) {
      if (
        !confirm(
          "Nhiệt độ hoặc độ ẩm vẫn ở ngưỡng kích hoạt. Bạn có chắc muốn tắt quạt không?",
        )
      )
        return false;
      update({ paused: true });
    }
    update({ p, m: 0 });
    return true;
  }

  return {
    s,
    now,
    limits,
    expired,
    label,
    update,
    power,
    overnight,
    date,
    today,
  };
}
