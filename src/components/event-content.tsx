import { memo } from "react"
import { useTheme } from "@/lib/theme"
import { organizationLogo } from "@/lib/organization-logo"
import { OrganizationLink } from "./organization-link"
import { OrganisingCommittee } from "./organising-committee"
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react"
import TextBlockAnimation from "@/components/ui/text-block-animation"
import { AnimatedDisclosure } from "@/components/ui/animated-disclosure"
import { LiquidGlassButton } from "@/components/ui/apple-tahoe-liquid-glass-button"
import { APPLICATION_URL } from "@/lib/event-details"
import { ApplicationBackground } from "./application-background"
import { InteractiveGrid } from "@/components/ui/interactive-grid"
import { SmarttFooter } from "./smartt-footer"
import { VenueMap } from "./venue-map"
import { SchoolPhoto } from "./school-photo"
import "./event-content.css"

type Language = "fr" | "en"

// Alphabetical by family name; all participation remains provisional.
const speakers = [
  {
    name: "Abdelghani Boudhar",
    affiliation: "UCA · Marrakech",
    fr: "Télédétection et suivi des ressources en eau",
    en: "Remote sensing and water resource monitoring",
  },
  {
    name: "Philippe Choler",
    affiliation: "LECA · Grenoble",
    fr: "Écologie alpine",
    en: "Alpine ecology",
  },
  {
    name: "Roberto Colombo",
    affiliation: "Remote Sensing of Environmental Dynamics Laboratory · University of Milan",
    fr: "Télédétection et environnement",
    en: "Remote sensing and the environment",
  },
  {
    name: "Guillaume Eynard-Bontemps",
    affiliation: "CNES · Toulouse",
    fr: "Produits neige, prétraitement et visualisation",
    en: "Snow products, preprocessing and visualisation",
  },
  {
    name: "Laurent Ferro-Famil",
    affiliation: "CESBIO · Toulouse",
    fr: "Imagerie SAR",
    en: "SAR imaging",
  },
  {
    name: "Roger Fjørtoft",
    affiliation: "CNES · Toulouse",
    fr: "Produits SWOT et physique de la mesure",
    en: "SWOT products and measurement physics",
  },
  {
    name: "Jean-Baptiste Hernandez",
    affiliation: "Météo-France · CMS Lannion",
    fr: "Observations et produits Meteosat Third Generation",
    en: "Meteosat Third Generation observations and products",
  },
  {
    name: "Guillaume James",
    affiliation: "LJK · Grenoble",
    fr: "Classification et segmentation d’images satellitaires",
    en: "Satellite image classification and segmentation",
  },
  {
    name: "Fatima Karbou",
    affiliation: "CNRM/CEN · Météo-France/CNRS · Grenoble",
    fr: "Télédétection SAR et applications nivo-hydrologiques",
    en: "SAR remote sensing and snow hydrology",
  },
  {
    name: "Adrien Mauss",
    affiliation: "Météo-France · CMS Lannion",
    fr: "Produits MTG et prétraitement des images SAR",
    en: "MTG products and SAR image preprocessing",
  },
  {
    name: "Hind Oubanas",
    affiliation: "G-EAU · Montpellier",
    fr: "Mission SWOT : algorithmes et science",
    en: "The SWOT mission: algorithms and science",
  },
  {
    name: "Adina Racoviteanu",
    affiliation: "IGE · Grenoble",
    fr: "Télédétection et glaciologie",
    en: "Remote sensing and glaciology",
  },
  {
    name: "Claudia Ravasio",
    affiliation: "Remote Sensing of Environmental Dynamics Laboratory · University of Milan",
    fr: "Télédétection et hydrologie nivale",
    en: "Remote sensing and snow hydrology",
  },
  {
    name: "Mohamed El Mehdi Saidi",
    affiliation: "UCA · Marrakech",
    fr: "Hydrologie de surface",
    en: "Surface hydrology",
  },
] as const

