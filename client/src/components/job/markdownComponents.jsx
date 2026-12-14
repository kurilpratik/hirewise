import React from "react";

// react-markdown passes its AST node as a prop; keep it off DOM elements.
const dom = (props) =>
  Object.fromEntries(Object.entries(props).filter(([k]) => k !== "node"));

const heading = (props) => (
  <h3
    className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0"
    {...dom(props)}
  />
);

// Every heading level gets one style: a job description only needs sections.
export const markdownComponents = {
  h1: heading,
  h2: heading,
  h3: heading,
  h4: heading,
  h5: heading,
  h6: heading,
  p: ({ children, ...props }) => {
    // The AI writes section titles as a bold-only paragraph ("**Summary**").
    const only = React.Children.toArray(children);
    if (only.length === 1 && only[0]?.type === "strong") {
      return (
        <h3 className="font-poppins! text-ink mt-6 mb-2 text-[15px] font-semibold first:mt-0">
          {only[0].props.children}
        </h3>
      );
    }
    return (
      <p className="mb-3" {...dom(props)}>
        {children}
      </p>
    );
  },
  ul: (props) => <ul className="mb-3 list-disc pl-5" {...dom(props)} />,
  ol: (props) => <ol className="mb-3 list-decimal pl-5" {...dom(props)} />,
  li: (props) => <li className="mb-1" {...dom(props)} />,
  a: (props) => <a className="text-brand underline" {...dom(props)} />,
};
