import { devices, expect, test, webkit, type Page } from "@playwright/test"

async function skipIntro(page: Page) {
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  // WebKit without a GPU can paint the 0.28s white handoff at under two frames per second.
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 15000 })
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
}

async function watchHandoff(page: Page) {
  await page.evaluate(() => {
    const audit = { lastFrame: -1, whiteBeforeContent: false, earlyContent: false }
    ;(window as unknown as { nightAudit: typeof audit }).nightAudit = audit
    const sample = () => {
      const canvas = document.querySelector<HTMLCanvasElement>(".sequence-canvas")
      const scene = document.querySelector<HTMLElement>(".hero-sequence")
      if (scene && canvas) {
        audit.lastFrame = Math.max(audit.lastFrame, Number(canvas.dataset.frame ?? -1))
        const white = Number(getComputedStyle(scene).getPropertyValue("--handoff-opacity"))
        if (white >= 0.999) audit.whiteBeforeContent = true
      }
      if (document.querySelector(".event-content")) {
        audit.earlyContent = !audit.whiteBeforeContent
        return
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
}

test("night button plays native frames, reaches white, then reveals dark content", async ({
  page,
}) => {
  test.setTimeout(45000)
  const dayDownloads: string[] = []
  const errors: string[] = []
  page.on("request", (request) => {
    if (request.url().includes("/images/menara-video/")) dayDownloads.push(request.url())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/?theme=dark&banner=photo&lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await expect(page.locator(".scene-base")).toHaveAttribute("src", /menara-night/)
  // A gradient on the whole title box covers the night sky with a pale rectangle.
  await expect(page.locator(".place-title")).toHaveCSS("background-image", "none")
  await expect(page.locator(".place-title span")).toHaveCSS("background-clip", "text")
  await watchHandoff(page)
  await page.locator(".enter-school").click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 20000 })
  const audit = await page.evaluate(
    () =>
      (
        window as unknown as {
          nightAudit: { lastFrame: number; whiteBeforeContent: boolean; earlyContent: boolean }
        }
      ).nightAudit,
  )
  expect(audit.lastFrame).toBe(142)
  expect(audit.whiteBeforeContent).toBe(true)
  expect(audit.earlyContent).toBe(false)
  await expect(page.locator(".night-arrival-light")).toHaveCount(0)
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await expect(page.locator(".event-content")).toHaveCSS("background-color", "rgb(9, 15, 38)")
  expect(dayDownloads).toEqual([])
  expect(errors).toEqual([])
})

test("night scroll stays gated and the logo returns to the same night frame", async ({ page }) => {
  test.setTimeout(45000)
  const returnedFilms: string[] = []
  page.on("request", (request) => {
    if (request.url().endsWith("/return.mp4")) returnedFilms.push(request.url())
  })
  await page.goto("/?theme=dark&lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await page.mouse.wheel(0, 220)
  await expect
    .poll(() => page.locator(".sequence-canvas").getAttribute("data-frame").then(Number))
    .toBeGreaterThan(10)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator(".event-content")).toHaveCount(0)
  await expect(page.locator(".site-header")).toHaveAttribute("aria-hidden", "true")
  await watchHandoff(page)
  for (let step = 0; step < 8; step++) {
    await page.mouse.wheel(0, 220)
    await page.waitForTimeout(110)
  }
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 15000 })
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 15000,
  })
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
  await expect(page.locator(".scene-base")).toHaveAttribute("src", /menara-night/)
  await expect(page.locator(".intro-controls .theme-switch")).toHaveAttribute(
    "aria-checked",
    "true",
  )
  await expect(page.locator(".enter-school")).toBeEnabled()
  expect(returnedFilms.some((url) => url.includes("/menara-night/return.mp4"))).toBe(true)
  expect(returnedFilms.some((url) => url.includes("/menara-video/return.mp4"))).toBe(false)
})

test("theme can change from both scenes and survives language, reload and return", async ({
  page,
}) => {
  test.setTimeout(45000)
  await page.goto("/?theme=light&banner=photo&lang=fr")
  await page.locator(".intro-controls .theme-switch").click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await expect(page.locator(".scene-base")).toHaveAttribute("src", /menara-night/)
  await page.goto("/?banner=photo&lang=fr")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await skipIntro(page)
  await page.locator(".header-utilities .language-switch").click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await page.locator(".header-utilities .theme-switch").click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
  await expect(page.locator("#ecole")).toBeVisible()
  await page.locator(".header-utilities .theme-switch").click()
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 15000,
  })
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(page.locator(".intro-controls .theme-switch")).toHaveAccessibleName("Dark mode")
  await expect(page.locator(".scene-base")).toHaveAttribute("src", /menara-night/)
})

for (const profile of [
  { name: "small phone", width: 320, height: 700, engine: "chromium" },
  { name: "iPhone WebKit", width: 390, height: 844, engine: "webkit" },
  { name: "iPad WebKit", width: 820, height: 1180, engine: "webkit" },
  { name: "desktop", width: 1440, height: 1000, engine: "chromium" },
]) {
  test(`dark controls, disclosures and footer remain usable on ${profile.name}`, async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(45000)
    const ownBrowser = profile.engine === "webkit" ? await webkit.launch() : null
    const context = await (ownBrowser ?? browser).newContext({
      ...(profile.width < 1000 ? devices["iPhone 13"] : {}),
      viewport: { width: profile.width, height: profile.height },
      baseURL,
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      await page.goto("/?theme=dark&banner=photo&lang=fr")
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
      const host = (await page.locator(".intro-host").boundingBox())!
      const control = (await page.locator(".intro-controls").boundingBox())!
      expect(host.x + host.width).toBeLessThanOrEqual(control.x + 1)
      expect(control.x + control.width).toBeLessThanOrEqual(profile.width)
      await skipIntro(page)
      const logo = (await page.locator(".header-wordmark").boundingBox())!
      const utility = (await page.locator(".header-utilities").boundingBox())!
      expect(logo.x + logo.width).toBeLessThanOrEqual(utility.x + 1)
      expect(utility.x + utility.width).toBeLessThanOrEqual(profile.width - 10)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        profile.width,
      )
      const summary = page.locator(".practical-questions summary").first()
      await summary.scrollIntoViewIfNeeded()
      await summary.click()
      await expect(page.locator(".practical-questions details").first()).toHaveAttribute("open", "")
      await expect(summary).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
      await page.locator(".rdf-scene").scrollIntoViewIfNeeded()
      await expect(page.locator(".rdf-bar,.rdf-interaction-hint")).toHaveCount(0)
      await expect(page.locator(".smartt-footer")).toHaveCSS("background-color", "rgb(9, 15, 38)")
      await page.waitForTimeout(2000)
      await page.screenshot({
        path: test.info().outputPath(`smartt-dark-${profile.width}.png`),
      })
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await ownBrowser?.close()
    }
  })
}
