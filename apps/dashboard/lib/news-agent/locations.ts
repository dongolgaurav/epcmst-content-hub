// Where to look for news. Two countries, fixed in code. Each has a news
// edition for the search, a few place names added to the search words, and a
// longer list of place names (provinces, states, big cities) used to tell
// whether a story is about that country at all.
export type Location = {
  id: "canada" | "usa";
  label: string;
  market: string;
  terms: string[]; // added to the search words
  matchTerms: string[]; // a story mentioning any of these counts as in the country
};

const CANADA_PLACES = [
  "Alberta", "British Columbia", "Saskatchewan", "Manitoba", "Ontario", "Quebec", "Québec",
  "New Brunswick", "Nova Scotia", "Prince Edward Island", "Newfoundland", "Labrador",
  "Yukon", "Northwest Territories", "Nunavut",
  "Calgary", "Edmonton", "Vancouver", "Victoria, B.C.", "Toronto", "Ottawa", "Montreal", "Montréal",
  "Winnipeg", "Regina", "Saskatoon", "Halifax", "Fort McMurray", "Red Deer", "Lethbridge",
];

const USA_PLACES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana",
  "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana",
  "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina",
  "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Wisconsin", "Wyoming",
];

export const LOCATIONS: Location[] = [
  { id: "canada", label: "Canada", market: "en-CA", terms: ["Canada", "Canadian"], matchTerms: ["Canada", "Canadian", ...CANADA_PLACES] },
  { id: "usa", label: "USA", market: "en-US", terms: ["United States", "USA", "U.S."], matchTerms: ["United States", "USA", "U.S.", "American", ...USA_PLACES] },
];

export function findLocation(id: unknown): Location | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
