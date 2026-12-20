import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Eval, Resize } from "./ChatEval";
import React, { useState } from "react";

import { MessageCircle, Send, X } from "lucide-react";
import ChatActions from "./ChatActions";
export default function ChatPanel({
  messages,
  submit,
  runs,
  rate,
  ...actions
}) {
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
