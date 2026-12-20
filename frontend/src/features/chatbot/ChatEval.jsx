import React, { useState, useEffect } from "react";
import { ChartNoAxesCombined, X } from "lucide-react";

export function Eval({ runs }) {
  const modal = React.useRef();
  const [index, pick] = useState(-1);
  const [tokens, count] = useState(null);
  const run = runs.at(index);
  useEffect(() => {
    if (!run) return;
    let active = true;
    count(null);
    import("gpt-tokenizer/encoding/o200k_base")
      .then(({ encode }) => {
        if (active) count([encode(run.q).length, encode(run.reply).length]);
      })
      .catch(() => {
        if (active) count(["—", "—"]);
      });
    return () => {
      active = false;
    };
  }, [run]);
  const times = runs.map((r) => r.total).sort((a, b) => a - b);
  const ms = (n) => n.toFixed(2) + " ms";
  return (
    <>
      <button
        type="button"
        className="evalBtn"
        onClick={() => {
          pick(-1);
          modal.current.showModal();
        }}
      >
        <ChartNoAxesCombined /> Eval
      </button>
      <dialog
        ref={modal}
        className="eval"
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="row">
          <h2>Đánh giá chatbot</h2>
          <button
            type="button"
            aria-label="Đóng Eval"
            onClick={() => modal.current.close()}
          >
            <X />
          </button>
        </div>
        <small>Phiên mô phỏng · Xử lý tại trình duyệt</small>
        {!run ? (
          <p>Gửi tin nhắn hoặc chọn một tác vụ để bắt đầu đo.</p>
        ) : (
          <>
            <select
              aria-label="Lượt hội thoại"
              value={index < 0 ? runs.length - 1 : index}
              onChange={(e) => pick(+e.target.value)}
            >
              {runs.map((r, i) => (
                <option key={i} value={i}>
                  #{i + 1} · {r.q.slice(0, 55)}
                </option>
              ))}
            </select>
            <div className="stats">
              {["Token đầu vào", "Token đầu ra", "Tổng thời gian"].map(
                (v, i) => (
                  <div key={v}>
                    {v}
                    <strong>
                      {i === 2 ? ms(run.total) : (tokens?.[i] ?? "…")}
                    </strong>
                  </div>
                ),
              )}
            </div>
            <small>
              Đếm văn bản hỏi và đáp bằng o200k_base. Chưa tính prompt hệ thống,
              lịch sử hay công cụ.
            </small>
            <h3>Độ trễ từng bước</h3>
            {Object.entries(run.steps).map(([name, n]) => (
              <div key={name} className="step">
                <span>{name}</span>
                <meter value={n} max={run.total || 1} />
                {ms(n)}
              </div>
            ))}
            <small>
              Đo đến khi React cập nhật giao diện, gồm cả thời gian chờ xác nhận
              nếu có. Chưa có dữ liệu API, LLM, MCP hay thời gian đến token đầu
              tiên.
            </small>
            <h3>Toàn phiên · {runs.length} lượt</h3>
            <div className="row">
              Hữu ích / Chưa hữu ích
              <strong>
                {runs.filter((r) => r.vote === 0).length} /{" "}
                {runs.filter((r) => r.vote === 1).length}
              </strong>
            </div>
            <div className="row">
              Độ trễ P50 / P95
              <strong>
                {ms(times[Math.ceil(times.length * 0.5) - 1])} /{" "}
                {ms(times[Math.ceil(times.length * 0.95) - 1])}
              </strong>
            </div>
            <div className="row">
              Chưa hiểu yêu cầu
              <strong>
                {runs.filter((r) => r.unknown).length} / {runs.length}
              </strong>
            </div>
            <small>
              Đánh giá độ đúng bằng cách đối chiếu câu trả lời với kết quả mong
              đợi.
            </small>
            <p>{run.reply}</p>
          </>
        )}
      </dialog>
    </>
  );
}
export function Resize({ right, setSize }) {
  const start = React.useRef();
  return (
    <button
      type="button"
      className="resizeChat"
      aria-label="Đổi kích thước"
      title="Kéo để đổi kích thước · Nhấp đúp để đặt lại"
      onDoubleClick={() => {
        setSize({});
        localStorage.removeItem("chatSize");
      }}
      onPointerDown={(e) => {
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        start.current = {
          x: e.clientX,
          y: e.clientY,
          w: el.parentElement.offsetWidth,
          h: el.parentElement.offsetHeight,
        };
      }}
      onPointerMove={(e) => {
        const d = start.current;
        if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const size = {
          width: Math.min(
            innerWidth - 20,
            Math.max(280, d.w + (right ? -1 : 1) * (e.clientX - d.x)),
          ),
          height: Math.min(
            innerHeight - 24,
            Math.max(300, d.h + e.clientY - d.y),
          ),
        };
        setSize(size);
        localStorage.chatSize = JSON.stringify(size);
      }}
    >
      ◢
    </button>
  );
}
