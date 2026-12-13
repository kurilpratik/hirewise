import React from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { formatDate, skillCoverage, toneClasses, verdict } from "@/lib/match";

const th = "text-ink-muted px-3.5 py-2.5 text-left text-xs font-medium";

export default function CandidateTable({ candidates, selectedId, onSelect }) {
  return (
    <div className="border-line overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[620px] border-separate border-spacing-0 text-[13px]">
        <thead className="bg-cream-deep">
          <tr>
            <th scope="col" className={cn(th, "w-[8%]")}>
              Rank
            </th>
            <th scope="col" className={cn(th, "w-[32%]")}>
              Candidate
            </th>
            <th scope="col" className={cn(th, "w-[24%]")}>
              Match
            </th>
            <th scope="col" className={cn(th, "w-[14%]")}>
              Skills
            </th>
            <th scope="col" className={cn(th, "w-[16%]")}>
              Location
            </th>
            <th scope="col" className={cn(th, "w-[6%]")}>
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((app) => {
            const selected = app._id === selectedId;
            const { has, total } = skillCoverage(app);
            const tone = toneClasses[verdict(app.score).tone];
            const cell = "border-line border-t px-3.5 py-3.5 align-middle";
            return (
              <tr
                key={app._id}
                onClick={() => onSelect(app._id)}
                className={cn(
                  "cursor-pointer",
                  selected ? "bg-brand-wash" : "hover:bg-cream-deep",
                )}
              >
                <td
                  className={cn(
                    cell,
                    "font-faustina text-xl font-semibold",
                    selected && "shadow-[inset_3px_0_0_var(--color-brand)]",
                  )}
                >
                  {app.displayRank}
                </td>
                <th scope="row" className={cn(cell, "text-left font-normal")}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(app._id);
                    }}
                    className="flex min-h-10 flex-col items-start justify-center text-left"
                  >
                    <span className="text-ink text-sm font-semibold">
                      {app.candidate?.name}
                    </span>
                    <span className="text-ink-muted text-xs">
                      Uploaded {formatDate(app.createdAt)}
                    </span>
                  </button>
                </th>
                <td className={cell}>
                  <div className="flex items-center gap-2.5">
                    <span className="min-w-9 font-semibold">{app.score}%</span>
                    <div className="bg-chip h-1.5 flex-1 rounded-full">
                      <div
                        className={cn("h-1.5 rounded-full", tone.bar)}
                        style={{ width: `${app.score}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className={cn(cell, "text-ink-muted")}>
                  {total ? `${has} of ${total}` : "—"}
                </td>
                <td className={cn(cell, "text-ink-muted")}>
                  {app.candidate?.location || "—"}
                </td>
                <td className={cn(cell, "text-right")}>
                  <Link
                    to={`/applications/${app._id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-brand hover:text-brand-hover text-xs font-medium"
                  >
                    Open
                    <span className="sr-only"> {app.candidate?.name}</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
