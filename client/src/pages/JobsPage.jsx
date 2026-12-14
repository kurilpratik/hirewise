import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import JobRowsTable from "@/components/JobRowsTable";
import TopBar from "@/components/TopBar";
import useOverviewData from "@/components/overview/useOverviewData";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const PER_PAGE = 15;
const STATUSES = ["all", "active", "draft", "closed"];

const sortValue = {
  title: (j) => j.title.toLowerCase(),
  status: (j) => j.status || "",
  resumes: (j) => j.resumeCount,
  topScore: (j) => j.topScore ?? -1,
  createdAt: (j) => new Date(j.createdAt).getTime() || 0,
};
// Text columns read best A→Z; numbers and dates highest/newest first.
const defaultDir = { title: "asc", status: "asc" };

const JobsPage = () => {
  const { jobs, error } = useOverviewData();
  // Filters live in the URL so a filtered view survives reload and back/forward.
  const [params, setParams] = useSearchParams();
  const status = STATUSES.includes(params.get("status"))
    ? params.get("status")
    : "all";
  const company = params.get("company") || "";
  const sortKey = sortValue[params.get("sort")] ? params.get("sort") : "createdAt";
  const sortDir =
    params.get("dir") === "asc" || params.get("dir") === "desc"
      ? params.get("dir")
      : defaultDir[sortKey] || "desc";
  const page = Math.max(1, parseInt(params.get("page")) || 1);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    // Any change other than paging starts back at page 1.
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  const companies = useMemo(
    () =>
      jobs
        ? [...new Set(jobs.map((j) => j.company))].sort((a, b) =>
            a.localeCompare(b),
          )
        : [],
    [jobs],
  );

  const byCompany = useMemo(
    () => (jobs || []).filter((j) => !company || j.company === company),
    [jobs, company],
  );

  const counts = useMemo(() => {
    const c = { all: byCompany.length };
    for (const s of STATUSES.slice(1))
      c[s] = byCompany.filter((j) => j.status === s).length;
    return c;
  }, [byCompany]);

  const filtered = useMemo(() => {
    const list =
      status === "all" ? byCompany : byCompany.filter((j) => j.status === status);
    const get = sortValue[sortKey];
    const sign = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sign;
    });
  }, [byCompany, status, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const onSort = (key) =>
    update({
      sort: key,
      dir:
        key === sortKey
          ? sortDir === "asc"
            ? "desc"
            : "asc"
          : defaultDir[key] || "desc",
    });

  const resumes = filtered.reduce((n, j) => n + j.resumeCount, 0);
  const review = filtered.reduce((n, j) => n + j.review.length, 0);

  return (
    <>
      <TopBar
        heading={
          <>
            <h1 className="text-ink m-0 text-[28px] leading-tight font-semibold">
              Jobs
            </h1>
            <p className="text-ink-muted mt-0.5 text-sm">
              Every open role and how many resumes it has.
            </p>
          </>
        }
      />
      <div className="flex flex-col gap-4 px-5 py-6 md:px-7">
        {error ? (
          <p className="text-warn text-sm">Couldn’t load your jobs: {error}</p>
        ) : !jobs ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <Skeleton className="h-8 w-80" />
            <Skeleton className="h-[520px] w-full" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filter by status"
                className="bg-cream-deep flex items-center gap-1 rounded-full p-1"
              >
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={status === s}
                    onClick={() => update({ status: s === "all" ? null : s })}
                    className={cn(
                      "h-7 rounded-full px-3 text-xs capitalize transition-colors",
                      status === s
                        ? "text-ink bg-white font-medium shadow-sm"
                        : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {s}{" "}
                    <span className="text-ink-muted tabular-nums">
                      {counts[s]}
                    </span>
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2">
                <span className="text-ink-muted text-xs">Company</span>
                <select
                  value={company}
                  onChange={(e) => update({ company: e.target.value })}
                  className="border-line-strong text-ink-soft h-8 rounded-full border bg-white px-3 text-xs"
                >
                  <option value="">All companies</option>
                  {companies.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {filtered.length === 0 ? (
              <div className="border-line text-ink-muted flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-14 text-center text-sm">
                {jobs.length === 0
                  ? "No jobs yet. Create one with New job to start ranking resumes."
                  : "No jobs match these filters."}
                {jobs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setParams({}, { replace: true })}
                    className="text-brand hover:text-brand-hover text-[13px] font-medium"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <JobRowsTable
                  rows={rows}
                  sort={{ key: sortKey, dir: sortDir }}
                  onSort={onSort}
                />
                <div className="text-ink-muted flex flex-wrap items-center justify-between gap-3 text-xs">
                  <p>
                    {filtered.length} {filtered.length === 1 ? "job" : "jobs"}{" "}
                    · {resumes} {resumes === 1 ? "resume" : "resumes"}
                    {review > 0 && (
                      <span className="text-warn"> · {review} to review</span>
                    )}
                  </p>
                  {totalPages > 1 && (
                    <nav
                      aria-label="Pagination"
                      className="flex items-center gap-2"
                    >
                      <span className="tabular-nums">
                        {(current - 1) * PER_PAGE + 1}–
                        {Math.min(current * PER_PAGE, filtered.length)} of{" "}
                        {filtered.length}
                      </span>
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={current <= 1}
                        onClick={() => update({ page: current - 1 })}
                        className="border-line-strong text-ink-soft hover:bg-cream-deep grid size-8 place-items-center rounded-full border bg-white disabled:opacity-40"
                      >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={current >= totalPages}
                        onClick={() => update({ page: current + 1 })}
                        className="border-line-strong text-ink-soft hover:bg-cream-deep grid size-8 place-items-center rounded-full border bg-white disabled:opacity-40"
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </button>
                    </nav>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default JobsPage;
