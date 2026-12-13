import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Upload } from "lucide-react";

import TopBar from "@/components/TopBar";
import CandidateTable from "@/components/job/CandidateTable";
import CandidatePreview from "@/components/job/CandidatePreview";
import NeedsReview from "@/components/job/NeedsReview";
import JobDescription from "@/components/job/JobDescription";
import ResumeUploader from "@/components/job/ResumeUploader";
import { Skeleton } from "@/components/ui/skeleton";
import { getJSON } from "@/lib/api";
import { splitApplications } from "@/lib/match";
import { cn } from "@/lib/utils";

const statusPill = {
  draft: "bg-warn-tint text-warn",
  active: "bg-match-tint text-match",
  open: "bg-match-tint text-match",
};

function Stat({ label, value, tone }) {
  return (
    <div
      className={cn(
        "rounded-[10px] border px-3.5 py-3",
        tone === "warn" ? "border-warn-line bg-warn-wash" : "border-line",
      )}
    >
      <dt
        className={cn(
          "text-xs",
          tone === "warn" ? "text-warn" : "text-ink-muted",
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          "font-faustina mt-0.5 text-[26px] leading-tight font-semibold",
          tone === "match" && "text-match",
          tone === "warn" && "text-warn",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

const tabCls =
  "text-ink-muted data-[state=active]:text-ink data-[state=active]:border-ink -mb-px border-b-2 border-transparent py-2.5 text-sm font-medium";

// Remount per job so state never shows a previous job's data.
const JobDetailsPage = () => {
  const { id } = useParams();
  return <JobDetailsView key={id} id={id} />;
};

const JobDetailsView = ({ id }) => {
  const [job, setJob] = useState(null);
  const [apps, setApps] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("candidates");
  const [selectedId, setSelectedId] = useState(null);

  const loadApps = useCallback(
    (signal) =>
      getJSON(`/api/apps/job/${id}`, { signal })
        .then((d) => setApps(d.applications || []))
        .catch((e) => e.name !== "AbortError" && setError(e.message)),
    [id],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    getJSON(`/api/jobs/${id}`, { signal: ctrl.signal })
      .then((d) => setJob(d.job || null))
      .catch((e) => e.name !== "AbortError" && setError(e.message));
    loadApps(ctrl.signal);
    return () => ctrl.abort();
  }, [id, loadApps]);

  const { ranked, review } = useMemo(
    () => splitApplications(apps || []),
    [apps],
  );
  const selected = ranked.find((a) => a._id === selectedId) || ranked[0];
  const total = apps?.length ?? 0;
  const strong = ranked.filter((a) => a.score >= 75).length;
  const top = ranked.length ? `${ranked[0].score}%` : "—";

  const crumbs = [
    { label: "Jobs", to: "/jobs" },
    ...(job
      ? [{ label: job.company }, { label: job.title }]
      : [{ label: "…" }]),
  ];

  if (error && !job) {
    return (
      <>
        <TopBar
          crumbs={[{ label: "Jobs", to: "/jobs" }, { label: "Not found" }]}
        />
        <p className="text-warn px-7 py-8">Couldn’t load this job: {error}</p>
      </>
    );
  }

  return (
    <>
      <TopBar crumbs={crumbs} />

      <header className="flex flex-col gap-3.5 px-5 pt-6 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            {job ? (
              <h1 className="text-ink m-0 text-[32px] leading-tight font-semibold">
                {job.title}
              </h1>
            ) : (
              <Skeleton className="h-9 w-80" />
            )}
            {job && (
              <ul className="text-ink-muted flex flex-wrap gap-2 text-xs">
                {[job.company, job.location, job.experience]
                  .filter(Boolean)
                  .map((v) => (
                    <li key={v} className="bg-chip rounded-full px-2.5 py-1">
                      {v}
                    </li>
                  ))}
                {job.status && (
                  <li
                    className={cn(
                      "rounded-full px-2.5 py-1 font-medium capitalize",
                      statusPill[job.status] || "bg-chip",
                    )}
                  >
                    {job.status}
                  </li>
                )}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={() => setTab("upload")}
            className="bg-brand hover:bg-brand-hover flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium text-white"
          >
            <Upload className="size-4" aria-hidden="true" />
            Upload resumes
          </button>
        </div>

        <dl className="mt-1 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Resumes" value={apps ? total : "–"} />
          <Stat
            label="Strong matches"
            value={apps ? strong : "–"}
            tone="match"
          />
          <Stat label="Top match" value={apps ? top : "–"} />
          <Stat
            label="Need review"
            value={apps ? review.length : "–"}
            tone={review.length ? "warn" : undefined}
          />
        </dl>
      </header>

      <TabsPrimitive.Root value={tab} onValueChange={setTab}>
        <TabsPrimitive.List
          aria-label="Job sections"
          className="border-line mx-5 mt-5 flex gap-6 border-b md:mx-7"
        >
          <TabsPrimitive.Trigger value="candidates" className={tabCls}>
            Candidates{" "}
            <span className="text-ink-muted text-xs">{apps ? total : ""}</span>
          </TabsPrimitive.Trigger>
          <TabsPrimitive.Trigger value="description" className={tabCls}>
            Job description
          </TabsPrimitive.Trigger>
          <TabsPrimitive.Trigger value="upload" className={tabCls}>
            Upload
          </TabsPrimitive.Trigger>
        </TabsPrimitive.List>

        <TabsPrimitive.Content value="candidates" className="outline-none">
          {apps === null ? (
            <div className="flex flex-col gap-3 px-5 py-5 md:px-7">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : total === 0 ? (
            <div className="flex flex-col items-center gap-3 px-7 py-16 text-center">
              <p className="text-ink text-[15px] font-semibold">
                No resumes yet
              </p>
              <p className="text-ink-muted max-w-sm text-[13px]">
                Upload resumes and HireWise will score and rank them against
                this job’s required skills.
              </p>
              <button
                type="button"
                onClick={() => setTab("upload")}
                className="bg-brand hover:bg-brand-hover mt-2 h-10 rounded-lg px-4 text-[13px] font-medium text-white"
              >
                Upload resumes
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-start gap-5 px-5 pt-5 pb-7 md:px-7">
              <section
                aria-label="Ranked candidates"
                className="flex min-w-0 flex-[999_1_520px] flex-col gap-6"
              >
                {ranked.length > 0 ? (
                  <CandidateTable
                    candidates={ranked}
                    selectedId={selected?._id}
                    onSelect={setSelectedId}
                  />
                ) : (
                  <p className="text-ink-muted text-[13px]">
                    No resumes have been scored yet.
                  </p>
                )}
                <NeedsReview applications={review} />
              </section>
              {selected && (
                <div className="min-w-0 flex-[1_1_320px] self-stretch">
                  <CandidatePreview app={selected} total={ranked.length} />
                </div>
              )}
            </div>
          )}
        </TabsPrimitive.Content>

        <TabsPrimitive.Content value="description" className="outline-none">
          {job && <JobDescription job={job} />}
        </TabsPrimitive.Content>

        {/* Kept mounted so an upload queue survives switching tabs. */}
        <TabsPrimitive.Content
          value="upload"
          forceMount
          className="outline-none data-[state=inactive]:hidden"
        >
          <ResumeUploader jobId={id} onUploaded={() => loadApps()} />
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </>
  );
};

export default JobDetailsPage;
