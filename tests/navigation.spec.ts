import { chromium, devices, expect, firefox, test, webkit, type Page } from "@playwright/test"

async function enter(page: Page) {
  await page.goto("/?lang=fr")
  await page.locator(".hero-sequence .skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
}

async function sectionLink(page: Page, id: string) {
  if (await page.locator(".menu-button").isVisible()) {
    await page.locator(".menu-button").click()
    await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("data-open", "true")
    return page.locator(`#mobile-navigation a[href='#${id}']`)
  }
  return page.locator(`.glass-header a[href='#${id}']`)
}

async function expectCurrent(page: Page, id: string) {
  const scope = (await page.locator(".menu-button").isVisible())
    ? "#mobile-navigation"
    : ".glass-header"
  await expect(page.locator(`${scope} a[aria-current]`)).toHaveCount(1)
  await expect(page.locator(`${scope} a[href='#${id}']`)).toHaveAttribute(
    "aria-current",
    "location",
  )
}

async function recordScroll(page: Page) {
  await page.evaluate(() => {
    const samples: number[] = []
    Object.assign(window, { sectionSamples: samples })
    document.addEventListener(
      "click",
      () => {
        const start = performance.now()
        const sample = () => {
          samples.push(scrollY)
          if (performance.now() - start < 1300) requestAnimationFrame(sample)
        }
        sample()
      },
      { capture: true, once: true },
    )
  })
}

async function settled(page: Page) {
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
}

for (const profile of [
  { name: "Chromium phone", engine: chromium, device: "Pixel 7", width: 390, height: 844 },
  { name: "WebKit phone", engine: webkit, device: "iPhone 13", width: 390, height: 844 },
  { name: "WebKit tablet", engine: webkit, device: "iPad (gen 7)", width: 768, height: 1024 },
  { name: "Chromium small phone", engine: chromium, device: "Pixel 7", width: 320, height: 740 },
  { name: "Firefox desktop", engine: firefox, device: "Desktop Firefox", width: 1440, height: 900 },
]) {
  test(`${profile.name}: drawer, smooth journeys and highlight in both directions`, async ({
    baseURL,
  }) => {
    const browser = await profile.engine.launch()
    const context = await browser.newContext({
      ...devices[profile.device],
      baseURL,
      viewport: { width: profile.width, height: profile.height },
      reducedMotion: "reduce",
    })
    try {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await enter(page)
      await expectCurrent(page, "ecole")
      if (profile.width < 1000) {
        const drawer = page.locator(".mobile-menu-drawer")
        await expect(drawer).toHaveAttribute("inert", "")
        await page.locator(".menu-button").click()
        const samples = await drawer.evaluate(
          (node) =>
            new Promise<number[]>((resolve) => {
              const opacity: number[] = []
              const start = performance.now()
              const sample = () => {
                opacity.push(Number(getComputedStyle(node).opacity))
                if (performance.now() - start < 520) requestAnimationFrame(sample)
                else resolve(opacity)
              }
              sample()
            }),
        )
        expect(samples.some((value) => value > 0 && value < 1)).toBe(true)
        await expect(drawer).not.toHaveAttribute("inert", "")
        const overflow = await page.locator(".mobile-menu-links").evaluate((node) => ({
          x: node.scrollWidth - node.clientWidth,
          y: node.scrollHeight - node.clientHeight,
          scrollbar: getComputedStyle(node).scrollbarWidth,
          document: document.documentElement.scrollWidth - innerWidth,
        }))
        expect(overflow).toEqual({ x: 0, y: 0, scrollbar: "none", document: 0 })
        await page.keyboard.press("Escape")
        await expect(drawer).toHaveAttribute("inert", "")
        await expect(page.locator(".menu-button")).toBeFocused()
        await expect(drawer).toBeHidden()
      }

      const programme = await sectionLink(page, "programme")
      await recordScroll(page)
      await programme.click()
      await expect(page).toHaveURL(/#programme$/)
      await settled(page)
      await expectCurrent(page, "programme")
      const trajectory = await page.evaluate(
        () => (window as unknown as { sectionSamples: number[] }).sectionSamples,
      )
      // Verify intermediate positions, not workstation-dependent frame rates.
      expect(new Set(trajectory.map(Math.round)).size).toBeGreaterThan(3)
      expect(trajectory.some((y) => y > trajectory[0] + 10 && y < scrollEnd(trajectory) - 10)).toBe(
        true,
      )
      const clearance = await page.evaluate(
        () =>
          document.querySelector("#programme h2")!.getBoundingClientRect().top -
          document.querySelector(".glass-header")!.getBoundingClientRect().bottom,
      )
      expect(clearance).toBeGreaterThanOrEqual(30)
      expect(clearance).toBeLessThan(36)
      await expect(page.locator("#programme")).toBeFocused()

      await (await sectionLink(page, "infos")).click()
      await settled(page)
      await expectCurrent(page, "infos")
      // Coordinate changes independently of link intent exercise the reading spy.
      await page.evaluate(() =>
        window.scrollTo({
          top: document.getElementById("programme")!.offsetTop + 300,
          behavior: "instant",
        }),
      )
      await expectCurrent(page, "programme")
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
      await expectCurrent(page, "ecole")
      await (await sectionLink(page, "candidature")).click()
      await settled(page)
      await expectCurrent(page, "candidature")
      await page.locator(".smartt-footer .rdf-link[href='#ecole']").scrollIntoViewIfNeeded()
      await recordScroll(page)
      await page.locator(".smartt-footer .rdf-link[href='#ecole']").click()
      await expect(page).toHaveURL(/#ecole$/)
      await settled(page)
      await expectCurrent(page, "ecole")
      expect(await page.evaluate(() => scrollY)).toBeLessThanOrEqual(1)
      const upward = await page.evaluate(
        () => (window as unknown as { sectionSamples: number[] }).sectionSamples,
      )
      expect(new Set(upward.map(Math.round)).size).toBeGreaterThan(3)
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await browser.close()
    }
  })
}

function scrollEnd(samples: number[]) {
  return samples[samples.length - 1]
}

test("section journeys can be interrupted, redirected and restored through history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await enter(page)
  await page.locator(".desktop-practical a[href='#infos']").click()
  await expect(page.locator("html")).toHaveAttribute("data-section-scrolling", "true")
  await page.setViewportSize({ width: 1440, height: 870 })
  await expect(page.locator("html")).toHaveAttribute("data-section-scrolling", "true")
  await page.mouse.wheel(0, -80)
  await settled(page)
  const interruptedY = await page.evaluate(() => scrollY)
  expect(interruptedY).toBeLessThan(
    await page.locator("#infos").evaluate((node) => (node as HTMLElement).offsetTop - 500),
  )
  await page.locator(".desktop-links a[href='#programme']").click()
  await settled(page)
  await expectCurrent(page, "programme")
  await page.locator(".desktop-practical a[href='#infos']").click()
  await settled(page)
  await page.goBack()
  await settled(page)
  await expectCurrent(page, "programme")
  await page.goForward()
  await settled(page)
  await expectCurrent(page, "infos")
  await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "true")
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
})

test("short landscape drawer keeps every action reachable without visible scrollbars", async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 320 })
  await enter(page)
  await page.locator(".menu-button").click()
  const links = page.locator(".mobile-menu-links")
  expect(await links.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true)
  await page.locator("#mobile-navigation a[href='#candidature']").scrollIntoViewIfNeeded()
  await expect(page.locator("#mobile-navigation a[href='#candidature']")).toBeInViewport()
  await page.locator("#mobile-navigation a[href='#candidature']").click()
  await settled(page)
  await expectCurrent(page, "candidature")
  await page.locator(".menu-button").click()
  await page.setViewportSize({ width: 1200, height: 800 })
  await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("data-open", "false")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator(".mobile-menu-drawer")).toBeHidden()
})

test("history resolves its section after a language remount", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await enter(page)
  await page.locator(".desktop-links a[href='#programme']").click()
  await settled(page)
  await page.locator(".site-header .language-switch").click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await page.locator(".desktop-practical a[href='#infos']").click()
  await settled(page)
  await page.locator(".site-header .language-switch").click()
  await expect(page.locator("html")).toHaveAttribute("lang", "fr")
  await page.goBack()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await settled(page)
  await expectCurrent(page, "programme")
  await expect(page.locator("#programme")).toBeFocused()
  const clearance = await page.evaluate(
    () =>
      document.querySelector("#programme h2")!.getBoundingClientRect().top -
      document.querySelector(".glass-header")!.getBoundingClientRect().bottom,
  )
  expect(clearance).toBeGreaterThanOrEqual(30)
  expect(clearance).toBeLessThan(36)
})
