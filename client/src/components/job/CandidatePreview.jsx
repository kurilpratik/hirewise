import React from "react";
import { Link } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";

import { API_BASE } from "@/lib/api";
import { resolveResumeUrl } from "@/lib/resumeUrl";
import { cn } from "@/lib/utils";
import { skillCoverage, toneClasses, verdict } from "@/lib/match";

const MAX_MATCHED = 8;
const MAX_MISSING = 5;

export default function CandidatePreview({ app, total }) {
  if (!app) return null;
  const v = verdict(app.score);
  const { has, total: skillTotal } = skillCoverage(app);
  const matched = app.matchedSkills || [];
  const missing = app.missingSkills || [];
  const hidden =
    Math.max(0, matched.length - MAX_MATCHED) +
    Math.max(0, missing.length - MAX_MISSING);
  const resumeHref = resolveResumeUrl(app.candidate?.resumePath, API_BASE);

  return (
    <aside
      aria-label="Candidate preview"
      className="border-line bg-cream flex flex-col gap-[18px] rounded-xl border p-5 lg:sticky lg:top-22"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="text-ink-muted text-xs">
            Rank #{app.displayRank} of {total}
          </div>
          <h2 className="text-ink text-2xl leading-tight font-semibold">
            {app.candidate?.name}
          </h2>
          {app.candidate?.location && (
            <div className="text-ink-muted text-xs">
              {app.candidate.location}
            </div>
          )}
        </div>
        <div className="shrink-0 text-right">
          <div className="font-faustina text-[34px] leading-none font-semibold">
            {app.score}%
          </div>
          <span
            className={cn(
              "mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
              toneClasses[v.tone].pill,
            )}
          >
            {v.label}
          </span>
        </div>
      </div>

      {app.topReasonsToHire?.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="font-poppins! flex items-center gap-1.5 text-[13px] font-semibold">
            <Sparkles className="text-ai size-3.5" aria-hidden="true" />
            Why they fit
          </h3>
          <ul className="text-ink-soft flex list-disc flex-col gap-1.5 pl-[18px] text-[13px] leading-normal">
            {app.topReasonsToHire.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h3 className="font-poppins! text-[13px] font-semibold">
          Skills{" "}
          <span className="text-ink-muted font-normal">
            · {has} of {skillTotal}
          </span>
        </h3>
        <ul className="flex flex-wrap gap-1.5">
          {matched.slice(0, MAX_MATCHED).map((s) => (
            <li
              key={`m-${s}`}
              className="bg-match-tint text-match inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs"
            >
              <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              {s}
            </li>
          ))}
          {missing.slice(0, MAX_MISSING).map((s) => (
            <li
              key={`x-${s}`}
              className="border-line-strong text-ink-muted rounded-full border border-dashed px-2.5 py-0.5 text-xs"
            >
              <span className="sr-only">Missing: </span>
              {s}
            </li>
          ))}
          {hidden > 0 && (
            <li className="text-ink-muted px-1 py-0.5 text-xs">
              +{hidden} more
            </li>
          )}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/applications/${app._id}`}
          className="bg-brand hover:bg-brand-hover flex transition-colors h-10 flex-auto items-center justify-center rounded-lg px-4 text-[13px] font-medium text-white"
        >
          Open full profile
        </Link>
        {resumeHref && (
          <a
            href={resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line-strong text-ink hover:bg-cream-deep flex h-10 flex-auto items-center justify-center rounded-lg border bg-white px-4 text-[13px]"
          >
            View resume
          </a>
        )}
      </div>
    </aside>
  );
}
