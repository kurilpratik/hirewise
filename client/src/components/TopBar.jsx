import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { getJSON } from "@/lib/api";

/** Jobs search with a ⌘K / Ctrl+K shortcut. Loads the job list on first focus. */
function JobSearch() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listId = useId();
  const [jobs, setJobs] = useState(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const load = () => {
    if (jobs) return;
    getJSON("/api/jobs?page=1&limit=100")
      .then((data) => setJobs(data.jobs || []))
      .catch(() => setJobs([]));
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !jobs) return [];
    return jobs
      .filter((j) => `${j.title} ${j.company}`.toLowerCase().includes(q))
      .slice(0, 6);
  }, [jobs, query]);

  const go = (job) => {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
    navigate(`/jobs/${job._id}`);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      go(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showList = open && query.trim().length > 0;

  return (
    <div className="relative w-full max-w-72 min-w-44 flex-1 sm:flex-none">
      <label className="border-line bg-cream focus-within:border-brand flex h-[38px] items-center gap-2 rounded-lg border px-2.5">
        <Search className="text-ink-muted size-4" aria-hidden="true" />
        <span className="sr-only">Search jobs</span>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          placeholder="Search jobs…"
          value={query}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="text-ink placeholder:text-ink-muted min-w-0 flex-1 bg-transparent text-[13px] outline-none"
        />
        <kbd className="border-line text-ink-muted hidden rounded border px-1.5 font-sans text-[11px] sm:inline">
          ⌘K
        </kbd>
      </label>
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="border-line absolute top-11 right-0 left-0 z-30 overflow-hidden rounded-lg border bg-white py-1 shadow-lg"
        >
          {jobs === null && (
            <li className="text-ink-muted px-3 py-2 text-[13px]">Loading…</li>
          )}
          {jobs && results.length === 0 && (
            <li className="text-ink-muted px-3 py-2 text-[13px]">
              No jobs match “{query.trim()}”
            </li>
          )}
          {results.map((job, i) => (
            <li
              key={job._id}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(job)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 text-[13px] ${i === active ? "bg-brand-wash" : ""}`}
            >
              <div className="text-ink font-medium">{job.title}</div>
              <div className="text-ink-muted text-xs">{job.company}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Top bar of every dashboard page.
 * crumbs: [{ label, to? }] — the last one is the current page.
 * heading: shown in place of the breadcrumbs (e.g. the Overview greeting).
 */
export default function TopBar({ crumbs = [], heading, actions }) {
  const { pathname } = useLocation();
  return (
    <div className="border-line sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b bg-white px-5 py-3.5 md:px-7">
      <SidebarTrigger className="md:hidden" />
      {heading ? (
        <div className="min-w-0 flex-1">{heading}</div>
      ) : (
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="text-ink-muted flex flex-wrap items-center gap-2 text-[13px]">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              return (
                <li
                  key={`${c.label}-${i}`}
                  className={`items-center gap-2 ${last ? "flex" : "hidden sm:flex"}`}
                >
                  {last || !c.to ? (
                    <span
                      aria-current={last ? "page" : undefined}
                      className={last ? "text-ink font-medium" : undefined}
                    >
                      {c.label}
                    </span>
                  ) : (
                    <Link to={c.to} className="hover:text-ink">
                      {c.label}
                    </Link>
                  )}
                  {!last && <span aria-hidden="true">/</span>}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      {actions}
      <JobSearch />
      {pathname !== "/jobs/new" && (
        <Link
          to="/jobs/new"
          className="bg-brand hover:bg-brand-hover flex h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium text-white transition-colors"
        >
          <Plus className="size-4" aria-hidden="true" />
          New job
        </Link>
      )}
    </div>
  );
}
