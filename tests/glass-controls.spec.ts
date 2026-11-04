import { devices, expect, firefox, test, webkit, type Page } from "@playwright/test"

async function skipToSchool(page: Page) {
  await page.locator(".hero-sequence .skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
  await expect
    .poll(() => page.locator(".site-header").evaluate((node) => node.getBoundingClientRect().y))
    .toBeGreaterThanOrEqual(19)
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 320, height: 740 },
]) {
  test(`opening corners stay balanced and the language switch works at ${viewport.width}px`, async ({
    page,
  }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize(viewport)
    await page.goto("/")
    const topbar = page.locator(".intro-topbar")
    const language = topbar.locator(".language-switch")
    await expect(topbar).toHaveAttribute("data-visible", "true")
    await expect(topbar.locator(".intro-edition")).toContainText("École thématique")
    await expect(topbar.locator(".intro-year")).toHaveText("SMARTT-27")
    await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
    await page.evaluate(() => document.fonts.ready)
    const canvas = await page.locator(".sequence-canvas").elementHandle()

    await language.focus()
    await page.keyboard.press("Space")
    await expect(page).toHaveURL(/\?lang=en/)
    await expect(page).toHaveTitle(/Observing water from space/)
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await expect(language).toHaveAttribute("aria-checked", "true")
    await expect(topbar.locator(".intro-edition")).toContainText("Thematic school")
    await expect(page.locator(".enter-school")).toContainText("Discover & Apply")
    await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
    expect(
      await page.evaluate((node) => node === document.querySelector(".sequence-canvas"), canvas),
    ).toBe(true)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(page.locator(".site-header")).toBeHidden()
    await expect(page.locator("#ecole")).toHaveCount(0)

    const layout = await topbar.evaluate((node) => {
      const edition = node.querySelector(".intro-host")!.getBoundingClientRect()
      const control = node.querySelector(".intro-controls")!.getBoundingClientRect()
      return {
        leftInset: edition.left,
        rightInset: innerWidth - control.right,
        gap: control.left - edition.right,
        controlHeight: control.height,
        controlWidth: control.width,
        top: Math.min(edition.top, control.top),
        overflow: document.documentElement.scrollWidth > innerWidth,
      }
    })
    expect(Math.abs(layout.leftInset - layout.rightInset)).toBeLessThanOrEqual(2)
    expect(layout.gap).toBeGreaterThanOrEqual(16)
    expect(layout.controlHeight).toBeGreaterThanOrEqual(44)
    expect(layout.controlWidth).toBeGreaterThanOrEqual(44)
    expect(layout.top).toBeGreaterThanOrEqual(12)
    expect(layout.overflow).toBe(false)

    await language.click()
    await expect(page.locator("html")).toHaveAttribute("lang", "fr")
    await expect(topbar.locator(".intro-edition")).toContainText("École thématique")
    expect(errors).toEqual([])
  })
}

test("opening controls leave during playback and return with the selected language", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.locator(".intro-topbar .language-switch").click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await page.locator(".enter-school").click()
  await expect(page.locator(".intro-topbar")).toHaveAttribute("inert", "")
  await expect(page.locator(".intro-topbar")).toHaveAttribute("aria-hidden", "true")
  await expect(page.locator(".intro-topbar")).toBeHidden()
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 12000 })
  await expect(page.locator(".intro-topbar")).toHaveCount(0)
  await expect(page.locator(".site-header").getByRole("switch")).toHaveAttribute(
    "aria-checked",
    "true",
  )

  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "true")
  await expect(page.locator(".intro-topbar")).toHaveAttribute("inert", "")
  await expect(page.locator(".intro-topbar")).toBeHidden()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 12000,
  })
  await expect(page.locator(".intro-topbar")).toBeVisible()
  await expect(page.locator(".intro-topbar")).not.toHaveAttribute("inert", "")
  await expect(page.locator(".intro-edition")).toContainText("Thematic school")
  await expect(page.locator(".intro-topbar .language-switch")).toHaveAttribute(
    "aria-checked",
    "true",
  )
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
  await expect(page).toHaveURL(/lang=en#accueil$/)
})

