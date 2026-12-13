import React from "react";

import Stat from "@/components/Stat";
import TopBar from "@/components/TopBar";
import JobsTable from "@/components/overview/JobsTable";
import NeedsAttention from "@/components/overview/NeedsAttention";
import TopCandidates from "@/components/overview/TopCandidates";
import useOverviewData from "@/components/overview/useOverviewData";
import { Skeleton } from "@/components/ui/skeleton";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function Stats({ jobs }) {
  const companies = new Set(jobs.map((j) => j.company)).size;
  const resumes = jobs.reduce((n, j) => n + j.resumeCount, 0);
  const jobsWithResumes = jobs.filter((j) => j.resumeCount).length;
  const strong = jobs.reduce((n, j) => n + j.strong, 0);
  const review = jobs.reduce((n, j) => n + j.review.length, 0);
  const reviewJobs = jobs.filter((j) => j.review.length).length;

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat
        label="Jobs"
        value={jobs.length}
        note={`at ${plural(companies, "company", "companies")}`}
      />
      <Stat
        label="Resumes"
        value={resumes}
        note={`across ${plural(jobsWithResumes, "job", "jobs")}`}
      />
      <Stat
        label="Strong matches"
        value={strong}
        note="scored 75% or more"
        tone="match"
      />
      <Stat
        label="Need review"
        value={review}
        note={
          review ? `in ${plural(reviewJobs, "job", "jobs")}` : "nothing pending"
        }
        tone={review ? "warn" : undefined}
      />
    </dl>
  );
}

const HomePage = () => {
  const { jobs, error } = useOverviewData();

  return (
    <>
      <TopBar
        heading={
          <>
            <h1 className="text-ink m-0 text-[28px] leading-tight font-semibold">
              {greeting()}, Shambhavi
            </h1>
            <p className="text-ink-muted mt-0.5 text-sm">
              Here’s what’s happening across your hiring pipelines.
            </p>
          </>
        }
      />
      <div className="flex flex-col gap-6 px-5 py-6 md:px-7">
        {error ? (
          <p className="text-warn text-sm">Couldn’t load your jobs: {error}</p>
        ) : !jobs ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[92px]" />
              ))}
            </div>
            <Skeleton className="h-72 w-full" />
          </div>
        ) : (
          <>
            <Stats jobs={jobs} />
            <div className="flex flex-wrap items-start gap-6">
              <div className="flex min-w-0 flex-[999_1_560px] flex-col">
                <JobsTable jobs={jobs} />
              </div>
              <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
                <NeedsAttention jobs={jobs} />
                <TopCandidates jobs={jobs} />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default HomePage;
