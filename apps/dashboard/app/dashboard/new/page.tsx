import { verifySession } from "@/lib/dal";
import { createDraftContentItem } from "@/app/actions/content-items";
import { sectorEnum, regionEnum } from "@/lib/db/schema";

const SECTOR_LABELS: Record<(typeof sectorEnum)[number], string> = {
  energy_transition: "Energy Transition",
  regulatory_compliance: "Regulatory & Environmental Compliance",
  industrial_infrastructure: "Resource & Industrial Infrastructure",
};

export default async function NewContentItemPage() {
  await verifySession();

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-xl font-semibold">New content item</h1>
      <p className="text-sm text-slate-400">
        Start with a seed topic, sector, and region. Web research and
        keyword-driven generation happen on the item&apos;s detail page next.
      </p>

      <form action={createDraftContentItem} className="space-y-4">
        <div>
          <label htmlFor="seedTopic" className="block text-sm font-medium">
            Seed topic
          </label>
          <input
            id="seedTopic"
            name="seedTopic"
            required
            placeholder="e.g. modular offshore platforms"
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sector" className="block text-sm font-medium">
            Sector
          </label>
          <select
            id="sector"
            name="sector"
            required
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          >
            {sectorEnum.map((s) => (
              <option key={s} value={s}>
                {SECTOR_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label htmlFor="region" className="block text-sm font-medium">
              Region
            </label>
            <select
              id="region"
              name="region"
              required
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            >
              {regionEnum.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="city" className="block text-sm font-medium">
              City <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="city"
              name="city"
              placeholder="e.g. Calgary"
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
        >
          Create draft
        </button>
      </form>
    </div>
  );
}
