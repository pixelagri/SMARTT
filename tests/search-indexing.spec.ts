import { expect, test } from "@playwright/test"

for (const lang of ["fr", "en"] as const)
  test(`the ${lang} text page is complete without JavaScript`, async ({ request }) => {
    const html = await (await request.get(`/ecole/${lang}.html`)).text()
    expect(html).toContain(`<html lang="${lang}">`)
    expect(html).toContain(`rel="canonical" href="https://www.smartt.website/ecole/${lang}.html"`)
    expect(html).not.toContain("noindex")
    for (const text of [
      "Rachida Lyazidi",
      "Mohamed Elmehdi Saidi",
      "smartt-27-booklet.pdf",
      "Bouchra Bargam",
      "AMUSS",
      "CNRS",
    ])
      expect(html).toContain(text)
    const data = JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)![1])
    expect(data.startDate).toBe("2027-01-04")
    expect(data.performer).toHaveLength(15)
  })

test("every sitemap address is served and the canonical follows the language", async ({
  page,
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text()
  const urls = [...xml.matchAll(/<loc>https:\/\/www\.smartt\.website(.*?)<\/loc>/g)]
  expect(urls).toHaveLength(6)
  for (const [, path] of urls) expect((await request.get(path)).status()).toBe(200)
  await page.goto("/?lang=en")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.smartt.website/?lang=en",
  )
})

test("a section link falls back to the text page if the content cannot load", async ({ page }) => {
  await page.route(/event-content/, (route) => route.abort())
  await page.goto("/?lang=en#programme")
  await expect(page).toHaveURL(/\/ecole\/en\.html$/)
})
