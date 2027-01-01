import { test, expect, type Page } from "@playwright/test"

const enter = (page: Page) => page.locator(".enter-school")
const frameNumber = (page: Page) =>
  page
    .locator(".sequence-canvas")
    .evaluate((element) => Number((element as HTMLElement).dataset.frame ?? -1))
const introProgress = (page: Page) =>
  page
    .locator(".hero-sequence")
    .evaluate((element) => Number((element as HTMLElement).dataset.progress))

async function scrubForwardTo(page: Page, minimumProgress: number) {
  // Small physical wheel steps leave a measurable white frame before the final handoff.
  for (let step = 0; step < 24 && (await introProgress(page)) < minimumProgress; step++) {
    await page.mouse.wheel(0, 80)
    await page.waitForTimeout(450)
  }
  expect(await introProgress(page)).toBeGreaterThanOrEqual(minimumProgress)
}

async function enterWithReducedMotion(page: Page, url = "/?lang=fr") {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(url)
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
}

test("arrival shows event facts, institution marks, live gradient identity and entry controls", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/?lang=fr")
  await expect(page).toHaveTitle(/SMARTT-27/)
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator(".site-header")).toHaveAttribute("inert", "")
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".hero-information, .hero-apply")).toHaveCount(0)
  await expect(page.locator(".intro-information")).toBeVisible()
  await expect(page.locator(".identity-plane")).toContainText("4–7 janvier 2027")
  await expect(page.locator(".identity-plane")).toContainText("Participation gratuite")
  await expect(page.locator(".intro-host img, .intro-partners img")).toHaveCount(7)
  await expect(page.locator(".place-title")).toHaveText("MARRAKESH")
  await expect(enter(page)).toBeVisible()
  const gradient = await page
    .locator(".place-title span")
    .evaluate((element) => getComputedStyle(element).backgroundImage)
  expect(gradient).toContain("rgb(73, 96, 160)")
  expect(gradient).toContain("rgb(217, 206, 236)")
  await expect
    .poll(() =>
      page.locator(".scene-base").evaluate((element) => (element as HTMLImageElement).naturalWidth),
    )
    .toBe(1920)
  expect(
    await page
      .locator(".scene-base")
      .evaluate((element) => (element as HTMLImageElement).naturalHeight),
  ).toBe(1080)
  expect(
    await page.evaluate(() => ({
      y: scrollY,
      overflow: document.documentElement.scrollWidth > innerWidth,
    })),
  ).toEqual({ y: 0, overflow: false })
  expect(errors).toEqual([])
})

test("ambient identity cycles both ways automatically without playback controls", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const seen = new Set<string>()
    Object.assign(window, { identityWords: seen })
    new MutationObserver(() => {
      const word = document.querySelector(".place-title span")?.textContent
      if (word) seen.add(word)
    }).observe(document, { childList: true, characterData: true, subtree: true })
  })
  await page.goto("/?lang=fr")
  const identity = page.locator(".place-title")
  await expect(identity).toHaveText("SMARTT-27", { timeout: 5000 })
  await expect(identity).toHaveText("MARRAKESH", { timeout: 5000 })
  const seen = await page.evaluate(() =>
    Array.from((window as Window & { identityWords: Set<string> }).identityWords),
  )
  expect(seen).toEqual(expect.arrayContaining(["SMARTT-27", "MARRAKESH"]))
  expect(seen.some((word) => word !== "SMARTT-27" && word !== "MARRAKESH")).toBe(true)
  await expect(page.locator(".ambient-toggle")).toHaveCount(0)
  const satellite = page.locator(".scene-satellite")
  expect(await satellite.evaluate((element) => getComputedStyle(element).animationPlayState)).toBe(
    "running",
  )
  const position = await satellite.evaluate((element) => getComputedStyle(element).transform)
  await expect
    .poll(() => satellite.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(position)
  await expect(identity).toHaveText("SMARTT-27", { timeout: 5000 })
})

