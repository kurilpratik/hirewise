import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Circle, Loader2, Sparkles } from "lucide-react";

import TopBar from "@/components/TopBar";
import { markdownComponents } from "@/components/job/markdownComponents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_BASE } from "@/lib/api";
import { fixHeadings } from "@/lib/markdown";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "hirewise:new-job-draft";
const MAX_DESCRIPTION = 5000; // matches the server's Job schema
const EMPTY = {
  title: "",
  company: "",
  location: "",
  experience: "",
  description: "",
};

const LOCATION_CHIPS = ["Remote", "Hybrid", "On-site"];
const EXPERIENCE_CHIPS = ["0–1 years", "2–4 years", "5+ years", "Senior"];

// Sections a complete description usually covers, found by their headings.
const SECTIONS = [
  { label: "About the role", re: /about|overview|summary|the role/i },
  { label: "Responsibilities", re: /responsibilit|what you('|’)ll do|duties/i },
  { label: "Requirements", re: /requirement|qualification|what you need|skills/i },
  { label: "Benefits", re: /benefit|perks|what we offer|compensation/i },
];

function headings(text) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /^#{1,6}\s/.test(l) || /^\*\*[^*]+\*\*:?$/.test(l));
}

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
    return saved && typeof saved === "object" ? { ...EMPTY, ...saved } : null;
  } catch {
    return null;
  }
}

