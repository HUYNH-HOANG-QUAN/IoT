import React from "react";
export default function Toggle({ on, change, label }) {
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
