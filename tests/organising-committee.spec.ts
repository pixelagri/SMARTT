import { expect, test } from "@playwright/test"

// This content contract follows the user's 30 October roster plus the 3 November addition, independently of the component.
const professors = [
  "Abdelghani Boudhar",
  "Lahoucine Hanich",
  "Fatima Karbou",
  "Nadia Rhoujjati",
  "Haytam El Youssfi",
  "Ali Rhoujjati",
  "Anas CHARBAOUI",
  "Bouchra Bargam",
  "Chakir Adnane",
  "Hassan Ibouh",
  "Jalal Moustadraf",
  "Meriem Lghoul",
  "Mohamed Elmehdi Saidi",
  "Nifa Karima",
]
const doctoralResearchers = [
  "Amina Krissou",
  "Fatima Mijlad",
  "Hatim Bechri",
  "Houda Laghmame",
  "Inass Morchid",
  "Meriem Jebbouri",
  "Sara Boujaja",
  "Zerqtouni Ilyass",
]

for (const scenario of [
  { width: 1440, height: 900, language: "fr", theme: "light", columns: 3 },
  { width: 1440, height: 900, language: "en", theme: "dark", columns: 3 },
  { width: 768, height: 1024, language: "fr", theme: "dark", columns: 2 },
  { width: 390, height: 844, language: "en", theme: "light", columns: 1 },
] as const) {
  test(`committee preserves all 22 names and affiliations: ${scenario.language}/${scenario.theme}/${scenario.width}`, async ({
    page,
  }, testInfo) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize(scenario)
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(`/?lang=${scenario.language}&theme=${scenario.theme}`)
    await page.locator(".skip-link").focus()
    await page.keyboard.press("Enter")
    await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
    await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
    const committee = page.locator(".committee-section")
    await committee.scrollIntoViewIfNeeded()
    const french = scenario.language === "fr"
    await expect(committee.getByRole("heading", { level: 3 })).toHaveText(
      french ? "Comité d’organisation" : "Organising committee",
    )
    await expect(committee.getByRole("heading", { level: 4 })).toHaveText([
      french ? "Professeurs et chercheurs" : "Professors and researchers",
      french ? "Doctorants" : "Doctoral researchers",
    ])
    await expect(committee.locator(".committee-faculty-list .committee-member-name")).toHaveText(
      professors,
    )
    await expect(committee.locator(".committee-doctoral-list .committee-member-name")).toHaveText(
      doctoralResearchers,
    )
    const facultyAffiliation = french
      ? "Faculté des Sciences et Techniques · UCA, Marrakech"
      : "Faculty of Sciences and Techniques · UCA, Marrakech"
    await expect(committee.locator(".committee-member-affiliation")).toHaveText([
      facultyAffiliation,
      facultyAffiliation,
      "Météo-France / CNRS · France",
      facultyAffiliation,
      "IrrigSense / ABS · UM6P, Rabat",
      facultyAffiliation,
      facultyAffiliation,
      french
        ? "African Climate and Development Initiative (ACDI) · Université du Cap (UCT), Afrique du Sud"
        : "African Climate and Development Initiative (ACDI) · University of Cape Town (UCT), South Africa",
      facultyAffiliation,
      facultyAffiliation,
      facultyAffiliation,
      "École normale supérieure · UCA, Marrakech",
      facultyAffiliation,
      facultyAffiliation,
    ])
    await expect(committee.locator(".committee-group-affiliation")).toHaveText(
      french ? "Laboratoire L3G · UCA, Marrakech" : "L3G Laboratory · UCA, Marrakech",
    )
    await expect(committee.locator(".committee-coordination")).toHaveCount(0)
    await expect(committee).not.toContainText(/Composition à venir|Membership to be announced/)
    expect(
      await committee
        .locator(".committee-faculty-list")
        .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length),
    ).toBe(scenario.columns)
    expect(
      await committee.locator(".committee-member-list li").evaluateAll((members) =>
        members.every((member) => {
          const bounds = member.getBoundingClientRect()
          return (
            bounds.left >= 0 &&
            bounds.right <= innerWidth &&
            member.scrollWidth <= member.clientWidth
          )
        }),
      ),
    ).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const colours = await committee
      .locator(".committee-member-name")
      .first()
      .evaluate((element) => ({
        name: getComputedStyle(element).color,
        foreground: getComputedStyle(document.documentElement)
          .getPropertyValue("--foreground")
          .trim(),
      }))
    if (scenario.theme === "dark") expect(colours.name).toBe("rgb(232, 236, 248)")
    expect(errors).toEqual([])
    const bounds = await committee.boundingBox()
    const top = await committee.evaluate((element) => element.getBoundingClientRect().top + scrollY)
    for (let offset = 0; offset <= bounds!.height; offset += scenario.height * 0.6) {
      await page.evaluate(
        (y) => window.scrollTo({ top: y, behavior: "instant" }),
        top + offset - 120,
      )
      await page.waitForTimeout(100)
    }
    await expect(
      committee.locator('[data-reveal-state="pending"], [data-reveal-state="revealing"]'),
    ).toHaveCount(0)
    await committee.screenshot({ path: testInfo.outputPath("committee.png") })
  })
}