test("wheel scrubs and reverses frames without scrolling content, then white unlocks the page", async ({
  page,
}) => {
  await page.goto("/?lang=fr")
  await expect.poll(() => frameNumber(page)).toBe(0)
  await scrubForwardTo(page, 0.48)
  await expect.poll(() => frameNumber(page)).toBeGreaterThan(65)
  const forwardFrame = await frameNumber(page)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  await page.mouse.wheel(0, -220)
  await expect.poll(() => frameNumber(page)).toBeLessThan(forwardFrame - 15)
  await page.waitForTimeout(450)
  await scrubForwardTo(page, 0.94)
  expect(await introProgress(page)).toBeLessThan(0.999)
  // The daylight film reaches its white doorway from native frame 126 onwards.
  await expect.poll(() => frameNumber(page)).toBeGreaterThanOrEqual(126)
  const white = await page.locator(".sequence-canvas").evaluate((element) => {
    const canvas = element as HTMLCanvasElement
    return Array.from(
      canvas.getContext("2d")!.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data,
    )
  })
  expect(white.slice(0, 3).every((channel) => channel >= 250)).toBe(true)
  await expect(page.locator(".site-header")).toBeHidden()
  await page.mouse.wheel(0, 220)
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
  await expect(page.locator(".hero-sequence")).toHaveCount(0)
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test("return completes when native frame zero paints before logical progress reaches zero", async ({
  page,
}) => {
  await page.route("**/menara-video/return.mp4", (route) => route.abort())
  await page.addInitScript(() => {
    // Fixed 8ms rendering ticks reach progress 1/300: native frame 0 is
    // already nearest, although the logical playhead has not yet reached zero.
    const request = window.requestAnimationFrame.bind(window)
    let previousFrame = -1
    let elapsed = 0
    window.requestAnimationFrame = (callback) =>
      request((time) => {
        if (time !== previousFrame) {
          previousFrame = time
          elapsed += 8
        }
        callback(elapsed)
      })
    const draws: number[] = []
    Object.assign(window, { nearZeroReturnDraws: draws })
    const draw = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (...args: unknown[]) {
      Reflect.apply(draw, this, args)
      if (!this.canvas.matches(".sequence-canvas")) return
      const scene = this.canvas.closest<HTMLElement>('.hero-sequence[data-returning="true"]')
      const progress = Number(scene?.dataset.progress)
      if (progress > 0.001 && progress < 0.0035) draws.push(progress)
    }
  })
  await enterWithReducedMotion(page)
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-return-player", "frames")
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 12000,
  })
  const draws = await page.evaluate(
    () => (window as Window & { nearZeroReturnDraws: number[] }).nearZeroReturnDraws,
  )
  expect(draws.length).toBeGreaterThan(0)
  await expect.poll(() => frameNumber(page)).toBe(0)
  await expect.poll(() => introProgress(page)).toBe(0)
  await expect(enter(page)).toBeEnabled()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-ambient", "true")
})

test("a failed reverse frame recovers to the landscape and entry remains usable", async ({
  page,
}) => {
  await enterWithReducedMotion(page)
  await page.route("**/menara-video/return.mp4", (route) => route.abort())
  await page.route("**/menara-video/desktop/frame-14*.webp", (route) => route.abort())
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false")
  await expect.poll(() => introProgress(page)).toBe(0)
  await expect(page.locator(".sequence-error")).toBeVisible()
  await expect(page.locator(".scene-white-light")).toHaveCSS("opacity", "0")
  await enter(page).click()
  await expect(page.locator("#ecole")).toBeVisible()
})

test("native return holds its final picture until the landing canvas is ready", async ({
  page,
}) => {
  let releaseFrame: () => void = () => {}
  const frameGate = new Promise<void>((resolve) => {
    releaseFrame = resolve
  })
  await page.route("**/menara-video/desktop/frame-000.webp", async (route) => {
    await frameGate
    // The initial intro can be disposed while its cold first-frame request waits.
    await route.continue().catch(() => {})
  })
  try {
    await page.goto("/?lang=fr", { waitUntil: "domcontentloaded" })
    await page.locator(".skip-link").focus()
    await page.keyboard.press("Enter")
    await expect(page.locator("#ecole")).toBeVisible()
    await page.locator(".header-wordmark").click()
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-return-player", "video")
    await expect
      .poll(
        () => page.locator(".return-film").evaluate((node) => (node as HTMLVideoElement).ended),
        { timeout: 7000 },
      )
      .toBe(true)
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "true")
    await expect(page.locator(".return-film")).toBeVisible()
    await expect(page.locator(".scene-white-light")).toHaveCSS("opacity", "0")
    await expect(page.locator("#ecole")).toHaveCount(0)
    releaseFrame()
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false")
    await expect(page.locator(".return-film")).toHaveCount(0)
    await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
    await expect.poll(() => frameNumber(page)).toBe(0)
    await expect(page.locator(".sequence-canvas")).toHaveCSS("opacity", "1")
    await expect(enter(page)).toBeEnabled()
  } finally {
    releaseFrame()
  }
})

