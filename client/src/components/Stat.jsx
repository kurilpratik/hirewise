import React from "react";

import Sparkline from "@/components/Sparkline";
import { cn } from "@/lib/utils";

// Solid fills from the HireWise palette: periwinkle (brand), the landing
// page's pink for strong matches, and warm cream with amber for review.
const tones = {
  default: {
    card: "bg-brand-tint",
    value: "text-brand",
    text: "text-ink-muted",
    line: "text-brand-bar",
  },
  match: {
    card: "bg-ai-tint",
    value: "text-ai",
    text: "text-ink-muted",
    line: "text-ai-bar",
  },
  warn: {
    card: "bg-warn-wash",
    value: "text-warn",
    text: "text-warn",
    line: "text-warn-icon",
  },
};

/**
 * A labelled figure for the stats rows. Render inside a <dl>. Pass `trend`
 * (from weeklyTotals) to draw a small line of the stat over time.
 */
export default function Stat({ label, value, note, tone, trend }) {
  const t = tones[tone] || tones.default;
  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr] gap-x-4 rounded-[10px] px-3.5 py-3",
        t.card,
      )}
    >
      <dt className={cn("col-span-2 text-xs", t.text)}>{label}</dt>
      <dd
        className={cn(
          "font-faustina col-start-1 row-start-2 mt-0.5 self-end text-[26px] leading-tight font-semibold",
          t.value,
        )}
      >
        {value}
      </dd>
      {note && (
        <dd className={cn("col-span-2 row-start-3 mt-0.5 text-xs", t.text)}>
          {note}
        </dd>
      )}
      {trend && (
        <dd className="col-start-2 row-start-2 flex items-end justify-end pb-1">
          <Sparkline
            points={trend}
            label={label}
            lineClass={t.line}
            className="block h-9 w-full max-w-[140px]"
          />
        </dd>
      )}
    </div>
  );
}
