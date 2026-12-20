import React from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { time, zone } from "../utils/time";
import { colors, names } from "../utils/display";
import { historyBetween } from "../mocks/history";
export default function Plot({ hours, mini, now, t, h }) {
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