for (const mode of ["raf-only", "dropped-last-frame"] as const) {
  test(`native return finishes with ${mode} video callbacks`, async ({ page }) => {
    await page.addInitScript((callbackMode) => {
      const prototype = HTMLVideoElement.prototype
      if (callbackMode === "raf-only") {
        Object.defineProperty(prototype, "requestVideoFrameCallback", {
          value: undefined,
          configurable: true,
        })
        Object.defineProperty(prototype, "cancelVideoFrameCallback", {
          value: undefined,
          configurable: true,
        })
      } else {
        const request = prototype.requestVideoFrameCallback
        prototype.requestVideoFrameCallback = function (callback) {
          return request.call(this, (time, metadata) => {
            if (metadata.mediaTime > 2.3) return
            callback(time, metadata)
          })
        }
      }
    }, mode)
    await enterWithReducedMotion(page)
    await page.locator(".header-wordmark").click()
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-return-player", "video")
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
      timeout: 7000,
    })
    await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
    await expect.poll(() => frameNumber(page)).toBe(0)
    await expect(page.locator(".scene-white-light")).toHaveCSS("opacity", "0")
    await expect(enter(page)).toBeEnabled()
    await expect(page.locator(".hero-sequence")).toHaveAttribute("data-ambient", "true")
  })
}

test("the entry button plays the same sequence and reveals the compact navigation afterwards", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/?lang=fr")
  await expect.poll(() => frameNumber(page)).toBe(0)
  await page.evaluate(() => {
    const timing = { start: 0, end: 0, nativeFrames: 0 }
    Object.assign(window, { introTiming: timing })
    const observer = new MutationObserver(() => {
      const intro = document.querySelector<HTMLElement>(".hero-sequence")
      const nativeFrame = Number(
        document.querySelector<HTMLElement>(".sequence-canvas")?.dataset.frame ?? -1,
      )
      if (nativeFrame > 0 && nativeFrame < 143) timing.nativeFrames++
      if (intro && Number(intro.dataset.progress) > 0 && !timing.start)
        timing.start = performance.now()
      if (!intro && timing.start) {
        timing.end = performance.now()
        observer.disconnect()
      }
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-progress", "data-frame-blend"],
    })
  })
  await enter(page).click()
  await expect.poll(() => frameNumber(page)).toBeGreaterThan(10)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 7000 })
  const playback = await page.evaluate(() => {
    const timing = (
      window as Window & { introTiming: { start: number; end: number; nativeFrames: number } }
    ).introTiming
    return { milliseconds: timing.end - timing.start, nativeFrames: timing.nativeFrames }
  })
  expect(playback.milliseconds).toBeGreaterThan(4300)
  expect(playback.milliseconds).toBeLessThan(7000)
  expect(playback.nativeFrames).toBeGreaterThan(10)
  await expect(page.locator(".site-header")).not.toHaveAttribute("inert", "")
  await expect
    .poll(async () => (await page.locator(".site-header").boundingBox())!.y)
    .toBeGreaterThanOrEqual(19)
  const logo = await page.locator(".header-wordmark").boundingBox()
  const header = await page.locator(".glass-header").boundingBox()
  expect(logo!.x - header!.x).toBeGreaterThanOrEqual(5)
  expect(logo!.x - header!.x).toBeLessThanOrEqual(10)
  expect(header!.height).toBeLessThanOrEqual(66)
  expect(errors).toEqual([])
})

test("intro and authored content reveals are active by default", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?lang=en")
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator(".ambient-toggle")).toHaveCount(0)
  await expect(page.locator(".enter-school")).toContainText("Discover the school")
  await expect(page.locator(".motion-options")).toHaveCount(0)
  await expect(page.locator(".place-title")).toHaveText("SMARTT-27")
  expect(
    await page
      .locator(".scene-satellite")
      .evaluate((element) => getComputedStyle(element).animationPlayState),
  ).toBe("running")
  await page.keyboard.press("PageDown")
  await expect.poll(() => frameNumber(page)).toBeGreaterThan(20)
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator("#ecole")).toHaveCount(0)
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#school-heading")).toContainText("Context and objectives", {
    timeout: 2000,
  })
  await expect(page.locator("#school-heading")).toHaveAttribute("data-reveal-state", "revealed", {
    timeout: 5000,
  })
})

test("unavailable animation assets give an honest recovery route instead of trapping entry", async ({
  page,
}) => {
  await page.route("**/images/menara-video/manifest.json", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  )
  await page.goto("/?lang=fr")
  await expect(page.getByRole("status")).toContainText("Animation indisponible")
  await expect(page.locator("#ecole")).toHaveCount(0)
  await enter(page).click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 2000 })
  expect(await page.evaluate(() => document.documentElement.style.overflow)).not.toBe("hidden")
})

