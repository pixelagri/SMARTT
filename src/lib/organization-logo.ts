import type { Theme } from "./theme"

export const organizationWebsites = {
  "fst-marrakech": "https://www.fstg-marrakech.ac.ma/",
  uca: "https://www.uca.ma/",
  cnrs: "https://www.cnrs.fr/",
  "meteo-france": "https://meteofrance.fr/",
  cnes: "https://cnes.fr/",
  l3g: "https://ucarech.uca.ma/open-research/laboratoire.php?id=162",
} as const

export type Organization = keyof typeof organizationWebsites

/** Use the supplied artwork for each theme without recolouring institutional marks. */
export function organizationLogo(name: Organization, theme: Theme) {
  const format = name === "l3g" ? "webp" : "png"
  return `/images/organizations/${name}${theme === "dark" ? "-white" : ""}.${format}`
}
