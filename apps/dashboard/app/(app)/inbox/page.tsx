import { requireAllowedUser } from "../../lib/session";

// STUB. Lists drafts waiting for approval. Real data comes in the vertical slice.
export default async function InboxPage() {
  await requireAllowedUser();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Inbox</h1>
      <p className="mt-4 text-gray-700">
        Nothing is waiting for your review yet. New drafts will appear here.
      </p>
    </main>
  );
}
