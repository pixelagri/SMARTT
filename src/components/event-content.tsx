import { memo } from "react"
import { useTheme } from "@/lib/theme"
import { organizationLogo } from "@/lib/organization-logo"
import { OrganizationLink } from "./organization-link"
import { OrganisingCommittee } from "./organising-committee"
import { Poster } from "./poster"
import { SpeakerList } from "./speaker-list"
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarPlus, ChevronDown, Download } from "lucide-react"
import TextBlockAnimation from "@/components/ui/text-block-animation"
import { AnimatedDisclosure } from "@/components/ui/animated-disclosure"
import { LiquidGlassButton } from "@/components/ui/apple-tahoe-liquid-glass-button"
import { LINKEDIN_URL, LINKTREE_URL } from "@/lib/event-details"
import { programme, marrakechDate } from "@/lib/programme"
import { AgendaTable } from "./agenda-table"
import { ApplicationBackground } from "./application-background"
import { InteractiveGrid } from "@/components/ui/interactive-grid"
import { SmarttFooter } from "./smartt-footer"
import { VenueMap } from "./venue-map"
import { SchoolPhoto } from "./school-photo"
import "./event-content.css"

type Language = "fr" | "en"

const copy = {
  fr: {
    schoolTitle: "Contexte et objectifs de l’école SMARTT-27",
    schoolParagraphs: [
      "Face aux changements climatiques, à la récurrence des sécheresses et à la pression croissante sur les ressources en eau, le développement de méthodes innovantes pour observer, comprendre et anticiper les dynamiques hydrologiques constitue un enjeu scientifique et opérationnel majeur. La télédétection spatiale offre aujourd’hui des possibilités considérables pour le suivi des composantes du cycle de l’eau, notamment la pluie, la neige, les cours d’eau, les réservoirs et les milieux naturels, à différentes échelles spatiales et temporelles.",
      "Les progrès récents des missions satellitaires, ainsi que le développement des méthodes de traitement d’images, de fusion multi-capteurs et d’intelligence artificielle, ouvrent de nouvelles perspectives pour l’estimation des variables hydrologiques et environnementales.",
      "Dans ce contexte, l’École thématique SMARTT 2027, organisée par la Faculté des Sciences et Techniques de l’Université Cadi Ayyad, en partenariat avec Météo-France, le CNES, le CNRS et l’AMUSS (Afro-Mediterranean Union for Science and Sustainability), vise à proposer une formation scientifique et technique de haut niveau, combinant apports théoriques, présentations d’experts internationaux et ateliers pratiques.",
      "L’objectif général de SMARTT 2027 est de renforcer les compétences en observation spatiale et en exploitation avancée des données satellitaires pour le suivi des ressources en eau et des systèmes environnementaux.",
    ],
    schoolLink: "Explorer le programme",
    facts: [
      {
        label: "Dates",
        value: "4–7 janvier 2027",
        note: "Participants : du 4 au 6 janvier. Le 7 janvier est réservé aux intervenants.",
      },
      { label: "Lieu", value: "FSTG Marrakech · Université Cadi Ayyad" },
      {
        label: "Candidatures",
        value: "Closes",
        note: "Date limite : 15 décembre 2026.",
      },
    ],
    programTitle: "Au programme",
    topicsSheet: "Fiche des thèmes de l’école SMARTT-27",
    programIntro:
      "Comprendre la mesure, traiter les données, puis les confronter aux questions de l’eau et de l’environnement.",
    themes: [
      {
        title: "Le regard des experts",
        body: "État de l’art, capteurs, physique de la mesure, méthodes et retours d’expérience.",
        detail: "Comprendre les fondements",
      },
      {
        title: "Les observations spatiales",
        body: "Observations radar (SAR), optiques, thermiques et hyperspectrales, ainsi qu’altimétrie satellitaire. Sentinel-1, Sentinel-2, Landsat, MTG et SWOT.",
        detail: "Lire les observations",
      },
      {
        title: "Les méthodes",
        body: "Classification, segmentation, fusion de données, assimilation, séries temporelles et apprentissage automatique.",
        detail: "Faire parler les données",
      },
      {
        title: "Les applications",
        body: "Suivi de la neige et des zones d’eau, hydrologie et biodiversité. Des bassins versants aux massifs de montagne.",
        detail: "Relier science et territoires",
      },
    ],
    workshopsTitle: "Apprendre en pratiquant.",
    workshops: [
      {
        title: "Prendre en main les données",
        body: "Accès aux données et aux produits via Data Terra, GEODES, Hydroweb, Copernicus et ASF. Configuration des comptes et de l’environnement Python pour les notebooks.",
      },
      {
        title: "Construire une chaîne de traitement",
        body: "Préparer, traiter et combiner les observations de Sentinel-1, Sentinel-2, SWOT et MTG à l’échelle d’un bassin versant ou d’un massif.",
      },
      {
        title: "Explorer des cas d’usage",
        body: "Détecter la neige, suivre les zones d’eau et leur évolution, croiser les observations et explorer la modélisation hydrologique et écologique.",
      },
    ],
    agendaTitle: "Le programme SMARTT27",
    agendaStatus:
      "Programme préliminaire au 25 décembre 2026, susceptible de modifications. Les horaires sont indiqués en heure locale de Marrakech.",
    programmePdf: "Télécharger le programme (PDF)",
    programmeCalendar: "Ajouter à mon agenda",
    speakersTitle: "Intervenants",
    moments: [
      {
        image: "/images/meet-the-experts",
        title: "Rencontrer les experts",
        body: "Rencontres et échanges avec les intervenants du CNES, de Météo-France, de l’INRAE, du CESBIO et d’autres organismes.",
        sheet: "Affiche « Rencontrer les experts »",
      },
      {
        image: "/images/poster-session",
        title: "Session posters",
        body: "Découvrez les travaux de recherche des participants et rencontrez leurs auteurs pendant les pauses café.",
        sheet: "Affiche « Session posters »",
      },
    ],
    speakersIntro: "Des échanges entre observation spatiale, hydrologie, neige et mathématiques.",
    practicalTitle: "Préparer\nsa venue.",
    practicalIntro:
      "L’école s’adresse aux étudiantes et étudiants de master 2 et du cycle ingénieur, aux doctorants, aux chercheurs et aux gestionnaires des ressources en eau.",
    practicalPending:
      "Informations pratiques en cours de préparation. La salle, l’accès, l’hébergement et les consignes d’installation seront publiés ici.",
    location: "FSTG Marrakech",
    locationLabel: "Lieu",
    locationNote: "Université Cadi Ayyad · Marrakech, Maroc. La salle sera précisée.",
    year: "4–7 janvier 2027",
    dateLabel: "Dates",
    dateNote:
      "Participants : du lundi 4 janvier (accueil dès 13 h) au mercredi 6 janvier (clôture de 18 h à 18 h 30), en présentiel. Jeudi 7 janvier : réservé aux intervenants.",
    faqs: [
      {
        question: "À qui s’adresse l’école ?",
        answer:
          "Aux étudiantes et étudiants de master 2 et du cycle ingénieur, aux doctorants, aux chercheurs et aux gestionnaires qui souhaitent développer leurs compétences en télédétection et en suivi des ressources en eau.",
      },
      {
        question: "Peut-on encore candidater ?",
        answer:
          "Non, les candidatures sont closes. La date limite était fixée au 15 décembre 2026.",
      },
      {
        question: "Faut-il apporter un ordinateur ?",
        answer:
          "Oui. Un ordinateur portable est nécessaire pour les ateliers. Les consignes d’installation et les accès aux données restent à préciser.",
      },
      {
        question: "La participation est-elle gratuite ?",
        answer:
          "Oui, la participation à l’école est gratuite. Les candidatures sont désormais closes.",
      },
      {
        question: "Quelles sont les possibilités d’hébergement et de prise en charge ?",
        answer:
          "Les possibilités d’hébergement et de prise en charge seront précisées par l’organisation. La gratuité de la participation ne signifie pas que l’hébergement ou le voyage sont pris en charge.",
      },
      {
        question: "Où se déroulera l’école ?",
        answer:
          "L’école se tiendra en présentiel à la Faculté des Sciences et Techniques de Marrakech (FSTG), Université Cadi Ayyad. La salle et les indications d’accès seront communiquées ultérieurement.",
      },
    ],
    committee: "Comité d’organisation",
    applicationTitle: "Candidatures\ncloses.",
    applicationBody:
      "Les candidatures à SMARTT-27 sont closes depuis le 15 décembre 2026. Merci à toutes les personnes qui ont candidaté.",
    applicationStatus: "Retrouvez le programme sur cette page et suivez l’actualité sur LinkedIn.",
    applicationLink: "Consulter le programme",
    linkedin: "Suivre sur LinkedIn",
    linktreeTitle: "Tous les liens utiles",
    linktreeBody: "Scannez le QR code ou ouvrez la page Linktree de l’école.",
    newTab: " (nouvel onglet)",
    organizer: "Organisation",
    collaboration: "En collaboration avec",
  },
  en: {
    schoolTitle: "Context and objectives of the SMARTT-27 thematic school",
    schoolParagraphs: [
      "In the face of climate change, recurring droughts and increasing pressure on water resources, developing innovative methods to observe, understand and anticipate hydrological dynamics is a major scientific and operational challenge. Satellite remote sensing now offers considerable opportunities to monitor components of the water cycle, including rainfall, snow, rivers, reservoirs and natural environments, at different spatial and temporal scales.",
      "Recent advances in satellite missions, together with developments in image processing, multi-sensor fusion and artificial intelligence, are opening up new possibilities for estimating hydrological and environmental variables.",
      "Against this backdrop, the SMARTT 2027 thematic school, organised by the Faculty of Sciences and Techniques at Cadi Ayyad University in partnership with Météo-France, CNES, CNRS and AMUSS (Afro-Mediterranean Union for Science and Sustainability), aims to provide advanced scientific and technical training that combines theoretical foundations, presentations by international experts and practical workshops.",
      "The overall objective of SMARTT 2027 is to strengthen skills in satellite observation and the advanced use of satellite data to monitor water resources and environmental systems.",
    ],
    schoolLink: "Explore the programme",
    facts: [
      {
        label: "Dates",
        value: "4–7 January 2027",
        note: "Participants: 4–6 January. 7 January is for speakers only.",
      },
      { label: "Venue", value: "FSTG Marrakech · Cadi Ayyad University" },
      {
        label: "Applications",
        value: "Closed",
        note: "Deadline: 15 December 2026.",
      },
    ],
    programTitle: "Programme",
    topicsSheet: "What the SMARTT-27 school covers",
    programIntro:
      "Understand the measurements, process the data, then connect them to questions about water and the environment.",
    themes: [
      {
        title: "Expert perspectives",
        body: "State of the art, sensors, measurement physics, methods and lessons from practice.",
        detail: "Understand the foundations",
      },
      {
        title: "Satellite observations",
        body: "Radar (SAR), optical, thermal and hyperspectral observations, alongside satellite altimetry. Sentinel-1, Sentinel-2, Landsat, MTG and SWOT.",
        detail: "Read the observations",
      },
      {
        title: "Methods",
        body: "Classification, segmentation, data fusion, assimilation, time series and machine learning.",
        detail: "Make sense of the data",
      },
      {
        title: "Applications",
        body: "Monitoring snow and water bodies, hydrology and biodiversity. From river basins to mountain ranges.",
        detail: "Connect science and place",
      },
    ],
    workshopsTitle: "Learn by doing.",
    workshops: [
      {
        title: "Get to know the data",
        body: "Access data and products through Data Terra, GEODES, Hydroweb, Copernicus and ASF. Set up accounts, Python and notebooks.",
      },
      {
        title: "Build a processing workflow",
        body: "Prepare, process and combine observations from Sentinel-1, Sentinel-2, SWOT and MTG for a river basin or mountain range.",
      },
      {
        title: "Explore real applications",
        body: "Detect snow, track changes in water bodies, combine observations and explore hydrological and ecological modelling.",
      },
    ],
    agendaTitle: "The SMARTT27 programme",
    agendaStatus:
      "Preliminary programme as of 25 December 2026, subject to change. All times are local to Marrakech.",
    programmePdf: "Download the programme (PDF)",
    programmeCalendar: "Add to my calendar",
    speakersTitle: "Speakers",
    moments: [
      {
        image: "/images/meet-the-experts",
        title: "Meet the experts",
        body: "Meeting and networking with the speakers from CNES, Météo-France, INRAE, CESBIO and more.",
        sheet: "“Meet the experts” poster",
      },
      {
        image: "/images/poster-session",
        title: "Poster session",
        body: "Discover participants’ research and meet its authors during the coffee breaks.",
        sheet: "“Poster session” poster",
      },
    ],
    speakersIntro:
      "A conversation across satellite observation, hydrology, snow science and mathematics.",
    practicalTitle: "Plan\nyour visit.",
    practicalIntro:
      "The school is intended for second-year master’s students, engineering students, doctoral students, researchers and water resource managers.",
    practicalPending:
      "Practical information is being prepared. The room, access, accommodation and software setup instructions will be published here.",
    location: "FSTG Marrakech",
    locationLabel: "Venue",
    locationNote: "Cadi Ayyad University · Marrakech, Morocco. The room will be announced.",
    year: "4–7 January 2027",
    dateLabel: "Dates",
    dateNote:
      "Participants: Monday 4 January (welcome from 13:00) to Wednesday 6 January (closing session 18:00–18:30), in person. Thursday 7 January: speakers only.",
    faqs: [
      {
        question: "Who is the school for?",
        answer:
          "Second-year master’s students, engineering students, doctoral students, researchers and managers who want to develop skills in remote sensing and water resource monitoring.",
      },
      {
        question: "Can I still apply?",
        answer: "No, applications are closed. The deadline was 15 December 2026.",
      },
      {
        question: "Do I need to bring a laptop?",
        answer:
          "Yes. A laptop is required for the practical workshops. Software setup instructions and data access details are still to be confirmed.",
      },
      {
        question: "Is participation free?",
        answer: "Yes, participation in the school is free. Applications are now closed.",
      },
      {
        question: "What accommodation and financial support are available?",
        answer:
          "The organisers will provide details of accommodation and financial support. Free participation does not mean that accommodation or travel costs are covered.",
      },
      {
        question: "Where will the school take place?",
        answer:
          "The school will take place in person at the Faculty of Sciences and Techniques of Marrakech (FSTG), Cadi Ayyad University. The room and directions will be announced later.",
      },
    ],
    committee: "Organising committee",
    applicationTitle: "Applications\nclosed.",
    applicationBody:
      "Applications for SMARTT-27 closed on 15 December 2026. Thank you to everyone who applied.",
    applicationStatus: "Explore the programme on this page and follow the latest news on LinkedIn.",
    applicationLink: "View the programme",
    linkedin: "Follow on LinkedIn",
    linktreeTitle: "All useful links",
    linktreeBody: "Scan the QR code or open the school’s Linktree page.",
    newTab: " (new tab)",
    organizer: "Organised by",
    collaboration: "In collaboration with",
  },
} as const

