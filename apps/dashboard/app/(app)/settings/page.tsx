import brand from "@content-hub/design-tokens/brand.json";
import { Panel } from "@content-hub/hub-kit/components/Panel";
import { Pill } from "@content-hub/hub-kit/components/Pill";

const streams = [
  { label: "Industry news", on: true },
  { label: "Service updates", on: false },
  { label: "FAQ", on: false },
];

// Settings: read-only for now. Editing comes in a later step.
export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-[34px] font-semibold leading-tight">Settings</h1>

      <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
        <Panel heading="Content types">
          <ul className="flex flex-col divide-y divide-line">
            {streams.map((s) => (
              <li key={s.label} className="flex items-center justify-between py-2.5">
                <span>{s.label}</span>
                <Pill tone={s.on ? "published" : "new"}>{s.on ? "on" : "later phase"}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel heading="Brand">
          <p>Wordmark: {brand.wordmark}</p>
          <p className="text-sm text-muted">Colours and type come from the workspace brand file.</p>
        </Panel>
      </div>
    </div>
  );
}
