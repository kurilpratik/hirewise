import React from "react";
import Reveal from "./Reveal";

const Gallery = ({ images = [] }) => {
  return (
    <div className="w-full pb-24">
      <div className="scrollbar-hide flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-6 py-8">
        {images.map((src, i) => (
          <Reveal
            key={i}
            delay={i * 100}
            className="h-[420px] min-w-[280px] flex-shrink-0 snap-center overflow-hidden rounded-xl bg-white shadow-lg sm:min-w-[320px]"
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
