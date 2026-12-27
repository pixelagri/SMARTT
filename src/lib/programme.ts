// Source: SMARTT27_Programme_Tableau-A4_v06_2026-12-25.docx (preliminary, 25 December 2026).
// Keep times, order and speaker names aligned with that document in both languages.
export interface LocalizedText {
  fr: string
  en: string
}

export interface ProgrammeSession {
  /** Absent when the organisers have not supplied a time. */
  time?: string
  title: LocalizedText
  /** Language of a title kept in its original wording on both versions. */
  titleLang?: "en"
  speakers?: LocalizedText
  /** Welcome, coffee and lunch rows. */
  pause?: boolean
}

export interface ProgrammeDay {
  isoDate: string
  date: LocalizedText
  title: LocalizedText
  hours: LocalizedText
  sessions: ProgrammeSession[]
}

const same = (text: string): LocalizedText => ({ fr: text, en: text })
const allSpeakers = { fr: "Tous les intervenants", en: "All speakers" }
const speakersOnly = { fr: "Réservé aux intervenants", en: "Speakers only" }
const lunch = { fr: "Déjeuner", en: "Lunch" }
const posters = { fr: "Pause café et session posters", en: "Coffee break and poster session" }
const milan = same("Claudia Ravasio, Roberto Colombo (Univ. Milano-Bicocca)")

