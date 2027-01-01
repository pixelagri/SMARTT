// Writes the static pages search engines read (/ecole, /programme), the calendars and the
// sitemap from src/content. Runs before every build, so they never drift from the site.
import { mkdir, writeFile } from "node:fs/promises"
import { biographies } from "../src/content/biographies.ts"
import { affiliations, doctoralResearchers, faculty } from "../src/content/committee.ts"
import { copy } from "../src/content/copy.ts"
import { institutions } from "../src/content/institutions.ts"
import {
  BOOKLET_URL,
  CONTACT_EMAIL,
  LINKEDIN_URL,
  LINKTREE_URL,
  SITE_URL as site,
  UPDATED,
} from "../src/content/links.ts"
import { programme } from "../src/content/programme.ts"
import { speakers } from "../src/content/speakers.ts"

export const root = new URL("../", import.meta.url)
export const out = new URL("public/programme/", root)
export const escape = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
export const labels = {
  fr: {
    title: "SMARTT-27 — Programme de l’école thématique",
    description:
      "Programme de SMARTT-27, école thématique sur la télédétection spatiale et les ressources en eau, FSTG Marrakech, 4–7 janvier 2027.",
    subtitle:
      "Observations et méthodes avancées pour un meilleur suivi des ressources en eau par télédétection spatiale",
    place: "4–7 janvier 2027 · FSTG Marrakech, Université Cadi Ayyad",
    status:
      "Programme préliminaire, mis à jour le 28 décembre 2026, susceptible de modifications. Heure locale de Marrakech. La journée du 7 janvier est réservée aux intervenants.",
    heads: ["Horaire", "Session", "Intervenants"],
    back: "Site de SMARTT-27",
    about: "Présentation et intervenants",
    logos: "Logos : FSTG, Université Cadi Ayyad, L3G, Météo-France, CNES, CNRS et AMUSS",
  },
  en: {
    title: "SMARTT-27 — Thematic school programme",
    description:
      "Programme of SMARTT-27, the thematic school on satellite remote sensing and water resources, FSTG Marrakech, 4–7 January 2027.",
    subtitle:
      "Observations and advanced methods for improved water resource monitoring through satellite remote sensing",
    place: "4–7 January 2027 · FSTG Marrakech, Cadi Ayyad University",
    status:
      "Preliminary programme, updated on 28 December 2026, subject to change. Marrakech local time. 7 January is for speakers only.",
    heads: ["Time", "Session", "Speakers"],
    back: "SMARTT-27 website",
    about: "About and speakers",
    logos: "Logos: FSTG, Cadi Ayyad University, L3G, Météo-France, CNES, CNRS and AMUSS",
  },
}

const social = (
  title,
  description,
  path,
) => `<link rel="alternate" hreflang="x-default" href="${site}${path.replace("fr.html", "en.html")}" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="SMARTT-27" />
<meta property="og:url" content="${site}${path}" />
<meta property="og:title" content="${escape(title)}" />
<meta property="og:description" content="${escape(description)}" />
<meta property="og:image" content="${site}share/smartt-27.jpg" />
<meta name="twitter:card" content="summary_large_image" />`

