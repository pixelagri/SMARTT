import { expect, test } from "@playwright/test"

for (const width of [1440, 390]) {
  test(`the three sheets and every speaker poster load, enlarge and close at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/?lang=fr#intervenants")
    // Let the direct link finish positioning before scrolling elsewhere.
    await expect(page.locator("#intervenants h2")).toBeInViewport()
    await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
    await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
    const posters = page.locator(".poster-button:not(.booklet *, .discover *)")
    await expect(posters).toHaveCount(16)
    const dialog = page.locator(".poster-dialog")
    for (let index = 0; index < 16; index++) {
      const poster = posters.nth(index)
      await poster.scrollIntoViewIfNeeded()
      const loaded = (image: HTMLImageElement) => image.complete && image.naturalWidth
      await expect
        .poll(() => poster.locator("img").evaluate(loaded))
        .toBe(index > 0 && index < 14 ? 640 : 960)
      await poster.click()
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.locator("img").evaluate(loaded)).toBe(1440)
      const box = (await dialog.locator("img").boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(box.y + box.height).toBeLessThanOrEqual(844)
      const close = (await dialog.getByRole("button").boundingBox())!
      expect(close.y).toBeGreaterThanOrEqual(0)
      expect(close.y + close.height).toBeLessThanOrEqual(box.y)
      if (index % 3 === 0) await page.keyboard.press("Escape")
      else if (index % 3 === 1) await dialog.getByRole("button").click()
      else await page.mouse.click(4, 4)
      await expect(dialog).toBeHidden()
      await expect(poster).toBeFocused()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test("every speaker with a poster has a biography, in both languages", async ({ page }) => {
  for (const [lang, extract] of [
    ["fr", "Docteure en hydrogéologie"],
    ["en", "With a doctorate in hydrogeology"],
  ]) {
    await page.goto(`/?lang=${lang}#intervenants`)
    const withPoster = page.locator(".speaker", { has: page.locator(".poster-button") })
    await expect(withPoster).toHaveCount(13)
    await expect(withPoster.locator(".speaker-biography")).toHaveCount(13)
    await expect(withPoster.filter({ hasText: "Rachida Lyazidi" })).toContainText(extract)
  }
})
