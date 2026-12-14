import React from "react";
import CTAButtons from "./CTAButtons";
import Reveal from "./Reveal";
import SpecularButton from "./SpecularButton";

const Hero = () => {
  return (
    <section className="relative isolate pt-12 pb-12 md:pt-20">
      {/* Wash of the brand blue (the "Wise" in the logo) behind the top third
          of the hero. It starts above the section so it also sits behind the
          sticky navbar. The ellipse is anchored at the top centre, so it fades
          into the page background along a curve that bulges down in the
          middle. */}
      <Reveal
        variant="fade"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 bottom-2/3 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 100% at 50% 0%, var(--primary) 0%, color-mix(in oklch, var(--primary) 55%, transparent) 45%, transparent 100%)",
        }}
      />

      <div className="container mx-auto max-w-4xl px-4 text-center">
        <Reveal as="p" className="text-xs uppercase">
          <SpecularButton
            as="span"
            size="sm"
            radius={999}
            tint="#ffffff"
            tintOpacity={0.6}
            blur={8}
            textColor="#475569"
            lineColor="#7287fa"
            baseColor="#94a3b8"
            intensity={1.3}
            thickness={1.6}
            autoAnimate
            followMouse={false}
            speed={1.6}
            style={{
              padding: "8px 16px",
              fontSize: "0.75rem",
              letterSpacing: "0.1em",
            }}
          >
            AI resume screening
          </SpecularButton>
        </Reveal>

        <Reveal
          as="h1"
          delay={100}
          className="font-faustina mt-5 text-5xl leading-tight text-slate-900 md:text-7xl"
        >
          Stop Reading Resumes. Start <span className="italic">Finding</span>{" "}
          Talent.
        </Reveal>

        <Reveal
          as="p"
          delay={220}
          className="mx-auto mt-6 max-w-xl text-lg text-slate-700"
        >
          Post a job, upload a stack of resumes, and get every candidate scored
          out of 100 against the role, with the skills they have, the skills
          they lack, and why they're worth a call.
        </Reveal>

        <Reveal delay={340}>
          <CTAButtons />
        </Reveal>

        {/* <div className="mt-8 flex flex-col items-center justify-center gap-3">
          <div className="*:data-[slot=avatar]:ring-background flex -space-x-2 *:data-[slot=avatar]:ring-2">
            <Avatar>
              <AvatarImage
                className="object-cover"
                src="https://images.pexels.com/photos/8528744/pexels-photo-8528744.jpeg"
                alt="@shadcn"
              />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                className="object-cover"
                src="https://github.com/maxleiter.png"
                alt="@maxleiter"
              />
              <AvatarFallback>LR</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                className="object-cover"
                src="https://images.pexels.com/photos/3771807/pexels-photo-3771807.jpeg"
                alt="@evilrabbit"
              />
              <AvatarFallback>ER</AvatarFallback>
            </Avatar>
          </div>
          <div className="text-sm text-slate-600">
            ★ Rated 4.97/5 from 500+ reviews
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default Hero;
