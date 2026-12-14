import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronRight, FileWarning, Inbox } from "lucide-react";

/** Things a recruiter should act on, most urgent first. */
function buildItems(jobs) {
  const items = [];

  for (const job of jobs) {
    if (job.review.length) {
      items.push({
        key: `review-${job._id}`,
        icon: FileWarning,
        tone: "warn",
        title: `${job.review.length} ${job.review.length === 1 ? "resume needs" : "resumes need"} review`,
        detail: `${job.title} · ${job.company}`,
        to: `/jobs/${job._id}`,
      });
    }
  }
  for (const job of jobs) {
    if (job.skillGenerationStatus === "failed") {
      items.push({
        key: `skills-${job._id}`,
        icon: AlertTriangle,
        tone: "warn",
        title: "Couldn’t extract required skills",
        detail: `${job.title} · ${job.company}`,
        to: `/jobs/${job._id}`,
      });
    }
  }

  const empty = jobs.filter((j) => j.resumeCount === 0);
  if (empty.length === 1) {
    items.push({
      key: "empty",
      icon: Inbox,
      title: "No resumes yet",
      detail: `${empty[0].title} · ${empty[0].company}`,
      to: `/jobs/${empty[0]._id}`,
    });
  } else if (empty.length > 1) {
    items.push({
      key: "empty",
      icon: Inbox,
      title: `${empty.length} jobs have no resumes yet`,
      detail: `Newest: ${empty[0].title} · ${empty[0].company}`,
      to: `/jobs/${empty[0]._id}`,
    });
  }
  return items;
}

const MAX_ITEMS = 5;

export default function NeedsAttention({ jobs }) {
  const items = buildItems(jobs);
  const shown = items.slice(0, MAX_ITEMS);

  return (
    <section
      aria-labelledby="attention"
      className="border-line flex flex-col rounded-xl border"
    >
      <div className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-2">
        <h2
          id="attention"
          className="font-poppins! text-ink text-[15px] font-semibold"
        >
          Needs attention
        </h2>
        {items.length > 0 && (
          <span className="text-ink-muted text-xs">{items.length}</span>
        )}
      </div>
      {shown.length === 0 ? (
        <p className="text-ink-muted px-4 pb-4 text-[13px]">
          You’re all caught up.
        </p>
      ) : (
        <ul className="divide-line divide-y">
          {shown.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className="hover:bg-cream-deep flex items-center gap-3 px-4 py-3"
                >
                  <span
                    className={
                      item.tone === "warn"
                        ? "bg-warn-tint text-warn flex size-8 shrink-0 items-center justify-center rounded-lg"
                        : "bg-chip text-ink-muted flex size-8 shrink-0 items-center justify-center rounded-lg"
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-ink block text-[13px] font-medium">
                      {item.title}
                    </span>
                    <span className="text-ink-muted block truncate text-xs">
                      {item.detail}
                    </span>
                  </span>
                  <ChevronRight
                    className="text-ink-muted size-4 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
