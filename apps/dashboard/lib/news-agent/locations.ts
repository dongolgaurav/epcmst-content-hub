// Where to look for news. Two countries, fixed in code. Each has a news
// edition for the search and place names used to put local stories first.
export type Location = { id: "canada" | "usa"; label: string; market: string; terms: string[] };

export const LOCATIONS: Location[] = [
  { id: "canada", label: "Canada", market: "en-CA", terms: ["Canada", "Canadian"] },
  { id: "usa", label: "USA", market: "en-US", terms: ["United States", "USA", "U.S."] },
];

export function findLocation(id: unknown): Location | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
