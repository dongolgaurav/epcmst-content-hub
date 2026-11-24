// Statistics Canada Web Data Service. Free, no key. Reads the latest two
// values of each series listed in the workspace settings (market_figures),
// so the dashboard and the public site can show the figure and its change,
// and the AI can use real numbers instead of inventing them. Shared by both apps.
import type { WorkspaceConfig } from "../config/workspace";

const ENDPOINT = "https://www150.statcan.gc.ca/t1/wds/rest/getDataFromCubePidCoordAndLatestNPeriods";
const CACHE_MS = 6 * 3_600_000; // the figures change once a quarter

export type MarketFigure = {
  label: string;
  period: string; // "2026-07-01"
  value: number;
  previous: number | null;
  changePct: number | null; // change since the previous period, in percent
  tableUrl: string; // the Statistics Canada table, for a source link
};

let cache: { key: string; at: number; figures: MarketFigure[] } | null = null;

export async function getMarketFigures(series: WorkspaceConfig["marketFigures"]): Promise<MarketFigure[]> {
  if (series.length === 0) return [];
  const key = JSON.stringify(series);
  if (cache && cache.key === key && Date.now() - cache.at < CACHE_MS) return cache.figures;

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(series.map((s) => ({ productId: s.productId, coordinate: s.coordinate, latestN: 2 }))),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Statistics Canada answered ${res.status}`);
  const data = (await res.json()) as {
    status: string;
    object?: { productId?: number; coordinate?: string; vectorDataPoint?: { refPer: string; value: number | null }[] };
  }[];

  // The service does not answer in the order asked, so each answer is matched
  // to its series by table and coordinate.
  const figures: MarketFigure[] = [];
  series.forEach((s, i) => {
    const entry = data.find((d) => d.object?.productId === s.productId && d.object?.coordinate === s.coordinate);
    const points = (entry?.object?.vectorDataPoint ?? []).filter((p) => typeof p.value === "number");
    if (!entry || entry.status !== "SUCCESS" || points.length === 0) return;
    const latest = points[points.length - 1];
    const prev = points.length > 1 ? points[points.length - 2] : null;
    const value = latest.value as number;
    const previous = prev ? (prev.value as number) : null;
    const pid = String(series[i].productId);
    figures.push({
      label: series[i].label,
      period: latest.refPer,
      value,
      previous,
      changePct: previous ? Math.round(((value - previous) / previous) * 1000) / 10 : null,
      tableUrl: `https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=${pid}01`,
    });
  });
  cache = { key, at: Date.now(), figures };
  return figures;
}

// "July 2026"
export function periodLabel(period: string): string {
  const d = new Date(`${period}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? period : d.toLocaleDateString("en-CA", { month: "long", year: "numeric", timeZone: "UTC" });
}

// One plain sentence per figure, for the AI prompt.
export function figuresAsFacts(figures: MarketFigure[]): string[] {
  return figures.map(
    (f) =>
      `${f.label}: ${f.value} in ${periodLabel(f.period)} (2023 = 100)` +
      (f.changePct === null ? "" : `, ${f.changePct >= 0 ? "up" : "down"} ${Math.abs(f.changePct)}% from the quarter before`) +
      ". Source: Statistics Canada.",
  );
}

// For the AI prompt: the figures as facts, or none if Statistics Canada cannot
// be reached. The perspective is still written, just without figures.
export async function marketFactsOrNone(series: WorkspaceConfig["marketFigures"]): Promise<string[]> {
  try {
    return figuresAsFacts(await getMarketFigures(series));
  } catch (error) {
    console.warn("Statistics Canada figures unavailable:", error instanceof Error ? error.message : "unknown error");
    return [];
  }
}
