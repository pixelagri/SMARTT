import { expect, test } from "@playwright/test"

for (const width of [1440, 390])
  test(`the booklet slides, enlarges and downloads at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/?lang=fr#ecole")
    await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
    const booklet = page.locator(".booklet")
    const pages = booklet.locator(".booklet-pages")
    await booklet.scrollIntoViewIfNeeded()
    await expect(pages.locator("li")).toHaveCount(4)
    const next = booklet.getByRole("button", { name: "Page suivante" })
    await expect(booklet.getByRole("button", { name: "Page précédente" })).toHaveAttribute(
      "aria-disabled",
      "true",
    )
    // Wide screens show two pages at once, so the end is reached in fewer steps.
    for (let step = 0; step < 3; step++) await next.click({ force: true })
    await expect(next).toHaveAttribute("aria-disabled", "true")
    const last = pages.locator("li").last()
    await expect(last).toBeInViewport({ ratio: 0.5 })
    await last.getByRole("button").click()
    const dialog = page.locator(".poster-dialog")
    await expect(dialog).toBeVisible()
    const box = (await dialog.locator("img").boundingBox())!
    expect(box.height / box.width).toBeCloseTo(1018 / 720, 1)
    expect(box.y + box.height).toBeLessThanOrEqual(844)
    await page.keyboard.press("Escape")
    const download = page.waitForEvent("download")
    await booklet.getByRole("link", { name: "Télécharger le livret" }).click()
    expect((await download).suggestedFilename()).toBe("smartt-27-booklet.pdf")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

test("the Monday 14:30 session names Mohamed Elmehdi Saidi in both languages", async ({ page }) => {
  for (const [lang, title] of [
    ["fr", "Ressources en eau au Maroc"],
    ["en", "Water resources in Morocco"],
  ]) {
    await page.goto(`/?lang=${lang}#programme`)
    const row = page.locator(".agenda-table tr", { hasText: "14:30 – 14:45" })
    await expect(row).toContainText(title)
    await expect(row).toContainText("Mohamed Elmehdi Saidi")
    await expect(page.locator("body")).not.toContainText(/Agence du Bassin|Basin Agency/)
  }
})
