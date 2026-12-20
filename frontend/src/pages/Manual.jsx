import React from "react";
import DeskFan from "../components/DeskFan";
import Toggle from "../components/Toggle";
import { Hand } from "lucide-react";
export default function Manual({ s, update, power, notice }) {
  return (
    <div className="workspace">
      <section className="hero">
        <DeskFan speed={s.p} />
        <div className="controls">
          <h2>Điều khiển quạt</h2>
          <span className="state">{s.p ? "Đang chạy" : "Đã tắt"}</span>
          <label className="powerControl">
            <Toggle
              label={s.p ? "Tắt quạt" : "Bật quạt"}
              on={s.p}
              change={() => power(s.p ? 0 : s.d)}
            />
            {s.p ? "Tắt quạt" : "Bật quạt"}
          </label>
          <div className="row">
            Tốc độ quạt<strong>{s.p}%</strong>
          </div>
          <input
            aria-label="Tốc độ quạt"
            type="range"
            style={{ "--p": s.p + "%" }}
            value={s.p}
            onChange={(e) => power(+e.target.value)}
          />
          <div className="row small">
            0%<span>100%</span>
          </div>
          <small className="speedHint">
            Kéo để chỉnh tốc độ. Kéo về 0% để tắt quạt.
          </small>
        </div>
      </section>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          update({ d: +e.target.d.value });
          notice("Đã lưu mức mặc định");
        }}
      >
        <h2>
          <Hand /> Tốc độ mặc định
        </h2>
        <small>Quạt sẽ chạy ở mức này khi bạn bật bằng công tắc.</small>
        <label>
          Tốc độ khi bật quạt (%)
          <input
            name="d"
            type="number"
            required
            min="1"
            max="100"
            defaultValue={s.d}
          />
        </label>
        <button className="chosen">Lưu mức mặc định</button>
      </form>
    </div>
  );
}
