import { expect, test, webkit, type Page } from "@playwright/test"

async function waitForTheme(page: Page, theme: "light" | "dark") {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
  await expect(page.locator(".intro-controls .theme-switch")).toBeEnabled({ timeout: 8000 })
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "active")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
}

test("landing theme switch keeps its DOM and travels between both positions", async ({ page }) => {
  await page.goto("/?theme=light&lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  const original = await page.locator(".intro-controls .theme-switch").elementHandle()
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate(() => {
      const samples: number[] = []
      ;(window as unknown as { thumbSamples: number[] }).thumbSamples = samples
      const started = performance.now()
      const sample = () => {
        const thumb = document.querySelector(".intro-controls .theme-thumb")
        if (thumb) samples.push(new DOMMatrix(getComputedStyle(thumb).transform).m41)
        if (performance.now() - started < 2000) requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
    await page.locator(".intro-controls .theme-switch").click()
    await waitForTheme(page, theme)
    expect(await original!.evaluate((element) => element.isConnected)).toBe(true)
    expect(
      await page.evaluate(() =>
        (window as unknown as { thumbSamples: number[] }).thumbSamples.some(
          (x) => x > 0.5 && x < 31.5,
        ),
      ),
    ).toBe(true)
    await expect(page.locator(".enter-school")).toBeEnabled()
  }
})

test("slow theme preparation blocks scroll and play without leaving a stuck transition", async ({
  page,
}) => {
  await page.route("**/menara-night/**/frame-000.webp", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    await route.continue()
  })
  await page.goto("/?theme=light&lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await page.locator(".intro-controls .theme-switch").click()
  await expect(page.locator(".intro-controls .theme-switch")).toBeDisabled()
  await expect(page.locator(".enter-school")).toBeDisabled()
  await page.mouse.wheel(0, 660)
  await page.waitForTimeout(250)
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await waitForTheme(page, "dark")
  await expect(page.locator(".hero-stage")).toHaveCSS("background-image", "none")
  await expect(page.locator(".hero-stage")).toHaveCSS("background-color", "rgb(2, 9, 39)")
  await expect(page.locator(".event-content")).toHaveCount(0)
})

test("older-browser theme dissolve cleans up and retains native entry and return", async ({
  page,
}) => {
  test.setTimeout(45000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(document, "startViewTransition", { value: undefined })
  })
  await page.goto("/?theme=light&lang=fr")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await page.locator(".intro-controls .theme-switch").click()
  await waitForTheme(page, "dark")
  await expect(page.locator(".theme-transition-curtain")).toHaveCount(0)
  await page.locator(".enter-school").click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 20000 })
  await expect(page.locator(".night-arrival-light")).toHaveCount(0)
  await expect(page.locator(".header-wordmark")).toBeVisible()
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 15000,
  })
  await waitForTheme(page, "dark")
  await page.locator(".intro-controls .theme-switch").click()
  await waitForTheme(page, "light")
  await expect(page.locator(".theme-transition-curtain")).toHaveCount(0)
  expect(errors).toEqual([])
})

for (const profile of [
  { name: "small phone", width: 320, height: 740, webkit: false },
  { name: "iPhone", width: 390, height: 844, webkit: true },
  { name: "iPad", width: 820, height: 1180, webkit: true },
]) {
  test(`refined theme controls and logo assets fit ${profile.name}`, async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(45000)
    const ownBrowser = profile.webkit ? await webkit.launch() : null
    const context = await (ownBrowser ?? browser).newContext({
      viewport: { width: profile.width, height: profile.height },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      baseURL,
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      await page.goto("/?theme=light&lang=fr")
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
      await expect(page.locator(".intro-edition")).toHaveCount(0)
      await page.locator(".intro-controls .theme-switch").click()
      await waitForTheme(page, "dark")
      const host = (await page.locator(".intro-host").boundingBox())!
      const controls = (await page.locator(".intro-controls").boundingBox())!
      expect(host.x + host.width).toBeLessThanOrEqual(controls.x + 1)
      expect(controls.x + controls.width).toBeLessThanOrEqual(profile.width)
      const logos = page.locator(".intro-host-logos img, .intro-partners img")
      for (const logo of await logos.all()) {
        await expect(logo).toHaveAttribute("src", /-white\.(?:png|webp)$/)
        expect(
          await logo.evaluate(
            (element: HTMLImageElement) => element.complete && element.naturalWidth > 0,
          ),
        ).toBe(true)
        await expect(logo).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        profile.width,
      )
      await page.locator(".intro-controls .theme-switch").click()
      await waitForTheme(page, "light")
      for (const logo of await page.locator(".intro-host-logos img").all()) {
        await expect(logo).not.toHaveAttribute("src", /-white\.(?:png|webp)$/)
      }
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await ownBrowser?.close()
    }
  })
}
