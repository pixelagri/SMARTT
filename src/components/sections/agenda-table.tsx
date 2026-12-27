import type { ProgrammeDay } from "@/content/programme"

const headings = {
  fr: { time: "Horaire", session: "Session", speakers: "Intervenants" },
  en: { time: "Time", session: "Session", speakers: "Speakers" },
}

/** One day of the programme. Explicit roles keep table semantics when phones stack the cells. */
export function AgendaTable({ day, language }: { day: ProgrammeDay; language: "fr" | "en" }) {
  const t = headings[language]
  return (
    <table className="agenda-table" role="table" aria-label={day.date[language]}>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">
            {t.time}
          </th>
          <th role="columnheader" scope="col">
            {t.session}
          </th>
          <th role="columnheader" scope="col">
            {t.speakers}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {day.sessions.map((session) => (
          <tr
            key={`${session.time}-${session.title.fr}`}
            role="row"
            className={session.pause ? "agenda-pause" : undefined}
          >
            <td role="cell" className="agenda-time">
              {session.time}
            </td>
            <td
              role="cell"
              className="agenda-session"
              colSpan={session.speakers ? undefined : 2}
              lang={session.titleLang}
            >
              {session.title[language]}
            </td>
            {session.speakers && (
              <td role="cell" className="agenda-speakers">
                {session.speakers[language]}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