test("slow frame loading holds entry and starts the button playback only when images arrive", async ({
  page,
}) => {
  test.setTimeout(40000)
  let releaseManifest: () => void = () => {}
  const pendingManifest = new Promise<void>((resolve) => {
    releaseManifest = resolve
  })
  await page.route("**/images/menara-video/manifest.json", async (route) => {
    await pendingManifest
    await route.continue()
  })
  await page.goto("/?lang=fr")
  await enter(page).click()
  // Longer than the whole authored playback: network time must not consume its duration.
  await page.waitForTimeout(8500)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  releaseManifest()
  await expect
    .poll(
      async () => {
        const frame = await frameNumber(page)
        return frame > 0 && frame < 60
      },
      { timeout: 5000, intervals: [50, 100, 200] },
    )
    .toBe(true)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 11000 })
})

test("keyboard skip completes a clean white handoff even if loading fails during the fade", async ({
  page,
}) => {
  let failManifest: () => void = () => {}
  const pending = new Promise<void>((resolve) => {
    failManifest = resolve
  })
  await page.route("**/images/menara-video/manifest.json", async (route) => {
    await pending
    await route.fulfill({ status: 503, body: "Unavailable" })
  })
  await page.goto("/?lang=fr")
  await page.evaluate(() => {
    const audit = { white: false, covered: true }
    Object.assign(window, { skipAudit: audit })
    const sample = () => {
      const light = document.querySelector(".scene-white-light")
      if (!light) return
      if (Number(getComputedStyle(light).opacity) === 1) {
        audit.white = true
        const link = document.querySelector<HTMLAnchorElement>(".hero-sequence .skip-link")
        audit.covered = Boolean(link?.hidden) && !document.querySelector("#ecole")
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  failManifest()
  await expect(page.locator("#ecole")).toBeVisible()
  expect(
    await page.evaluate(
      () => (window as Window & { skipAudit: { white: boolean; covered: boolean } }).skipAudit,
    ),
  ).toEqual({ white: true, covered: true })
})

test("small screens preserve menu focus, language and application details after entry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await enterWithReducedMotion(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const menu = page.locator(".menu-button")
  await menu.click()
  await expect(menu).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Escape")
  await expect(menu).toBeFocused()
  await expect(menu).toHaveAttribute("aria-expanded", "false")
  await page.getByRole("switch", { name: /Version anglaise|French version/ }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await menu.click()
  await page
    .locator("#mobile-navigation")
    .getByRole("link", { name: "Applications closed", exact: true })
    .click()
  await expect(page).toHaveURL(/^(?!.*lang=fr).*#candidature$/)
  await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("inert", "")
  await expect(page.locator("#mobile-navigation")).toBeHidden()
  await expect(page.locator("#application-heading")).toContainText("closed")
})

test("touch gestures scrub the opening on a mobile viewport without moving the document", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    baseURL: "http://127.0.0.1:5176",
  })
  const page = await context.newPage()
  const frameRequests: string[] = []
  page.on("request", (request) => {
    if (/\/images\/menara-video\/.*\.webp$/.test(request.url())) frameRequests.push(request.url())
  })
  await page.goto("/?lang=fr")
  await expect.poll(() => frameNumber(page)).toBe(0)
  const cdp = await context.newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 190, y: 700 }],
  })
  for (const y of [650, 600, 550, 500, 450, 400, 350]) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y }] })
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await expect.poll(() => frameNumber(page)).toBeGreaterThan(40)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  expect(frameRequests.length).toBeGreaterThan(1)
  expect(frameRequests.every((url) => url.includes("/menara-video/mobile/"))).toBe(true)
  await context.close()
})

test("keyboard skip, section links, bilingual copy and all six institutional logos remain available", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/?lang=fr")
  await page.keyboard.press("PageDown")
  await expect.poll(() => frameNumber(page)).toBeGreaterThan(5)
  await page.keyboard.press("Home")
  await expect.poll(() => frameNumber(page)).toBe(0)
  await page.getByRole("link", { name: "Aller au contenu", exact: true }).focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await page.locator(".desktop-links").getByRole("link", { name: "Programme", exact: true }).click()
  await expect(page).toHaveURL(/#programme$/)
  await expect(page.locator(".desktop-links a[href='#programme']")).toHaveAttribute(
    "aria-current",
    "location",
  )
  await page.getByRole("switch", { name: /Version anglaise|French version/ }).click()
  await expect(page).toHaveURL(/^(?!.*lang=fr).*#programme$/)
  await expect(page.locator("#programme h2")).toContainText("Programme")
  await page.locator(".desktop-practical a[href='#infos']").click()
  await expect(page.locator(".desktop-practical a[href='#infos']")).toHaveAttribute(
    "aria-current",
    "location",
  )
  await page.locator(".event-footer").scrollIntoViewIfNeeded()
  await expect(page.locator(".footer-institutions img")).toHaveCount(7)
  await expect
    .poll(() =>
      page
        .locator(".footer-institutions img")
        .evaluateAll((images) =>
          images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toBe(true)
})
