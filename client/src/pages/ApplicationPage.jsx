import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Minus,
  Sparkles,
} from "lucide-react";

import TopBar from "@/components/TopBar";
import { Skeleton } from "@/components/ui/skeleton";
import { API_BASE, getJSON } from "@/lib/api";
import {
  formatDate,
  initials,
  reviewReason,
  skillCoverage,
  splitApplications,
  toneClasses,
  verdict,
} from "@/lib/match";
import { resolveResumeUrl, resumeFileName } from "@/lib/resumeUrl";
import { cn } from "@/lib/utils";

function StepLink({ to, label, children }) {
  const cls =
    "border-line-strong flex size-[38px] items-center justify-center rounded-lg border bg-white";
  if (!to)
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={cn(cls, "opacity-40")}
      >
        {children}
      </span>
    );
  return (
    <Link to={to} aria-label={label} className={cn(cls, "hover:bg-cream-deep")}>
      {children}
    </Link>
  );
}

// Remount per candidate so prev/next never flashes the previous one's data.
const ApplicationPage = () => {
  const { id } = useParams();
  return <ApplicationView key={id} id={id} />;
};

const ApplicationView = ({ id }) => {
  const [app, setApp] = useState(null);
  const [job, setJob] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const { signal } = ctrl;
    getJSON(`/api/apps/${id}`, { signal })
      .then(async (d) => {
        const application = d.application;
        setApp(application);
        const jobId = application?.jobId?._id || application?.jobId;
        if (!jobId) return;
        const [j, list] = await Promise.all([
          getJSON(`/api/jobs/${jobId}`, { signal }).catch(() => null),
          getJSON(`/api/apps/job/${jobId}`, { signal }).catch(() => null),
        ]);
        setJob(j?.job || null);
        setSiblings(list?.applications || []);
      })
      .catch((e) => e.name !== "AbortError" && setError(e.message));
    return () => ctrl.abort();
  }, [id]);

  const { ranked } = useMemo(() => splitApplications(siblings), [siblings]);
  const pos = ranked.findIndex((a) => a._id === id);
  const prev = pos > 0 ? ranked[pos - 1] : null;
  const next = pos >= 0 && pos < ranked.length - 1 ? ranked[pos + 1] : null;

  const c = app?.candidate || {};
  const jobId = job?._id || app?.jobId?._id || app?.jobId;
  const crumbs = [
    { label: "Jobs", to: "/jobs" },
    { label: job?.title || "Job", to: jobId ? `/jobs/${jobId}` : undefined },
    { label: c.name || "Candidate" },
  ];

  if (error) {
    return (
      <>
        <TopBar
          crumbs={[{ label: "Jobs", to: "/jobs" }, { label: "Not found" }]}
        />
        <p className="text-warn px-7 py-8">
          Couldn’t load this candidate: {error}
        </p>
      </>
    );
  }

  if (!app) {
    return (
      <>
        <TopBar crumbs={crumbs} />
        <div className="flex flex-col gap-4 px-7 py-6">
          <Skeleton className="h-16 w-96" />
          <Skeleton className="h-40 w-full" />
        </div>
      </>
    );
  }

  const v = verdict(app.score);
  const problem = reviewReason(app);
  const cov = skillCoverage(app);
  const resumeHref = resolveResumeUrl(c.resumePath, API_BASE);
  const isPdf = /\.pdf($|\?)/i.test(resumeHref || "");

  return (
    <>
      <TopBar
        crumbs={crumbs}
        actions={
          ranked.length > 1 &&
          pos >= 0 && (
            <div className="flex items-center gap-2">
              <StepLink
                to={prev && `/applications/${prev._id}`}
                label="Previous candidate"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </StepLink>
              <span className="text-ink-muted min-w-20 text-center text-[13px]">
                {pos + 1} of {ranked.length} ranked
              </span>
              <StepLink
                to={next && `/applications/${next._id}`}
                label="Next candidate"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </StepLink>
            </div>
          )
        }
      />

      <header className="border-line flex flex-wrap items-center justify-between gap-5 border-b px-5 py-6 md:px-7">
        <div className="flex min-w-0 items-center gap-4">
          <div className="bg-brand-tint text-brand-hover font-faustina flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold">
            {initials(c.name)}
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-ink m-0 text-[32px] leading-tight font-semibold">
              {c.name || "Unknown candidate"}
            </h1>
            <div className="text-ink-muted flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
              {c.email && !problem && (
                <a
                  href={`mailto:${c.email}`}
                  className="text-brand hover:text-brand-hover"
                >
                  {c.email}
                </a>
              )}
              {c.phone && (
                <a
                  href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                  className="text-brand hover:text-brand-hover"
                >
                  {c.phone}
                </a>
              )}
              {c.location && <span>{c.location}</span>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          {!problem && (
            <div className="border-line flex items-center gap-5 border-r pr-6">
              <div>
                <div className="text-ink-muted text-xs">Match</div>
                <div className="font-faustina text-[30px] leading-tight font-semibold">
                  {app.score}%
                </div>
              </div>
              {pos >= 0 && (
                <div>
                  <div className="text-ink-muted text-xs">Rank</div>
                  <div className="font-faustina text-[30px] leading-tight font-semibold">
                    #{pos + 1}{" "}
                    <span className="font-poppins! text-ink-muted text-[13px] font-normal">
                      of {ranked.length}
                    </span>
                  </div>
                </div>
              )}
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  toneClasses[v.tone].pill,
                )}
              >
                {v.label}
              </span>
            </div>
          )}
          {resumeHref && (
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand hover:bg-brand-hover flex transition-colors h-10 items-center gap-1.5 rounded-lg px-4 text-[13px] font-medium text-white"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Open resume
            </a>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-6 px-5 pt-6 pb-8 md:px-7">
        <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-6">
          {problem && (
            <p className="border-warn-line bg-warn-wash text-warn rounded-xl border px-5 py-4 text-sm">
              {problem}. This resume isn’t ranked; check the file and upload it
              again.
            </p>
          )}

          {app.topReasonsToHire?.length > 0 && (
            <section className="border-ai-line bg-ai-wash flex flex-col gap-2.5 rounded-xl border p-5">
              <h2 className="font-poppins! text-ink flex items-center gap-1.5 text-[15px] font-semibold">
                <Sparkles className="text-ai size-4" aria-hidden="true" />
                Why they fit
              </h2>
              <ol className="text-ink-soft flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed">
                {app.topReasonsToHire.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
            </section>
          )}

          {!problem && cov.total > 0 && (
            <section
              className="flex flex-col gap-3"
              aria-labelledby="skill-match"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="skill-match"
                  className="font-poppins! text-ink text-[15px] font-semibold"
                >
                  Skill match
                </h2>
                <span className="text-ink-muted text-[13px]">
                  {cov.has} of {cov.total} skills
                </span>
              </div>
              <div className="bg-chip flex h-2 overflow-hidden rounded-full">
                <div
                  className="bg-match-bar"
                  style={{ width: `${cov.pct}%` }}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border-line flex flex-col gap-2.5 rounded-xl border p-4">
                  <h3 className="font-poppins! text-match text-[13px] font-semibold">
                    Has · {app.matchedSkills?.length || 0}
                  </h3>
                  <ul className="flex flex-col gap-2 text-[13px]">
                    {(app.matchedSkills || []).map((s) => (
                      <li key={s} className="flex items-center gap-2">
                        <Check
                          className="text-match-bar size-3.5 shrink-0"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-line flex flex-col gap-2.5 rounded-xl border p-4">
                  <h3 className="font-poppins! text-warn text-[13px] font-semibold">
                    Missing · {app.missingSkills?.length || 0}
                  </h3>
                  <ul className="text-ink-muted flex flex-col gap-2 text-[13px]">
                    {(app.missingSkills || []).map((s) => (
                      <li key={s} className="flex items-center gap-2">
                        <Minus
                          className="text-warn-icon size-3.5 shrink-0"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {c.background && (
            <section className="flex flex-col gap-2">
              <h2 className="font-poppins! text-ink text-[15px] font-semibold">
                Background
              </h2>
              <p className="text-ink-soft max-w-[680px] text-sm leading-relaxed">
                {c.background}
              </p>
            </section>
          )}
        </div>

        {resumeHref && (
          <aside
            aria-label="Resume"
            className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-poppins! text-ink text-[15px] font-semibold">
                Resume
              </h2>
              <span className="text-ink-muted truncate text-xs">
                {resumeFileName(c.resumePath)}
              </span>
            </div>
            {isPdf ? (
              <iframe
                title={`Resume of ${c.name || "candidate"}`}
                src={`${resumeHref}#view=FitH&toolbar=0`}
                className="border-line bg-cream-deep aspect-[8.5/11] w-full rounded-xl border"
              />
            ) : (
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand text-sm"
              >
                Open the resume file
              </a>
            )}
            {!problem && (
              <p className="text-ink-muted flex items-start gap-1.5 text-xs">
                <Sparkles
                  className="text-ai mt-0.5 size-3 shrink-0"
                  aria-hidden="true"
                />
                Scored by AI on {formatDate(app.updatedAt || app.createdAt)}{" "}
                against this job’s required skills.
              </p>
            )}
          </aside>
        )}
      </div>
    </>
  );
};

export default ApplicationPage;
