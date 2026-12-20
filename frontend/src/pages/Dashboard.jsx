import React from "react";
import DeskFan from "../components/DeskFan";
import { Thermometer, Droplets, CalendarClock, Sun, Moon } from "lucide-react";
import Plot from "../components/Plot";
import { colors, names, modes } from "../utils/display";
export default function Dashboard({
  s,
  now,
  hours,
  range,
  label,
  overnight,
  expired,
}) {
  const plot = { hours, now, t: s.t, h: s.h };
  const chart = (
    <section className="chart">
      <div className="row">
        <h2>Lịch sử môi trường</h2>
        <select
          value={hours}
          onChange={(e) => range(Number(e.target.value) || e.target.value)}
        >
          {[1, 6, 12, 24, 168, "1m", "4m"].map((v) => (
            <option key={v} value={v}>
              {{
                24: "1 ngày",
                168: "1 tuần",
                "1m": "1 tháng",
                "4m": "4 tháng",
              }[v] || v + " giờ"}{" "}
              qua
            </option>
          ))}
        </select>
      </div>
      <div className="legend">
        {names.map((n, i) => (
          <span key={n}>
            <i style={{ background: colors[i] }} />
            {n} ({i ? "%" : "°C"})
          </span>
        ))}
      </div>
      <Plot {...plot} />
    </section>
  );

  return (
    <>
      <div className="grid summary">
        <section className="hero">
          <DeskFan speed={s.p} />
          <div className="controls">
            <h2>Quạt mini</h2>
            <span className="state">
              <i style={{ background: s.p ? "#10ae81" : "gray" }} />
              {s.p ? "Đang chạy" : "Đã tắt"}
            </span>
            Tốc độ quạt<div className="reading">{s.p}%</div>
            <small>Nguồn điều khiển</small>
            <h2>{modes[s.m]}</h2>
          </div>
        </section>
        {[Thermometer, Droplets].map((Icon, i) => (
          <section className="metric" key={i}>
            <span>
              <b style={{ color: colors[i], background: colors[i] + "18" }}>
                <Icon />
              </b>
              {names[i]}
            </span>
            <div>
              {i ? s.h : s.t}
              <small>{i ? "%" : "°C"}</small>
            </div>
            <Plot {...plot} mini={i} hours={9} />
          </section>
        ))}

        <section className="schedule">
          <h2>
            <CalendarClock /> Hẹn giờ
          </h2>
          <div className="times">
            <Sun /> Bật <strong>{s.start}</strong>
            <Moon /> Tắt <strong>{s.end}</strong>
          </div>
          <small>
            {label}
            {overnight ? " · Tắt hôm sau" : ""} · Tốc độ {s.level}% ·{" "}
            {expired
              ? "Đã kết thúc"
              : !s.enabled
                ? "Đã tắt"
                : s.m === 2
                  ? "Đang áp dụng"
                  : "Chưa áp dụng"}
          </small>
        </section>
      </div>
      {chart}
    </>
  );
}
