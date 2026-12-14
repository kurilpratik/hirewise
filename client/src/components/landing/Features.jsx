import React from "react";
import {
  AlertTriangle,
  FileStack,
  ListChecks,
  ListOrdered,
  PenLine,
  Tags,
} from "lucide-react";
import Reveal from "./Reveal";

const features = [
  {
    icon: PenLine,
    title: "Job descriptions drafted for you",
    desc: "Enter a title and company and HireWise writes a first draft. Edit it before you post.",
  },
  {
    icon: Tags,
    title: "Required skills pulled from the job",
    desc: "Skills are extracted from the description, so every resume is measured against the same list.",
  },
  {
    icon: FileStack,
    title: "Bulk resume upload",
    desc: "Upload several PDF or TXT resumes at once, up to 5 MB each. Contact details are read from the file, so there's no form to fill in.",
  },
  {
    icon: ListOrdered,
    title: "Match score and ranking",
    desc: "Each candidate gets a score out of 100 against the role, and the list is ranked best fit first.",
  },
  {
    icon: ListChecks,
    title: "The reasoning behind each score",
    desc: "See which required skills a candidate has, which they're missing, and up to three reasons to hire them.",
  },
  {
    icon: AlertTriangle,
    title: "Nothing drops out silently",
    desc: "Resumes that can't be processed go to a Needs review list with the problem, so you can fix them or check them by hand.",
  },
];

const Features = () => {
  return (
    <section
      id="features"
      className="bg-secondary scroll-mt-0 px-6 pt-24 pb-20 md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal as="header" className="mb-12 max-w-2xl">
          <h2 className="font-faustina text-4xl leading-tight text-slate-900 md:text-5xl">
            A ranked shortlist, with the reasoning shown.
          </h2>
          <p className="mt-4 text-slate-600">
            Every score comes with the evidence behind it, so you can check
            HireWise's work before you pick up the phone.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <Reveal
              key={title}
              delay={(i % 3) * 100}
              className="group flex flex-col gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-slate-900 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-4deg]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">{desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