const institutions = [
  {
    image: "fst-marrakech",
    name: "Faculté des Sciences et Techniques de Marrakech",
    group: "organizer",
  },
  { image: "uca", name: "Université Cadi Ayyad", group: "organizer" },
  { image: "meteo-france", name: "Météo-France", group: "collaboration" },
  { image: "cnes", name: "CNES — Centre national d’études spatiales", group: "collaboration" },
  {
    image: "cnrs",
    name: "CNRS — Centre national de la recherche scientifique",
    group: "collaboration",
  },
  {
    image: "amuss",
    name: "AMUSS — Afro-Mediterranean Union for Science and Sustainability",
    group: "collaboration",
  },
] as const
function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, index) => (
    <span key={line}>
      {index > 0 && <br />}
      {line}
    </span>
  ))
}

export const EventContent = memo(function EventContent({
  language,
  onReturnToLandscape,
  photoBanner = false,
}: {
  language: Language
  onReturnToLandscape: () => void
  photoBanner?: boolean
}) {
  const t = copy[language]
  const { theme } = useTheme()
  // During the school, today's panel is already open.
  const today = marrakechDate()

  return (
    <>
      <TextBlockAnimation
        className="event-content"
        selector="h2, h3, h4, p:not(.venue-map-note), .programme-theme-heading > span, dt, dd > span, dd > small, .faq-question, .agenda-date, .agenda-title, .event-text-link > span, .application-form-label"
      >
        <InteractiveGrid className="event-reading-grid" cellSize={48} />
        <section
          className="event-section school-section"
          id="ecole"
          aria-labelledby="school-heading"
        >
          <div className={`school-title-reveal${photoBanner ? " school-photo-banner" : ""}`}>
            {photoBanner && <SchoolPhoto />}
            <h2 id="school-heading">
              <Lines text={t.schoolTitle} />
            </h2>
          </div>
          <dl className="school-facts">
            {t.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <span>{fact.value}</span>
                  {"note" in fact && <small>{fact.note}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="school-body-grid">
            <div className="school-introduction">
              {t.schoolParagraphs.slice(0, 2).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="school-supporting">
              <div className="school-summary">
                {t.schoolParagraphs.slice(2).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <a className="event-text-link" href="#programme">
                <span>{t.schoolLink}</span>
                <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section
          className="event-section programme-section"
          id="programme"
          aria-labelledby="programme-heading"
        >
          <div className="programme-introduction">
            <div>
              <h2 id="programme-heading">
                <Lines text={t.programTitle} />
              </h2>
            </div>
            <div className="programme-summary">
              <p>{t.programIntro}</p>
            </div>
          </div>
          <div className="programme-topics">
            <div className="programme-sheet">
              <Poster
                image="/images/school-topics"
                title={t.topicsSheet}
                width={960}
                language={language}
              />
            </div>
            <div className="programme-themes">
              {t.themes.map((theme) => (
                <article className="programme-theme" key={theme.title}>
                  <div className="programme-theme-heading">
                    <h3>{theme.title}</h3>
                    <span>{theme.detail}</span>
                  </div>
                  <p>{theme.body}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="workshops">
            <h3>{t.workshopsTitle}</h3>
            <div className="workshop-list">
              {t.workshops.map((workshop) => (
                <article key={workshop.title}>
                  <h4>{workshop.title}</h4>
                  <p>{workshop.body}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="programme-agenda">
            <h3>{t.agendaTitle}</h3>
            <p className="agenda-status">{t.agendaStatus}</p>
            <div className="agenda-actions">
              <a
                className="event-text-link"
                href={`/programme/smartt-27-programme-${language}.pdf`}
                download
              >
                <span>{t.programmePdf}</span>
                <Download size={17} aria-hidden="true" />
              </a>
              <a className="event-text-link" href={`/programme/smartt-27-${language}.ics`} download>
                <span>{t.programmeCalendar}</span>
                <CalendarPlus size={17} aria-hidden="true" />
              </a>
            </div>
            <div className="agenda-days">
              {programme.map((day) => (
                <AnimatedDisclosure
                  className="agenda-day"
                  key={day.date.fr}
                  defaultOpen={day.isoDate === today}
                  summaryClassName="agenda-toggle"
                  summary={
                    <>
                      <span className="agenda-date">{day.date[language]}</span>
                      <span className="agenda-title">{day.title[language]}</span>
                      <ChevronDown size={20} aria-hidden="true" />
                    </>
                  }
                >
                  <div className="agenda-description">
                    <p className="agenda-hours">{day.hours[language]}</p>
                    <AgendaTable day={day} language={language} />
                  </div>
                </AnimatedDisclosure>
              ))}
            </div>
          </div>
        </section>

        <section
          className="event-section speakers-section"
          id="intervenants"
          aria-labelledby="speakers-heading"
        >
          <div className="speakers-introduction">
            <div>
              <h2 id="speakers-heading">
                <Lines text={t.speakersTitle} />
              </h2>
            </div>
            <div>
              <div className="speakers-summary">
                <p>{t.speakersIntro}</p>
              </div>
            </div>
          </div>
          <SpeakerList language={language} />
          <div className="school-moments">
            {t.moments.map((moment) => (
              <article className="school-moment" key={moment.image}>
                <div>
                  <Poster
                    image={moment.image}
                    title={moment.sheet}
                    width={960}
                    language={language}
                  />
                </div>
                <div>
                  <h3>{moment.title}</h3>
                  <p>{moment.body}</p>
                </div>
              </article>
            ))}
          </div>
          <section className="committee-section" id="comite" aria-labelledby="committee-heading">
            <h3 id="committee-heading">{t.committee}</h3>
            <OrganisingCommittee language={language} />
          </section>
        </section>

        <section
          className="event-section practical-section"
          id="infos"
          aria-labelledby="practical-heading"
        >
          <div className="practical-introduction">
            <div>
              <h2 id="practical-heading">
                <Lines text={t.practicalTitle} />
              </h2>
            </div>
            <div className="practical-summary">
              <p>{t.practicalIntro}</p>
            </div>
            <p className="practical-pending">{t.practicalPending}</p>
            <dl className="practical-facts">
              <div>
                <dt>{t.locationLabel}</dt>
                <dd>
                  <span>{t.location}</span>
                  <small>{t.locationNote}</small>
                </dd>
              </div>
              <div>
                <dt>{t.dateLabel}</dt>
                <dd>
                  <span>{t.year}</span>
                  <small>{t.dateNote}</small>
                </dd>
              </div>
            </dl>
          </div>
          <div className="practical-questions">
            {t.faqs.map((faq) => (
              <AnimatedDisclosure
                key={faq.question}
                summaryClassName="faq-toggle"
                summary={
                  <>
                    <span className="faq-question">{faq.question}</span>
                    <ChevronDown size={19} aria-hidden="true" />
                  </>
                }
              >
                <p>{faq.answer}</p>
              </AnimatedDisclosure>
            ))}
          </div>
          <VenueMap language={language} />
        </section>

        <section
          className="application-section"
          id="candidature"
          aria-labelledby="application-heading"
        >
          <ApplicationBackground />
          <div className="application-inner">
            <div>
              <h2 id="application-heading">
                <Lines text={t.applicationTitle} />
              </h2>
            </div>
            <div className="application-copy">
              <div className="application-summary">
                <p>{t.applicationBody}</p>
              </div>
              <p className="application-status">{t.applicationStatus}</p>
              <LiquidGlassButton asChild appearance="light" material="regular" interactive>
                <a className="application-form-link" href="#programme">
                  <span className="application-form-label">{t.applicationLink}</span>
                  <span className="application-form-arrow" aria-hidden="true">
                    <ArrowUp size={22} strokeWidth={1.8} />
                  </span>
                </a>
              </LiquidGlassButton>
              <a
                className="event-text-link application-linkedin"
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{t.linkedin}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
                <span className="sr-only">{t.newTab}</span>
              </a>
            </div>
            <div className="application-linktree">
              <img
                src="/images/linktree-qr.svg"
                alt="QR code : linktr.ee/smartt.fst"
                width="148"
                height="148"
                loading="lazy"
              />
              <div>
                <h3>{t.linktreeTitle}</h3>
                <p>{t.linktreeBody}</p>
                <a
                  className="event-text-link"
                  href={LINKTREE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>linktr.ee/smartt.fst</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="event-footer">
          <div className="footer-institutions">
            <div className="institution-group">
              <p>{t.organizer}</p>
              <div>
                {institutions
                  .filter((institution) => institution.group === "organizer")
                  .map((institution) => (
                    <OrganizationLink
                      key={institution.image}
                      organization={institution.image}
                      language={language}
                    >
                      <img
                        src={organizationLogo(institution.image, theme)}
                        alt={institution.name}
                        width="220"
                        height="100"
                        loading="lazy"
                      />
                    </OrganizationLink>
                  ))}
              </div>
            </div>
            <div className="institution-group institution-collaborators">
              <p>{t.collaboration}</p>
              <div>
                {institutions
                  .filter((institution) => institution.group === "collaboration")
                  .map((institution) => (
                    <OrganizationLink
                      key={institution.image}
                      organization={institution.image}
                      language={language}
                    >
                      <img
                        src={organizationLogo(institution.image, theme)}
                        alt={institution.name}
                        width="220"
                        height="100"
                        loading="lazy"
                      />
                    </OrganizationLink>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </TextBlockAnimation>
      <SmarttFooter theme={theme} language={language} onReturnToLandscape={onReturnToLandscape} />
    </>
  )
})
