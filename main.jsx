import { historyBetween, periods, report } from "./history";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Eval, Resize } from "./ChatTools";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Fan,
  LayoutDashboard,
  CalendarClock,
  ChartNoAxesCombined,
  Settings,
  Wifi,
  Clock3,
  Thermometer,
  Droplets,
  Hand,
  Radio,
  ChevronRight,
  MessageCircle,
  Send,
  X,
  Sun,
  Moon,
  CalendarDays,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import DeskFan from "./DeskFan";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./style.css";
const zone = { timeZone: "Asia/Ho_Chi_Minh" },
  time = (d) =>
    d.toLocaleTimeString("vi-VN", {
      ...zone,
      hour: "2-digit",
      minute: "2-digit",
    });
const modes = ["Thủ công", "Cảm biến", "Theo lịch"],
  names = ["Nhiệt độ", "Độ ẩm"],
  colors = ["#f58a43", "#428cee"];
function Plot({ hours, mini, now, t, h }) {
  const months = hours === "4m" ? 4 : hours === "1m" ? 1 : 0;
  const start = new Date(+now + 7 * 3600000);
  const day = start.getUTCDate();
  start.setUTCMonth(start.getUTCMonth() - months + 1, 0);
  start.setUTCDate(Math.min(day, start.getUTCDate()));
  const span = months ? +now + 7 * 3600000 - start : hours * 3600000;
  const long = span > 86400000;
  const shortDate = new Intl.DateTimeFormat("vi-VN", {
    ...zone,
    day: "2-digit",
    month: "2-digit",
  });

  const rows = React.useMemo(
    () => historyBetween(+now - span, +now, t, h),
    [Math.floor(+now / 60000), hours, t, h],
  );
  const data =
    rows.length <= 200
      ? rows
      : rows.filter(
          (r, i) =>
            i % Math.ceil(rows.length / 160) === 0 || i === rows.length - 1,
        );
  return (
    <ResponsiveContainer width="100%" height={mini != null ? 58 : 242}>
      <AreaChart
        data={data}
        margin={
          mini != null
            ? { left: 0, right: 0, top: 4, bottom: 0 }
            : { left: 0, right: 0, top: 14, bottom: 0 }
        }
      >
        {colors.map((c, i) =>
          mini != null && mini !== i ? null : (
            <React.Fragment key={i}>
              <defs>
                <linearGradient id={"g" + i + mini} x2="0" y2="1">
                  <stop stopColor={c} stopOpacity=".23" />
                  <stop offset="100%" stopColor={c} stopOpacity=".01" />
                </linearGradient>
              </defs>
              <YAxis
                hide={mini != null}
                yAxisId={i}
                orientation={i ? "right" : "left"}
                domain={
                  mini != null
                    ? ["dataMin - 1", "dataMax + 1"]
                    : i
                      ? [40, 90]
                      : [20, 40]
                }
                width={44}
                tickFormatter={(v) => v + (i ? "%" : "°")}
                axisLine={false}
                tickLine={false}
              />
              <Area
                yAxisId={i}
                dataKey={i ? "b" : "a"}
                name={names[i]}
                unit={i ? "%" : "°C"}
                type="monotone"
                stroke={c}
                strokeWidth={2.5}
                fill={"url(#g" + i + mini + ")"}
                isAnimationActive={false}
              />
            </React.Fragment>
          ),
        )}
        {mini == null && (
          <>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              stroke="#dee6e6"
            />
            <XAxis
              dataKey="label"
              interval="preserveStartEnd"
              ticks={Array.from(
                { length: Math.min(7, data.length) },
                (_, i) =>
                  data[
                    Math.round(
                      (i * (data.length - 1)) / Math.min(6, data.length - 1),
                    )
                  ].label,
              )}
              tickFormatter={(v) =>
                long ? shortDate.format(v) : time(new Date(v))
              }
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <Tooltip
              labelFormatter={(v) =>
                new Date(v).toLocaleString("vi-VN", {
                  ...zone,
                  dateStyle: "short",
                  timeStyle: "short",
                })
              }
            />
          </>
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
function Toggle({ on, change, label }) {
  return (
    <button
      aria-label={label}
      type="button"
      role="switch"
      aria-checked={!!on}
      className={"toggle " + (on ? "on" : "")}
      onClick={change}
    />
  );
}

function Thresholds({ limits, update, feedback }) {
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
const tasks = [
  [Fan, "Điều khiển quạt"],
  [Radio, "Điều chỉnh ngưỡng kích hoạt quạt"],
  [CalendarClock, "Xem danh sách lịch hẹn"],
  [ChartNoAxesCombined, "Báo cáo phân tích"],
  [MessageCircle, "Khác"],
];
function ChatActions({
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
function ChatPanel({ messages, submit, runs, rate, ...actions }) {
  const composer = React.useRef();
  const [selected, setSelected] = useState(-1);
  const [kind, setKind] = useState("");
  function select(i) {
    setSelected(i);
    setKind("");
  }
  const [visible, show] = useState(false);
  const [size, setSize] = useState(() =>
    JSON.parse(localStorage.chatSize || "{}"),
  );
  const log = React.useRef();
  React.useLayoutEffect(() => {
    if (log.current && messages.length > 1)
      log.current.scrollTop = log.current.scrollHeight;
  }, [messages, visible]);
  const [right, setRight] = useState(localStorage.chatSide === "right");
  const drag = React.useRef(null);
  function dock(next) {
    setRight(next);
    localStorage.chatSide = next ? "right" : "left";
  }
  function move(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const panel = e.currentTarget.parentElement;
    panel.style.left =
      Math.max(
        0,
        Math.min(innerWidth - panel.offsetWidth, e.clientX - d.offset),
      ) + "px";
  }
  function finish(e) {
    if (drag.current?.id !== e.pointerId) return;
    const panel = e.currentTarget.parentElement;
    if (e.type === "pointerup")
      dock(
        panel.getBoundingClientRect().left + panel.offsetWidth / 2 >
          innerWidth / 2,
      );
    panel.style.left = "";
    drag.current = null;
  }
  if (!visible)
    return (
      <button className="bubble" aria-label="Trợ lý" onClick={() => show(true)}>
        <MessageCircle />
      </button>
    );
  return (
    <div
      style={size}
      className={"chatPanel " + (right ? "right" : "left")}
      aria-label="Trợ lý"
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <div
        className="row grip"
        title="Kéo để đổi bên"
        onPointerDown={(e) => {
          if (e.button !== 0 || e.target.closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            offset:
              e.clientX -
              e.currentTarget.parentElement.getBoundingClientRect().left,
          };
        }}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <h2>
          <MessageCircle />
          Trợ lý
        </h2>
        <Eval runs={runs} />
        <button
          type="button"
          aria-label="Đổi bên"
          title="Đổi bên"
          onClick={() => dock(!right)}
        >
          ⇄
        </button>
        <button type="button" aria-label="Đóng" onClick={() => show(false)}>
          <X />
        </button>
      </div>

      <article ref={log}>
        <p>{messages[0]}</p>
        <ChatActions
          selected={selected}
          select={select}
          {...actions}
          send={(action) => {
            const form = composer.current;
            const input = form.elements.q;
            const draft = input.value;
            input.value = action;
            form.requestSubmit();
            input.value = draft;
          }}
        />
        {messages.slice(1).map((m, i) => (
          <React.Fragment key={i}>
            <p className={i % 2 ? "answer" : "question"}>{m}</p>
            {i % 2 === 1 && (
              <div className="votes">
                {[ThumbsUp, ThumbsDown].map((Icon, k) => (
                  <button
                    type="button"
                    key={k}
                    title={k ? "Chưa hữu ích" : "Hữu ích"}
                    aria-pressed={runs[(i - 1) / 2]?.vote === k}
                    onClick={() => rate((i - 1) / 2, k)}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
            )}
          </React.Fragment>
        ))}
      </article>
      <Resize right={right} setSize={setSize} />
      <div>
        <form
          ref={composer}
          className="row composer"
          onSubmit={(e) => {
            submit(e);
            if (kind && e.currentTarget.elements.q.value === "") select(-1);
          }}
        >
          <input type="hidden" name="kind" value={kind} />
          <input
            name="q"
            placeholder={
              kind ? "Nhập " + kind.toLowerCase() + "…" : "Nhập tin nhắn…"
            }
            autoFocus
            required
          />
          <button aria-label="Gửi">
            <Send />
          </button>
        </form>
        {selected === 4 && (
          <div
            className="quickFeedback"
            role="group"
            aria-label="Loại phản hồi"
          >
            {["Góp ý", "Khiếu nại", "Báo lỗi", "Khác"].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={kind === v}
                onClick={() => {
                  setKind(kind === v ? "" : v);
                  composer.current.elements.q.focus();
                }}
              >
                {v}
              </button>
            ))}
            <button
              type="button"
              aria-label="Đóng lựa chọn"
              onClick={() => select(-1)}
            >
              <X />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
function App() {
  const [runs, record] = useState([]);
  const pending = React.useRef();
  React.useLayoutEffect(() => {
    const r = pending.current;
    if (!r) return;
    pending.current = null;
    const end = performance.now();
    record((old) => [
      ...old,
      {
        ...r,
        total: end - r.begin,
        steps: {
          "Đọc yêu cầu": r.parsed - r.begin,
          "Xử lý lệnh": r.done - r.parsed,
          "Cập nhật UI": end - r.done,
        },
      },
    ]);
  });
  const [s, set] = useState(
    () =>
      JSON.parse(localStorage.fanDemo || "null") || {
        p: 70,
        d: 70,
        m: 0,
        start: "07:00",
        end: "17:00",
        level: 70,
        enabled: true,
        t: 28.5,
        h: 65,
      },
  );
  const update = (o) => set((old) => ({ ...old, ...o }));
  useEffect(() => {
    if (!s.date)
      update({
        date: new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10),
      });
  }, []);
  const routes = {
    "#thu-cong": "Thủ công",
    "#cam-bien": "Cảm biến",
    "#hen-gio": "Hẹn giờ",
  };
  const [page, open] = useState(routes[location.hash] || "");
  const [msg, notice] = useState("");
  useEffect(() => {
    const sync = () => {
      open(routes[location.hash] || "");
      notice("");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (msg) {
      const timer = setTimeout(() => notice(""), 3500);
      return () => clearTimeout(timer);
    }
  }, [msg]);
  const [now, tick] = useState(new Date()),
    [hours, range] = useState(24),
    [messages, chat] = useState([
      "Xin chào! Bạn muốn mình giúp gì? Chọn một tác vụ hoặc nhập “Trợ giúp”.",
    ]);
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
  function submit(e) {
    const begin = performance.now();
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (e.currentTarget.classList.contains("composer")) {
      let q = f.q.trim(),
        a = q.toLowerCase(),
        n = a.match(/(\d+)\s*%/),
        reply;
      if (!q) return;
      const parsed = performance.now();
      let unknown = false;
      if (f.kind) {
        try {
          const items = JSON.parse(localStorage.fanFeedback || "[]");
          items.push({ type: f.kind, body: q, date: new Date().toISOString() });
          localStorage.fanFeedback = JSON.stringify(items);
          q = f.kind + " · " + q;
          reply =
            "Đã lưu phản hồi trên trình duyệt này. Bản mô phỏng chưa gửi đến bộ phận hỗ trợ.";
        } catch {
          notice("Không thể lưu phản hồi.");
          return;
        }
      } else if (
        /báo cáo|cao nhất|thấp nhất|trung bình|phân tích|lịch sử/.test(a)
      ) {
        const k = periods.findIndex((v) => a.includes(v.toLowerCase()));
        reply = report(
          k >= 0 ? k : a.includes("tháng") ? 3 : a.includes("tuần") ? 2 : 0,
          now,
          limits,
        );
      } else if (/^(trợ giúp|help|bạn làm được gì)[?.!]*$/.test(a))
        reply =
          "Bạn có thể hỏi nhiệt độ, độ ẩm, trạng thái quạt, xem lịch hoặc nhập “Bật quạt”, “Tắt quạt”, “Quạt 70%”, “Hủy lịch”. Thử hỏi “Nhiệt độ cao nhất tuần này?”. Dùng bảng phía trên để chỉnh ngưỡng và lưu góp ý.";
      else if (a === "hủy lịch") {
        update({ enabled: false });
        reply = "Đã hủy lịch.";
      } else if (a.includes("lịch"))
        reply =
          s.enabled && !expired
            ? label + " · " + s.start + " – " + s.end + " · " + s.level + "%"
            : "Lịch đang tắt.";
      else if (
        /^(bật|tắt)( quạt)?[.!]?$/.test(a) ||
        (n && +n[1] <= 100 && /^(bật quạt |quạt |pwm )?\d+\s*%[.!]?$/.test(a))
      ) {
        let p = a.includes("tắt") ? 0 : n ? +n[1] : s.d;
        reply = power(p)
          ? "Tốc độ quạt hiện tại là " + p + "%."
          : "Đã hủy lệnh.";
      } else if (a === "nhiệt độ") reply = "Nhiệt độ hiện tại: " + s.t + " °C.";
      else if (a === "độ ẩm") reply = "Độ ẩm hiện tại: " + s.h + "%.";
      else if (/quạt|nhiệt|ẩm|pwm|trạng thái/.test(a))
        reply = s.t + " °C · Độ ẩm " + s.h + "% · Tốc độ " + s.p + "%";
      else {
        unknown = true;
        reply =
          "Mình chưa hiểu yêu cầu. Hãy chọn một tác vụ ở đầu cuộc trò chuyện.";
      }
      pending.current = {
        q,
        reply,
        begin,
        parsed,
        done: performance.now(),
        unknown,
      };
      chat([...messages, q, reply]);
      e.target.reset();
      return;
    }
    if (page === "Hẹn giờ") {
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
  }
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
      <header>
        <nav>
          <strong>
            <b>
              <Fan />
            </b>
            FanFlow
          </strong>
          {[LayoutDashboard, Hand, Radio, CalendarClock].map((Icon, i) => {
            let v = ["", "Thủ công", "Cảm biến", "Hẹn giờ"][i];
            return (
              <button
                className={page === v ? "active" : ""}
                key={i}
                onClick={() =>
                  (location.hash = [
                    "tong-quan",
                    "thu-cong",
                    "cam-bien",
                    "hen-gio",
                  ][i])
                }
              >
                <Icon />
                {v || "Tổng quan"}
              </button>
            );
          })}
          <aside>
            <Wifi /> Mô phỏng
          </aside>
        </nav>
      </header>
      <main>
        <div className="row heading">
          <h1>{page || "Tổng quan"}</h1>
          <span>
            <CalendarDays />
            {now.toLocaleDateString("vi-VN", {
              ...zone,
              weekday: "long",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
            　{time(now)}
          </span>
        </div>

        {!page && (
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
                    <b
                      style={{ color: colors[i], background: colors[i] + "18" }}
                    >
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
        )}
        {page === "Thủ công" && (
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
        )}
        {page === "Cảm biến" && (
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
        )}
        {page === "Hẹn giờ" && (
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
            {page === "Hẹn giờ" && (
              <>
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
                  <input
                    type="checkbox"
                    name="daily"
                    defaultChecked={!!s.daily}
                  />{" "}
                  Lặp lại hằng ngày
                </label>
                <small>
                  Nếu giờ tắt sớm hơn giờ bật, quạt sẽ tắt vào ngày hôm sau.
                </small>
              </>
            )}
            {(page === "Hẹn giờ"
              ? [
                  ["start", "Giờ bật"],
                  ["end", "Giờ tắt"],
                  ["level", "Tốc độ quạt khi bật (%)", 1, 100],
                ]
              : [
                  ["d", "Tốc độ quạt mặc định (%)", 1, 100],
                  ["t", "Nhiệt độ (°C)", 0, 50],
                  ["h", "Độ ẩm (%)", 0, 100],
                ]
            ).map(([k, label, min, max]) => (
              <label key={k}>
                {label}
                <input
                  name={k}
                  required
                  type={max ? "number" : "time"}
                  min={min}
                  max={max}
                  step={k === "t" ? 0.1 : undefined}
                  defaultValue={s[k]}
                />
              </label>
            ))}
            {page === "Hẹn giờ" && (
              <>
                <label>
                  <input name="auto" type="checkbox" defaultChecked /> Chuyển
                  sang điều khiển theo lịch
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
              </>
            )}
            <button className="chosen">Lưu và bật lịch</button>
          </form>
        )}
        {msg && (
          <div className="feedback" role="status">
            {msg}
          </div>
        )}
        <footer>FanFlow · Dữ liệu mô phỏng</footer>
      </main>
      <ChatPanel
        rate={(index, vote) =>
          record((old) =>
            old.map((r, i) =>
              i === index
                ? { ...r, vote: r.vote === vote ? undefined : vote }
                : r,
            ),
          )
        }
        s={s}
        limits={limits}
        label={label}
        expired={expired}
        overnight={overnight}
        update={update}
        runs={runs}
        messages={messages}
        submit={submit}
      />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
