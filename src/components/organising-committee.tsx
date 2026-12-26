import type { Language } from "@/App"
import "./organising-committee.css"

const affiliations = {
  fst: {
    fr: "Faculté des Sciences et Techniques · UCA, Marrakech",
    en: "Faculty of Sciences and Techniques · UCA, Marrakech",
  },
  meteo: {
    fr: "Météo-France / CNRS · France",
    en: "Météo-France / CNRS · France",
  },
  um6p: {
    fr: "IrrigSense / ABS · UM6P, Rabat",
    en: "IrrigSense / ABS · UM6P, Rabat",
  },
  ens: {
    fr: "École normale supérieure · UCA, Marrakech",
    en: "École normale supérieure · UCA, Marrakech",
  },
  acdi: {
    fr: "African Climate and Development Initiative (ACDI) · Université du Cap (UCT), Afrique du Sud",
    en: "African Climate and Development Initiative (ACDI) · University of Cape Town (UCT), South Africa",
  },
} as const

// Supplied by the organising team on 30 October 2026. Preserve name order/spelling.
// The first five names follow the order requested on 25 December 2026.
// Bouchra Bargam (with affiliation) was added on request on 26 December 2026.
const faculty = [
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

const doctoralResearchers = [
  "Amina Krissou",
  "Fatima Mijlad",
  "Hatim Bechri",
  "Houda Laghmame",
  "Inass Morchid",
  "Meriem Jebbouri",
  "Sara Boujaja",
  "Zerqtouni Ilyass",
] as const

export function OrganisingCommittee({ language }: { language: Language }) {
  const french = language === "fr"

  return (
    <div className="committee-groups committee-roster">
      <section aria-labelledby="committee-faculty-heading">
        <h4 id="committee-faculty-heading">
          {french ? "Professeurs et chercheurs" : "Professors and researchers"}
        </h4>
        <ul className="committee-member-list committee-faculty-list">
          {faculty.map((member) => (
            <li key={member.name}>
              <p className="committee-member-name">{member.name}</p>
              <p className="committee-member-affiliation">
                {affiliations[member.affiliation][language]}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="committee-doctoral-heading">
        <h4 id="committee-doctoral-heading">{french ? "Doctorants" : "Doctoral researchers"}</h4>
        <p className="committee-group-affiliation">
          {french ? "Laboratoire L3G · UCA, Marrakech" : "L3G Laboratory · UCA, Marrakech"}
        </p>
        <ul className="committee-member-list committee-doctoral-list">
          {doctoralResearchers.map((name) => (
            <li key={name}>
              <p className="committee-member-name">{name}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
