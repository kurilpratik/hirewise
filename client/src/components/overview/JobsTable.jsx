import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import JobRowsTable from "@/components/JobRowsTable";
import { cn } from "@/lib/utils";

const ROWS = 8;
const CHIPS = 6;

/** Latest jobs, filterable by company. */
export default function JobsTable({ jobs }) {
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

      <JobRowsTable rows={rows} />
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
