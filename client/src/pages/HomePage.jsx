import React from "react";

import CompanyFolders from "@/components/CompanyFolders";
import JobList from "@/components/JobList";
import TopBar from "@/components/TopBar";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const HomePage = () => {
  return (
    <>
      <TopBar crumbs={[{ label: "Overview" }]} />
      <div className="flex flex-col gap-8 px-5 py-6 md:px-7">
        <header>
          <h1 className="text-ink m-0 text-[32px] leading-tight font-semibold">
            {greeting()}, Shambhavi
          </h1>
          <p className="text-ink-muted mt-1 text-sm">
            Here’s what’s happening across your hiring pipelines.
          </p>
        </header>
        <section className="flex flex-col gap-4">
          <h2 className="font-poppins! text-ink text-[15px] font-semibold">
            Companies
          </h2>
          <CompanyFolders />
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="font-poppins! text-ink text-[15px] font-semibold">
            Latest jobs
          </h2>
          <JobList homepage="false" />
        </section>
      </div>
    </>
  );
};

export default HomePage;
