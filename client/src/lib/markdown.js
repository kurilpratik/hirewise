/**
 * Markdown only treats "## Title" as a heading when a space follows the #s.
 * People often type "##Title", so add the missing space (outside code fences).
 */
export function fixHeadings(text = "") {
  let inFence = false;
  return text
    .split("\n")
    .map((line) => {
      if (/^\s{0,3}(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      return line.replace(/^(\s{0,3}#{1,6})(?=[^\s#])/, "$1 ");
    })
    .join("\n");
}
