import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { verifySession } from "@/lib/dal";
import { db } from "@/lib/db";
import { contentItems } from "@/lib/db/schema";
import { validateFrontmatter } from "@/lib/content-schema";

export default async function ContentItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await verifySession();
  const { id } = await params;

  const [item] = await db
    .select()
    .from(contentItems)
    .where(eq(contentItems.id, id))
    .limit(1);

  if (!item) {
    notFound();
  }

  const { isValid, errors } = validateFrontmatter(item.frontmatter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{item.title || item.seedTopic}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {item.sector ?? "no sector"} · {item.region ?? "no region"}
          {item.city ? ` · ${item.city}` : ""} · status: {item.status}
        </p>
      </div>

      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
        <h2 className="mb-2 text-sm font-medium text-slate-300">
          Schema validation gate
        </h2>
        {isValid ? (
          <p className="text-sm text-emerald-400">
            Frontmatter is schema-valid — ready to submit for review.
          </p>
        ) : (
          <ul className="space-y-1 text-sm text-amber-400">
            {Object.entries(errors).map(([field, messages]) => (
              <li key={field}>
                <span className="font-mono text-xs text-amber-500">{field}</span>:{" "}
                {messages.join(" ")}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-dashed border-slate-800 p-4 text-sm text-slate-500">
        Web research (Trends/PAA/keyword picker) and Gemini generation are the
        next build phases — they need SerpApi and Gemini API keys configured
        in <code className="text-slate-400">.env.local</code> before they can
        run. See the README for setup steps.
      </section>
    </div>
  );
}
