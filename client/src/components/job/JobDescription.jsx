import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { markdownComponents } from "./markdownComponents";
import { fixHeadings } from "@/lib/markdown";

export default function JobDescription({ job }) {
  const skills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const extracting = ["pending", "processing"].includes(
    job.skillGenerationStatus,
  );

  return (
    <div className="flex flex-wrap gap-8 px-5 pt-6 pb-8 md:px-7">
      <article className="text-ink-soft max-w-[720px] min-w-0 flex-[999_1_480px] text-sm leading-relaxed">
        {job.description ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {fixHeadings(job.description)}
          </ReactMarkdown>
        ) : (
          <p className="text-ink-muted">No description for this job yet.</p>
        )}
      </article>
      <section
        aria-labelledby="req-skills"
        className="flex flex-[1_1_260px] flex-col gap-2.5"
      >
        <h2
          id="req-skills"
          className="font-poppins! text-ink text-[15px] font-semibold"
        >
          Required skills
        </h2>
        <p className="text-ink-muted text-xs">
          Pulled from the description by AI. Candidates are scored against
          these.
        </p>
        {extracting && (
          <p className="text-ink-muted text-[13px]">Extracting skills…</p>
        )}
        {job.skillGenerationStatus === "failed" && (
          <p className="text-warn text-[13px]">
            Skill extraction failed
            {job.skillGenerationError ? `: ${job.skillGenerationError}` : "."}
          </p>
        )}
        {skills.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <li
                key={s}
                className="bg-brand-tint text-brand-hover rounded-full px-2.5 py-1 text-xs"
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
