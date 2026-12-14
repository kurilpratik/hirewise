import React from "react";
import Reveal from "./Reveal";

const steps = [
  {
    title: "Create the job",
    desc: "Add the title, company and description, or give HireWise the title and company and let it draft the description. It then pulls out the skills the role needs.",
  },
  {
    title: "Upload resumes",
    desc: "Drop in PDF or text files, several at once. HireWise reads each one, fills in the candidate's name, email, phone and location, and compares their skills with the job's.",
  },
  {
    title: "Review the ranking",
    desc: "Candidates are sorted by match score. Open any of them to see matched skills, gaps and reasons to hire, next to the original resume.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="scroll-mt-14 px-6 py-20 md:px-12">
      <div className="mx-auto max-w-6xl">
        <Reveal as="header" className="mb-12 max-w-2xl">
          <h2 className="font-faustina text-4xl leading-tight text-slate-900 md:text-5xl">
            From job post to shortlist
            <br />
            in three steps.
          </h2>
        </Reveal>

        <ol className="bg-brand-deep grid grid-cols-1 overflow-hidden rounded-md md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              delay={i * 120}
              className="border-white/15 not-first:border-t md:not-first:border-t-0 md:not-first:border-l"
            >
              <div className="group flex h-full flex-col px-6 py-8 transition-colors duration-300 hover:bg-white/[0.06] md:px-8 md:py-10">
                <div className="flex items-baseline justify-between">
                  <span className="font-faustina text-6xl leading-none text-white/35 italic transition-colors duration-300 group-hover:text-[#b9c0ff]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[11px] tracking-[0.2em] text-white/60 uppercase">
                    Step
                  </span>
                </div>
                <h3 className="font-faustina mt-12 text-2xl text-white md:mt-16">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">
                  {step.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
