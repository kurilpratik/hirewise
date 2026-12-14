import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CTAButtons = () => {
  return (
    <div className="mx-auto mt-8 flex items-center justify-center gap-4">
      <Button
        asChild
        className="bg-brand hover:bg-brand-hover h-12 rounded-md px-7 text-base text-white transition-[transform,background-color] hover:-translate-y-0.5"
      >
        <Link to="/home">Start screening</Link>
      </Button>

      <Button asChild variant="outline" className="h-12 rounded-md px-7 text-base transition-transform hover:-translate-y-0.5">
        <a href="#how-it-works">See how it works</a>
      </Button>
    </div>
  );
};

export default CTAButtons;
