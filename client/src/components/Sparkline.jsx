import React, { useEffect, useRef, useState } from "react";

const PAD = 2; // room for the stroke

const fmtWeek = (d) =>
  d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

/**
 * A trend line for a stat card that fills its box. `points` are
 * [{ end: Date, value }], oldest first. The y-axis starts at zero so growth
 * isn't exaggerated. `lineClass` sets the colour via text-*.
 */
export default function Sparkline({
  points,
  label,
  lineClass,
  className,
}) {
  const box = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!points?.length) return null;

  const { w, h } = size;
  const max = Math.max(...points.map((p) => p.value), 1);
  const step = points.length > 1 ? (w - PAD * 2) / (points.length - 1) : 0;
  const xy = points.map((p, i) => [
    PAD + i * step,
    h - PAD - (p.value / max) * (h - PAD * 2),
  ]);
  const path = xy
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  const first = points[0];
  const last = points[points.length - 1];

  return (
    <span ref={box} className={className}>
      {w > 0 && h > 0 && (
        <svg
          width={w}
          height={h}
          role="img"
          aria-label={`${label} over the last ${points.length} weeks: ${first.value} on ${fmtWeek(first.end)}, ${last.value} now.`}
          className="block overflow-visible"
        >
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={lineClass}
          />
        </svg>
      )}
    </span>
  );
}
