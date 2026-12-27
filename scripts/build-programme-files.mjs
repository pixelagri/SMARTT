// Regenerates public/programme/* and public/share/smartt-27.jpg from src/content/programme.ts.
// Run `npm run programme:files` after changing the programme. Needs Node 24+ and Chrome.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { programme } from "../src/content/programme.ts"

const root = new URL("../", import.meta.url)
const out = new URL("public/programme/", root)
const site = "https://www.smartt.website/"
const escape = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const copy = {
  fr: {
    title: "SMARTT-27 — Programme de l’école thématique",
    description:
      "Programme de SMARTT-27, école thématique sur la télédétection spatiale et les ressources en eau, FSTG Marrakech, 4–7 janvier 2027.",
    subtitle:
      "Observations et méthodes avancées pour un meilleur suivi des ressources en eau par télédétection spatiale",
    place: "4–7 janvier 2027 · FSTG Marrakech, Université Cadi Ayyad",
    status:
      "Programme préliminaire au 25 décembre 2026, susceptible de modifications. Heure locale de Marrakech. La journée du 7 janvier est réservée aux intervenants.",
    heads: ["Horaire", "Session", "Intervenants"],
    back: "Site de SMARTT-27",
    logos: "Logos : FSTG, Université Cadi Ayyad, Météo-France, CNES, CNRS et AMUSS",
  },
  en: {
    title: "SMARTT-27 — Thematic school programme",
    description:
      "Programme of SMARTT-27, the thematic school on satellite remote sensing and water resources, FSTG Marrakech, 4–7 January 2027.",
    subtitle:
      "Observations and advanced methods for improved water resource monitoring through satellite remote sensing",
    place: "4–7 January 2027 · FSTG Marrakech, Cadi Ayyad University",
    status:
      "Preliminary programme as of 25 December 2026, subject to change. Marrakech local time. 7 January is for speakers only.",
    heads: ["Time", "Session", "Speakers"],
    back: "SMARTT-27 website",
    logos: "Logos: FSTG, Cadi Ayyad University, Météo-France, CNES, CNRS and AMUSS",
  },
}

const page = (lang) => {
  const t = copy[lang]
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
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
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
<nav><a href="/${lang === "en" ? "?lang=en" : ""}">${t.back}</a> · <a href="/programme/${other}.html" lang="${other}" hreflang="${other}">${other === "en" ? "English" : "Français"}</a></nav></header>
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
        `DESCRIPTION:${text(`${copy[lang].status}\n\n${body}`)}`,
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

const share = `<!doctype html><html><meta charset="UTF-8"><style>
@font-face { font-family: MiSans; font-weight: 500; src: url(/fonts/MiSansLatin-Medium.woff2); }
@font-face { font-family: SixCaps; src: url(/fonts/SixCaps.woff2); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; text-align: center; font: 500 27px/1.35 MiSans; color: #263e7a; background: #afc4f0; }
img { position: absolute; left: 0; bottom: 0; width: 1200px; }
div { position: absolute; inset: 0 0 auto; padding-top: 22px; height: 400px; background: linear-gradient(rgb(255 255 255 / 45%), rgb(255 255 255 / 55%) 75%, transparent); }
b { display: block; font: 400 215px/1 SixCaps; color: #4960a0; } p { margin: 6px 0 0; }
</style><body><img src="/images/menara-video/desktop/frame-000.webp"><div><b>SMARTT-27</b><p>École thématique · Observer l’eau depuis l’espace</p><p>4–7 janvier 2027 · FSTG Marrakech</p></div></body></html>`

await mkdir(out, { recursive: true })
await mkdir(new URL("public/share/", root), { recursive: true })
// Logo strip taken unchanged from the footer of the supplied Word programme; repeated on each PDF page.
const logos = await readFile(new URL("logos.png", out), "base64")
const browser = await chromium.launch({ channel: "chrome" })
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  // Serve fonts and images from public/ without needing a running site.
  await tab.route("http://smartt.local/**", async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname)
    if (path === "/fr" || path === "/en")
      return route.fulfill({ contentType: "text/html", body: page(path.slice(1)) })
    if (path === "/share") return route.fulfill({ contentType: "text/html", body: share })
    const body = await readFile(new URL(`public${path}`, root)).catch(() => null)
    return body ? route.fulfill({ body }) : route.fulfill({ status: 404 })
  })
  for (const lang of ["fr", "en"]) {
    await writeFile(new URL(`${lang}.html`, out), page(lang))
    await writeFile(new URL(`smartt-27-${lang}.ics`, out), calendar(lang))
    await tab.goto(`http://smartt.local/${lang}`)
    await tab.evaluate(() => document.fonts.ready)
    await tab.pdf({
      path: fileURLToPath(new URL(`smartt-27-programme-${lang}.pdf`, out)),
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<style>#footer { padding: 0 !important; }</style><img src="data:image/png;base64,${logos}" alt="${escape(copy[lang].logos)}" style="display: block; width: 100%" />`,
    })
  }
  await tab.goto("http://smartt.local/share")
  await tab.evaluate(() => document.fonts.ready)
  await tab.screenshot({
    path: fileURLToPath(new URL("public/share/smartt-27.jpg", root)),
    type: "jpeg",
    quality: 84,
  })
} finally {
  await browser.close()
}
