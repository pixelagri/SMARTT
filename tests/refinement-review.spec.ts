import { expect, test, type Page } from "@playwright/test"

async function enterReading(page: Page, route = "/?banner=photo&lang=fr") {
  await page.goto(route)
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
]) {
  test(`opening glass groups and theme control remain legible at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto("/?lang=en")
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator(".intro-host")).toHaveClass(/liquid-glass-surface/)
    await expect(page.locator(".intro-partners")).toHaveClass(/liquid-glass-surface/)
    await expect(page.locator(".intro-host img")).toHaveCount(1)
    await expect(page.locator(".intro-edition")).toHaveCount(0)
    await expect(page.locator(".intro-partners img")).toHaveCount(5)
    const theme = page.locator(".intro-controls .theme-switch")
    await expect(theme).toBeEnabled()
    await expect(theme).toHaveAttribute("aria-checked", "false")
    await expect(theme).toHaveAccessibleName("Dark mode")
    const corners = await page.locator(".intro-topbar").evaluate((node) => {
      const host = node.querySelector(".intro-host")!.getBoundingClientRect()
      const controls = node.querySelector(".intro-controls")!.getBoundingClientRect()
      return { gap: controls.left - host.right, right: controls.right, left: host.left }
    })
    expect(corners.gap).toBeGreaterThanOrEqual(8)
    expect(corners.left).toBeGreaterThanOrEqual(12)
    expect(corners.right).toBeLessThanOrEqual(viewport.width - 12)
    const title = await page.locator(".intro-school-name").boundingBox()
    const facts = await page.locator(".intro-event-facts").boundingBox()
    const titleAndFactsClear =
      facts!.y >= title!.y + title!.height + 8 || facts!.x >= title!.x + title!.width + 8
    expect(titleAndFactsClear).toBe(true)
    const colour = await page
      .locator(".intro-school-name")
      .evaluate((node) => getComputedStyle(node).color)
    expect(colour).not.toBe("rgb(0, 0, 0)")
    expect(colour).not.toBe("rgb(22, 31, 56)")
    await expect(page.locator(".enter-school .glowing-shadow-rim")).toBeVisible()
    expect(
      await page
        .locator(".glowing-shadow")
        .evaluate((node) => getComputedStyle(node).animationName),
    ).not.toBe("none")
    expect(
      await page.locator(".entry-arrow").evaluate((node) => getComputedStyle(node).animationName),
    ).not.toBe("none")
    await page.locator(".intro-controls .language-switch").click()
    await expect(theme).toHaveAccessibleName("Mode sombre")
    await expect(page.locator(".enter-school")).toContainText("Découvrir l’école")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test("reading grid follows content rails and moves naturally with document scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await enterReading(page)
  const initial = await page.evaluate(() => {
    const grid = document.querySelector('[data-slot="interactive-grid"]')!.getBoundingClientRect()
    const section = document.querySelector("#ecole")!.getBoundingClientRect()
    return {
      grid: { x: grid.x, y: grid.y, width: grid.width, height: grid.height },
      section: { x: section.x, width: section.width },
      scrollY,
    }
  })
  expect(Math.abs(initial.grid.x - initial.section.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(initial.grid.width - initial.section.width)).toBeLessThanOrEqual(1)
  expect(initial.grid.height).toBeGreaterThan(900)
  const columnOffsets = await page.evaluate(() => {
    const svg = document.querySelector('[data-slot="interactive-grid"]')!
    const left = svg.getBoundingClientRect().left
    const unit = Number(svg.querySelector("pattern")!.getAttribute("width"))
    return [
      ...document.querySelectorAll(
        ".school-facts > div, .school-introduction, .school-supporting, .programme-introduction > div, .programme-theme > *, .speaker, .practical-introduction, .practical-questions",
      ),
    ].map((node) => {
      const column = (node.getBoundingClientRect().left - left) / unit
      return Math.abs(column - Math.round(column))
    })
  })
  expect(Math.max(...columnOffsets)).toBeLessThan(0.02)
  await page.evaluate(() => window.scrollTo({ top: 390, behavior: "instant" }))
  const after = await page
    .locator('[data-slot="interactive-grid"]')
    .evaluate((node) => ({ y: node.getBoundingClientRect().y, scrollY }))
  expect(
    Math.abs(initial.grid.y - after.y - (after.scrollY - initial.scrollY)),
  ).toBeLessThanOrEqual(1)
  const grid = page.locator('[data-slot="interactive-grid"]')
  expect(await grid.locator("rect").count()).toBeLessThan(100)
  expect(await grid.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none")
  await page.mouse.move(initial.grid.x + 75, 600)
  await expect
    .poll(() =>
      grid
        .locator("[data-grid-trail]")
        .evaluateAll((nodes) =>
          nodes.some((node) => Number(getComputedStyle(node).fillOpacity) > 0.1),
        ),
    )
    .toBe(true)
})

test("photograph reveals through an intermediate cover before settling behind the headline", async ({
  page,
}) => {
  await page.goto("/?banner=photo&lang=fr")
  await page.evaluate(() => {
    const samples: { state: string | undefined; opacity: number; scale: number }[] = []
    Object.assign(window, { photoRevealSamples: samples })
    const started = performance.now()
    const sample = () => {
      const layer = document.querySelector<HTMLElement>(".school-photo-layer")
      if (layer) {
        const image = layer.querySelector("img")!
        const transform = getComputedStyle(layer.querySelector("span")!).transform
        samples.push({
          state: layer.dataset.photoReveal,
          opacity: Number(getComputedStyle(image).opacity),
          scale: transform === "none" ? 1 : new DOMMatrix(transform).a,
        })
        if (layer.dataset.photoReveal === "revealed") return
      }
      if (performance.now() - started < 7000) requestAnimationFrame(sample)
    }
    sample()
  })
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator(".school-photo-layer")).toHaveAttribute("data-photo-reveal", "revealed")
  const samples = await page.evaluate(
    () =>
      (
        window as unknown as {
          photoRevealSamples: { state: string | undefined; opacity: number; scale: number }[]
        }
      ).photoRevealSamples,
  )
  expect(samples.some((sample) => sample.opacity === 0)).toBe(true)
  expect(samples.some((sample) => sample.scale > 0.1 && sample.scale < 0.9)).toBe(true)
  expect(samples.some((sample) => sample.opacity === 1)).toBe(true)
  await expect(page.locator("#school-heading")).toContainText(
    "Contexte et objectifs de l’école SMARTT-27",
  )
})

test("programme and FAQ disclosures have solid surfaces while their native controls work", async ({
  page,
}) => {
  await enterReading(page)
  for (const selector of [".agenda-toggle", ".faq-toggle"]) {
    const summary = page.locator(selector).first()
    await summary.click()
    await expect(summary).toHaveAttribute("aria-expanded", "true")
    const appearance = await summary.evaluate((node) => ({
      colour: getComputedStyle(node).backgroundColor,
      glassLayers: node.querySelectorAll(".liquid-glass-layer").length,
    }))
    expect(appearance.colour).not.toBe("rgba(0, 0, 0, 0)")
    expect(appearance.colour.startsWith("rgb(")).toBe(true)
    expect(appearance.glassLayers).toBe(0)
    await summary.click()
    await expect(summary).toHaveAttribute("aria-expanded", "false")
  }
})

test("footer mountain pixels animate while visible and suspend after scrolling away", async ({
  page,
}) => {
  await enterReading(page)
  const scene = page.locator(".smartt-footer .rdf-scene")
  await scene.scrollIntoViewIfNeeded()
  const canvas = scene.locator("canvas")
  await expect
    .poll(() => canvas.evaluate((node) => (node as HTMLCanvasElement).width))
    .toBeGreaterThan(1)
  const frame = () => canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL())
  const first = await frame()
  await expect.poll(frame, { timeout: 4000 }).not.toBe(first)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
  await page.waitForTimeout(150)
  const stopped = await frame()
  await page.waitForTimeout(350)
  expect(await frame()).toBe(stopped)
})
