import { TitleBand } from "../../../components/TitleBand";
import { ResearchForm } from "../../../components/ResearchForm";

// Research: type any topic, run the agent, see the drafts it produced.
// No workspace config and no stored keyword list — whatever is typed here
// is the only input.
export default function ResearchPage() {
  return (
    <>
      <TitleBand eyebrow="Research" title="Research any topic." accent="any topic" />
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <p className="text-sm text-charcoal/70">
          Type an industry or topic below. Nothing is stored ahead of time — whatever you type is the only input.
        </p>
        <ResearchForm />
      </main>
    </>
  );
}
