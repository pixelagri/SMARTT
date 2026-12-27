import type { Theme } from "./theme"

export const organizationWebsites = {
  "fst-marrakech": "https://www.fstg-marrakech.ac.ma/",
  uca: "https://www.uca.ma/",
  cnrs: "https://www.cnrs.fr/",
  "meteo-france": "https://meteofrance.fr/",
  cnes: "https://cnes.fr/",
  // No official website supplied or found; the mark is shown without a link.
  amuss: null,
} as const

export type Organization = keyof typeof organizationWebsites

/** Use the supplied artwork for each theme without recolouring institutional marks. */
export function organizationLogo(name: Organization, theme: Theme) {
  return `/images/organizations/${name}${theme === "dark" ? "-white" : ""}.png`
}
