import React from "react";
import { Radio } from "lucide-react";
export default function Thresholds({ limits, update, feedback }) {
  return (
    <form
      className="panel thresholds"
      key={[limits.lowT, limits.highT, limits.lowH, limits.highH].join("-")}
      onSubmit={(e) => {
        e.preventDefault();
        const values = Object.fromEntries(
          [...new FormData(e.target)].map(([k, v]) => [k, +v]),
        );
        if (values.lowT >= values.highT || values.lowH >= values.highH)
          return feedback(
            "Ngưỡng tắt phải thấp hơn ngưỡng bật ở từng cảm biến.",
          );
        update(values);
        feedback("Đã lưu ngưỡng cảm biến");
      }}
    >
      <h2>
        <Radio /> Ngưỡng tự động
      </h2>
      {[
        ["T", "Nhiệt độ (°C)", 50],
        ["H", "Độ ẩm (%)", 100],
      ].map(([id, title, max]) => (
        <div key={id}>
          <strong>{title}</strong>
          <div className="pair">
            {["high", "low"].map((key, i) => (
              <label key={key}>
                {i ? "Tắt dưới" : "Bật từ"}
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max={max}
                  required
                  name={key + id}
                  defaultValue={limits[key + id]}
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      <small>
        Quạt bật khi một trong hai số đo đạt ngưỡng bật. Quạt tắt khi cả hai số
        đo đều dưới ngưỡng tắt.
      </small>
      <button className="chosen">Lưu ngưỡng</button>
    </form>
  );
}