export const programmePage = (lang) => {
  const t = labels[lang]
  const other = lang === "fr" ? "en" : "fr"
  const days = programme
    .map(
      (day) => `<section><h2>${escape(day.date[lang])} — ${escape(day.title[lang])}</h2>
<p class="hours">${escape(day.hours[lang])}</p>
<table><thead><tr>${t.heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>
${day.sessions
  .map(
    (s) =>
      `<tr${s.pause ? ' class="pause"' : ""}><td class="time">${s.time ?? ""}</td><td${s.speakers ? "" : ' colspan="2"'}${s.titleLang ? ` lang="${s.titleLang}"` : ""}>${escape(s.title[lang])}</td>${s.speakers ? `<td>${escape(s.speakers[lang])}</td>` : ""}</tr>`,
  )
  .join("\n")}
</tbody></table></section>`,
    )
    .join("\n")
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t.title}</title>
<meta name="description" content="${escape(t.description)}" />
<link rel="canonical" href="${site}programme/${lang}.html" />
<link rel="alternate" hreflang="${lang}" href="${site}programme/${lang}.html" />
<link rel="alternate" hreflang="${other}" href="${site}programme/${other}.html" />
${social(t.title, t.description, `programme/${lang}.html`)}
<style>
@font-face { font-family: MiSans; font-weight: 400; src: url(/fonts/MiSansLatin-Regular.woff2); }
@font-face { font-family: MiSans; font-weight: 500; src: url(/fonts/MiSansLatin-Medium.woff2); }
@font-face { font-family: SixCaps; src: url(/fonts/SixCaps.woff2); }
@page { size: A4; margin: 11mm 13mm 21mm; }
* { box-sizing: border-box; }
body { max-width: 900px; margin: 0 auto; padding: 24px 20px; font: 400 14px/1.45 MiSans, sans-serif; color: #161f38; }
.mark { font: 400 72px/1 SixCaps, sans-serif; color: #4960a0; }
h1 { margin: 4px 0; font-size: 20px; font-weight: 500; }
h2 { margin: 24px 0 0; padding: 8px 12px; border-radius: 8px; background: #263e7a; color: #fff; font-size: 15px; font-weight: 500; break-after: avoid; }
p { margin: 4px 0; } .status, .hours { color: #516078; font-size: 12px; } .hours { padding-left: 12px; break-after: avoid; }
table { width: 100%; border-collapse: collapse; } tr { break-inside: avoid; }
th, td { padding: 6px 12px 6px 0; border-top: 1px solid #d9d7f0; text-align: left; vertical-align: top; }
th { border: 0; font-size: 12px; font-weight: 500; color: #516078; }
th:first-child, td.time { width: 112px; padding-left: 12px; white-space: nowrap; color: #4960a0; }
footer img { display: block; width: 100%; height: auto; margin-top: 28px; } th:last-child { width: 34%; } .pause td { background: #f0eff9; color: #516078; } a { color: #263e7a; }
@media print { body { max-width: none; padding: 0; font-size: 10px; } .mark { font-size: 46px; } h1 { font-size: 14px; } h2 { margin-top: 9px; padding: 4px 8px; font-size: 11.5px; } .status, .hours, th { font-size: 9px; } th, td { padding-block: 2.6px; } nav, footer { display: none; } section:nth-of-type(3) { break-before: page; } .pause td, h2 { print-color-adjust: exact; } th:first-child, td.time { width: 84px; } }
</style>
</head>
<body>
<header><div class="mark">SMARTT-27</div><h1>${escape(t.subtitle)}</h1><p>${t.place}</p><p class="status">${t.status}</p>
<nav><a href="/${lang === "fr" ? "?lang=fr" : ""}">${t.back}</a> · <a href="/ecole/${lang}.html">${t.about}</a> · <a href="/programme/${other}.html" lang="${other}" hreflang="${other}">${other === "en" ? "English" : "Français"}</a></nav></header>
<main>
${days}
</main>
<footer><img src="/programme/logos.png" width="2160" height="205" alt="${escape(t.logos)}" /></footer>
</body>
</html>
`
}

// iCalendar lines are limited to 75 octets; continuation lines start with a space.
const fold = (line) => {
  const parts = [""]
  for (const char of line) {
    if (Buffer.byteLength(parts.at(-1) + char) > 73) parts.push("")
    parts[parts.length - 1] += char
  }
  return parts.join("\r\n ")
}
const text = (value) => value.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n")
const calendar = (lang) => {
  // The last day is reserved for speakers, so participants receive three events.
  const events = programme
    .filter((day) => day.isoDate <= "2027-01-06")
    .flatMap((day) => {
      const stamp = (time) => `${day.isoDate.replaceAll("-", "")}T${time.replace(":", "")}00`
      const start = day.sessions[0].time.split(" – ")[0]
      const end = day.sessions.at(-1).time.split(" – ")[1]
      const body = day.sessions.map((s) => `${s.time} ${s.title[lang]}`).join("\n")
      return [
        "BEGIN:VEVENT",
        `UID:${day.isoDate}@smartt.website`,
        "DTSTAMP:20261225T120000Z",
        `DTSTART;TZID=Africa/Casablanca:${stamp(start)}`,
        `DTEND;TZID=Africa/Casablanca:${stamp(end)}`,
        `SUMMARY:${text(`SMARTT-27 — ${day.title[lang]}`)}`,
        `LOCATION:${text("FSTG, Avenue Abdelkarim Elkhattabi, Marrakech")}`,
        `DESCRIPTION:${text(`${labels[lang].status}\n\n${body}`)}`,
        `URL:${site}#programme`,
        "END:VEVENT",
      ]
    })
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SMARTT-27//Programme//FR",
    "BEGIN:VTIMEZONE",
    "TZID:Africa/Casablanca",
    "BEGIN:STANDARD",
    "DTSTART:20260101T000000",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0100",
    "END:STANDARD",
    "END:VTIMEZONE",
    ...events,
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n")
}

const about = {
  fr: {
    title: "SMARTT-27 — Présentation, intervenants et comité de l’école thématique",
    description:
      "École thématique SMARTT-27 sur la télédétection spatiale et les ressources en eau : objectifs, thèmes, intervenants, comité et questions pratiques. FSTG Marrakech, 4–7 janvier 2027.",
    programme: "Programme détaillé",
    questions: "Questions pratiques",
    links: "Liens utiles",
    poster: (name) => `Affiche de ${name}, SMARTT-27`,
    faculty: "Professeurs et chercheurs",
    doctoral: "Doctorants",
  },
  en: {
    title: "SMARTT-27 — About the thematic school, speakers and committee",
    description:
      "SMARTT-27 thematic school on satellite remote sensing and water resources: aims, themes, speakers, committee and practical questions. FSTG Marrakech, 4–7 January 2027.",
    programme: "Detailed programme",
    questions: "Practical questions",
    links: "Useful links",
    poster: (name) => `Poster of ${name}, SMARTT-27`,
    faculty: "Professors and researchers",
    doctoral: "Doctoral researchers",
  },
}
const inLanguage = (value, lang) => (typeof value === "string" ? value : value[lang])

const event = (lang) => ({
  "@context": "https://schema.org",
  "@type": "Event",
  name: labels[lang].title,
  description: labels[lang].subtitle,
  startDate: programme[0].isoDate,
  endDate: programme.at(-1).isoDate,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  isAccessibleForFree: true,
  inLanguage: ["fr", "en"],
  url: site,
  image: `${site}share/smartt-27.jpg`,
  location: {
    "@type": "Place",
    name: "Faculté des Sciences et Techniques de Marrakech",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Avenue Abdelkarim Elkhattabi, Guéliz",
      addressLocality: "Marrakech",
      addressCountry: "MA",
    },
  },
  organizer: institutions
    .filter((i) => i.group === "organizer")
    .map((i) => ({ "@type": "Organization", name: i.name })),
  performer: speakers.map((s) => ({
    "@type": "Person",
    name: s.name,
    ...(biographies[s.name] && {
      jobTitle: biographies[s.name][lang].role,
      description: biographies[s.name][lang].text,
      knowsAbout: biographies[s.name][lang].topics,
    }),
    affiliation: { "@type": "Organization", name: inLanguage(s.affiliation, lang) },
  })),
})

const schoolPage = (lang) => {
  const t = copy[lang]
  const a = about[lang]
  const other = lang === "fr" ? "en" : "fr"
  const items = (list) =>
    list.map((i) => `<h3>${escape(i.title)}</h3><p>${escape(i.body)}</p>`).join("\n")
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${a.title}</title>
<meta name="description" content="${escape(a.description)}" />
<link rel="canonical" href="${site}ecole/${lang}.html" />
<link rel="alternate" hreflang="${lang}" href="${site}ecole/${lang}.html" />
<link rel="alternate" hreflang="${other}" href="${site}ecole/${other}.html" />
${social(a.title, a.description, `ecole/${lang}.html`)}
<script type="application/ld+json">${JSON.stringify(event(lang)).replaceAll("<", "\\u003c")}</script>
<style>
@font-face { font-family: MiSans; font-weight: 400; font-display: swap; src: url(/fonts/MiSansLatin-Regular.woff2); }
@font-face { font-family: MiSans; font-weight: 500; font-display: swap; src: url(/fonts/MiSansLatin-Medium.woff2); }
@font-face { font-family: SixCaps; font-display: swap; src: url(/fonts/SixCaps.woff2); }
* { box-sizing: border-box; }
body { max-width: 900px; margin: 0 auto; padding: 24px 20px 48px; font: 400 16px/1.6 MiSans, sans-serif; color: #161f38; }
.mark { font: 400 72px/1 SixCaps, sans-serif; color: #4960a0; } a { color: #263e7a; }
h1 { margin: 8px 0; font-size: 26px; line-height: 1.25; font-weight: 500; }
h2 { margin: 44px 0 12px; font-size: 22px; font-weight: 500; color: #263e7a; } h3 { margin: 18px 0 2px; font-size: 16px; font-weight: 500; }
p { margin: 4px 0 12px; } dt { font-weight: 500; } dd { margin: 0 0 10px; } ul { padding-left: 20px; }
.people { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 24px; padding: 0; list-style: none; }
.people img { display: block; width: 100%; height: auto; border-radius: 10px; } .people p { font-size: 14px; }
</style>
</head>
<body>
<header><div class="mark" aria-hidden="true">SMARTT-27</div><h1>${escape(a.title)}</h1><p>${escape(labels[lang].subtitle)}</p>
<nav><a href="/${lang === "fr" ? "?lang=fr" : ""}">${labels[lang].back}</a> · <a href="/programme/${lang}.html">${a.programme}</a> · <a href="/ecole/${other}.html" lang="${other}" hreflang="${other}">${other === "en" ? "English" : "Français"}</a></nav></header>
<main>
<h2>${escape(t.schoolTitle)}</h2>
${t.schoolParagraphs.map((p) => `<p>${escape(p)}</p>`).join("\n")}
<dl>${t.facts.map((f) => `<dt>${escape(f.label)}</dt><dd>${escape(f.value)}${"note" in f ? ` — ${escape(f.note)}` : ""}</dd>`).join("")}</dl>
<h2>${escape(t.programTitle)}</h2>
<p>${escape(t.programIntro)}</p>
${items(t.themes)}
<h2>${escape(t.workshopsTitle)}</h2>
${items(t.workshops)}
<h2>${escape(t.speakersTitle)}</h2>
<ul class="people">
${speakers.map((s) => `<li>${s.poster ? `<img src="/images/speakers/${s.poster}.webp" alt="${escape(a.poster(s.name))}" width="640" height="800" loading="lazy" />` : ""}<h3>${escape(s.name)}</h3><p>${escape([biographies[s.name]?.[lang].role, inLanguage(s.affiliation, lang)].filter(Boolean).join(" — "))}</p>${biographies[s.name] ? `<p>${escape(biographies[s.name][lang].text)}</p>` : ""}</li>`).join("\n")}
</ul>
${items(t.moments)}
<h2>${escape(t.committee)}</h2>
<h3>${a.faculty}</h3>
<ul>${faculty.map((m) => `<li>${escape(m.name)} — ${escape(affiliations[m.affiliation][lang])}</li>`).join("\n")}</ul>
<h3>${a.doctoral} (UCA, Marrakech)</h3>
<ul>${doctoralResearchers.map((name) => `<li>${escape(name)}</li>`).join("\n")}</ul>
<h2>${a.questions}</h2>
${t.faqs.map((f) => `<h3>${escape(f.question)}</h3><p>${escape(f.answer)}</p>`).join("\n")}
<h2>${a.links}</h2>
<ul><li><a href="${BOOKLET_URL}">${escape(t.booklet.download)}</a> (${escape(t.booklet.format)})</li><li><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li><li><a href="/programme/smartt-27-programme-${lang}.pdf">${escape(t.programmePdf)}</a></li><li><a href="${LINKEDIN_URL}">LinkedIn</a></li><li><a href="${LINKTREE_URL}">Linktree</a></li></ul>
<p>${escape(t.collaboration)}${lang === "fr" ? " " : ""}: ${institutions
    .filter((i) => i.group === "collaboration")
    .map((i) => escape(i.name))
    .join(" · ")}</p>
</main>
</body>
</html>
`
}

const alternates = (paths) =>
  Object.entries(paths)
    .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${site}${path}"/>`)
    .join("")
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[
  { fr: "?lang=fr", en: "" },
  { fr: "ecole/fr.html", en: "ecole/en.html" },
  { fr: "programme/fr.html", en: "programme/en.html" },
]
  .flatMap((paths) =>
    Object.values(paths).map(
      (path) =>
        `  <url><loc>${site}${path}</loc><lastmod>${UPDATED}</lastmod>${alternates(paths)}</url>`,
    ),
  )
  .join("\n")}
</urlset>
`

await mkdir(out, { recursive: true })
await mkdir(new URL("public/ecole/", root), { recursive: true })
for (const lang of ["fr", "en"]) {
  await writeFile(new URL(`${lang}.html`, out), programmePage(lang))
  await writeFile(new URL(`smartt-27-${lang}.ics`, out), calendar(lang))
  await writeFile(new URL(`public/ecole/${lang}.html`, root), schoolPage(lang))
}
await writeFile(new URL("public/sitemap.xml", root), sitemap)