test("compact glass navbar scrambles SMARTT on hover and keyboard focus without moving the link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await skipToSchool(page)
  await page.evaluate(() => document.fonts.ready)
  const mark = page.locator(".header-wordmark")
  const initial = await mark.boundingBox()
  const header = await page.locator(".glass-header").boundingBox()
  expect(header!.height).toBeLessThanOrEqual(58)
  expect(initial!.height).toBeGreaterThanOrEqual(44)
  expect(initial!.x - header!.x).toBeGreaterThanOrEqual(5)
  expect(initial!.x - header!.x).toBeLessThanOrEqual(10)
  await expect(mark).toHaveAccessibleName("SMARTT-27 — Revenir au paysage")
  await page.evaluate(() => {
    const text = document.querySelector(".header-wordmark .wordmark-text")!
    const samples: { text: string; width: number }[] = []
    Object.assign(window, { markSamples: samples })
    new MutationObserver(() => {
      samples.push({ text: text.textContent || "", width: text.getBoundingClientRect().width })
    }).observe(text, { childList: true, characterData: true, subtree: true })
  })
  const sampledScramble = () =>
    page.evaluate(() =>
      (window as unknown as { markSamples: { text: string; width: number }[] }).markSamples.some(
        (sample) => sample.text !== "SMARTT-27" && sample.text.length > 0,
      ),
    )
  await mark.hover()
  await expect.poll(sampledScramble).toBe(true)
  await expect(mark.locator(".wordmark-text")).toHaveText("SMARTT-27")
  const widths = await page.evaluate(() =>
    (window as unknown as { markSamples: { text: string; width: number }[] }).markSamples.map(
      (sample) => sample.width,
    ),
  )
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5)
  expect((await mark.boundingBox())!.width).toBeCloseTo(initial!.width, 1)

  await page.mouse.move(0, 0)
  await page.evaluate(() => {
    ;(window as unknown as { markSamples: unknown[] }).markSamples.length = 0
  })
  await page.locator(".desktop-links a").first().focus()
  await page.keyboard.press("Shift+Tab")
  await expect(mark).toBeFocused()
  await expect.poll(sampledScramble).toBe(true)
  await expect(mark).toHaveAccessibleName("SMARTT-27 — Revenir au paysage")
  // Native navigation must remain usable while its decorative letters scramble.
  await page.keyboard.press("Enter")
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 12000,
  })
  await expect(page.locator(".enter-school")).toBeFocused()
})

test("Chromium uses the refractive glass layer without changing button semantics", async ({
  page,
}) => {
  await page.goto("/")
  const button = page.locator(".enter-school")
  await expect(button).toHaveAttribute("data-liquid-glass", "refract")
  const lens = button.locator(".liquid-glass-lens")
  await expect
    .poll(() => lens.evaluate((node) => getComputedStyle(node).backdropFilter))
    .toContain("url(")
  await expect(button).toHaveAccessibleName(
    "Découvrir & Candidater — découvrir l’école et les modalités de candidature",
  )
  expect(await button.evaluate((node) => node.tagName)).toBe("BUTTON")
  expect(await lens.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none")
  await expect(button).toBeEnabled()
})

for (const engine of [firefox, webkit]) {
  test(`${engine.name()} keeps usable frosted glass controls`, async ({ baseURL }) => {
    const browser = await engine.launch()
    const context = await browser.newContext({
      baseURL,
      // The core project's Desktop Chrome profile is inherited by explicit
      // contexts too; use the actual engine's UA so auto mode is tested honestly.
      userAgent:
        devices[engine.name() === "firefox" ? "Desktop Firefox" : "Desktop Safari"].userAgent,
      viewport: { width: 390, height: 844 },
    })
    try {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.goto("/")
      const button = page.locator(".enter-school")
      await expect(button).toHaveAttribute(
        "data-glass-engine",
        engine.name() === "firefox" ? "gecko" : "webkit",
      )
      await expect(button).toHaveAttribute("data-liquid-glass", "frost")
      const backdrop = await button
        .locator(".liquid-glass-lens")
        .evaluate((node) => getComputedStyle(node).backdropFilter)
      expect(backdrop).toContain("blur(")
      expect(backdrop).not.toContain("url(")
      await page.locator(".intro-topbar .language-switch").click()
      await expect(button).toHaveAccessibleName(
        "Discover & Apply — explore the school and application details",
      )
      await expect(page.locator(".intro-edition")).toContainText("Thematic school")
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false,
      )
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await browser.close()
    }
  })
}
