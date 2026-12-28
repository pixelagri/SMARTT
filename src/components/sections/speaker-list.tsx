import type { Language } from "@/lib/language"
import { Poster } from "@/components/shared/poster"
import { biographies } from "@/content/biographies"
import { speakers } from "@/content/speakers"

const ordered = [...speakers.filter((s) => s.poster), ...speakers.filter((s) => !s.poster)]

export function SpeakerList({ language }: { language: Language }) {
  return (
    <ul className="speaker-list">
      {ordered.map((speaker) => {
        const biography = biographies[speaker.name]?.[language]
        return (
          <li className={`speaker${speaker.poster ? "" : " speaker-brief"}`} key={speaker.name}>
            {speaker.poster && (
              <Poster
                image={`/images/speakers/${speaker.poster}`}
                title={`${language === "fr" ? "Affiche de" : "Poster of"} ${speaker.name}`}
                width={640}
                language={language}
              />
            )}
            <div className="speaker-details">
              <div className="speaker-heading">
                <h3>{speaker.name}</h3>
                {biography?.role && <p className="speaker-role">{biography.role}</p>}
                <p className="speaker-affiliation">
                  {typeof speaker.affiliation === "string"
                    ? speaker.affiliation
                    : speaker.affiliation[language]}
                </p>
              </div>
              {biography && (
                <>
                  <p className="speaker-biography">{biography.text}</p>
                  <ul
                    className="speaker-topics"
                    aria-label={language === "fr" ? "Spécialités" : "Specialities"}
                  >
                    {biography.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
