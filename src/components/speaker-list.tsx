import type { Language } from "@/App"
import { Poster } from "./poster"

// Everyone named in the "Intervenants" column of the 25 December 2026 programme,
// alphabetical by family name. Posters were supplied on
// 27 December 2026; people without one follow as text.
const speakers: {
  name: string
  poster?: string
  affiliation: string | { fr: string; en: string }
}[] = [
  {
    name: "Abdelghani Boudhar",
    affiliation: "FSTG · UCA, Marrakech",
  },
  {
    name: "Roberto Colombo",
    poster: "roberto-colombo",
    affiliation: { fr: "Université de Milano-Bicocca", en: "University of Milano-Bicocca" },
  },
  {
    name: "Guillaume Eynard-Bontemps",
    poster: "guillaume-eynard-bontemps",
    affiliation: "CNES · Toulouse",
  },
  {
    name: "Laurent Ferro-Famil",
    poster: "laurent-ferro-famil",
    affiliation: "ISAE-SUPAERO & CESBIO, Toulouse, France",
  },
  {
    name: "Roger Fjørtoft",
    poster: "roger-fjortoft",
    affiliation: "CNES · Toulouse",
  },
  {
    name: "Abdessamad Hadri",
    poster: "abdessamad-hadri",
    affiliation: "UM6P-IWRI",
  },
  {
    name: "Lahoucine Hanich",
    affiliation: "FSTG · UCA, Marrakech",
  },
  {
    name: "Jean-Baptiste Hernandez",
    poster: "jean-baptiste-hernandez",
    affiliation: "Météo-France · CMS Lannion",
  },
  {
    name: "Guillaume James",
    poster: "guillaume-james",
    affiliation: "LJK · Grenoble",
  },
  {
    name: "Fatima Karbou",
    poster: "fatima-karbou",
    affiliation: "CNRM/CEN · Météo-France/CNRS · Grenoble",
  },
  {
    name: "Rachida Lyazidi",
    poster: "rachida-lyazidi",
    // Wording supplied on 27 December 2026, identical in both languages.
    affiliation: "PhD, Chief Engineer, DRPE, Ministry of Equipment, Water and Forests",
  },
  {
    name: "Hind Oubanas",
    poster: "hind-oubanas",
    affiliation: "INRAE, G-EAU · Montpellier",
  },
  {
    name: "Adina Racoviteanu",
    poster: "adina-racoviteanu",
    affiliation: "Institut de Recherche pour le Développement (IRD), France",
  },
  {
    name: "Claudia Ravasio",
    poster: "claudia-ravasio",
    affiliation: { fr: "Université de Milano-Bicocca", en: "University of Milano-Bicocca" },
  },
]

const ordered = [...speakers.filter((s) => s.poster), ...speakers.filter((s) => !s.poster)]

export function SpeakerList({ language }: { language: Language }) {
  return (
    <ul className="speaker-list">
      {ordered.map((speaker) => (
        <li className="speaker" key={speaker.name}>
          {speaker.poster && (
            <Poster
              image={`/images/speakers/${speaker.poster}`}
              title={`${language === "fr" ? "Affiche de" : "Poster of"} ${speaker.name}`}
              width={640}
              language={language}
            />
          )}
          <h3>{speaker.name}</h3>
          <p className="speaker-affiliation">
            {typeof speaker.affiliation === "string"
              ? speaker.affiliation
              : speaker.affiliation[language]}
          </p>
        </li>
      ))}
    </ul>
  )
}
