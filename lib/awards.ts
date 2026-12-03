// Shared by the awards form, the submit API and the results page.
export const AWARDS_YEAR = 2026;
// Form stops accepting entries after this moment (end of the day, UTC-5). Change it here.
export const AWARDS_CLOSES = "2026-12-31T04:59:59Z";
export const AWARDS_CLOSES_LABEL = "December 30th, 2026";

export type AwardQ = { key: string; code: string; label: string; hint?: string; required?: boolean };

export const AWARD_QUESTIONS: AwardQ[] = [
  { key: "soty", code: "SOTY", label: "Song of the Year", hint: "The song that you repeatedly rinsed this year, the one that moved you the most (release date can be from any year)", required: true },
  { key: "aoty", code: "AOTY", label: "Artist of the Year", required: true },
  { key: "voty", code: "VOTY", label: "Vocalist of the Year" },
  { key: "coty", code: "COTY", label: "Concert of the Year" },
  { key: "foty", code: "FOTY", label: "Festival of the Year" },
  { key: "fsoty", code: "FSOTY", label: "Festival Set of the Year" },
  { key: "moty", code: "MOTY", label: "Mix of the Year" },
  { key: "ndoty", code: "NDOTY", label: "New Discovery", hint: "This can be an artist, venue, vocalist, radio station, etc. You decide! Not limited to " + AWARDS_YEAR },
  { key: "tsoty", code: "TSOTY", label: "Throwback Song of the Year" },
];

// Red of the drop in the banner. Used only on the awards pages.
export const AWARDS_RED = "#d12626";
