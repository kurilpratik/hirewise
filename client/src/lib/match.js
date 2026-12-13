// Score bands mirror the server's application stats (application.model.js).
const BANDS = [
  { min: 75, label: "Strong match", tone: "match" },
  { min: 60, label: "Good match", tone: "brand" },
  { min: 50, label: "Fair match", tone: "warn" },
  { min: 0, label: "Weak match", tone: "muted" },
];

export function verdict(score) {
  const s = typeof score === "number" ? score : 0;
  return BANDS.find((b) => s >= b.min);
}

export const toneClasses = {
  match: { pill: "bg-match-tint text-match", bar: "bg-match-bar" },
  brand: { pill: "bg-brand-tint text-brand-hover", bar: "bg-brand-bar" },
  warn: { pill: "bg-warn-tint text-warn", bar: "bg-warn-icon" },
  muted: { pill: "bg-chip text-ink-muted", bar: "bg-line-strong" },
};

function isPlaceholderCandidate(candidate = {}) {
  return (
    !candidate.name ||
    candidate.name === "Unknown Candidate" ||
    /^unknown\+/i.test(candidate.email || "")
  );
}

/**
 * A resume "needs review" when processing didn't produce a usable result:
 * the parser couldn't read who it belongs to, or the AI comparison never ran.
 */
export function reviewReason(app) {
  if (isPlaceholderCandidate(app?.candidate)) {
    return "Couldn't read name or contact details";
  }
  const analysed =
    (app?.matchedSkills?.length || 0) + (app?.missingSkills?.length || 0) > 0;
  if (!analysed) return "Scoring didn't finish";
  return null;
}

/** Split applications into ranked (best first, re-numbered) and needs-review. */
export function splitApplications(applications = []) {
  const ranked = [];
  const review = [];
  for (const app of applications) {
    if (reviewReason(app)) review.push(app);
    else ranked.push(app);
  }
  ranked.sort(
    (a, b) =>
      (b.score ?? 0) - (a.score ?? 0) ||
      new Date(b.createdAt) - new Date(a.createdAt),
  );
  return {
    ranked: ranked.map((app, i) => ({ ...app, displayRank: i + 1 })),
    review,
  };
}

export function skillCoverage(app) {
  const has = app?.matchedSkills?.length || 0;
  const total = has + (app?.missingSkills?.length || 0);
  return { has, total, pct: total ? Math.round((has / total) * 100) : 0 };
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

export function initials(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "?"
  );
}
