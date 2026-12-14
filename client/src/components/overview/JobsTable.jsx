import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { formatDate, toneClasses, verdict } from "@/lib/match";
import { cn } from "@/lib/utils";

const ROWS = 8;
const CHIPS = 6;
const th = "text-ink-muted px-3.5 py-2.5 text-left text-xs font-medium";

const statusPill = {
  draft: "bg-warn-tint text-warn",
  active: "bg-match-tint text-match",
  closed: "bg-chip text-ink-muted",
};

/** Latest jobs, filterable by company. */
export default function JobsTable({ jobs }) {
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);

  const companies = useMemo(() => {
    const counts = new Map();
    for (const j of jobs)
      counts.set(j.company, (counts.get(j.company) || 0) + 1);
    return [...counts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    );
  }, [jobs]);

  const chips = companies.slice(0, CHIPS);
  // Keep a company picked from the overflow menu visible as a chip.
  if (company && !chips.some(([name]) => name === company)) {
    chips.push(companies.find(([name]) => name === company));
  }
  const overflow = companies.filter(
    ([name]) => !chips.some(([c]) => c === name),
  );

  const filtered = company ? jobs.filter((j) => j.company === company) : jobs;
  const rows = filtered.slice(0, ROWS);

  const chip = (active) =>
    cn(
      "h-8 rounded-full border px-3 text-xs",
      active
        ? "border-ink bg-ink text-white"
        : "border-line-strong text-ink-soft hover:bg-cream-deep bg-white",
    );

  return (
    <section
      aria-labelledby="latest-jobs"
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id="latest-jobs"
          className="font-poppins! text-ink text-[15px] font-semibold"
        >
          Latest jobs
        </h2>
        <Link
          to="/jobs"
          className="text-brand hover:text-brand-hover text-[13px] font-medium"
        >
          View all {jobs.length} jobs
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filter by company"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          aria-pressed={!company}
          onClick={() => setCompany(null)}
          className={chip(!company)}
        >
          All companies
        </button>
        {chips.map(([name, count]) => (
          <button
            key={name}
            type="button"
            aria-pressed={company === name}
            onClick={() => setCompany(company === name ? null : name)}
            className={chip(company === name)}
          >
            {name}{" "}
            <span
              className={company === name ? "text-white/70" : "text-ink-muted"}
            >
              {count}
            </span>
          </button>
        ))}
        {overflow.length > 0 && (
          <label className="flex items-center">
            <span className="sr-only">More companies</span>
            <select
              value=""
              onChange={(e) => e.target.value && setCompany(e.target.value)}
              className="border-line-strong text-ink-soft h-8 rounded-full border bg-white px-3 text-xs"
            >
              <option value="">+{overflow.length} more</option>
              {overflow.map(([name, count]) => (
                <option key={name} value={name}>
                  {name} ({count})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="border-line overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[620px] border-separate border-spacing-0 text-[13px]">
          <thead className="bg-cream-deep">
            <tr>
              <th scope="col" className={cn(th, "w-[40%]")}>
                Job
              </th>
              <th scope="col" className={cn(th, "w-[12%]")}>
                Status
              </th>
              <th scope="col" className={cn(th, "w-[12%]")}>
                Resumes
              </th>
              <th scope="col" className={cn(th, "w-[22%]")}>
                Top match
              </th>
              <th scope="col" className={cn(th, "w-[14%]")}>
                Created
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((job) => {
              const cell = "border-line border-t px-3.5 py-3 align-middle";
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
                    <span className="text-ink-muted text-xs">
                      {job.company}
                    </span>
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
                      job.resumeCount
                        ? "text-ink font-medium"
                        : "text-ink-muted",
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
      {filtered.length > ROWS && (
        <p className="text-ink-muted text-xs">
          Showing {ROWS} of {filtered.length}.{" "}
          <Link to="/jobs" className="text-brand">
            See all jobs
          </Link>
        </p>
      )}
    </section>
  );
}
