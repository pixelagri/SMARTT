import { chromium, firefox, webkit, devices, expect, test } from "@playwright/test"

for (const profile of [
  {
    name: "Chromium desktop FR light",
    engine: chromium,
    width: 1440,
    height: 900,
    language: "fr",
    theme: "light",
    device: "Desktop Chrome",
  },
  {
    name: "Firefox desktop EN dark",
    engine: firefox,
    width: 1280,
    height: 900,
    language: "en",
    theme: "dark",
    device: "Desktop Firefox",
  },
  {
    name: "WebKit tablet FR dark",
    engine: webkit,
    width: 768,
    height: 1024,
    language: "fr",
    theme: "dark",
    device: "iPad (gen 7)",
  },
  {
    name: "WebKit phone EN light",
    engine: webkit,
    width: 390,
    height: 844,
    language: "en",
    theme: "light",
    device: "iPhone 13",
  },
  {
    name: "Chromium compact FR dark",
    engine: chromium,
    width: 320,
    height: 568,
    language: "fr",
    theme: "dark",
    device: "Pixel 7",
  },
] as const) {
  test(`November content and committee journey: ${profile.name}`, async ({ baseURL }, testInfo) => {
    test.setTimeout(60000)
    const browser = await profile.engine.launch()
    const context = await browser.newContext({
      ...devices[profile.device],
      baseURL,
      viewport: { width: profile.width, height: profile.height },
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      await page.goto(`/?lang=${profile.language}&theme=${profile.theme}&banner=photo`)
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
      await expect(page.locator(".intro-school-type")).toHaveText(
        profile.language === "fr" ? "École thématique" : "Thematic school",
      )
      await expect(page.locator(".intro-partners .organization-link")).toHaveCount(5)
      const foreground = await page
        .locator(".identity-plane")
        .evaluate((node) => getComputedStyle(node).maskImage)
      expect(foreground).toBe("none")
      const title = await page.locator(".place-title").boundingBox()
      const copy = await page.locator(".intro-school-name").boundingBox()
      expect(copy!.y).toBeGreaterThanOrEqual(title!.y + title!.height - 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await page.screenshot({ path: testInfo.outputPath("opening.png") })
      await page.locator(".skip-link").focus()
      await page.keyboard.press("Enter")
      await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
      await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
      const french = profile.language === "fr"
      await expect(page.locator("#school-heading")).toHaveText(
        french
          ? "Contexte et objectifs de l’école SMARTT-27"
          : "Context and objectives of the SMARTT-27 thematic school",
      )
      await expect(page.locator(".school-body-grid p")).toHaveCount(4)
      await expect(page.locator("#programme-heading")).toHaveText(
        french ? "Au programme" : "Programme",
      )
      await expect(page.locator("#speakers-heading")).toHaveText(
        french ? "Intervenants" : "Speakers",
      )
      const dates = await page.locator(".agenda-date").allTextContents()
      expect(dates.length).toBe(4)
      expect(dates.every((date) => /(?:janvier|January) 2027/.test(date))).toBe(true)
      await expect(page.locator("#ecole")).toContainText(
        french ? "15 décembre 2026" : "15 December 2026",
      )
      await expect(page.locator("#candidature")).toContainText(
        french ? "15 décembre 2026" : "15 December 2026",
      )
      await expect(page.locator(".committee-group-affiliation")).toContainText("L3G")
      await expect(page.locator(".footer-institutions img[alt*='L3G']")).toHaveCount(1)
      const menu = page.locator(".menu-button")
      const mobile = await menu.isVisible()
      if (mobile) await menu.click()
      const scope = mobile ? "#mobile-navigation" : ".glass-header"
      const link = page.locator(`${scope} a[href='#comite']`)
      await expect(link).toHaveText(french ? "Comité" : "Committee")
      await page.evaluate(() => {
        const samples: number[] = []
        Object.assign(window, { committeeScrollSamples: samples })
        document.addEventListener(
          "click",
          () => {
            const start = performance.now()
            const tick = () => {
              samples.push(scrollY)
              if (performance.now() - start < 1600) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
          },
          { capture: true, once: true },
        )
      })
      await link.click()
      await expect(page).toHaveURL(/#comite$/)
      await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true", {
        timeout: 10000,
      })
      await expect(link).toHaveAttribute("aria-current", "location")
      await expect(page.locator("#comite")).toBeFocused()
      await expect(page.locator(".committee-faculty-list > li")).toHaveCount(14)
      await expect(page.locator(".committee-doctoral-list > li")).toHaveCount(8)
      await expect(page.locator(".committee-faculty-list")).toContainText("Anas CHARBAOUI")
      const clearance = await page.evaluate(
        () =>
          document.querySelector("#committee-heading")!.getBoundingClientRect().top -
          document.querySelector(".glass-header")!.getBoundingClientRect().bottom,
      )
      expect(clearance).toBeGreaterThanOrEqual(30)
      expect(clearance).toBeLessThan(37)
      const samples = await page.evaluate(
        () => (window as unknown as { committeeScrollSamples: number[] }).committeeScrollSamples,
      )
      expect(new Set(samples.map(Math.round)).size).toBeGreaterThan(3)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await page.screenshot({ path: testInfo.outputPath("committee-navigation.png") })
      if (mobile) await menu.click()
      await page.locator(`${scope} a[href='#intervenants']`).click()
      await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true", {
        timeout: 10000,
      })
      await expect(page.locator(`${scope} a[href='#intervenants']`)).toHaveAttribute(
        "aria-current",
        "location",
      )
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await browser.close()
    }
  })
}

test("short portrait opening keeps copy, entry and partner logos separate", async ({
  page,
}, testInfo) => {
  for (const profile of [
    { width: 424, height: 434, language: "fr", theme: "dark" },
    { width: 424, height: 434, language: "en", theme: "light" },
    { width: 320, height: 390, language: "fr", theme: "light" },
    { width: 320, height: 390, language: "en", theme: "dark" },
  ]) {
    await page.setViewportSize(profile)
    await page.goto(`/?lang=${profile.language}&theme=${profile.theme}`)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
    const facts = await page.locator(".intro-event-facts").boundingBox()
    const entry = await page.locator(".enter-school").boundingBox()
    const partners = await page.locator(".intro-partners").boundingBox()
    expect(facts!.y + facts!.height).toBeLessThanOrEqual(entry!.y - 4)
    expect(entry!.y + entry!.height).toBeLessThanOrEqual(partners!.y - 4)
    expect(partners!.y + partners!.height).toBeLessThanOrEqual(profile.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({
      path: testInfo.outputPath(
        `opening-${profile.width}-${profile.language}-${profile.theme}.png`,
      ),
    })
  }
})
