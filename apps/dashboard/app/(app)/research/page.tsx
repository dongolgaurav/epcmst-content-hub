import { TitleBand } from "../../../components/TitleBand";
import { ResearchForm } from "../../../components/ResearchForm";
import { getPickerOptions } from "../../../lib/picker-options";

// Research: choose a keyword, what news to look for and where, run the
// agent, see the drafts it produced. Choices come from the workspace file.
// If no workspace file can be read, the form shows a plain topic box instead.
export const dynamic = "force-dynamic";

export default function ResearchPage() {
  const options = getPickerOptions();
  return (
    <>
      <TitleBand eyebrow="Research" title="Research any topic." accent="any topic" />
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <p className="text-sm text-charcoal/70">
          {options
            ? "Pick the keyword you want an article to rank for, what kind of news to look for, and where. Nothing is saved until you approve or reject a draft."
            : "Type an industry or topic below. Nothing is saved until you approve or reject a draft."}
        </p>
        <ResearchForm options={options} />
      </main>
    </>
  );
}
