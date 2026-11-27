import brand from "@content-hub/design-tokens/brand.json";
import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";
import { loadWorkspaceForPicker } from "../../../lib/picker-options";

// Settings: what the app is set to do, read from the workspace settings file.
// They are changed by whoever looks after the app, in that file, so this page
// shows them rather than editing them.
export default function SettingsPage() {
  const workspace = loadWorkspaceForPicker();
  const c = workspace?.config;
  const location = c?.autoSearch.location === "usa" ? "USA" : "Canada";

  return (
    <>
      <TitleBand eyebrow="Settings" title="How the app is set up for you." accent="for you" />
      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-2">
        {!c && (
          <Panel><p className="text-charcoal/70">The workspace settings could not be read right now.</p></Panel>
        )}
        {c && (
          <>
            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Morning news search</h2>
              <p className="mt-4 text-sm text-charcoal/70">Runs every morning for the past day&apos;s news in {location}.</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-charcoal">
                {c.autoSearch.topics.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </Panel>

            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">How stories are picked</h2>
              <dl className="mt-4 space-y-3 text-charcoal">
                <div className="flex justify-between gap-4"><dt>Lowest relevance score drafted</dt><dd className="font-bold">{Math.round(c.relevanceThreshold * 100)}%</dd></div>
                <div className="flex justify-between gap-4"><dt>Most drafts per morning</dt><dd className="font-bold">{c.autoDraftCount}</dd></div>
              </dl>
              <p className="mt-4 text-sm text-charcoal/70">The AI gives each story a score. These limits are applied by the app, not the AI.</p>
            </Panel>

            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Writing</h2>
              <p className="mt-4 text-charcoal">{c.voice.requiredAngle}</p>
              <p className="mt-2 text-sm text-charcoal/70">Every article needs a section headed “{c.voice.perspectiveHeading}” before it can be approved.</p>
            </Panel>

            <Panel>
              <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Brand</h2>
              <p className="mt-4 text-charcoal">Wordmark: {brand.wordmark}</p>
              <p className="mt-2 text-sm text-charcoal/70">Colours and type on both sites come from the workspace brand file.</p>
            </Panel>
          </>
        )}
      </main>
    </>
  );
}