export const programme: ProgrammeDay[] = [
  {
    isoDate: "2027-01-04",
    date: { fr: "Lundi 4 janvier 2027", en: "Monday 4 January 2027" },
    title: { fr: "Introduction et observations", en: "Introduction and observations" },
    hours: { fr: "13 h 45–18 h · Accueil dès 13 h", en: "13:45–18:00 · Welcome from 13:00" },
    sessions: [
      {
        time: "13:00 – 13:45",
        title: { fr: "Accueil des participants", en: "Participant welcome" },
        pause: true,
      },
      {
        time: "13:45 – 14:20",
        title: {
          fr: "Mots de bienvenue et introductions",
          en: "Welcome addresses and introductions",
        },
        speakers: {
          fr: "Président de l’Université Cadi Ayyad, Doyen de la FSTG ; comité d’organisation : Pr. L. Hanich (Vice-Doyen chargé de la recherche), Pr. A. Boudhar, F. Karbou",
          en: "President of Cadi Ayyad University, Dean of FSTG; organising committee: Prof. L. Hanich (Vice-Dean for Research), Prof. A. Boudhar, F. Karbou",
        },
      },
      {
        time: "14:20 – 14:30",
        title: {
          fr: "Présentation du programme de l’école",
          en: "Presentation of the school programme",
        },
        speakers: same("Fatima Karbou (Météo-France, CNRM)"),
      },
      {
        time: "14:30 – 14:45",
        title: {
          fr: "Gestion de l’eau d’aujourd’hui et de demain : état des lieux, besoins en observation et méthodes",
          en: "Water management today and tomorrow: current situation, observation needs and methods",
        },
        speakers: {
          fr: "Agence du Bassin Hydraulique du Tensift",
          en: "Tensift Hydraulic Basin Agency",
        },
      },
      {
        time: "14:45 – 15:10",
        title: {
          fr: "Estimer par télédétection les variations du stockage des eaux souterraines : nappe du Haouz-Mejjate",
          en: "Estimating groundwater storage variations by remote sensing: the Haouz-Mejjate aquifer",
        },
        speakers: {
          fr: "Rachida Lyazidi (DRPE, Ministère de l’Équipement, de l’Eau et des Forêts)",
          en: "Rachida Lyazidi (DRPE, Ministry of Equipment, Water and Forests)",
        },
      },
      {
        time: "15:10 – 15:30",
        title: same(
          "Beyond Rainfall Deficit: Rethinking Drought Characterization in Arid Environment",
        ),
        titleLang: "en",
        speakers: same("Abdessamad Hadri (UM6P-IWRI)"),
      },
      { time: "15:30 – 15:45", title: { fr: "Pause café", en: "Coffee break" }, pause: true },
      {
        time: "15:45 – 16:30",
        title: {
          fr: "Observations et produits satellites : nouveaux portails, missions actuelles et futures",
          en: "Satellite observations and products: new portals, current and future missions",
        },
        speakers: same("Guillaume Eynard-Bontemps (CNES), Jean-Baptiste Hernandez (Météo-France)"),
      },
      {
        time: "16:30 – 17:15",
        title: {
          fr: "Démonstration : portails GEODES, Hydroweb.Next, Data Terra et Copernicus",
          en: "Demonstration: GEODES, Hydroweb.Next, Data Terra and Copernicus portals",
        },
        speakers: same("Guillaume Eynard-Bontemps, Roger Fjørtoft (CNES)"),
      },
      {
        time: "17:15 – 18:00",
        title: {
          fr: "Vérifications techniques : accès cloud, Python, comptes et données",
          en: "Technical checks: cloud access, Python, accounts and data",
        },
        speakers: allSpeakers,
      },
    ],
  },
  {
    isoDate: "2027-01-05",
    date: { fr: "Mardi 5 janvier 2027", en: "Tuesday 5 January 2027" },
    title: {
      fr: "De la physique de la mesure à la variable physique",
      en: "From measurement physics to physical variables",
    },
    hours: { fr: "9 h–18 h", en: "09:00–18:00" },
    sessions: [
      {
        time: "09:00 – 09:45",
        title: {
          fr: "Observations SAR de la neige et de l’eau : de la mesure à la variable physique",
          en: "SAR observations of snow and water: from measurements to physical variables",
        },
        speakers: same("Laurent Ferro-Famil (ISAE-SUPAERO & CESBIO), Fatima Karbou (CNRM)"),
      },
      {
        time: "09:50 – 10:10",
        title: {
          fr: "Observations optiques de la neige et de l’eau : algorithmes et produits (LIS, SurfWater)",
          en: "Optical observations of snow and water: algorithms and products (LIS, SurfWater)",
        },
        speakers: same("Guillaume Eynard-Bontemps (CNES), Fatima Karbou (CNRM)"),
      },
      {
        time: "10:15 – 11:00",
        title: {
          fr: "Observations et produits SWOT HR",
          en: "SWOT HR observations and products",
        },
        speakers: same("Roger Fjørtoft (CNES)"),
      },
      { time: "11:00 – 11:25", title: posters, pause: true },
      {
        time: "11:30 – 12:00",
        title: same("Meteosat Third Generation (MTG)"),
        speakers: same("Jean-Baptiste Hernandez (Météo-France)"),
      },
      {
        time: "12:00 – 12:45",
        title: {
          fr: "Télédétection hyperspectrale et thermique des surfaces enneigées",
          en: "Hyperspectral and thermal remote sensing of snow-covered surfaces",
        },
        speakers: milan,
      },
      { time: "12:45 – 14:00", title: lunch, pause: true },
      {
        time: "14:00 – 15:00",
        title: {
          fr: "Atelier : accès aux données et produits (portails, STAC, EODag, Jupyter)",
          en: "Workshop: accessing data and products (portals, STAC, EODag, Jupyter)",
        },
        speakers: same("Guillaume Eynard-Bontemps (CNES)"),
      },
      {
        time: "15:00 – 16:00",
        title: {
          fr: "Atelier : démélange spectral et classification",
          en: "Workshop: spectral unmixing and classification",
        },
        speakers: same("Adina Racoviteanu (IRD)"),
      },
      { time: "16:00 – 16:25", title: posters, pause: true },
      {
        time: "16:30 – 18:00",
        title: {
          fr: "Atelier : produits élaborés MTG (neige, nuages, orages…) et cas d’usage",
          en: "Workshop: derived MTG products (snow, clouds, thunderstorms…) and use cases",
        },
        speakers: same("Jean-Baptiste Hernandez (Météo-France)"),
      },
    ],
  },
  {
    isoDate: "2027-01-06",
    date: { fr: "Mercredi 6 janvier 2027", en: "Wednesday 6 January 2027" },
    title: { fr: "Méthodes et cas d’usage", en: "Methods and use cases" },
    hours: { fr: "9 h 30–18 h 30", en: "09:30–18:30" },
    sessions: [
      {
        time: "09:30 – 10:30",
        title: {
          fr: "Segmentation et fusion de données optiques/radar : exemple de la neige et des retenues d’eau",
          en: "Segmentation and fusion of optical/radar data: the example of snow and water reservoirs",
        },
        speakers: same("Guillaume James (LJK), Fatima Karbou (CNRM)"),
      },
      {
        time: "10:30 – 11:10",
        title: {
          fr: "Cartographie des paramètres de la neige à partir de données PRISMA : indices spectraux et transfert radiatif",
          en: "Mapping snow parameters from PRISMA data: spectral indices and radiative transfer",
        },
        speakers: milan,
      },
      { time: "11:10 – 11:40", title: posters, pause: true },
      {
        time: "11:45 – 12:20",
        title: {
          fr: "Applications de SWOT sur les eaux continentales",
          en: "SWOT applications for inland waters",
        },
        speakers: same("Hind Oubanas (INRAE, G-EAU)"),
      },
      { time: "12:20 – 14:00", title: lunch, pause: true },
      {
        time: "14:00 – 15:00",
        title: {
          fr: "Atelier : analyse et visualisation de données à l’échelle (Xarray, JupyterGIS)",
          en: "Workshop: data analysis and visualisation at scale (Xarray, JupyterGIS)",
        },
        speakers: same("Guillaume Eynard-Bontemps (CNES)"),
      },
      {
        time: "15:00 – 15:45",
        title: {
          fr: "Atelier : détecter la neige et les zones d’eau, suivre leur évolution",
          en: "Workshop: detecting snow and water bodies and tracking their evolution",
        },
        speakers: same("Guillaume James (LJK), Fatima Karbou (CNRM)"),
      },
      {
        time: "15:45 – 16:15",
        title: {
          fr: "Atelier : détecter la neige dans mon bassin versant (lignes de neige, dates de déneigement)",
          en: "Workshop: detecting snow in my river basin (snow lines, snow melt-out dates)",
        },
        speakers: same("Fatima Karbou (CNRM), Guillaume Eynard-Bontemps (CNES)"),
      },
      { time: "16:15 – 16:40", title: posters, pause: true },
      {
        time: "16:45 – 17:30",
        title: {
          fr: "Atelier : paramètres de la neige à partir de données PRISMA (indices spectraux, transfert radiatif)",
          en: "Workshop: snow parameters from PRISMA data (spectral indices, radiative transfer)",
        },
        speakers: milan,
      },
      {
        time: "17:30 – 18:00",
        title: {
          fr: "Ateliers personnels : échanges sur les thématiques de recherche des participants volontaires",
          en: "Individual workshops: discussion of volunteer participants’ research topics",
        },
        speakers: allSpeakers,
      },
      {
        time: "18:00 – 18:30",
        title: { fr: "Séance de clôture", en: "Closing session" },
        speakers: { fr: "Comité d’organisation", en: "Organising committee" },
      },
    ],
  },
  {
    isoDate: "2027-01-07",
    date: { fr: "Jeudi 7 janvier 2027", en: "Thursday 7 January 2027" },
    title: { fr: "Terrain, bilan et perspectives", en: "Field trip, review and next steps" },
    hours: {
      fr: "9 h 30–17 h 30 · Réservé aux intervenants",
      en: "09:30–17:30 · Speakers only",
    },
    sessions: [
      {
        time: "09:30 – 17:30",
        title: {
          fr: "Sortie de terrain : observatoire astrophysique de l’Oukaïmeden et instrumentations hydro-climatiques",
          en: "Field trip: Oukaïmeden astrophysical observatory and hydroclimatic instrumentation",
        },
        speakers: speakersOnly,
      },
      {
        title: {
          fr: "Table ronde : bilan de l’école et futures collaborations",
          en: "Round table: review of the school and future collaborations",
        },
        speakers: speakersOnly,
      },
    ],
  },
]

/** Calendar date in Marrakech, as YYYY-MM-DD. */
export const marrakechDate = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
