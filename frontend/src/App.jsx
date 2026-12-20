import React, { useState, useEffect } from "react";

import {
  Fan,
  LayoutDashboard,
  Hand,
  Radio,
  CalendarClock,
  Wifi,
  CalendarDays,
} from "lucide-react";
import { time, zone } from "./utils/time";
import useFan from "./hooks/useFan";
import useChat from "./features/chatbot/useChat";
import ChatPanel from "./features/chatbot/ChatPanel";
import Dashboard from "./pages/Dashboard";
import Manual from "./pages/Manual";
import Sensor from "./pages/Sensor";
import Schedule from "./pages/Schedule";
export default function App() {
  const fan = useFan();
  const { now } = fan;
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

  const [hours, range] = useState(24);
  const chat = useChat(fan, notice);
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

        {!page && <Dashboard {...fan} hours={hours} range={range} />}
        {page === "Thủ công" && <Manual {...fan} notice={notice} />}
        {page === "Cảm biến" && <Sensor {...fan} notice={notice} />}
        {page === "Hẹn giờ" && <Schedule {...fan} notice={notice} />}
        {msg && (
          <div className="feedback" role="status">
            {msg}
          </div>
        )}
        <footer>FanFlow · Dữ liệu mô phỏng</footer>
      </main>

      <ChatPanel {...fan} {...chat} />
    </>
  );
}
