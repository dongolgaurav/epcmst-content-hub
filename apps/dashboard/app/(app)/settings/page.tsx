import brand from "@content-hub/design-tokens/brand.json";
import { requireAllowedUser } from "../../../lib/session";
import { TitleBand } from "../../../components/TitleBand";
import { Panel } from "../../../components/Panel";

const streams = [
  { label: "Industry news", status: "On" },
  { label: "Service updates", status: "Later phase" },
  { label: "FAQ", status: "Later phase" },
];

// Settings: read-only for now. Editing comes in a later step.
export default async function SettingsPage() {
  await requireAllowedUser();

  return (
    <>
      <TitleBand eyebrow="Settings" title="Workspace settings, read only for now." accent="read only" />
      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-2">
        <Panel>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Content types</h2>
          <ul className="mt-4 divide-y divide-charcoal/15">
            {streams.map((s) => (
              <li key={s.label} className="flex items-center justify-between py-3">
                <span className="text-charcoal">{s.label}</span>
                <span className={`text-sm font-bold ${s.status === "On" ? "text-primary" : "text-charcoal/60"}`}>{s.status}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Brand</h2>
          <p className="mt-4 text-charcoal">Wordmark: {brand.wordmark}</p>
          <p className="mt-2 text-sm text-charcoal/70">Colours and type come from the workspace brand file.</p>
        </Panel>
      </main>
    </>
  );
}
