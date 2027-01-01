export const affiliations = {
  fst: {
    fr: "Faculté des Sciences et Techniques · UCA, Marrakech",
    en: "Faculty of Sciences and Techniques · UCA, Marrakech",
  },
  meteo: {
    fr: "Météo-France / CNRS · France",
    en: "Météo-France / CNRS · France",
  },
  um6p: {
    fr: "IrrigSense / UM6P LaunchPad - ABS · UM6P, Rabat",
    en: "IrrigSense / UM6P LaunchPad - ABS · UM6P, Rabat",
  },
  ens: {
    fr: "École normale supérieure · UCA, Marrakech",
    en: "École normale supérieure · UCA, Marrakech",
  },
  acdi: {
    fr: "ACDI, University of Cape Town (UCT), South Africa",
    en: "ACDI, University of Cape Town (UCT), South Africa",
  },
} as const

// Supplied by the organising team on 30 October 2026. Preserve name order/spelling.
// The first five names follow the order requested on 25 December 2026.
// Bouchra Bargam (with affiliation) was added on request on 26 December 2026.
export const faculty = [
  { name: "Abdelghani Boudhar", affiliation: "fst" },
  { name: "Lahoucine Hanich", affiliation: "fst" },
  { name: "Fatima Karbou", affiliation: "meteo" },
  { name: "Nadia Rhoujjati", affiliation: "fst" },
  { name: "Haytam El Youssfi", affiliation: "um6p" },
  { name: "Ali Rhoujjati", affiliation: "fst" },
  { name: "Anas CHARBAOUI", affiliation: "fst" },
  { name: "Bouchra Bargam", affiliation: "acdi" },
  { name: "Chakir Adnane", affiliation: "fst" },
  { name: "Hassan Ibouh", affiliation: "fst" },
  { name: "Jalal Moustadraf", affiliation: "fst" },
  { name: "Meriem Lghoul", affiliation: "ens" },
  { name: "Mohamed Elmehdi Saidi", affiliation: "fst" },
  { name: "Nifa Karima", affiliation: "fst" },
] as const

export const doctoralResearchers = [
  "Amina Krissou",
  "Fatima Mijlad",
  "Hatim Bechri",
  "Houda Laghmame",
  "Inass Morchid",
  "Meriem Jebbouri",
  "Sara Boujaja",
  "Zerqtouni Ilyass",
] as const
