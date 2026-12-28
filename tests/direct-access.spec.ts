import { expect, test } from "@playwright/test"

for (const width of [1440, 390]) {
  test(`shared section link opens its section without the intro at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto("/?lang=en#programme")
    await expect(page.locator("#programme-heading")).toBeInViewport()
    await expect(page.locator("#menara-intro")).toHaveCount(0)
    await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
    const gap = await page.evaluate(
      () =>
        document.querySelector("#programme-heading")!.getBoundingClientRect().top -
        document.querySelector(".glass-header")!.getBoundingClientRect().bottom,
    )
    expect(gap).toBeGreaterThan(20)
    expect(gap).toBeLessThan(45)
  })

  test(`visible skip leaves the intro during playback at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto("/?lang=fr")
    const skip = page.getByRole("button", { name: "Passer l’intro" })
    await expect(skip).toBeInViewport()
    await page.locator(".enter-school").click()
    await skip.click()
    await expect(page.locator("#school-heading")).toBeInViewport({ timeout: 2500 })
  })
}

test("today's programme opens by itself during the school", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-05T09:00:00+01:00"))
  await page.goto("/?lang=fr#programme")
  await expect(page.locator(".agenda-day[open]")).toHaveCount(1)
  await expect(page.locator(".agenda-day[open] .agenda-date")).toHaveText("Mardi 5 janvier 2027")
})

test("programme files are served", async ({ request }) => {
  for (const path of ["smartt-27-programme-fr.pdf", "smartt-27-programme-en.pdf"])
    expect((await (await request.get(`/programme/${path}`)).body()).subarray(0, 5).toString()).toBe(
      "%PDF-",
    )
  for (const path of ["smartt-27-fr.ics", "smartt-27-en.ics"])
    expect(await (await request.get(`/programme/${path}`)).text()).toMatch(/^BEGIN:VCALENDAR/)
})
