import React from "react";
import { Sparkles } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  // Light shades: the card sits on the dark blue sidebar.
  { min: 90, bar: "bg-[#fb923c]", ring: "#fb923c", text: "text-[#fdba74]", note: "Almost out" },
  { min: 75, bar: "bg-[#fbbf24]", ring: "#fbbf24", text: "text-[#fcd34d]", note: "Running low" },
  { min: 0, bar: "bg-[#d8b4fe]", ring: "#d8b4fe", text: "text-white", note: null },
];

/**
 * Sidebar footer: this month's AI credits and the signed-in user, in one
 * translucent card made for the dark blue sidebar.
 */
const Tokens = ({ consumed = 0, total = 100000, user, collapsed = false }) => {
  const pct =
    total > 0 ? Math.min(100, Math.round((consumed / total) * 100)) : 0;
  const left = Math.max(0, total - consumed);
  const level = levels.find((l) => pct >= l.min);

  // Icon-only sidebar: the avatar, ringed by how much of the credit is used.
  if (collapsed) {
    const summary = `${user ? `${user.name} · ` : ""}${compact(left)} AI credits left (${pct}% used)`;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            tabIndex={0}
            role="img"
            aria-label={summary}
            className="mx-auto flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              background: `conic-gradient(${level.ring} ${pct}%, rgb(255 255 255 / 0.15) 0)`,
            }}
          >
            <div className="text-sidebar flex size-[38px] items-center justify-center rounded-full border-2 border-[var(--sidebar)] bg-white text-xs font-semibold">
              {user ? initials(user.name) : <Sparkles className="size-4" />}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          {summary}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-white/[0.08] text-white">
      <div className="flex flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs text-white/85">
            <Sparkles className="size-3.5 text-[#e9d5ff]" aria-hidden="true" />
            AI credits
          </span>
          <span className={cn("text-[13px] font-semibold", level.text)}>
            {compact(left)} left
          </span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-white/15"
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
        <div className="flex justify-between gap-2 text-[11px] text-white/80">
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
        <div className="flex items-center gap-2.5 border-t border-white/15 bg-white/[0.06] px-3.5 py-3">
          <div className="text-sidebar flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-white">
              {user.name}
            </div>
            <div className="truncate text-xs text-white/80">{user.role}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tokens;
