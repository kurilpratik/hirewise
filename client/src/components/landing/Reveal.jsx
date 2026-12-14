import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Fades and slides its children in the first time they scroll into view.
// The motion itself lives in index.css (.reveal), which also turns it off
// for people who prefer reduced motion.
const Reveal = ({
  as: Tag = "div",
  delay = 0,
  variant = "up",
  className,
  style,
  children,
  ...props
}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-variant={variant}
      className={cn("reveal", visible && "is-visible", className)}
      style={{ ...style, "--reveal-delay": `${delay}ms` }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
