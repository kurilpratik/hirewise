import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Reveal from "./Reveal";

const ParallaxImage = () => {
  return (
    <div className="relative h-[85vh] w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-fixed bg-center"
        style={{
          backgroundImage:
            "url('https://images.pexels.com/photos/7710183/pexels-photo-7710183.jpeg')",
        }}
      />

      {/* Darkens the photo so the white text stays readable on any part of it. */}
      <div className="absolute inset-0 bg-slate-950/40" aria-hidden="true" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-10 px-6">
        <Reveal
          as="p"
          variant="zoom"
          className="font-faustina max-w-4xl text-center text-4xl leading-tight text-white sm:text-6xl md:text-7xl"
        >
          Meet the right candidate <span className="italic">first</span>.
        </Reveal>
        <Reveal delay={200}>
          <Link
            to="/home"
            // Frosted glass over the photo
            className="group inline-flex items-center gap-1.5 rounded-md border border-white/30 bg-white/15 px-6 py-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] backdrop-blur-md transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Start screening today
            <ChevronRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Reveal>
      </div>
    </div>
  );
};

export default ParallaxImage;
