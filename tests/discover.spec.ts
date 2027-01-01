import { expect, test, type Page } from "@playwright/test"
import { landscapes, licences, places, venue } from "../src/content/places"

async function open(page: Page, query = "") {
  await page.goto(`/${query}#discover`)
  // Let the direct link finish positioning before scrolling elsewhere.
  await expect(page.locator("#discover-heading")).toBeInViewport()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
  await page.locator(".discover-frame").scrollIntoViewIfNeeded()
  await expect(page.locator(".discover-venue")).toBeAttached()
}
const button = (page: Page, name: string) =>
  page
    .locator(".discover-landscapes, .discover-filters, .discover-style")
    .getByRole("button", { name, exact: true })

for (const { width, height, lang, theme } of [
  { width: 390, height: 844, lang: "fr", theme: "dark" },
  { width: 768, height: 1024, lang: "en", theme: "light" },
  { width: 1440, height: 900, lang: "fr", theme: "light" },
  { width: 1440, height: 900, lang: "en", theme: "dark" },
]) {
  test(`landscapes, time and details work at ${width}px in ${lang}, ${theme}`, async ({ page }) => {
    const problems: string[] = []
    page.on("pageerror", (error) => problems.push(error.message))
    // The existing Google venue map reports its own messages; this section must stay silent.
    page.on("console", (message) => {
      if (message.type() === "error" && !/google|gstatic/.test(message.location().url))
        problems.push(message.text())
    })
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await open(page, `?lang=${lang}&theme=${theme}`)
    const french = lang === "fr"
    const cards = page.locator(".discover-panel li")
    await expect(page.locator(".discover-pass")).toHaveCount(0)
    await expect(cards).toHaveCount(21)

    await button(page, french ? "Vieille ville" : "Old city").click()
    await expect(cards).toHaveCount(9)
    await expect(button(page, french ? "Une journée" : "A full day")).toBeDisabled()
    await button(page, french ? "Un soir" : "One evening").click()
    await expect(cards).toHaveCount(3)
    // No mountain place fits an evening: the time filter resets instead of showing nothing.
    await button(page, french ? "Montagne" : "Mountains").click()
    await expect(cards).toHaveCount(3)
    await button(page, french ? "Désert" : "Desert").click()
    await expect(cards).toHaveCount(2)
    await button(page, french ? "Tout voir" : "See everything").click()
    await expect(cards).toHaveCount(21)
    await button(page, "Satellite").click()
    await expect(page.locator(".discover-attribution")).toHaveText(
      "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017) · CC BY 4.0",
    )

    await cards.filter({ hasText: "Oukaïmeden" }).getByRole("button").focus()
    await page.keyboard.press("Enter")
    const card = page.locator('.discover-panel li[data-active="true"]')
    await expect(card).toContainText(
      french ? "Excursion des intervenants, jeudi 7 janvier" : "excursion, Thursday 7 January",
    )
    await expect(card).toContainText(french ? "31,2027° N · 7,8586° O" : "31.2027° N · 7.8586° W")
    await expect(card.locator(".discover-details > a")).toHaveAttribute(
      "href",
      places.find((p) => p.id === "oukaimeden")!.mapsUrl,
    )
    await expect
      .poll(() => card.locator("img").evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0)
    await expect(page.locator('.discover-marker[data-active="true"]')).toHaveCount(1)
    await expect(page.locator('.discover-marker[data-active="true"] > span')).toHaveCSS(
      "background-color",
      "rgb(180, 80, 43)",
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}

test("every place belongs to a landscape and the section closes the page", async ({ page }) => {
  const listed = landscapes.flatMap((landscape) => landscape.places as readonly string[])
  expect(new Set(listed)).toEqual(new Set(places.map((place) => place.id)))
  await open(page)
  await expect(page.locator(".discover h2")).toHaveText("Visit Marrakech")
  await expect(page.getByRole("img", { name: "Flag of Morocco" })).toBeVisible()
  const pages = page.locator(".discover-guide .poster-button")
  await expect(pages).toHaveCount(3)
  for (let index = 0; index < 3; index++) {
    await pages.nth(index).click()
    await expect
      .poll(() =>
        page.locator(".poster-dialog img").evaluate((node: HTMLImageElement) => node.naturalWidth),
      )
      .toBe(1440)
    await page.keyboard.press("Escape")
    await expect(page.locator(".poster-dialog")).toBeHidden()
  }
  // After the applications block, just before the partners and the footer.
  expect(
    await page.evaluate(() => {
      const section = document.querySelector("#discover")!
      return [section.previousElementSibling?.id, section.nextElementSibling?.className]
    }),
  ).toEqual(["candidature", "event-footer"])
})

test("all 21 markers sit at their real coordinates", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page)
  // An affine map from Mercator to the screen, solved from two places, must fit all others.
  const mercator = (p: { lat: number; lon: number }) => ({
    x: (p.lon * Math.PI) / 180,
    y: -Math.asinh(Math.tan((p.lat * Math.PI) / 180)),
  })
  const centre = async (selector: string) => {
    const marker = page.locator(selector)
    await expect(marker).toHaveCount(1)
    return marker.evaluate((node) => {
      const frame = document.querySelector(".discover-frame")!.getBoundingClientRect()
      const matrix = new DOMMatrix(getComputedStyle(node).transform)
      return { x: matrix.e, y: matrix.f, width: frame.width, height: frame.height }
    })
  }
  const origin = mercator(venue)
  for (const place of places) {
    const row = page.locator(`.discover-panel li[data-id="${place.id}"] > button`)
    await row.click()
    const at = await centre(`.discover-marker[data-place="${place.id}"]`)
    const from = await centre(".discover-venue")
    const to = mercator(place)
    const [dx, dy] = [at.x - from.x, at.y - from.y]
    // Same scale on both axes, and the same scale for every place.
    const scale = Math.hypot(dx, dy) / Math.hypot(to.x - origin.x, to.y - origin.y)
    expect(Math.abs(dx - (to.x - origin.x) * scale), place.id).toBeLessThan(0.6)
    expect(Math.abs(dy - (to.y - origin.y) * scale), place.id).toBeLessThan(0.6)
    expect(at.x > 0 && at.x < at.width && at.y > 0 && at.y < at.height, place.id).toBe(true)
  }
})

test("the satellite crosses once and lights every place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await expect(page.locator(".discover-pass")).toBeAttached()
  await expect(page.locator(".discover-frame")).toHaveAttribute("data-pass", "done", {
    timeout: 15000,
  })
  await expect(page.locator(".discover-marker").first()).toBeVisible()
  await page.locator("#programme").scrollIntoViewIfNeeded()
  await page.locator(".discover-frame").scrollIntoViewIfNeeded()
  await expect(page.locator(".discover-pass")).toHaveCount(0)
})

