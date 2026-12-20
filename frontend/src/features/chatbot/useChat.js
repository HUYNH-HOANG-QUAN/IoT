import React, { useState } from "react";
import { periods, report } from "../../utils/history";
export default function useChat(
  { s, now, limits, expired, label, update, power },
  notice,
) {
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

  const [messages, chat] = useState([
    "Xin chào! Bạn muốn mình giúp gì? Chọn một tác vụ hoặc nhập “Trợ giúp”.",
  ]);

  function submit(e) {
    const begin = performance.now();
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));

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
      reply = power(p) ? "Tốc độ quạt hiện tại là " + p + "%." : "Đã hủy lệnh.";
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
  }
  const rate = (index, vote) =>
    record((old) =>
      old.map((r, i) =>
        i === index ? { ...r, vote: r.vote === vote ? undefined : vote } : r,
      ),
    );

  return { rate, runs, messages, submit };
}
