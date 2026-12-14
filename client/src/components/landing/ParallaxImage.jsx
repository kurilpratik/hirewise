import React from "react";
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

      <div className="relative z-10 flex h-full items-center justify-center px-6">
        <Reveal
          as="p"
          variant="zoom"
          className="font-faustina max-w-4xl text-center text-4xl leading-tight text-white sm:text-6xl md:text-7xl"
        >
          Meet the right candidate <span className="italic">first</span>.
        </Reveal>
      </div>
    </div>
  );
};

export default ParallaxImage;
