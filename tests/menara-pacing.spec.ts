import { expect, test, type Page } from "@playwright/test"
import { advanceMenaraTimeline, menaraFrameProgress } from "../src/lib/menara-timing"

test("daylight phases align with night without reversing or changing endpoints", () => {
  expect(menaraFrameProgress(0, "light")).toBe(0)
  expect(menaraFrameProgress(1, "light")).toBe(1)
  expect(menaraFrameProgress(0.15, "light")).toBe(0.15)
  expect(menaraFrameProgress(80 / 142, "light") * 143).toBeCloseTo(96, 8)
  expect(menaraFrameProgress(100 / 142, "light") * 143).toBeCloseTo(110, 8)
  expect(menaraFrameProgress(135 / 142, "light") * 143).toBeCloseTo(128, 8)
  let previous = 0
  for (let step = 0; step <= 2000; step++) {
    const progress = step / 2000
    const frame = menaraFrameProgress(progress, "light")
    expect(frame).toBeGreaterThanOrEqual(previous)
    expect(frame).toBeLessThanOrEqual(1)
    expect(menaraFrameProgress(progress, "dark")).toBe(progress)
    previous = frame
  }
})

test("long rendering steps remain bounded in native-frame space in both themes", () => {
  for (const theme of ["light", "dark"] as const) {
    const frames = theme === "light" ? 144 : 143
    for (const elapsed of [1000 / 60, 1000 / 30, 250, 1000]) {
      for (let step = 0; step < 100; step++) {
        const before = step / 100
        const after = advanceMenaraTimeline(before, elapsed, frames, theme)
        const nativeStep =
          (menaraFrameProgress(after, theme) - menaraFrameProgress(before, theme)) * (frames - 1)
        expect(after).toBeGreaterThanOrEqual(before)
        expect(after).toBeLessThanOrEqual(1)
        expect(nativeStep).toBeLessThanOrEqual(3.000001)
      }
    }
  }
})

interface PacingAudit {
  phaseAt: number
  startAt: number
  lastFrame: number
  maxFrameStep: number
  whitePainted: boolean
  contentBeforeWhite: boolean
}

async function watchEntry(page: Page, phaseFrame: number) {
  await page.evaluate((phase) => {
    const audit: PacingAudit = {
      phaseAt: 0,
      startAt: 0,
      lastFrame: 0,
      maxFrameStep: 0,
      whitePainted: false,
      contentBeforeWhite: false,
    }
    Object.assign(window, { pacingAudit: audit })
    const observer = new MutationObserver(() => {
      const frame = Number(document.querySelector<HTMLElement>(".sequence-canvas")?.dataset.frame)
      if (Number.isFinite(frame) && frame !== audit.lastFrame) {
        if (!audit.startAt) audit.startAt = performance.now()
        if (frame >= phase && !audit.phaseAt) audit.phaseAt = performance.now()
        audit.maxFrameStep = Math.max(audit.maxFrameStep, frame - audit.lastFrame)
        audit.lastFrame = frame
      }
    })
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-frame"],
    })
    const sample = () => {
      const scene = document.querySelector<HTMLElement>(".hero-sequence")
      if (scene && Number(getComputedStyle(scene).getPropertyValue("--handoff-opacity")) >= 0.999)
        audit.whitePainted = true
      if (document.querySelector(".event-content")) {
        audit.contentBeforeWhite = !audit.whitePainted
        observer.disconnect()
      } else requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }, phaseFrame)
}

async function audit(page: Page): Promise<PacingAudit> {
  return page.evaluate(() => (window as unknown as { pacingAudit: PacingAudit }).pacingAudit)
}

async function returnToOpening(page: Page, theme: "light" | "dark") {
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "true")
  await expect(page.locator(".event-content")).toHaveCount(0)
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 10000,
  })
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
  expect(Number(await page.locator(".hero-sequence").getAttribute("data-progress"))).toBe(0)
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-ambient", "true")
  await expect(page.locator(".scene-base")).toHaveAttribute(
    "src",
    theme === "light" ? /menara-video/ : /menara-night/,
  )
}

for (const profile of [
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "phone", width: 390, height: 844, mobile: true },
]) {
  test(`both themes share door timing, gated scroll and smooth return on ${profile.name}`, async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(60000)
    const context = await browser.newContext({
      baseURL,
      viewport: { width: profile.width, height: profile.height },
      isMobile: profile.mobile,
      hasTouch: profile.mobile,
      deviceScaleFactor: profile.mobile ? 2 : 1,
    })
    const page = await context.newPage()
    const touch = profile.mobile ? await context.newCDPSession(page) : null
    const swipe = async (distance: number) => {
      if (!touch) return
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: 195, y: 700 }],
      })
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: 195, y: 700 - distance }],
      })
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    }
    const phaseTimes: number[] = []
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      for (const theme of ["light", "dark"] as const) {
        await page.goto(`/?theme=${theme}&lang=fr`)
        await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
        await watchEntry(page, theme === "light" ? 96 : 80)
        if (profile.mobile) await page.locator(".enter-school").tap()
        else await page.locator(".enter-school").click()
        await expect(page.locator("#ecole")).toBeVisible({ timeout: 12000 })
        const button = await audit(page)
        expect(button.lastFrame).toBe(theme === "light" ? 143 : 142)
        expect(button.maxFrameStep).toBeLessThanOrEqual(3)
        expect(button.whitePainted).toBe(true)
        expect(button.contentBeforeWhite).toBe(false)
        phaseTimes.push(button.phaseAt - button.startAt)
        await returnToOpening(page, theme)

        // Both input routes use the same logical timeline. Hold at the opening
        // landmark before completing so an early content release cannot pass.
        if (profile.mobile) {
          await swipe(479)
        } else {
          // Wheel events are capped at 220px each by the real intro handler.
          for (const delta of [220, 220, 220, 100.56]) await page.mouse.wheel(0, delta)
        }
        const expectedFrame = theme === "light" ? 96 : 80
        await expect
          .poll(() => page.locator(".sequence-canvas").getAttribute("data-frame").then(Number))
          .toBeGreaterThanOrEqual(expectedFrame - 1)
        expect(
          Number(await page.locator(".sequence-canvas").getAttribute("data-frame")),
        ).toBeLessThanOrEqual(expectedFrame + 1)
        expect(await page.evaluate(() => scrollY)).toBe(0)
        await expect(page.locator(".event-content")).toHaveCount(0)
        await expect(page.locator(".site-header")).toHaveAttribute("aria-hidden", "true")
        await watchEntry(page, expectedFrame)
        if (profile.mobile) await swipe(500)
        else for (let step = 0; step < 4; step++) await page.mouse.wheel(0, 220)
        await expect(page.locator("#ecole")).toBeVisible({ timeout: 10000 })
        const scroll = await audit(page)
        expect(scroll.whitePainted).toBe(true)
        expect(scroll.contentBeforeWhite).toBe(false)
        await returnToOpening(page, theme)
      }
      expect(Math.abs(phaseTimes[0] - phaseTimes[1])).toBeLessThan(400)
      expect(errors).toEqual([])
    } finally {
      await context.close()
    }
  })
}
