/**
 * Skill extraction.
 *
 * - extractJobSkills: AI-only extraction of a job's required skills. Throws on
 *   any failure (missing key, empty/invalid AI output, too few usable skills) so
 *   the caller can record the failure instead of saving junk.
 * - extractSkills: heuristic keyword matcher, kept only for the resume fallback
 *   in candidateDetailsExtractionService. Do not use it for jobs: it turns
 *   capitalised words from the title and description into "skills".
 */
const DEFAULT_MIN = 6;
const DEFAULT_MAX = 10;
const MIN_USABLE_SKILLS = 3;

const KNOWN_SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Vue",
  "Angular",
  "Node.js",
  "Express.js",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "HTML",
  "CSS",
  "Sass",
  "Tailwind",
  "Redux",
  "Next.js",
  "Gatsby",
  "GraphQL",
  "REST",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "Python",
  "Django",
  "Flask",
  "Java",
  "Spring",
  "C#",
  ".NET",
  "Go",
  "PHP",
  "Laravel",
];

// Words that are never a skill on their own: section headings, filler and
// seniority/role words that show up when text is split into tokens.
const STOPWORDS = new Set(
  [
    "a", "an", "and", "or", "the", "of", "to", "in", "on", "for", "with", "at",
    "by", "from", "as", "is", "are", "be", "will", "you", "we", "our", "your",
    "this", "that", "who", "what", "ideal", "summary", "responsibilities",
    "requirements", "qualifications", "preferred", "required", "benefits",
    "skills", "skill", "experience", "role", "job", "team", "office", "company",
    "candidate", "associate", "senior", "junior", "lead", "intern", "manager",
    "consultant", "product", "location", "remote", "hybrid", "onsite", "years",
    "year", "strong", "good", "excellent", "ability", "knowledge", "etc",
    "n/a", "none", "other", "others",
  ].map((w) => w.toLowerCase()),
);

/**
 * Trim, strip list markers/quotes/trailing punctuation, drop stopwords, the
 * title/company/location themselves, words from the company/location,
 * over-long phrases, and duplicates
 * (case-insensitive, first spelling wins).
 */
export function cleanSkillList(rawSkills = [], context = {}) {
  // Company/location words are never skills. Title words can be ("Python
  // Developer"), so only the full title is excluded, plus the role stopwords.
  const contextWords = new Set(
    [context.company, context.location]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter(Boolean),
  );
  const contextPhrases = new Set(
    [context.title, context.company, context.location]
      .filter(Boolean)
      .map((s) => String(s).trim().toLowerCase()),
  );

  const seen = new Set();
  const out = [];
  for (const raw of rawSkills) {
    if (typeof raw !== "string") continue;
    let s = raw
      .replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, "") // list markers
      .replace(/^["'`]+|["'`]+$/g, "") // quotes
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.,;:!?]+$/, "") // trailing punctuation ("office.")
      .trim();
    if (!s) continue;

    const lower = s.toLowerCase();
    if (!/[a-z]/i.test(s)) continue; // numbers/punctuation only
    if (s.length > 40 || s.split(" ").length > 4) continue; // sentences, not skills
    if (STOPWORDS.has(lower)) continue;
    if (contextPhrases.has(lower)) continue;
    // single words lifted from the company/location ("Cvent", "Gurgaon")
    if (!lower.includes(" ") && contextWords.has(lower)) continue;
    if (seen.has(lower)) continue;

    seen.add(lower);
    out.push(s);
  }
  return out;
}

function responseText(resp) {
  const choice = resp?.choices?.[0];
  const content = choice?.message?.content ?? choice?.text ?? "";
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("");
  }
  return "";
}

function parseJsonObject(text = "") {
  const trimmed = String(text).trim();
  if (!trimmed) return null;
  const candidates = [trimmed];
  const match = trimmed.match(/\{[\s\S]*\}/);
  if (match) candidates.push(match[0]);
  for (const c of candidates) {
    try {
      const parsed = JSON.parse(c);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      // try next candidate
    }
  }
  return null;
}

