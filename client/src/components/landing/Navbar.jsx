import React from "react";
import { Link } from "react-router-dom";
import Logo from "../Logo";
import Reveal from "./Reveal";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#contact", label: "Contact" },
];

const Navbar = () => {
  return (
    <header className="pointer-events-none sticky top-0 z-50 flex justify-center px-4 py-4">
      <Reveal
        as="nav"
        variant="down"
        aria-label="Main"
        className="pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-4 rounded-md border border-slate-900/10 bg-white/80 py-2 pr-2 pl-4 shadow-sm backdrop-blur"
      >
        <Logo className="text-lg" />

        <ul className="hidden items-center gap-1 text-sm text-slate-600 sm:flex">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="rounded-md px-3 py-1.5 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <Link
          to="/home"
          className="border-ai-line shrink-0 rounded-md border bg-ai-tint px-4 py-2 text-sm font-medium text-ai transition-colors hover:bg-ai-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ai"
        >
          Start screening
        </Link>
      </Reveal>
    </header>
  );
};

export default Navbar;
