import { expect, test } from "@playwright/test"

const destinations = {
  "fst-marrakech": "https://www.fstg-marrakech.ac.ma/",
  uca: "https://www.uca.ma/",
  cnrs: "https://www.cnrs.fr/",
  "meteo-france": "https://meteofrance.fr/",
  cnes: "https://cnes.fr/",
  l3g: "https://ucarech.uca.ma/open-research/laboratoire.php?id=162",
} as const

for (const profile of [
  { name: "desktop / French / light", width: 1440, theme: "light", language: "fr" },
  { name: "phone / English / dark", width: 390, theme: "dark", language: "en" },
] as const) {
  test(`institutional logos open official websites without leaving SMARTT: ${profile.name}`, async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(60000)
    const context = await browser.newContext({
      viewport: { width: profile.width, height: 900 },
      hasTouch: profile.width < 600,
      isMobile: profile.width < 600,
    })
    // Verify native external navigation without depending on third-party availability.
    await context.route(
      (url) =>
        Object.values(destinations).includes(
          url.href as (typeof destinations)[keyof typeof destinations],
        ),
      (route) => route.fulfill({ contentType: "text/html", body: "<title>Official site</title>" }),
    )
    const page = await context.newPage()
    try {
      await page.goto(`${baseURL}/?theme=${profile.theme}&lang=${profile.language}`)
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")

      for (const selector of [
        ".hero-sequence a.organization-link",
        ".footer-institutions a.organization-link",
      ]) {
        const links = page.locator(selector)
        const inHero = selector.startsWith(".hero-sequence")
        await expect(links).toHaveCount(6)
        for (const link of await links.all()) {
          const source = await link.locator("img").getAttribute("src")
          const organization = source!
            .split("/")
            .pop()!
            .replace(/(?:-laboratory)?(?:-white)?\.png$/, "") as keyof typeof destinations
          await expect(link).toHaveAttribute("href", destinations[organization])
          await expect(link).toHaveAttribute("target", "_blank")
          await expect(link).toHaveAttribute("rel", "noopener noreferrer")
          await expect(link).toHaveAccessibleName(/.+(?:nouvel onglet|new tab)/)
          const popupPromise = context.waitForEvent("page")
          await link.click()
          const popup = await popupPromise
          await expect(popup).toHaveURL(destinations[organization])
          await popup.close()
          if (inHero) {
            await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
            await expect(page.locator(".event-content")).toHaveCount(0)
          }
        }
        if (inHero) {
          await page.locator(".skip-link").focus()
          await page.locator(".skip-link").press("Enter")
          await expect(page.locator(".footer-institutions")).toBeAttached()
        }
      }
    } finally {
      await context.close()
    }
  })
}

test("opening partner logos never touch the entry or skip buttons", async ({ page }) => {
  await page.goto("/?lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  for (const width of [320, 390, 600, 767, 768, 1024, 1199, 1200, 1280, 1359, 1360, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.waitForTimeout(200)
    const [partners, entry, skip] = await Promise.all(
      [".intro-partners", ".enter-school", ".skip-intro"].map((selector) =>
        page.locator(selector).boundingBox(),
      ),
    )
    for (const button of [entry!, skip!]) {
      const apart =
        partners!.x + partners!.width <= button.x ||
        button.x + button.width <= partners!.x ||
        partners!.y + partners!.height <= button.y ||
        button.y + button.height <= partners!.y
      expect(apart, `${width}px`).toBe(true)
    }
  }
})
