import React from "react";

import { API_BASE } from "@/lib/api";
import { formatDate, reviewReason } from "@/lib/match";
import { resolveResumeUrl, resumeFileName } from "@/lib/resumeUrl";
import { cn } from "@/lib/utils";

const th = "text-warn px-3.5 py-2.5 text-left text-xs font-medium";

export default function NeedsReview({ applications }) {
  if (!applications.length) return null;

  return (
    <section className="flex flex-col gap-2.5" aria-labelledby="needs-review">
      <h2
        id="needs-review"
        className="font-poppins! text-ink text-[15px] font-semibold"
      >
        Needs review{" "}
        <span className="text-ink-muted font-normal">
          · {applications.length}
        </span>
      </h2>
      <p className="text-ink-muted text-[13px]">
        These resumes didn’t finish processing, so they aren’t ranked.
      </p>
      <div className="border-warn-line overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[560px] border-separate border-spacing-0 text-[13px]">
          <thead className="bg-warn-wash">
            <tr>
              <th scope="col" className={cn(th, "w-[40%]")}>
                File
              </th>
              <th scope="col" className={cn(th, "w-[44%]")}>
                Problem
              </th>
              <th scope="col" className={cn(th, "w-[16%]")}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const href = resolveResumeUrl(
                app.candidate?.resumePath,
                API_BASE,
              );
              const cell = "border-warn-line border-t px-3.5 py-3";
              return (
                <tr key={app._id}>
                  <th scope="row" className={cn(cell, "text-left font-medium")}>
                    <div className="text-ink break-all">
                      {resumeFileName(app.candidate?.resumePath) ||
                        "Untitled resume"}
                    </div>
                    <div className="text-ink-muted text-xs font-normal">
                      {formatDate(app.createdAt)}
                    </div>
                  </th>
                  <td className={cn(cell, "text-ink-muted")}>
                    {reviewReason(app)}
                  </td>
                  <td className={cn(cell, "text-right")}>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-line-strong text-ink hover:bg-cream-deep inline-flex h-8 items-center rounded-md border bg-white px-2.5 text-xs"
                      >
                        View file
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
