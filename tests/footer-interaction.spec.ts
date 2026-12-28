import { devices, expect, test, webkit, type Page } from "@playwright/test"

async function enterFooter(page: Page, route = "/?lang=fr", stillMist = false) {
  if (stillMist) {
    // Freeze ambient drift only in this browser response, isolating actual input
    // from the background animation. The checked-in production source is intact.
    await page.route("**/src/components/sections/smartt-footer.tsx*", async (request) => {
      const response = await request.fetch()
      const body = await response.text()
      expect(body).toMatch(/drift:\s*1/)
      await request.fulfill({ response, body: body.replace(/drift:\s*1/, "drift: 0") })
    })
  }
  await page.goto(route)
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await page.locator(".rdf-scene").scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      page.locator(".rdf-scene canvas").evaluate((node) => (node as HTMLCanvasElement).width),
    )
    .toBeGreaterThan(1)
  await page.waitForTimeout(3600)
}

async function pixels(page: Page) {
  return page.locator(".rdf-scene canvas").evaluate((node) => {
    const canvas = node as HTMLCanvasElement
    const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data
    let hash = 2166136261
    for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data[i], 16777619)
    return hash >>> 0
  })
}

async function point(page: Page, x = 0.7, y = 0.8) {
  const bounds = (await page.locator(".rdf-scene").boundingBox())!
  return { x: bounds.x + bounds.width * x, y: bounds.y + bounds.height * y }
}

test("pointer clearing, crest readout and click gust respond independently of ambient drift", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await enterFooter(page, "/?lang=fr", true)
  const idle = await pixels(page)
  await page.waitForTimeout(220)
  expect(await pixels(page)).toBe(idle)
  const target = await point(page)
  await page.mouse.move(target.x, target.y)
  await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "1")
  await expect(page.locator(".rdf-alt span")).toContainText("Relief illustré")
  await expect.poll(() => pixels(page)).not.toBe(idle)
  await page.waitForTimeout(1400)
  const hover = await pixels(page)
  const startMarker = await page.locator(".rdf-alt").getAttribute("style")
  await page.mouse.click(target.x, target.y)
  await expect.poll(() => pixels(page)).not.toBe(hover)
  const next = await point(page, 0.3)
  await page.mouse.move(next.x, next.y)
  await expect.poll(() => page.locator(".rdf-alt").getAttribute("style")).not.toBe(startMarker)
  await page.mouse.move(0, 0)
  await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "0")
})

test("reduced motion retains direct exploration without idle movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await enterFooter(page)
  const idle = await pixels(page)
  await page.waitForTimeout(250)
  expect(await pixels(page)).toBe(idle)
  const target = await point(page)
  await page.mouse.move(target.x, target.y)
  await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "1")
  await expect.poll(() => pixels(page)).not.toBe(idle)
  const explored = await pixels(page)
  await page.waitForTimeout(250)
  expect(await pixels(page)).toBe(explored)
  await page.mouse.click(target.x, target.y)
  await expect.poll(() => pixels(page)).not.toBe(explored)
  const gust = await pixels(page)
  await page.waitForTimeout(250)
  expect(await pixels(page)).toBe(gust)
})

test("keyboard explores illustrated crests and clears the marker", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await enterFooter(page, "/?lang=en")
  const scene = page.locator(".rdf-scene")
  await expect(scene).toHaveAttribute("tabindex", "0")
  await expect(scene).toHaveAccessibleName(/Interactive illustrated terrain/)
  await scene.focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "1")
  await expect(page.locator(".rdf-alt span")).toContainText("Illustrated terrain")
  const crest = await pixels(page)
  await page.keyboard.press("Enter")
  await expect.poll(() => pixels(page)).not.toBe(crest)
  await page.keyboard.press("Escape")
  await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "0")
})

for (const engine of ["chromium", "webkit"] as const) {
  test(`${engine} phone tap exposes and then releases the illustrated marker`, async ({
    browser,
    baseURL,
  }) => {
    const ownBrowser = engine === "webkit" ? await webkit.launch() : null
    const context = await (ownBrowser ?? browser).newContext({
      ...devices["iPhone 13"],
      baseURL,
      reducedMotion: "reduce",
    })
    const page = await context.newPage()
    try {
      await enterFooter(page)
      const idle = await pixels(page)
      const target = await point(page)
      await page.touchscreen.tap(target.x, target.y)
      await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "1")
      await expect.poll(() => pixels(page)).not.toBe(idle)
      const label = (await page.locator(".rdf-alt span").boundingBox())!
      expect(label.x).toBeGreaterThanOrEqual(0)
      expect(label.x + label.width).toBeLessThanOrEqual(390)
      await expect(page.locator(".rdf-alt")).toHaveCSS("opacity", "0", { timeout: 3000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    } finally {
      await context.close()
      await ownBrowser?.close()
    }
  })
}

test("a native touch swipe over the range keeps document scrolling available", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ ...devices["iPhone 13"], baseURL })
  const page = await context.newPage()
  try {
    await enterFooter(page)
    const target = await point(page, 0.5, 0.45)
    const before = await page.evaluate(() => scrollY)
    const session = await context.newCDPSession(page)
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [target] })
    for (let step = 1; step <= 6; step++) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: target.x, y: target.y + step * 24 }],
      })
      await page.waitForTimeout(25)
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before - 50)
  } finally {
    await context.close()
  }
})

test("footer terrain is uncluttered and its logo scrambles without shifting", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await enterFooter(page)
  await expect(page.locator(".rdf-bar, .rdf-interaction-hint")).toHaveCount(0)
  const logo = page.locator(".smartt-footer .rdf-logo")
  await logo.scrollIntoViewIfNeeded()
  await page.waitForTimeout(1100)
  const before = await logo.boundingBox()
  await logo.hover()
  await expect
    .poll(() => page.locator(".footer-wordmark-live").textContent(), { intervals: [30] })
    .not.toBe("SMARTT-27")
  await expect(page.locator(".footer-wordmark-live")).toHaveText("SMARTT-27")
  const after = await logo.boundingBox()
  expect(Math.abs(before!.width - after!.width)).toBeLessThan(1)
  await page.mouse.move(0, 0)
  await logo.focus()
  await expect
    .poll(() => page.locator(".footer-wordmark-live").textContent(), { intervals: [30] })
    .not.toBe("SMARTT-27")
  await logo.click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 15000,
  })
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
})
