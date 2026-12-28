import type { Language } from "@/lib/language"

interface Biography {
  /** Left out when the supplied affiliation already states it. */
  role?: string
  text: string
  topics: string[]
}

// English wording taken from SMARTT27_Booklet.pdf (28 December 2026); French translated from it.
// Keyed by the speaker's name. Speakers absent from the booklet have no biography.
export const biographies: Record<string, Record<Language, Biography>> = {
  "Guillaume Eynard-Bontemps": {
    fr: {
      role: "Ingénieur de recherche en logiciel",
      text: "Au CNES depuis 2016, il a une vingtaine d’années d’expérience des segments sol satellitaires et du traitement de données massives. Membre de la communauté Pangeo, il maintient l’outil de détection de la neige Let-it-snow et contribue à des outils Python pour les données raster.",
      topics: ["Données massives", "Détection de la neige", "Python"],
    },
    en: {
      role: "Software research engineer",
      text: "At CNES since 2016, he has about 20 years’ experience in satellite ground segments and big data processing. A member of the Pangeo community, he maintains the Let-it-snow detection tool and contributes to Python raster tools.",
      topics: ["Big data", "Snow detection", "Python"],
    },
  },
  "Rachida Lyazidi": {
    fr: {
      text: "Docteure en hydrogéologie, avec 22 ans d’expérience dans les ressources en eau, elle travaille à la direction du ministère chargée de la recherche et de la planification de l’eau (DRPE, Rabat). À l’école, elle utilise la télédétection pour estimer le stockage des eaux souterraines de la nappe du Haouz-Mejjate.",
      topics: ["Hydrogéologie", "Eaux souterraines"],
    },
    en: {
      text: "With a doctorate in hydrogeology and 22 years’ experience in water resources, she works at the ministry’s water research and planning directorate (DRPE, Rabat). At the school, she uses remote sensing to estimate groundwater storage in the Haouz-Mejjate aquifer.",
      topics: ["Hydrogeology", "Groundwater"],
    },
  },
  "Roger Fjørtoft": {
    fr: {
      role: "Coordinateur des algorithmes SWOT HR",
      text: "Docteur en traitement du signal et des images de l’INP Toulouse, il travaille au service de traitement radar du CNES. Depuis 2008, il coordonne les algorithmes utilisés pour le traitement opérationnel des données SWOT HR.",
      topics: ["Traitement radar", "SWOT", "Lacs"],
    },
    en: {
      role: "SWOT HR algorithm coordinator",
      text: "He holds a doctorate in signal and image processing from INP Toulouse and works in CNES’s Radar Processing department. Since 2008, he has coordinated the algorithms used for the operational processing of SWOT HR data.",
      topics: ["Radar processing", "SWOT", "Lakes"],
    },
  },
  "Hind Oubanas": {
    fr: {
      role: "Chercheuse",
      text: "Forte de plus de dix ans d’expérience en assimilation de données pour l’hydrologie, dont deux ans comme chercheuse invitée au Jet Propulsion Laboratory de la NASA, elle est responsable scientifique de l’hydrologie pour la mission SWOT.",
      topics: ["Assimilation de données", "SWOT", "Cours d’eau"],
    },
    en: {
      role: "Research scientist",
      text: "With more than ten years’ experience in data assimilation for hydrology, including two years as a visiting researcher at NASA’s Jet Propulsion Laboratory, she is Hydrology Science Lead for the SWOT mission.",
      topics: ["Data assimilation", "SWOT", "Rivers"],
    },
  },
  "Jean-Baptiste Hernandez": {
    fr: {
      role: "Responsable des services de données satellitaires",
      text: "Ancien prévisionniste météo, il a rejoint le Centre de Météorologie Spatiale en 2008 et est devenu expert du traitement des données de satellites météorologiques. Depuis 2023, il dirige le service qui transforme ces données en produits exploitables.",
      topics: ["Satellites météorologiques", "MTG"],
    },
    en: {
      role: "Head of satellite data services",
      text: "A former weather forecaster, he joined the Centre de Météorologie Spatiale in 2008 and became an expert in processing meteorological satellite data. Since 2023, he has headed the department that turns these data into usable products.",
      topics: ["Weather satellites", "MTG"],
    },
  },
  "Guillaume James": {
    fr: {
      role: "Professeur de mathématiques appliquées",
      text: "Il enseigne à Grenoble INP – Ensimag et est membre du Laboratoire Jean Kuntzmann. À l’école, il présente des méthodes mathématiques pour segmenter les images satellitaires et fusionner les données optiques et radar.",
      topics: ["Mathématiques appliquées", "Segmentation"],
    },
    en: {
      role: "Professor of applied mathematics",
      text: "He teaches at Grenoble INP – Ensimag and is a member of the Laboratoire Jean Kuntzmann. At the school, he presents mathematical methods for segmenting satellite images and fusing optical and radar data.",
      topics: ["Applied maths", "Segmentation"],
    },
  },
  "Roberto Colombo": {
    fr: {
      role: "Professeur de télédétection",
      text: "Il est rattaché au département des sciences de l’environnement et à son laboratoire de télédétection des dynamiques environnementales. À l’école, il présente la télédétection hyperspectrale et thermique des surfaces enneigées.",
      topics: ["Hyperspectral", "Thermique", "Neige"],
    },
    en: {
      role: "Professor of Remote Sensing",
      text: "He is based at the Department of Environmental Sciences and its Remote Sensing of Environmental Dynamics Laboratory. At the school, he presents hyperspectral and thermal remote sensing of snow surfaces.",
      topics: ["Hyperspectral", "Thermal", "Snow"],
    },
  },
  "Claudia Ravasio": {
    fr: {
      role: "Chercheuse postdoctorale",
      text: "Docteure en physique de l’Université de Milan, elle consacre ses recherches à la télédétection de la cryosphère, notamment à la cartographie des paramètres de la neige à partir de données PRISMA, avec des indices spectraux et un modèle de transfert radiatif.",
      topics: ["Cryosphère", "Transfert radiatif"],
    },
    en: {
      role: "Postdoctoral researcher",
      text: "She holds a PhD in Physics from the University of Milan. Her research focuses on remote sensing of the cryosphere, including mapping snow parameters from PRISMA data with spectral indices and a radiative transfer model.",
      topics: ["Cryosphere", "Radiative transfer"],
    },
  },
  "Fatima Karbou": {
    fr: {
      role: "Directrice de recherche",
      text: "Experte des méthodes physiques de la télédétection satellitaire, elle a récemment travaillé sur l’observation SAR de la neige, des dépôts d’avalanche et des lacs de montagne. À l’école, elle aborde la physique du SAR, l’estimation de la neige saisonnière et le suivi de l’eau.",
      topics: ["SAR", "Neige saisonnière", "Lacs de montagne"],
    },
    en: {
      role: "Research Director",
      text: "An expert in physical methods for satellite remote sensing, she has recently worked on SAR observation of snow, avalanche deposits and mountain lakes. At the school, she covers SAR physics, seasonal snow retrieval and water monitoring.",
      topics: ["SAR", "Seasonal snow", "Mountain lakes"],
    },
  },
  "Laurent Ferro-Famil": {
    fr: {
      role: "Professeur des universités",
      text: "Professeur à l’ISAE-SUPAERO depuis 2021, il travaille sur le traitement du signal radar, la polarimétrie et la tomographie SAR pour la télédétection. À l’école, il présente la physique de la mesure SAR et ses implications pour le suivi de la neige et des zones d’eau.",
      topics: ["Radar et SAR", "Neige et eau"],
    },
    en: {
      role: "University Professor",
      text: "Professor at ISAE-SUPAERO since 2021, he works on radar signal processing, polarimetry and SAR tomography for remote sensing. At the school, he presents the physics of SAR measurement and its implications for monitoring snow and water bodies.",
      topics: ["Radar and SAR", "Snow and water"],
    },
  },
  "Adina Racoviteanu": {
    fr: {
      role: "Chercheuse",
      text: "À l’IGE pour l’institut de recherche IRD, elle étudie l’évolution des glaciers de haute montagne, ainsi que la neige et la glace comme ressources en eau. À l’école, elle anime l’atelier sur le démélange spectral et la classification.",
      topics: ["Glaciologie", "Neige et glace"],
    },
    en: {
      role: "Research scientist",
      text: "At IGE for the research institute IRD, she studies high-mountain glacier change and snow and ice as water resources. At the school, she leads the workshop on spectral unmixing and classification.",
      topics: ["Glaciology", "Snow and ice"],
    },
  },
  "Abdessamad Hadri": {
    fr: {
      role: "Chercheur sur l’eau et le climat",
      text: "Docteur en hydrologie et environnement, avec environ 16 ans d’expérience dans la gestion de l’eau, il coordonne des projets de recherche sur le suivi de la sécheresse et l’adaptation. À l’école, il repense la caractérisation de la sécheresse en milieu aride.",
      topics: ["Sécheresse", "Ressources en eau"],
    },
    en: {
      role: "Water and climate researcher",
      text: "With a PhD in hydrology and environment and about 16 years’ experience in water management, he coordinates research projects on drought monitoring and adaptation. At the school, he rethinks how drought is characterised in arid environments.",
      topics: ["Drought", "Water resources"],
    },
  },
  "Mohamed Elmehdi Saidi": {
    fr: {
      role: "Professeur de l’enseignement supérieur",
      text: "Ses recherches portent sur les crues, la modélisation hydrologique et les ressources en eau des bassins versants marocains, notamment dans le Haut Atlas. À l’école, il fait le point sur l’état des ressources en eau du Maroc et leur résilience face au changement climatique.",
      topics: ["Hydrologie", "Ressources en eau"],
    },
    en: {
      role: "Full Professor",
      text: "His research covers floods, hydrological modelling and water resources in Moroccan catchments, including the High Atlas. At the school, he reviews the state of Morocco’s water resources and their resilience to climate change.",
      topics: ["Hydrology", "Water resources"],
    },
  },
}
