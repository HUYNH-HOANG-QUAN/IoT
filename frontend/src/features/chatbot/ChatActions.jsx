import React, { useState } from "react";
import {
  Fan,
  Radio,
  CalendarClock,
  ChartNoAxesCombined,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import { periods } from "../../utils/history";
import { modes } from "../../utils/display";
import Thresholds from "../../components/Thresholds";
const tasks = [
  [Fan, "Điều khiển quạt"],
  [Radio, "Điều chỉnh ngưỡng kích hoạt quạt"],
  [CalendarClock, "Xem danh sách lịch hẹn"],
  [ChartNoAxesCombined, "Báo cáo phân tích"],
  [MessageCircle, "Khác"],
];

export default function ChatActions({
  s,
  limits,
  update,
  label,
  expired,
  overnight,
  send,
  selected,
  select,
}) {
  const [note, feedback] = useState("");
  const [period, setPeriod] = useState(0);
  const [speed, setSpeed] = useState(s.p || s.d);
  return (
    <div className="actions">
      {tasks.map(([Icon, title], i) => (
        <div key={title}>
          <button
            type="button"
            aria-expanded={i === selected}
            onClick={() => {
              select(selected === i ? -1 : i);
              feedback("");
              setSpeed(s.p || s.d);
            }}
          >
            <Icon />
            <span>{title}</span>
            <ChevronRight />
          </button>
          {selected === i && i !== 4 && (
            <div className="taskBody">
              {i === 0 && (
                <>
                  <strong>
                    {s.p ? "Đang chạy" : "Đã tắt"} · Tốc độ {s.p}%
                  </strong>
                  <small>Nguồn điều khiển · {modes[s.m]}</small>
                </>
              )}
              {i === 0 && (
                <button
                  type="button"
                  onClick={() => send(s.p ? "Tắt quạt" : "Bật quạt")}
                >
                  {s.p ? "Tắt quạt" : "Bật quạt"}
                </button>
              )}
              {i === 1 && (
                <>
                  <Thresholds
                    limits={limits}
                    feedback={feedback}
                    update={update}
                  />
                  <small>
                    {s.m === 1 && !s.paused
                      ? "Đang áp dụng cảm biến"
                      : "Chọn chế độ cảm biến trên trang Cảm biến để áp dụng."}
                  </small>
                </>
              )}
              {i === 2 && (
                <>
                  <strong>{label}</strong>
                  <span>
                    {s.start} – {s.end}
                    {overnight ? " (+1 ngày)" : ""} · Tốc độ {s.level}%
                  </span>
                  <small>
                    {expired
                      ? "Đã kết thúc"
                      : !s.enabled
                        ? "Đã tắt"
                        : s.m === 2
                          ? "Đang áp dụng"
                          : "Chưa áp dụng"}
                  </small>
                  <a href="#hen-gio">Quản lý lịch hẹn</a>
                </>
              )}
              {i === 3 && (
                <>
                  <label>
                    Khoảng thời gian
                    <select
                      value={period}
                      onChange={(e) => setPeriod(+e.target.value)}
                    >
                      {periods.map((v, k) => (
                        <option key={v} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <small>
                    Nhiệt độ, độ ẩm cao nhất, thấp nhất, trung bình và số mẫu
                    đạt ngưỡng bật.
                  </small>
                  <button
                    type="button"
                    onClick={() =>
                      send("Báo cáo " + periods[period].toLowerCase())
                    }
                  >
                    Xem báo cáo
                  </button>
                </>
              )}
              {i === 0 && (
                <>
                  <label>
                    Tốc độ mới · {speed}%
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={speed}
                      style={{ "--p": speed + "%" }}
                      onChange={(e) => setSpeed(+e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => send("Quạt " + speed + "%")}
                  >
                    {s.p ? "Áp dụng" : "Bật quạt"} ở {speed}%
                  </button>
                </>
              )}
              {note && <small role="status">{note}</small>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
