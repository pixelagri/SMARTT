// Regenerates the programme PDFs and public/share/smartt-27.jpg.
// Run `npm run programme:files` after changing the programme. Needs Node 24+ and Chrome.
import { mkdir, readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { escape, labels, out, programmePage, root } from "./build-pages.mjs"

const share = `<!doctype html><html><meta charset="UTF-8"><style>
@font-face { font-family: MiSans; font-weight: 500; src: url(/fonts/MiSansLatin-Medium.woff2); }
@font-face { font-family: SixCaps; src: url(/fonts/SixCaps.woff2); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; text-align: center; font: 500 27px/1.35 MiSans; color: #263e7a; background: #afc4f0; }
img { position: absolute; left: 0; bottom: 0; width: 1200px; }
div { position: absolute; inset: 0 0 auto; padding-top: 22px; height: 400px; background: linear-gradient(rgb(255 255 255 / 45%), rgb(255 255 255 / 55%) 75%, transparent); }
b { display: block; font: 400 215px/1 SixCaps; color: #4960a0; } p { margin: 6px 0 0; }
</style><body><img src="/images/menara-video/desktop/frame-000.webp"><div><b>SMARTT-27</b><p>École thématique · Observer l’eau depuis l’espace</p><p>4–7 janvier 2027 · FSTG Marrakech</p></div></body></html>`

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
      return route.fulfill({ contentType: "text/html", body: programmePage(path.slice(1)) })
    if (path === "/share") return route.fulfill({ contentType: "text/html", body: share })
    const body = await readFile(new URL(`public${path}`, root)).catch(() => null)
    return body ? route.fulfill({ body }) : route.fulfill({ status: 404 })
  })
  for (const lang of ["fr", "en"]) {
    await tab.goto(`http://smartt.local/${lang}`)
    await tab.evaluate(() => document.fonts.ready)
    await tab.pdf({
      path: fileURLToPath(new URL(`smartt-27-programme-${lang}.pdf`, out)),
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<style>#footer { padding: 0 !important; }</style><img src="data:image/png;base64,${logos}" alt="${escape(labels[lang].logos)}" style="display: block; width: 100%" />`,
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
