import React from "react";

const formatNumber = (num) => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1000) return `${Math.round(num / 1000)}K`;
  return String(num);
};

const Tokens = ({ consumed = 0, total = 100000 }) => {
  const percentage = total > 0 ? Math.round((consumed / total) * 100) : 0;
  const remaining = Math.max(0, total - consumed);

  return (
    <div className="border-line flex w-full flex-col gap-2 rounded-[10px] border bg-white p-3.5">
      <div className="text-ink-muted flex justify-between text-xs">
        <span>AI usage this month</span>
        <span className="text-ink font-medium">{percentage}%</span>
      </div>
      <div
        className="bg-brand-tint h-1.5 rounded-full"
        role="progressbar"
        aria-label="AI usage this month"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="bg-brand-bar h-1.5 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="text-ink-muted text-xs">
        {formatNumber(remaining)} of {formatNumber(total)} tokens left
      </div>
    </div>
  );
};

export default Tokens;