/**
 * Ask the AI for the job's required skills.
 * @returns {Promise<{ skills: string[], topSkill: string|null }>}
 * @throws when the AI is unavailable or returns no usable skills.
 */
export async function extractJobSkills(context = {}, opts = {}) {
  const min = opts.min || DEFAULT_MIN;
  const max = opts.max || DEFAULT_MAX;
  const title = String(context.title || "").trim();
  const description = String(context.description || "").trim();

  if (!title && !description) {
    throw new Error("Job has no title or description to extract skills from");
  }
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not set; cannot generate skills");
  }

  const { ai, JSON_COMPLETION_PARAMS } = await import("../aiService.js");
  const model =
    process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free";

  const jobText = [
    `Title: ${title}`,
    context.company ? `Company: ${context.company}` : "",
    context.location ? `Location: ${context.location}` : "",
    context.experience ? `Experience: ${context.experience}` : "",
    "",
    description,
  ]
    .filter((line) => line !== "")
    .join("\n");

  const prompt = `You are a technical recruiter. From the job posting below, list the ${min}-${max} concrete skills a candidate must have to do this job: tools, technologies, platforms, methods and domain skills (for example "SQL", "Salesforce", "Financial modelling", "Stakeholder management").

Rules:
- Each skill is a short noun phrase of 1-4 words, in its usual capitalisation.
- Do not include the job title, company name, location, seniority words, section headings or generic filler ("communication" only if the posting stresses it).
- Infer the standard tools for the role when the posting implies them.
- Order from most to least important.

Return JSON only, in exactly this shape:
{"skills": ["Skill 1", "Skill 2"], "topSkill": "the single most important skill from the list"}

Job posting:
---
${jobText}
---`;

  const resp = await ai.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
    ...JSON_COMPLETION_PARAMS,
  });

  const text = responseText(resp);
  const finish = resp?.choices?.[0]?.finish_reason;
  if (!text) {
    throw new Error(
      `AI returned no content for skill extraction (model ${model}, finish_reason ${finish || "unknown"})`,
    );
  }

  const parsed = parseJsonObject(text);
  if (!parsed || !Array.isArray(parsed.skills)) {
    throw new Error(
      `AI skill extraction did not return a JSON skills array: ${text.slice(0, 200)}`,
    );
  }

  const skills = cleanSkillList(parsed.skills, context).slice(0, max);
  if (skills.length < MIN_USABLE_SKILLS) {
    throw new Error(
      `AI returned too few usable skills (${skills.length}): ${JSON.stringify(parsed.skills).slice(0, 200)}`,
    );
  }

  const top =
    typeof parsed.topSkill === "string"
      ? skills.find(
          (s) => s.toLowerCase() === parsed.topSkill.trim().toLowerCase(),
        ) || null
      : null;

  return { skills, topSkill: top };
}

/**
 * Heuristic keyword extraction. Resume fallback only; see the file header.
 */
export async function extractSkills(text = "", opts = {}) {
  const min = opts.min || DEFAULT_MIN;
  const max = opts.max || DEFAULT_MAX;
  const input = String(text || "").trim();

  if (!input) return [];

  const tokens = input
    .replace(/[^\w+.#-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.replace(/^\.|,$/g, ""));

  const found = new Set();

  // 1) match known skills
  const lowerInput = input.toLowerCase();
  for (const s of KNOWN_SKILLS) {
    if (lowerInput.includes(s.toLowerCase())) found.add(s);
    if (found.size >= max) break;
  }

  // 2) add capitalized tokens or tokens containing '.' (node.js) or '-' (react-native)
  if (found.size < max) {
    for (const t of tokens) {
      if (found.size >= max) break;
      if (t.length > 2 && (/[A-Z]/.test(t[0]) || /[.#-]/.test(t))) {
        found.add(t);
      }
    }
  }

  // 3) frequency-based fill
  if (found.size < min) {
    const freq = {};
    for (const t of tokens) freq[t] = (freq[t] || 0) + 1;
    const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
    for (const t of sorted) {
      if (found.size >= min) break;
      if (t.length > 2) found.add(t);
    }
  }

  return Array.from(found).slice(0, max);
}
