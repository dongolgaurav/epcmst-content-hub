import Link from "next/link";
import { desc } from "drizzle-orm";
import { verifySession } from "@/lib/dal";
import { db } from "@/lib/db";
import { contentItems, statusEnum } from "@/lib/db/schema";

const STATUS_LABELS: Record<(typeof statusEnum)[number], string> = {
  draft: "Draft",
  in_review: "In Review",
  approved: "Approved",
  published: "Published",
};

export default async function DashboardPage() {
  await verifySession();

  const items = await db
    .select()
    .from(contentItems)
    .orderBy(desc(contentItems.updatedAt));

  const columns = statusEnum.map((status) => ({
    status,
    items: items.filter((item) => item.status === status),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Content pipeline</h1>
        <Link
          href="/dashboard/new"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
        >
          + New content item
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {columns.map((col) => (
          <div key={col.status} className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
            <h2 className="mb-3 text-sm font-medium text-slate-400">
              {STATUS_LABELS[col.status]} ({col.items.length})
            </h2>
            <div className="space-y-2">
              {col.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard/${item.id}`}
                  className="block rounded-md border border-slate-800 bg-slate-950 p-3 text-sm hover:border-slate-600"
                >
                  <div className="font-medium">{item.title || item.seedTopic}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {item.sector ?? "no sector"} · {item.region ?? "no region"}
                  </div>
                </Link>
              ))}
              {col.items.length === 0 && (
                <p className="text-xs text-slate-600">Nothing here yet.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