function Chips({ options, value, onPick, label }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((opt) => {
        const on = value.trim().toLowerCase() === opt.toLowerCase();
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(on ? "" : opt)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              on
                ? "border-brand bg-brand-tint text-brand"
                : "border-line text-ink-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function Field({ id, label, required, error, children, hint }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id} className="text-ink">
        {label}
        {required && (
          <span className="text-brand" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {hint}
      {error && (
        <p id={`${id}-error`} className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

export default function NewJobPage() {
  const navigate = useNavigate();
  const restored = useRef(loadDraft());
  const [form, setForm] = useState(restored.current ?? EMPTY);
  const [hadDraft, setHadDraft] = useState(Boolean(restored.current));
  const [tab, setTab] = useState("write");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const refs = { title: useRef(null), company: useRef(null), description: useRef(null) };

  const isEmpty = Object.values(form).every((v) => !v.trim());
  const canGenerate = form.title.trim() && form.company.trim();
  const hasDescription = form.description.trim().length > 0;
  const length = form.description.length;
  const busy = submitting || generating;

  // Keep a copy on this device so a long description survives a closed tab.
  useEffect(() => {
    const t = setTimeout(() => {
      if (isEmpty) {
        localStorage.removeItem(DRAFT_KEY);
        setSavedAt(null);
      } else {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        setSavedAt(new Date());
      }
    }, 600);
    return () => clearTimeout(t);
  }, [form, isEmpty]);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const checklist = useMemo(() => {
    const found = headings(fixHeadings(form.description));
    return SECTIONS.map((s) => ({
      label: s.label,
      done: found.some((h) => s.re.test(h)),
    }));
  }, [form.description]);

  const generate = async () => {
    setConfirmReplace(false);
    setGenerateError(null);
    setGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/api/jobs/generate-jd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          company: form.company.trim(),
          location: form.location.trim(),
          experience: form.experience.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Couldn't generate a description.");
      set("description", body.description || "");
      setTab("write");
    } catch (err) {
      setGenerateError(err.message || "Couldn't generate a description. Try again.");
    } finally {
      setGenerating(false);
    }
  };

  const onGenerateClick = () => {
    if (!canGenerate || busy) return;
    if (hasDescription) setConfirmReplace(true);
    else generate();
  };

  const discardDraft = () => {
    setForm(EMPTY);
    setHadDraft(false);
    setErrors({});
    localStorage.removeItem(DRAFT_KEY);
  };

  const cancel = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/jobs");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    const data = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim()]),
    );
    data.description = fixHeadings(data.description);
    const next = {};
    if (!data.title) next.title = "Add a job title.";
    if (!data.company) next.company = "Add the company name.";
    if (!data.description) next.description = "Write a description or draft one with AI.";
    else if (data.description.length > MAX_DESCRIPTION)
      next.description = `Keep the description under ${MAX_DESCRIPTION.toLocaleString()} characters.`;
    setErrors(next);

    const firstBad = ["title", "company", "description"].find((k) => next[k]);
    if (firstBad) {
      if (firstBad === "description") setTab("write");
      setTimeout(() => refs[firstBad].current?.focus(), 0);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/jobs/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const details = body.errors ? `: ${body.errors.join(", ")}` : "";
        throw new Error((body.message || "Couldn't create the job") + details);
      }
      localStorage.removeItem(DRAFT_KEY);
      const id = body.job?._id || body.job?.id;
      navigate(id ? `/jobs/${id}` : "/jobs", { replace: true });
    } catch (err) {
      setSubmitError(err.message || "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const aiButtonLabel = generating
    ? "Drafting…"
    : hasDescription
      ? "Regenerate"
      : "Draft with AI";

  return (
    <>
      <TopBar crumbs={[{ label: "Jobs", to: "/jobs" }, { label: "New job" }]} />

      <form onSubmit={submit} noValidate className="flex min-h-[calc(100%-67px)] flex-col">
        <div className="flex-1 px-5 pt-6 pb-10 md:px-7">
          <header className="mb-6 max-w-[720px]">
            <h1 className="font-faustina text-ink text-[28px] leading-tight font-semibold">
              New job
            </h1>
            <p className="text-ink-muted mt-1">
              Describe the role. HireWise reads the description to find the
              skills it scores resumes against.
            </p>
          </header>

          {hadDraft && (
            <div className="border-brand-tint bg-brand-wash text-ink-soft mb-6 flex max-w-[720px] flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-[13px]">
              <span>Picked up where you left off.</span>
              <button
                type="button"
                onClick={discardDraft}
                className="text-brand hover:text-brand-hover font-medium"
              >
                Start over
              </button>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="grid max-w-[720px] min-w-0 content-start gap-8">
              {/* Role details */}
              <section aria-labelledby="role-heading" className="grid gap-4">
                <h2 id="role-heading" className="font-poppins! text-ink text-[15px] font-semibold">
                  Role
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="title" label="Job title" required error={errors.title}>
                    <Input
                      id="title"
                      ref={refs.title}
                      value={form.title}
                      onChange={(e) => set("title", e.target.value)}
                      placeholder="e.g. Senior Product Designer"
                      maxLength={200}
                      autoFocus={!hadDraft}
                      aria-required="true"
                      aria-invalid={Boolean(errors.title)}
                      aria-describedby={errors.title ? "title-error" : undefined}
                      className="h-10"
                    />
                  </Field>
                  <Field id="company" label="Company" required error={errors.company}>
                    <Input
                      id="company"
                      ref={refs.company}
                      value={form.company}
                      onChange={(e) => set("company", e.target.value)}
                      placeholder="Company name"
                      maxLength={100}
                      aria-required="true"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={errors.company ? "company-error" : undefined}
                      className="h-10"
                    />
                  </Field>
                  <Field
                    id="location"
                    label="Location"
                    hint={
                      <Chips
                        label="Common locations"
                        options={LOCATION_CHIPS}
                        value={form.location}
                        onPick={(v) => set("location", v)}
                      />
                    }
                  >
                    <Input
                      id="location"
                      value={form.location}
                      onChange={(e) => set("location", e.target.value)}
                      placeholder="City or work arrangement"
                      maxLength={150}
                      className="h-10"
                    />
                  </Field>
                  <Field
                    id="experience"
                    label="Experience"
                    hint={
                      <Chips
                        label="Common experience levels"
                        options={EXPERIENCE_CHIPS}
                        value={form.experience}
                        onPick={(v) => set("experience", v)}
                      />
                    }
                  >
                    <Input
                      id="experience"
                      value={form.experience}
                      onChange={(e) => set("experience", e.target.value)}
                      placeholder="e.g. 3+ years"
                      maxLength={100}
                      className="h-10"
                    />
                  </Field>
                </div>
              </section>

              {/* Description */}
              <section aria-labelledby="description-heading" className="grid gap-3">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2
                    id="description-heading"
                    className="font-poppins! text-ink text-[15px] font-semibold"
                  >
                    <label htmlFor="description">
                      Description
                      <span className="text-brand" aria-hidden="true">
                        *
                      </span>
                    </label>
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onGenerateClick}
                    disabled={!canGenerate || busy}
                    aria-describedby="ai-hint"
                    className="border-ai-line text-ai hover:bg-ai-tint hover:text-ai-hover bg-white"
                  >
                    {generating ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles aria-hidden="true" />
                    )}
                    {aiButtonLabel}
                  </Button>
                </div>

                <div aria-live="polite">
                  {confirmReplace && (
                    <div className="border-ai-line bg-ai-wash flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-[13px]">
                      <span>Replace your description with a new AI draft?</span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmReplace(false)}
                        >
                          Keep mine
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          autoFocus
                          onClick={generate}
                          className="border-ai-line text-ai hover:bg-ai-tint hover:text-ai-hover bg-white"
                        >
                          Replace
                        </Button>
                      </div>
                    </div>
                  )}
                  {generateError && (
                    <p role="alert" className="text-destructive text-xs">
                      {generateError}
                    </p>
                  )}
                </div>

                <div
                  className={cn(
                    "border-line focus-within:border-brand focus-within:ring-brand/15 overflow-hidden rounded-lg border bg-white focus-within:ring-[3px]",
                    errors.description && "border-destructive",
                  )}
                >
                  <div
                    role="tablist"
                    aria-label="Description view"
                    className="border-line bg-cream flex items-center gap-1 border-b px-2 py-1.5"
                  >
                    {["write", "preview"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => setTab(t)}
                        className={cn(
                          "rounded-md px-2.5 py-1 text-[13px] capitalize transition-colors",
                          tab === t
                            ? "text-ink border-line border bg-white font-medium shadow-xs"
                            : "text-ink-muted hover:text-ink border border-transparent",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                    <span className="text-ink-muted ml-auto hidden text-xs xl:inline">
                      Markdown: ## heading, - list, **bold**
                    </span>
                  </div>

                  {tab === "write" ? (
                    <textarea
                      id="description"
                      ref={refs.description}
                      value={form.description}
                      onChange={(e) => set("description", e.target.value)}
                      readOnly={generating}
                      aria-busy={generating}
                      aria-required="true"
                      aria-invalid={Boolean(errors.description)}
                      aria-describedby={`description-count${errors.description ? " description-error" : ""}`}
                      placeholder={
                        "## About the role\nWhat the team does and why this hire matters.\n\n## Responsibilities\n- …\n\n## Requirements\n- …\n\n## Benefits\n- …"
                      }
                      className={cn(
                        "text-ink placeholder:text-ink-muted/70 block min-h-[360px] w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed outline-none [field-sizing:content] max-h-[70vh]",
                        generating && "animate-pulse opacity-60",
                      )}
                    />
                  ) : (
                    <div className="text-ink-soft min-h-[360px] px-4 py-3 text-sm leading-relaxed">
                      {hasDescription ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={markdownComponents}
                        >
                          {fixHeadings(form.description)}
                        </ReactMarkdown>
                      ) : (
                        <p className="text-ink-muted">Nothing to preview yet.</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <p id="ai-hint" className="text-ink-muted">
                    {canGenerate
                      ? "AI drafts from the title, company, location and experience above."
                      : "Add a job title and company to draft with AI."}
                  </p>
                  <p
                    id="description-count"
                    className={cn(
                      "tabular-nums",
                      length > MAX_DESCRIPTION ? "text-destructive" : "text-ink-muted",
                    )}
                  >
                    {length.toLocaleString()} / {MAX_DESCRIPTION.toLocaleString()}
                  </p>
                </div>
                {errors.description && (
                  <p id="description-error" className="text-destructive text-xs">
                    {errors.description}
                  </p>
                )}
              </section>
            </div>

            {/* Side panel */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="border-line rounded-xl border p-4">
                <h2 className="font-poppins! text-ink text-[13px] font-semibold">
                  A complete description covers
                </h2>
                <ul className="mt-3 grid gap-2">
                  {checklist.map((item) => (
                    <li key={item.label} className="flex items-center gap-2 text-[13px]">
                      {item.done ? (
                        <Check className="text-match size-4" aria-hidden="true" />
                      ) : (
                        <Circle className="text-line-strong size-4" aria-hidden="true" />
                      )}
                      <span className={item.done ? "text-ink" : "text-ink-muted"}>
                        {item.label}
                      </span>
                      <span className="sr-only">{item.done ? "(added)" : "(missing)"}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-ink-muted border-line mt-4 border-t pt-3 text-xs leading-relaxed">
                  Start each part with a heading. After you create the job,
                  HireWise pulls the required skills from the Requirements so it
                  can score resumes.
                </p>
              </div>
            </aside>
          </div>
        </div>

        {/* Actions stay in reach however long the description gets */}
        <div className="border-line sticky bottom-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t bg-white/95 px-5 py-3 backdrop-blur md:px-7">
          <p
            className="text-ink-muted min-w-0 flex-1 basis-full text-xs empty:hidden sm:basis-0"
            aria-live="polite"
          >
            {submitError ? (
              <span role="alert" className="text-destructive">
                {submitError}
              </span>
            ) : savedAt ? (
              "Draft saved on this device"
            ) : null}
          </p>
          <Button
            type="button"
            variant="ghost"
            onClick={cancel}
            className="flex-1 sm:flex-none"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={busy}
            className="bg-brand hover:bg-brand-hover flex-1 text-white sm:flex-none"
          >
            {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            {submitting ? "Creating…" : "Create job"}
          </Button>
        </div>
      </form>
    </>
  );
}
