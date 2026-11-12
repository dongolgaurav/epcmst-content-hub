import { TitleBand } from "../../../components/TitleBand";
import { ResearchForm } from "../../../components/ResearchForm";

// Research: say what news to look for and where (Canada or USA), run the
// agent, see the drafts it produced.
export const dynamic = "force-dynamic";

export default function ResearchPage() {
  return (
    <>
      <TitleBand eyebrow="Research" title="Research any topic." accent="any topic" />
      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <p className="text-sm text-charcoal/70">
          Say what kind of news to look for and choose Canada or USA. Each story found is drafted and added to your Inbox for review.
        </p>
        <ResearchForm />
      </main>
    </>
  );
}
