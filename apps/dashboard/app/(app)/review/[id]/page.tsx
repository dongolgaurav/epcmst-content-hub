import { requireAllowedUser } from "../../../lib/session";

// STUB. One draft: approve, edit then approve, or reject.
export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  await requireAllowedUser();
  const { id } = await params;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Review draft</h1>
      <p className="mt-4 text-gray-700">
        This draft ({id}) is not available yet.
      </p>
    </main>
  );
}
