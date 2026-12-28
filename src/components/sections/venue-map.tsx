import { ArrowUpRight } from "lucide-react"

// Faculty name and postal address verified against the FST Marrakech contact page.
// A named-campus query avoids inventing an event room or a particular entrance.
const venueQuery = encodeURIComponent(
  "Faculté des Sciences et Techniques de Marrakech, Avenue Abdelkarim Elkhattabi, Marrakech, Maroc",
)
const venueMapUrl = `https://www.google.com/maps/search/?api=1&query=${venueQuery}`

export function VenueMap({ language }: { language: "fr" | "en" }) {
  const french = language === "fr"
  return (
    <div className="venue-map" aria-labelledby="venue-map-heading">
      <div className="venue-map-copy">
        <div>
          <h3 id="venue-map-heading">
            {french ? "Retrouvez-nous à la FSTG." : "Find us at FSTG."}
          </h3>
          <p>
            Avenue Abdelkarim Elkhattabi · Guéliz, Marrakech
            <br />
            {french ? "Université Cadi Ayyad" : "Cadi Ayyad University"}
          </p>
        </div>
        <a className="event-text-link" href={venueMapUrl} target="_blank" rel="noopener noreferrer">
          <span>{french ? "Ouvrir la carte" : "Open the map"}</span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <iframe
        title={
          french ? "Carte de situation de la FSTG Marrakech" : "Map of the FSTG Marrakech campus"
        }
        src={`https://maps.google.com/maps?q=${venueQuery}&z=15&output=embed&hl=${language}`}
        width="1280"
        height="360"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <p className="venue-map-note">
        {french
          ? "La salle et le point d’accueil seront communiqués avant l’événement."
          : "The room and welcome point will be announced before the event."}
      </p>
    </div>
  )
}