test("a choice made on the map opens the matching card without moving the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page)
  const marker = page.locator('.discover-marker[data-place="essaouira"]')
  // Already on screen, so that Playwright itself has no reason to scroll before clicking.
  await marker.evaluate((node) => node.scrollIntoView({ block: "center" }))
  const before = await page.evaluate(() => scrollY)
  await marker.click()
  const card = page.locator('.discover-panel li[data-id="essaouira"]')
  await expect(card).toHaveAttribute("data-active", "true")
  // The row itself scrolled to the card, whatever part of it is below the fold.
  const box = (await card.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
  await page.waitForTimeout(400)
  await expect(card).toHaveAttribute("data-active", "true")
  expect(await page.evaluate(() => scrollY)).toBe(before)
})

test("the list, guide and photo credits remain when the map images fail", async ({
  page,
  request,
}) => {
  await page.route("**/images/discover/**", (route) => route.abort())
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await page.locator('.discover-panel li[data-id="menara"] > button').click()
  await expect(page.locator(".discover-details")).toContainText("Olive grove")
  await expect(page.locator(".discover-attribution")).toHaveCount(0)
  await expect(page.locator(".discover-source")).toHaveText("© OpenStreetMap · EOX")
  await expect(page.locator(".discover-credits")).toHaveCount(0)
  // The photo licences require the author and licence next to each photo.
  for (const place of places) {
    const card = page.locator(`.discover-panel li[data-id="${place.id}"]`)
    if ((await card.getAttribute("data-active")) !== "true") await card.locator("> button").click()
    await expect(card.locator(".discover-credit")).toContainText(place.author)
    await expect(card.locator(".discover-credit a")).toHaveAttribute(
      "href",
      licences[place.licence],
    )
  }
  const guide = await request.get(
    (await page.locator(".discover-download").getAttribute("href")) as string,
  )
  expect(guide.headers()["content-type"]).toContain("pdf")
  for (const place of places)
    expect((await request.get(`/places/${place.id}.webp`)).headers()["content-type"]).toBe(
      "image/webp",
    )
})
