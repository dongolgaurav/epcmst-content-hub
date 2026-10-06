import { requireAllowedUser } from "../../lib/session";

// STUB. Workspace settings: enabled streams, sources, voice, brand, draft count.
export default async function SettingsPage() {
  await requireAllowedUser();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-4 text-gray-700">
        Settings are read from the workspace configuration file for now.
      </p>
    </main>
  );
}
