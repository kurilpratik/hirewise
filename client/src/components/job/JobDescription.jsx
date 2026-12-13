import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// react-markdown passes its AST node as a prop; keep it off DOM elements.
const dom = (props) =>
  Object.fromEntries(Object.entries(props).filter(([k]) => k !== "node"));

const md = {
  h1: (props) => (
    <h3
      className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0"
      {...dom(props)}
    />
  ),
  h2: (props) => (
    <h3
      className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0"
      {...dom(props)}
    />
  ),
  h3: (props) => (
    <h3
      className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0"
      {...dom(props)}
    />
  ),
  p: ({ children, ...props }) => {
    // The AI writes section titles as a bold-only paragraph ("**Summary**").
    const only = React.Children.toArray(children);
    if (only.length === 1 && only[0]?.type === "strong") {
      return (
        <h3 className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0">
          {only[0].props.children}
        </h3>
      );
    }
    return (
      <p className="mb-3" {...dom(props)}>
        {children}
      </p>
    );
  },
  ul: (props) => <ul className="mb-3 list-disc pl-5" {...dom(props)} />,
  ol: (props) => <ol className="mb-3 list-decimal pl-5" {...dom(props)} />,
  li: (props) => <li className="mb-1" {...dom(props)} />,
  a: (props) => <a className="text-brand underline" {...dom(props)} />,
};

export default function JobDescription({ job }) {
  const skills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const extracting = ["pending", "processing"].includes(
    job.skillGenerationStatus,
  );

  return (
    <div className="flex flex-wrap gap-8 px-5 pt-6 pb-8 md:px-7">
      <article className="text-ink-soft max-w-[720px] min-w-0 flex-[999_1_480px] text-sm leading-relaxed">
        {job.description ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={md}>
            {job.description}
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
