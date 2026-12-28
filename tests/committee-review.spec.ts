import { expect, test, type Page } from "@playwright/test"

test("long English opening title clears the event facts on compact phones", async ({ page }) => {
  for (const height of [568, 740]) {
    await page.setViewportSize({ width: 320, height })
    await page.goto("/?lang=en")
    await page.evaluate(() => document.fonts.ready)
    const title = await page.locator(".intro-school-name").boundingBox()
    const facts = await page.locator(".intro-event-facts").boundingBox()
    expect(facts!.y).toBeGreaterThanOrEqual(title!.y + title!.height + 8)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

async function openReading(page: Page, url = "/?lang=fr") {
  await page.goto(url)
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
  await expect(page.locator("#ecole")).toBeVisible()
  await page.waitForTimeout(1000)
}

const speakers = [
  ["Roberto Colombo", "Université de Milano-Bicocca", "University of Milano-Bicocca"],
  [
    "Rachida Lyazidi",
    "PhD, Chief Engineer, DRPE, Ministry of Equipment, Water and Forests",
    "PhD, Chief Engineer, DRPE, Ministry of Equipment, Water and Forests",
  ],
  [
    "Laurent Ferro-Famil",
    "ISAE-SUPAERO & CESBIO, Toulouse, France",
    "ISAE-SUPAERO & CESBIO, Toulouse, France",
  ],
  [
    "Adina Racoviteanu",
    "Institut de Recherche pour le Développement (IRD), France",
    "Institut de Recherche pour le Développement (IRD), France",
  ],
  ["Hind Oubanas", "INRAE, G-EAU · Montpellier", "INRAE, G-EAU · Montpellier"],
] as const

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
]) {
  test(`committee content, map and footer stay usable at ${viewport.width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize(viewport)
    await openReading(page)
    await expect(page).toHaveTitle(/SMARTT-27/)
    await expect(page.locator(".school-photo-banner")).toHaveCount(0)
    for (const [name, french] of speakers) {
      await expect(
        page
          .locator(".speaker", { has: page.getByRole("heading", { name, exact: true }) })
          .locator(".speaker-affiliation"),
      ).toHaveText(french)
    }
    await expect(page.locator(".speaker")).toHaveCount(15)
    await expect(page.locator(".speaker-biography")).toHaveCount(13)
    await expect(page.locator(".speaker .poster-button")).toHaveCount(13)
    const fees = page.locator("details", {
      has: page.getByText("La participation est-elle gratuite ?", { exact: true }),
    })
    await fees.locator("summary").click()
    await expect(fees).toHaveAttribute("open", "")
    await expect(fees.locator(".disclosure-content")).toContainText(
      "Les candidatures sont désormais closes",
    )
    await expect(page.locator(".committee-faculty-list > li")).toHaveCount(14)
    await expect(page.locator(".committee-doctoral-list > li")).toHaveCount(8)
    const map = page.locator(".venue-map iframe")
    await expect(map).toHaveAttribute("title", "Carte de situation de la FSTG Marrakech")
    await expect(map).toHaveAttribute("loading", "lazy")
    const destination = new URL((await page.locator(".venue-map a").getAttribute("href")) as string)
    expect(destination.searchParams.get("query")).toContain(
      "Faculté des Sciences et Techniques de Marrakech",
    )
    expect(destination.searchParams.get("query")).not.toContain("Menara")
    const grid = page.locator('[data-slot="interactive-grid"]')
    expect(await grid.locator("rect").count()).toBeLessThanOrEqual(3300)
    expect(await grid.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none")
    expect((await grid.boundingBox())!.height).toBeGreaterThan(viewport.height)
    await page.locator(".smartt-footer").scrollIntoViewIfNeeded()
    await expect(page.locator(".smartt-footer .rdf-logo")).toHaveAccessibleName(
      "SMARTT-27 — Revenir au paysage",
    )
    await expect(
      page.locator(".smartt-footer .rdf-credit, .smartt-footer .rdf-social"),
    ).toHaveCount(0)
    await expect(page.locator(".footer-institutions img")).toHaveCount(6)
    await expect
      .poll(() =>
        page.locator(".smartt-footer canvas").evaluate((node) => (node as HTMLCanvasElement).width),
      )
      .toBeGreaterThan(0)
    const links = await page.locator(".smartt-footer .rdf-link").evaluateAll((nodes) =>
      nodes.map((node) => ({
        href: node.getAttribute("href"),
        height: node.getBoundingClientRect().height,
      })),
    )
    expect(links.map((link) => link.href)).toEqual([
      "#ecole",
      "#programme",
      "#intervenants",
      "#comite",
      "/ecole/fr.html",
      "#infos",
      "#candidature",
      "https://www.linkedin.com/showcase/nivatlas/",
      "https://linktr.ee/smartt.fst",
      "#accueil",
    ])
    expect(links.every((link) => link.height > 43.99)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.locator(".smartt-footer .rdf-link[href='#ecole']").click()
    await expect(page).toHaveURL(/#ecole$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThanOrEqual(1)
    await page
      .locator(".site-header")
      .getByRole("switch", { name: /Version anglaise|French version/ })
      .click()
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    for (const [name, , english] of speakers) {
      await expect(
        page
          .locator(".speaker", { has: page.getByRole("heading", { name, exact: true }) })
          .locator(".speaker-affiliation"),
      ).toHaveText(english)
    }
    await expect(page.locator("#candidature")).toContainText("closed on 15 December 2026")
    await expect(page.locator(".venue-map iframe")).toHaveAttribute(
      "title",
      "Map of the FSTG Marrakech campus",
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(errors).toEqual([])
  })
}

test("photo banner is an explicit review option and keeps the title below navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openReading(page, "/?banner=photo&lang=fr")
  const photo = page.locator(".school-photo")
  await expect(photo).toBeVisible()
  await expect
    .poll(() => photo.evaluate((node) => (node as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(1000)
  await expect(page.locator("#school-heading")).toContainText(
    "Contexte et objectifs de l’école SMARTT-27",
  )
  const header = await page.locator(".site-header").boundingBox()
  const title = await page.locator("#school-heading").boundingBox()
  expect(title!.y).toBeGreaterThan(header!.y + header!.height)
  await page
    .locator(".site-header")
    .getByRole("switch", { name: /Version anglaise|French version/ })
    .click()
  await expect(page).toHaveURL(/banner=photo/)
  await expect(photo).toBeVisible()
  await expect(page.locator("#school-heading")).toContainText(
    "Context and objectives of the SMARTT-27 thematic school",
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
