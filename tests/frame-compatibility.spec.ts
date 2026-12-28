import { test, expect } from "@playwright/test"

test("video playback works without recent AbortSignal static methods", async ({ page }) => {
  const errors: string[] = []
  const frames: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (request) => {
    if (/\/images\/menara-video\/.*\.webp$/.test(request.url())) frames.push(request.url())
  })
  await page.addInitScript(() => {
    Object.defineProperty(AbortSignal, "any", { configurable: true, value: undefined })
    Object.defineProperty(AbortSignal, "timeout", { configurable: true, value: undefined })
  })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/?lang=fr")
  const canvas = page.locator(".sequence-canvas")
  await expect(canvas).toHaveAttribute("data-ready", "true")
  await page.mouse.wheel(0, 220)
  await expect
    .poll(() => canvas.evaluate((element) => Number((element as HTMLElement).dataset.frame)))
    .toBeGreaterThan(15)
  await expect(page.getByRole("status")).toHaveCount(0)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await page.locator(".enter-school").click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 8000 })
  expect(frames.length).toBeGreaterThan(100)
  expect(errors).toEqual([])
})
