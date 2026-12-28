import type { Language } from "@/lib/language"
import { Poster } from "@/components/shared/poster"
import { speakers } from "@/content/speakers"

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
