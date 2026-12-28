export type Language = "fr" | "en"

/** English is the default since 28 December 2026; French lives at ?lang=fr. */
export const languageFromUrl = (): Language =>
  new URLSearchParams(window.location.search).get("lang") === "fr" ? "fr" : "en"
