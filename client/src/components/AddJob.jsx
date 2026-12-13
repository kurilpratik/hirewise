import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

import CompanyFolder from "./CompanyFolder";
import { Textarea } from "./ui/textarea";
import { Loader2, Sparkles } from "lucide-react";

const EMPTY_FIELDS = { title: "", company: "", location: "", experience: "" };

const AddJob = ({ trigger }) => {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [description, setDescription] = useState("");

  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [generateError, setGenerateError] = useState(null);
  const [error, setError] = useState(null);

  // control dialog open state so we can close it programmatically
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  // set backend base URL via Vite env var (create .env with VITE_API_URL) or fallback
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const canGenerate = fields.title.trim() && fields.company.trim();
  const hasDescription = description.trim().length > 0;
  const busy = generating || submitting;

  const setField = (e) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFields(EMPTY_FIELDS);
    setDescription("");
    setConfirmReplace(false);
    setGenerateError(null);
    setError(null);
  };

  const handleOpenChange = (next) => {
    setOpen(next);
    if (!next) resetForm();
  };

  const generateJD = async () => {
    setConfirmReplace(false);
    setGenerateError(null);

    const body = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, v.trim()]),
    );

    try {
      setGenerating(true);
      const res = await fetch(`${API_BASE}/api/jobs/generate-jd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = await res.json();

      if (!res.ok) {
        throw new Error(
          payload?.message || "Failed to generate job description",
        );
      }

      setDescription(payload.description || "");
    } catch (err) {
      console.error(err);
      setGenerateError(
        err.message || "Couldn't generate a description. Try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateClick = () => {
    if (!canGenerate || generating) return;
    // never silently overwrite text the user wrote or already generated
    if (hasDescription) {
      setConfirmReplace(true);
      return;
    }
    generateJD();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const jobData = {
      title: fields.title.trim(),
      company: fields.company.trim(),
      location: fields.location.trim(),
      experience: fields.experience.trim(),
      description: description.trim(),
    };

    if (!jobData.title || !jobData.company || !jobData.description) {
      setError("Title, company and description are required.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE}/api/jobs/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      });

      const payload = await res.json();

      if (!res.ok) {
        const msg = payload?.message || "Failed to create job";
        const details = payload?.errors ? `: ${payload.errors.join(", ")}` : "";
        throw new Error(msg + details);
      }

      const newId =
        payload?.job?._id ||
        payload?.job?.id ||
        payload?._id ||
        payload?.id ||
        null;

      handleOpenChange(false);

      if (newId) {
        navigate(`/jobs/${newId}`);
      } else {
        alert("Job created successfully.");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const aiHint = canGenerate
    ? "Uses the title, company, location and experience you entered above."
    : "Add a job title and company first, then AI can draft this for you.";

  return (
    <div>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          {trigger ?? <CompanyFolder variant="add" />}
        </DialogTrigger>
        <DialogContent className="scrollbar-hide max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[600px]">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="mb-5">
              <DialogTitle className="text-2xl">Add Job</DialogTitle>
              <DialogDescription className="sm:max-w-[80%]">
                Fill in the role details, then write the description yourself
                or let AI draft it for you.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="title">
                    Job Title <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    value={fields.title}
                    onChange={setField}
                    placeholder="e.g. Senior Doctor"
                    required
                    aria-required="true"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="company">
                    Company <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="company"
                    name="company"
                    value={fields.company}
                    onChange={setField}
                    placeholder="Company name"
                    required
                    aria-required="true"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    value={fields.location}
                    onChange={setField}
                    placeholder="City, Remote, or Office location"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="experience">Experience</Label>
                  <Input
                    id="experience"
                    name="experience"
                    value={fields.experience}
                    onChange={setField}
                    placeholder="e.g. 0-1 years, 2-4 years, Senior"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">
                  Job Description <span className="text-primary">*</span>
                </Label>

                {/* AI drafting panel, placed where the description goes */}
                <div
                  className="border-primary/25 bg-primary/5 rounded-lg border p-3"
                  aria-live="polite"
                >
                  {confirmReplace ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm">
                        Replace your current description with a new AI draft?
                      </p>
                      <div className="flex shrink-0 gap-2">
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
                          className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                          onClick={generateJD}
                          autoFocus
                        >
                          Replace
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="bg-primary/15 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md">
                          <Sparkles className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {generating
                              ? "Drafting your job description…"
                              : "Draft the description with AI"}
                          </p>
                          <p
                            id="ai-jd-hint"
                            className="text-muted-foreground text-xs"
                          >
                            {aiHint}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary shrink-0 bg-white"
                        onClick={handleGenerateClick}
                        disabled={!canGenerate || busy}
                        aria-describedby="ai-jd-hint"
                        title={
                          canGenerate
                            ? undefined
                            : "Enter a job title and company to enable"
                        }
                      >
                        {generating ? (
                          <Loader2 className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles aria-hidden="true" />
                        )}
                        {generating
                          ? "Generating…"
                          : hasDescription
                            ? "Regenerate"
                            : "Generate with AI"}
                      </Button>
                    </div>
                  )}
                  {generateError && (
                    <p role="alert" className="text-destructive mt-2 text-xs">
                      {generateError}
                    </p>
                  )}
                </div>

                <Textarea
                  id="description"
                  name="description"
                  placeholder="Write the responsibilities, requirements and benefits, or generate a draft above and edit it here."
                  required
                  aria-required="true"
                  aria-busy={generating}
                  readOnly={generating}
                  className={`h-36 resize-y ${generating ? "animate-pulse opacity-60" : ""}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-destructive mt-4 text-sm">
                {error}
              </p>
            )}

            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={busy}>
                {submitting && (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                )}
                {submitting ? "Adding…" : "Add Job"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddJob;
