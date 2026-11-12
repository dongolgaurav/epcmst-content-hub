// Splits an article's body into its main text and its "Our perspective"
// section. The reviewer writes the perspective under a "## <heading>" line
// inside the body; the public site shows it as its own highlighted block, so
// it must not also appear as a stray heading in the main text.
export type SplitBody = { main: string; perspective: string | null };

export function splitPerspective(body: string, heading: string): SplitBody {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const target = heading.trim().toLowerCase();
  const start = lines.findIndex((line) => line.trim().replace(/^##\s*/, "").toLowerCase() === target && /^##\s/.test(line.trim()));
  if (start === -1) return { main: body.trim(), perspective: null };

  const afterStart = lines.slice(start + 1);
  const nextHeading = afterStart.findIndex((line) => /^##\s/.test(line));
  const section = (nextHeading === -1 ? afterStart : afterStart.slice(0, nextHeading)).join("\n").trim();
  const rest = nextHeading === -1 ? [] : afterStart.slice(nextHeading);

  const main = [...lines.slice(0, start), ...rest].join("\n").trim();
  return { main, perspective: section.length > 0 ? section : null };
}
