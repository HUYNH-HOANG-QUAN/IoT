import React from "react";
import Toggle from "../components/Toggle";
import Thresholds from "../components/Thresholds";
export default function Sensor({ s, limits, update, notice }) {
  return (
    <div className="workspace">
      <Thresholds limits={limits} feedback={notice} update={update} />
      <div>
        <section>
          <div className="row">
            <h2>Theo cảm biến</h2>
            <Toggle
              label="Theo cảm biến"
              on={s.m === 1 && !s.paused}
              change={() =>
                update({
                  m: s.m === 1 && !s.paused ? 0 : 1,
                  paused: false,
                })
              }
            />
          </div>
          <span className="state">
            {s.paused
              ? "Đã tạm dừng · Bật lại để tiếp tục"
              : s.m === 1
                ? "Đang áp dụng"
                : "Chưa áp dụng"}{" "}
            · Tốc độ {s.p}%
          </span>
        </section>
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            update({ t: +e.target.t.value, h: +e.target.h.value });
            notice("Đã cập nhật số đo");
          }}
        >
          <h2>Số đo mô phỏng</h2>
          <div className="pair">
            <label>
              Nhiệt độ (°C)
              <input
                name="t"
                type="number"
                min="0"
                max="50"
                step="0.1"
                required
                defaultValue={s.t}
              />
            </label>
            <label>
              Độ ẩm (%)
              <input
                name="h"
                type="number"
                min="0"
                max="100"
                required
                defaultValue={s.h}
              />
            </label>
          </div>
          <button className="chosen">Cập nhật số đo</button>
        </form>
      </div>
    </div>
  );
}
