import React from "react";
import { Link } from "react-router-dom";

import { initials, toneClasses, verdict } from "@/lib/match";
import { cn } from "@/lib/utils";

const LIMIT = 5;

/** Best-scoring ranked candidates across every job. */
export default function TopCandidates({ jobs }) {
  const top = jobs
    .flatMap((job) => job.ranked.map((app) => ({ app, job })))
    .sort((a, b) => b.app.score - a.app.score)
    .slice(0, LIMIT);

  return (
    <section
      aria-labelledby="top-candidates"
      className="border-line flex flex-col rounded-xl border"
    >
      <h2
        id="top-candidates"
        className="font-poppins! text-ink px-4 pt-4 pb-2 text-[15px] font-semibold"
      >
        Top candidates
      </h2>
      {top.length === 0 ? (
        <p className="text-ink-muted px-4 pb-4 text-[13px]">
          Scored candidates will show up here.
        </p>
      ) : (
        <ol className="divide-line divide-y">
          {top.map(({ app, job }) => {
            const v = verdict(app.score);
            return (
              <li key={app._id}>
                <Link
                  to={`/applications/${app._id}`}
                  className="hover:bg-cream-deep flex items-center gap-3 px-4 py-3"
                >
                  <span className="bg-brand-tint text-brand-hover flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                    {initials(app.candidate?.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-ink block truncate text-[13px] font-medium">
                      {app.candidate?.name}
                    </span>
                    <span className="text-ink-muted block truncate text-xs">
                      {job.title} · {job.company}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                      toneClasses[v.tone].pill,
                    )}
                  >
                    {app.score}%
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
