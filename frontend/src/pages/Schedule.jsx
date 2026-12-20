import React from "react";
import { time, zone } from "../utils/time";
import Toggle from "../components/Toggle";
import { CalendarClock } from "lucide-react";
export default function Schedule({
  s,
  update,
  notice,
  now,
  date,
  today,
  expired,
}) {
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));

    if (f.start === f.end) return alert("Chọn hai giờ khác nhau.");
    if (!f.daily && f.date === today && f.start < f.end && f.end <= time(now))
      return alert("Giờ tắt đã qua. Hãy chọn giờ khác hoặc ngày khác.");
    update({
      ...f,
      daily: !!f.daily,
      level: +f.level,
      enabled: true,
      m: f.auto ? 2 : s.m,
    });
    notice("Đã lưu lịch");
  }
  return (
    <form className="panel timer" onSubmit={submit}>
      <div className="row">
        <h2>
          <CalendarClock /> Lịch chạy quạt
        </h2>
        <Toggle
          label="Kích hoạt lịch"
          on={s.enabled && !expired}
          change={() =>
            expired
              ? notice("Chọn ngày mới và lưu lịch.")
              : update({ enabled: !s.enabled })
          }
        />
      </div>

      <label>
        Ngày bắt đầu
        <input
          required
          type="date"
          name="date"
          min={today}
          defaultValue={date < today ? today : date}
        />
      </label>
      <label>
        <input type="checkbox" name="daily" defaultChecked={!!s.daily} /> Lặp
        lại hằng ngày
      </label>
      <small>Nếu giờ tắt sớm hơn giờ bật, quạt sẽ tắt vào ngày hôm sau.</small>

      {[
        ["start", "Giờ bật"],
        ["end", "Giờ tắt"],
        ["level", "Tốc độ quạt khi bật (%)", 1, 100],
      ].map(([k, label, min, max]) => (
        <label key={k}>
          {label}
          <input
            name={k}
            required
            type={max ? "number" : "time"}
            min={min}
            max={max}

            defaultValue={s[k]}
          />
        </label>
      ))}

      <label>
        <input name="auto" type="checkbox" defaultChecked /> Chuyển sang điều
        khiển theo lịch
      </label>
      <small>
        Lần chạy gần nhất ·{" "}
        {s.last
          ? new Date(s.last + "Z").toLocaleString("vi-VN", zone)
          : "Chưa chạy"}
      </small>
      <button
        type="button"
        onClick={() => {
          update({ enabled: false });
          notice("Đã hủy lịch");
        }}
      >
        Hủy lịch
      </button>

      <button className="chosen">Lưu và bật lịch</button>
    </form>
  );
}
