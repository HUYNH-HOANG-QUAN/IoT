import React from "react";
export default function DeskFan({ speed }) {
  return (
    <svg className="fan" viewBox="0 0 340 360" aria-label="Quạt bàn DC">
      <defs>
        {[
          ["body", "#adcac8", "#fff", "#e6f1f1", "#94b5b4"],
          ["blade", "#fcffff", "#ddf2ef", "#a3ccca", "#79aaa8"],
          ["edge", "#fff", "#f7ffff", "#b6d4d2", "#759b9b"],
        ].map(([id, ...colors]) => (
          <linearGradient
            id={id}
            key={id}
            x2={id === "body" ? 1 : 0.65}
            y2={id === "body" ? 0 : 1}
          >
            {colors.map((c, i) => (
              <stop key={c} offset={i / 3} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <filter id="blur" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <ellipse
        cx="185"
        cy="331"
        rx="113"
        ry="12"
        fill="#49837c"
        opacity=".32"
        filter="url(#blur)"
      />
      <rect x="77" y="302" width="190" height="31" rx="18" fill="url(#edge)" />
      <ellipse cx="172" cy="310" rx="94" ry="17" fill="#f9ffff" />
      <path
        d="M158 216 L195 216 L199 304 Q178 315 154 304Z"
        fill="url(#body)"
      />
      <g transform="translate(159 145) skewY(-3) scale(.94 1)">
        <rect
          x="-130"
          y="-131"
          width="289"
          height="262"
          rx="130"
          fill="url(#body)"
        />
        <circle r="134" fill="url(#edge)" />
        <circle r="126" fill="#88b6b3" />
        <circle r="120" fill="#619998" />
        <g
          style={{
            animation: "turn 8s linear infinite",
            animationPlayState: speed ? "running" : "paused",
          }}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + 72 * i + ")"}
              d="M-13 -9 C-79 -87 -7 -130 51 -102 Q87 -83 64 -62 C30 -39 21 -30 14 -4Z"
              fill="url(#blade)"
            />
          ))}
        </g>
        {Array.from({ length: 96 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + 3.75 * i + ")"}
            d="M0 -28 Q-9 -85 0 -125"
            stroke="#f9ffff"
            opacity=".84"
            strokeWidth="1.55"
            fill="none"
          />
        ))}
        {[55, 91, 122, 128].map((r) => (
          <circle
            key={r}
            r={r}
            stroke="#fff"
            fill="none"
            strokeWidth={r > 120 ? 3 : 1}
            opacity=".8"
          />
        ))}
        <circle r="34" fill="url(#edge)" />
        <circle r="30" fill="#f5fbfb" />
        <circle r="25" fill="url(#edge)" />
      </g>
    </svg>
  );
}
