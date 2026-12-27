import { expect, test } from "@playwright/test"

for (const width of [1440, 390]) {
  test(`every speaker poster loads, enlarges and closes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/#intervenants")
    const posters = page.locator(".speaker-poster")
    await expect(posters).toHaveCount(12)
    const dialog = page.locator(".poster-dialog")
    for (let index = 0; index < 12; index++) {
      const poster = posters.nth(index)
      await poster.scrollIntoViewIfNeeded()
      const loaded = (image: HTMLImageElement) => image.complete && image.naturalWidth
      await expect.poll(() => poster.locator("img").evaluate(loaded)).toBe(640)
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
