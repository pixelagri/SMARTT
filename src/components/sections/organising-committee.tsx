import type { Language } from "@/lib/language"
import "./organising-committee.css"
import { affiliations, doctoralResearchers, faculty } from "@/content/committee"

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
