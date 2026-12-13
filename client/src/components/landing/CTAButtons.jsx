import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CTAButtons = () => {
  return (
    <div className="mx-auto mt-8 flex items-center justify-center gap-4">
      <Button
        asChild
        className="rounded-md bg-slate-900 px-6 py-3 text-white shadow-md"
      >
        <Link to="/home">Get started now</Link>
      </Button>

      <Button asChild variant="outline" className="rounded-md px-6 py-3">
        <a href="#features">Explore more</a>
      </Button>
    </div>
  );
};

export default CTAButtons;
