import { requireAllowedUser } from "../../lib/session";

// STUB. Keyword coverage by category, with gaps.
export default async function CoveragePage() {
  await requireAllowedUser();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Coverage</h1>
      <p className="mt-4 text-gray-700">
        Coverage appears once articles are published.
      </p>
    </main>
  );
}
