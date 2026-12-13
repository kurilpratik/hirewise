import React from "react";

import JobList from "@/components/JobList";
import TopBar from "@/components/TopBar";

const JobsPage = () => {
  return (
    <>
      <TopBar crumbs={[{ label: "Jobs" }]} />
      <div className="flex flex-col gap-6 px-5 py-6 md:px-7">
        <header>
          <h1 className="text-ink m-0 text-[32px] leading-tight font-semibold">
            Jobs
          </h1>
          <p className="text-ink-muted mt-1 text-sm">
            Every open role and how many resumes it has.
          </p>
        </header>
        <JobList />
      </div>
    </>
  );
};

export default JobsPage;
