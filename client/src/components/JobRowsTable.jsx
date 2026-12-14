import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";

import { formatDate, toneClasses, verdict } from "@/lib/match";
import { cn } from "@/lib/utils";

const th = "text-ink-muted px-3.5 py-2.5 text-left text-xs font-medium";
const cell = "border-line border-t px-3.5 py-3 align-middle";

const statusPill = {
  draft: "border border-line-strong bg-white text-ink-muted",
  active: "bg-match-tint text-match",
  closed: "bg-chip text-ink-muted",
};

const COLUMNS = [
  { key: "title", label: "Job", width: "w-[40%]" },
  { key: "status", label: "Status", width: "w-[12%]" },
  { key: "resumes", label: "Resumes", width: "w-[12%]" },
  { key: "topScore", label: "Top match", width: "w-[22%]" },
  { key: "createdAt", label: "Created", width: "w-[14%]" },
];

/**
 * Table of summarised jobs (see useOverviewData). Pass `sort` ({ key, dir })
 * and `onSort(key)` to make the column headers sortable.
 */
export default function JobRowsTable({ rows, sort, onSort }) {
  const navigate = useNavigate();

  return (
    <div className="border-line overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[620px] border-separate border-spacing-0 text-[13px]">
        <thead className="bg-cream-deep">
          <tr>
            {COLUMNS.map((col) => {
              const active = sort?.key === col.key;
              const Arrow = sort?.dir === "asc" ? ArrowUp : ArrowDown;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(th, col.width)}
                  aria-sort={
                    active
                      ? sort.dir === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className={cn(
                        "hover:text-ink inline-flex items-center gap-1",
                        active && "text-ink",
                      )}
                    >
                      {col.label}
                      <Arrow
                        aria-hidden="true"
                        className={cn("size-3", !active && "invisible")}
                      />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((job) => {
            const tone =
              job.topScore != null
                ? toneClasses[verdict(job.topScore).tone]
                : null;
            return (
              <tr
                key={job._id}
                onClick={() => navigate(`/jobs/${job._id}`)}
                className="hover:bg-cream-deep cursor-pointer"
              >
                <th scope="row" className={cn(cell, "text-left font-normal")}>
                  <Link
                    to={`/jobs/${job._id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-ink block text-sm font-semibold hover:underline"
                  >
                    {job.title}
                  </Link>
                  <span className="text-ink-muted text-xs">{job.company}</span>
                </th>
                <td className={cell}>
                  {job.status && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                        statusPill[job.status] || "bg-chip text-ink-muted",
                      )}
                    >
                      {job.status}
                    </span>
                  )}
                </td>
                <td
                  className={cn(
                    cell,
                    job.resumeCount ? "text-ink font-medium" : "text-ink-muted",
                  )}
                >
                  {job.resumeCount}
                  {job.review.length > 0 && (
                    <span className="text-warn block text-xs font-normal whitespace-nowrap">
                      {job.review.length} to review
                    </span>
                  )}
                </td>
                <td className={cell}>
                  {tone ? (
                    <div className="flex items-center gap-2.5">
                      <span className="min-w-9 font-semibold">
                        {job.topScore}%
                      </span>
                      <div className="bg-chip h-1.5 flex-1 rounded-full">
                        <div
                          className={cn("h-1.5 rounded-full", tone.bar)}
                          style={{ width: `${job.topScore}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-ink-muted">—</span>
                  )}
                </td>
                <td className={cn(cell, "text-ink-muted")}>
                  {formatDate(job.createdAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
