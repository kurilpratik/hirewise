import React from "react";

import { cn } from "@/lib/utils";

/** A labelled figure for the stats rows. Render inside a <dl>. */
export default function Stat({ label, value, note, tone }) {
  const warn = tone === "warn";
  return (
    <div
      className={cn(
        "rounded-[10px] border px-3.5 py-3",
        warn ? "border-warn-line bg-warn-wash" : "border-line",
      )}
    >
      <dt className={cn("text-xs", warn ? "text-warn" : "text-ink-muted")}>
        {label}
      </dt>
      <dd
        className={cn(
          "font-faustina mt-0.5 text-[26px] leading-tight font-semibold",
          tone === "match" && "text-match",
          warn && "text-warn",
        )}
      >
        {value}
      </dd>
      {note && (
        <dd
          className={cn(
            "mt-0.5 text-xs",
            warn ? "text-warn" : "text-ink-muted",
          )}
        >
          {note}
        </dd>
      )}
    </div>
  );
}
