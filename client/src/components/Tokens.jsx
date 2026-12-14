import React from "react";
import { Sparkles } from "lucide-react";

import { initials } from "@/lib/match";
import { cn } from "@/lib/utils";

const compact = (num) => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1000) return `${Math.round(num / 1000)}K`;
  return String(num);
};

const nextReset = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1).toLocaleDateString(
    undefined,
    { day: "numeric", month: "short" },
  );
};

const levels = [
  { min: 90, bar: "bg-[#c2410c]", text: "text-[#9a3412]", note: "Almost out" },
  { min: 75, bar: "bg-warn-icon", text: "text-warn", note: "Running low" },
  { min: 0, bar: "bg-brand-bar", text: "text-ink", note: null },
];

/**
 * Sidebar footer: this month's AI credits and the signed-in user, in one card.
 */
const Tokens = ({ consumed = 0, total = 100000, user }) => {
  const pct =
    total > 0 ? Math.min(100, Math.round((consumed / total) * 100)) : 0;
  const left = Math.max(0, total - consumed);
  const level = levels.find((l) => pct >= l.min);

  return (
    <div className="border-line overflow-hidden rounded-xl border bg-white">
      <div className="flex flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-ink-muted flex items-center gap-1.5 text-xs">
            <Sparkles className="text-brand size-3.5" aria-hidden="true" />
            AI credits
          </span>
          <span className={cn("text-[13px] font-semibold", level.text)}>
            {compact(left)} left
          </span>
        </div>
        <div
          className="bg-brand-tint h-1.5 overflow-hidden rounded-full"
          role="progressbar"
          aria-label="AI credits used this month"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${pct}% used, ${compact(left)} tokens left`}
        >
          <div
            className={cn("h-full rounded-full transition-[width]", level.bar)}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="text-ink-muted flex justify-between gap-2 text-[11px]">
          <span>
            {level.note ? (
              <span className={cn("font-medium", level.text)}>
                {level.note}
              </span>
            ) : (
              `${pct}% used`
            )}
          </span>
          <span>Resets {nextReset()}</span>
        </div>
      </div>

      {user && (
        <div className="border-line bg-cream-deep flex items-center gap-2.5 border-t px-3.5 py-3">
          <div className="bg-brand flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <div className="text-ink truncate text-[13px] font-medium">
              {user.name}
            </div>
            <div className="text-ink-muted truncate text-xs">{user.role}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tokens;