const copy = {
  fr: {
    schoolTitle: "Contexte et objectifs de l’école SMARTT-27",
    schoolParagraphs: [
      "Face aux changements climatiques, à la récurrence des sécheresses et à la pression croissante sur les ressources en eau, le développement de méthodes innovantes pour observer, comprendre et anticiper les dynamiques hydrologiques constitue un enjeu scientifique et opérationnel majeur. La télédétection spatiale offre aujourd’hui des possibilités considérables pour le suivi des composantes du cycle de l’eau, notamment la pluie, la neige, les cours d’eau, les réservoirs et les milieux naturels, à différentes échelles spatiales et temporelles.",
      "Les progrès récents des missions satellitaires, ainsi que le développement des méthodes de traitement d’images, de fusion multi-capteurs et d’intelligence artificielle, ouvrent de nouvelles perspectives pour l’estimation des variables hydrologiques et environnementales.",
      "Dans ce contexte, l’École thématique SMARTT 2027, organisée par la Faculté des Sciences et Techniques de l’Université Cadi Ayyad, en partenariat avec Météo-France et le CNES, vise à proposer une formation scientifique et technique de haut niveau, combinant apports théoriques, présentations d’experts internationaux et ateliers pratiques.",
      "L’objectif général de SMARTT 2027 est de renforcer les compétences en observation spatiale et en exploitation avancée des données satellitaires pour le suivi des ressources en eau et des systèmes environnementaux.",
    ],
    schoolLink: "Explorer le programme",
    facts: [
      { label: "Dates", value: "4–7 janvier 2027" },
      { label: "Lieu", value: "FSTG Marrakech · Université Cadi Ayyad" },
      { label: "Candidatures jusqu’au", value: "15 décembre 2026" },
    ],
    programTitle: "Au programme",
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
    agendaTitle: "Quatre jours pour approfondir.",
    agendaStatus:
      "Programme préliminaire. Le détail des interventions et l’attribution des ateliers seront précisés. Les horaires sont indiqués en heure locale de Marrakech.",
    agenda: [
      {
        date: "Lundi 4 janvier 2027",
        hours: "14 h–18 h · Accueil dès 13 h",
        title: "Introduction et observations",
        body: "Accueil des participants, ouverture de l’école et enjeux de la gestion de l’eau. Présentation des missions satellitaires et des portails de données, démonstrations, puis vérification des accès, des comptes et de l’environnement Python.",
      },
      {
        date: "Mardi 5 janvier 2027",
        hours: "9 h–18 h",
        title: "De la mesure à la variable physique",
        body: "Présentations et démonstrations sur les observations SAR, optiques et hyperspectrales, ainsi que sur les produits SWOT et MTG. L’après-midi est consacré à l’accès aux données, à leur préparation et au partage des premiers résultats.",
      },
      {
        date: "Mercredi 6 janvier 2027",
        hours: "9 h–18 h",
        title: "Méthodes et cas d’usage",
        body: "Détection de la neige et des zones d’eau, segmentation, fusion d’observations et démélange spectral. Applications à l’hydrologie, à la biodiversité et à la modélisation, avec des approches d’apprentissage automatique et des ateliers pratiques.",
      },
      {
        date: "Jeudi 7 janvier 2027",
        hours: "9 h–13 h",
        title: "Ateliers, restitutions et perspectives",
        body: "Poursuite des ateliers, échanges sur la pérennisation des outils et présentation des résultats. La matinée se termine par une discussion sur les perspectives et la clôture de l’école.",
      },
    ],
    speakersTitle: "Intervenants",
    speakersIntro:
      "Des échanges entre observation spatiale, hydrologie, mathématiques et écologie.",
    provisional:
      "Intervenants présentés par ordre alphabétique. Les thématiques sont indiquées à titre de présentation ; les participations, les titres des interventions et les créneaux seront confirmés dans le programme définitif.",
    topicPending: "Thématique à préciser",
    practicalTitle: "Préparer\nsa venue.",
    practicalIntro:
      "L’école s’adresse aux étudiantes et étudiants de master 2 et du cycle ingénieur, aux doctorants, aux chercheurs et aux gestionnaires des ressources en eau.",
    location: "FSTG Marrakech",
    locationLabel: "Lieu",
    locationNote: "Université Cadi Ayyad · Marrakech, Maroc. La salle sera précisée.",
    year: "4–7 janvier 2027",
    dateLabel: "Dates",
    dateNote:
      "École en présentiel. Accueil le lundi 4 janvier 2027 dès 13 h ; clôture le jeudi 7 janvier 2027 à 13 h.",
    faqs: [
      {
        question: "À qui s’adresse l’école ?",
        answer:
          "Aux étudiantes et étudiants de master 2 et du cycle ingénieur, aux doctorants, aux chercheurs et aux gestionnaires qui souhaitent développer leurs compétences en télédétection et en suivi des ressources en eau.",
      },
      {
        question: "Comment candidater ?",
        answer:
          "Remplissez le formulaire de candidature au plus tard le 15 décembre 2026. Préparez un CV court et une présentation de votre motivation. Le nombre de places est limité.",
      },
      {
        question: "Faut-il apporter un ordinateur ?",
        answer:
          "Oui. Un ordinateur portable est nécessaire pour les ateliers. Les consignes d’installation et les accès aux données restent à préciser.",
      },
      {
        question: "La participation est-elle gratuite ?",
        answer:
          "Oui, la participation à l’école est gratuite. Une candidature reste nécessaire et le nombre de places est limité.",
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
    applicationTitle: "Rejoignez\nSMARTT-27.",
    applicationBody:
      "Développez vos compétences en télédétection des ressources en eau, échangez avec les experts et mettez les méthodes en pratique. La participation est gratuite, sur candidature, dans la limite des places disponibles.",
    applicationStatus:
      "Candidatures jusqu’au 15 décembre 2026. Préparez un CV court et une présentation de votre motivation, puis remplissez le formulaire.",
    applicationLink: "Remplir le formulaire de candidature",
    organizer: "Organisation",
    collaboration: "En collaboration avec",
  },
  en: {
    schoolTitle: "Context and objectives of the SMARTT-27 thematic school",
    schoolParagraphs: [
      "In the face of climate change, recurring droughts and increasing pressure on water resources, developing innovative methods to observe, understand and anticipate hydrological dynamics is a major scientific and operational challenge. Satellite remote sensing now offers considerable opportunities to monitor components of the water cycle, including rainfall, snow, rivers, reservoirs and natural environments, at different spatial and temporal scales.",
      "Recent advances in satellite missions, together with developments in image processing, multi-sensor fusion and artificial intelligence, are opening up new possibilities for estimating hydrological and environmental variables.",
      "Against this backdrop, the SMARTT 2027 thematic school, organised by the Faculty of Sciences and Techniques at Cadi Ayyad University in partnership with Météo-France and CNES, aims to provide advanced scientific and technical training that combines theoretical foundations, presentations by international experts and practical workshops.",
      "The overall objective of SMARTT 2027 is to strengthen skills in satellite observation and the advanced use of satellite data to monitor water resources and environmental systems.",
    ],
    schoolLink: "Explore the programme",
    facts: [
      { label: "Dates", value: "4–7 January 2027" },
      { label: "Venue", value: "FSTG Marrakech · Cadi Ayyad University" },
      { label: "Application deadline", value: "15 December 2026" },
    ],
    programTitle: "Programme",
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
    agendaTitle: "Four days to deepen your knowledge.",
    agendaStatus:
      "Preliminary programme. Individual sessions and workshop assignments will be confirmed. All times are local to Marrakech.",
    agenda: [
      {
        date: "Monday 4 January 2027",
        hours: "14:00–18:00 · Welcome from 13:00",
        title: "Introduction and observations",
        body: "Participant welcome, opening session and water management challenges. An introduction to satellite missions and data portals, demonstrations, then checks of data access, accounts and the Python environment.",
      },
      {
        date: "Tuesday 5 January 2027",
        hours: "09:00–18:00",
        title: "From measurements to physical variables",
        body: "Talks and demonstrations on SAR, optical and hyperspectral observations, alongside SWOT and MTG products. Afternoon workshops cover data access and preparation, followed by a discussion of initial results.",
      },
      {
        date: "Wednesday 6 January 2027",
        hours: "09:00–18:00",
        title: "Methods and applications",
        body: "Snow and water detection, segmentation, observation fusion and spectral unmixing. Applications to hydrology, biodiversity and modelling, including machine learning approaches and practical workshops.",
      },
      {
        date: "Thursday 7 January 2027",
        hours: "09:00–13:00",
        title: "Workshops, results and next steps",
        body: "Continued practical work, discussion of how to maintain the tools and presentation of results. The morning concludes with a discussion of future directions and the closing session.",
      },
    ],
    speakersTitle: "Speakers",
    speakersIntro:
      "A conversation across satellite observation, hydrology, mathematics and ecology.",
    provisional:
      "Speakers are listed alphabetically, with an overview of their topics. Participation, session titles and time slots will be confirmed in the final programme.",
    topicPending: "Topic to be confirmed",
    practicalTitle: "Plan\nyour visit.",
    practicalIntro:
      "The school is intended for second-year master’s students, engineering students, doctoral students, researchers and water resource managers.",
    location: "FSTG Marrakech",
    locationLabel: "Venue",
    locationNote: "Cadi Ayyad University · Marrakech, Morocco. The room will be announced.",
    year: "4–7 January 2027",
    dateLabel: "Dates",
    dateNote:
      "In person. Welcome from 13:00 on Monday 4 January 2027; closing at 13:00 on Thursday 7 January 2027.",
    faqs: [
      {
        question: "Who is the school for?",
        answer:
          "Second-year master’s students, engineering students, doctoral students, researchers and managers who want to develop skills in remote sensing and water resource monitoring.",
      },
      {
        question: "How do I apply?",
        answer:
          "Complete the application form by 15 December 2026. Prepare a short CV and a statement of motivation. Places are limited.",
      },
      {
        question: "Do I need to bring a laptop?",
        answer:
          "Yes. A laptop is required for the practical workshops. Software setup instructions and data access details are still to be confirmed.",
      },
      {
        question: "Is participation free?",
        answer:
          "Yes, participation in the school is free. An application is still required and places are limited.",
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
    applicationTitle: "Join\nSMARTT-27.",
    applicationBody:
      "Develop your skills in remote sensing for water resources, exchange ideas with experts and put the methods into practice. Participation is free, subject to application and available places.",
    applicationStatus:
      "Apply by 15 December 2026. Prepare a short CV and a statement of motivation, then complete the application form.",
    applicationLink: "Complete the application form",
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
            <div className="agenda-days">
              {t.agenda.map((day) => (
                <AnimatedDisclosure
                  className="agenda-day"
                  key={day.date}
                  summaryClassName="agenda-toggle"
                  summary={
                    <>
                      <span className="agenda-date">{day.date}</span>
                      <span className="agenda-title">{day.title}</span>
                      <ChevronDown size={20} aria-hidden="true" />
                    </>
                  }
                >
                  <div className="agenda-description">
                    <p className="agenda-hours">{day.hours}</p>
                    <p>{day.body}</p>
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
              <p className="programme-status">{t.provisional}</p>
            </div>
          </div>
          <ul className="speaker-list">
            {speakers.map((speaker) => (
              <li className="speaker" key={speaker.name}>
                <h3>{speaker.name}</h3>
                <p className="speaker-affiliation">{speaker.affiliation}</p>
                <p
                  className={
                    speaker[language] ? "speaker-topic" : "speaker-topic speaker-topic-pending"
                  }
                >
                  {speaker[language] ?? t.topicPending}
                </p>
              </li>
            ))}
          </ul>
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
                <a className="application-form-link" href={APPLICATION_URL}>
                  <span className="application-form-label">{t.applicationLink}</span>
                  <span className="application-form-arrow" aria-hidden="true">
                    <ArrowUpRight size={22} strokeWidth={1.8} />
                  </span>
                </a>
              </LiquidGlassButton>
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
