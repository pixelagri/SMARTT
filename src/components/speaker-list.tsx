import { useRef, useState } from "react"
import { X } from "lucide-react"
import type { Language } from "@/App"
import "./speaker-list.css"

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
  const french = language === "fr"
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<(typeof speakers)[number]>()

  return (
    <>
      <ul className="speaker-list">
        {ordered.map((speaker) => (
          <li className="speaker" key={speaker.name}>
            {speaker.poster && (
              <button
                type="button"
                className="speaker-poster"
                aria-haspopup="dialog"
                aria-label={
                  french
                    ? `Agrandir l’affiche de ${speaker.name}`
                    : `Enlarge the poster of ${speaker.name}`
                }
                onClick={() => {
                  setOpen(speaker)
                  dialog.current?.showModal()
                }}
              >
                <img
                  src={`/images/speakers/${speaker.poster}.webp`}
                  alt=""
                  width="640"
                  height="800"
                  loading="lazy"
                  decoding="async"
                />
              </button>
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
      {/* Escape closes natively; a click outside the poster reaches the dialog itself. */}
      <dialog
        ref={dialog}
        className="poster-dialog"
        aria-label={open && (french ? `Affiche de ${open.name}` : `Poster of ${open.name}`)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onClose={() => setOpen(undefined)}
      >
        {open && (
          <img
            src={`/images/speakers/${open.poster}-large.webp`}
            alt={french ? `Affiche de ${open.name} (en anglais)` : `Poster of ${open.name}`}
            width="1440"
            height="1800"
          />
        )}
        <button
          type="button"
          className="poster-close"
          aria-label={french ? "Fermer l’affiche" : "Close the poster"}
          onClick={() => dialog.current?.close()}
        >
          <X size={22} aria-hidden="true" />
        </button>
      </dialog>
    </>
  )
}
