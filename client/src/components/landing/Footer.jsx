import React from "react";
import Reveal from "./Reveal";

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/kurilpratik" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/kurilpratik" },
  { label: "X", href: "https://x.com/kurilpratik" },
];

const Footer = () => {
  return (
    <footer
      id="contact"
      className="w-full scroll-mt-24 px-6 pt-20 pb-8 md:px-12"
    >
      {/* Same container as the other landing sections */}
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          {/* Left: Heading */}
          <Reveal>
            <h2 className="text-5xl font-semibold tracking-tight md:text-6xl">
              Contact us
            </h2>
          </Reveal>

          {/* Right: Content */}
          <Reveal delay={150} className="space-y-12 lg:ml-auto lg:w-fit">
            {/* Description */}
            <p className="max-w-md text-sm leading-relaxed text-neutral-600">
              Questions about HireWise, or want a walkthrough with your own job
              and resumes? Send an email and I'll get back to you.
            </p>

            <hr className="border-neutral-200" />

            {/* Info Grid */}
            <div className="flex flex-col gap-12 text-sm sm:flex-row sm:justify-between">
              {/* General Enquiries */}
              <div className="space-y-4">
                <h4 className="text-xs tracking-wider text-neutral-500 uppercase">
                  General Enquiries
                </h4>

                <div className="space-y-1 text-neutral-700">
                  <p className="font-medium">Pratik Kuril</p>
                  <p>Full Stack Developer</p>
                  <p>Advisor & Product Specialist</p>
                </div>

                <div className="space-y-1 pt-4 text-neutral-700">
                  <p>Email</p>
                  <a
                    href="mailto:pratikkurilworks@gmail.com"
                    className="hover:underline"
                  >
                    pratikkurilworks@gmail.com
                  </a>
                </div>
              </div>

              {/* Social Media */}
              <div className="space-y-4">
                <h4 className="text-xs tracking-wider text-neutral-500 uppercase">
                  Social Media
                </h4>

                <ul className="space-y-2 text-neutral-700">
                  {socials.map(({ label, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-20 flex flex-col gap-2 border-t border-neutral-200 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} HireWise. All rights reserved.
          </p>
          <p>Designed &amp; developed by Pratik Kuril</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
