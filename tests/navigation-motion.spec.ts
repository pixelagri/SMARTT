import { chromium, devices, expect, firefox, test, webkit, type Locator } from "@playwright/test"

async function positions(
  locator: Locator,
  action: () => Promise<unknown>,
  duration: number,
  axis: "x" | "y" = "x",
) {
  await locator.evaluate(
    (node, { duration, axis }) => {
      const tracked = node as HTMLElement & { motionReadout: { samples: number[]; done: boolean } }
      tracked.motionReadout = { samples: [], done: false }
      document.addEventListener(
        "click",
        () => {
          const samples: number[] = []
          const start = performance.now()
          const sample = () => {
            samples.push(node.getBoundingClientRect()[axis])
            if (performance.now() - start < duration) requestAnimationFrame(sample)
            else tracked.motionReadout = { samples, done: true }
          }
          sample()
        },
        { once: true, capture: true },
      )
    },
    { duration, axis },
  )
  await action()
  await expect
    .poll(
      () =>
        locator.evaluate(
          (node) => (node as HTMLElement & { motionReadout: { done: boolean } }).motionReadout.done,
        ),
      // Software-rendered mobile browsers can briefly delay the sampling task
      // during a long section journey; the actual travel assertions stay strict.
      { timeout: 10_000 },
    )
    .toBe(true)
  return locator.evaluate(
    (node) =>
      (node as HTMLElement & { motionReadout: { samples: number[] } }).motionReadout.samples,
  )
}

function expectTravel(samples: number[], minimumDistance: number) {
  const min = Math.min(...samples)
  const max = Math.max(...samples)
  expect(max - min).toBeGreaterThan(minimumDistance)
  expect(new Set(samples.map(Math.round)).size).toBeGreaterThan(2)
  expect(
    samples.some((position) => position > min + 1 && position < max - 1),
    JSON.stringify(samples),
  ).toBe(true)
}

for (const profile of [
  {
    name: "Chromium desktop",
    engine: chromium,
    device: "Desktop Chrome",
    reducedMotion: "no-preference" as const,
  },
  {
    name: "Firefox desktop reduced motion",
    engine: firefox,
    device: "Desktop Firefox",
    reducedMotion: "reduce" as const,
  },
  {
    name: "WebKit desktop reduced motion",
    engine: webkit,
    device: "Desktop Safari",
    reducedMotion: "reduce" as const,
  },
  {
    name: "WebKit phone reduced motion",
    engine: webkit,
    device: "iPhone 13",
    reducedMotion: "reduce" as const,
  },
  {
    name: "Chromium phone",
    engine: chromium,
    device: "Pixel 7",
    reducedMotion: "no-preference" as const,
  },
]) {
  test(`${profile.name}: selection and language controls move continuously`, async ({
    baseURL,
  }) => {
    test.setTimeout(45_000)
    const browser = await profile.engine.launch()
    const context = await browser.newContext({
      ...devices[profile.device],
      baseURL,
      reducedMotion: profile.reducedMotion,
    })
    try {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.goto("/?lang=fr")
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
      await page.evaluate(() => document.fonts.ready)
      // The controls must remain smooth while the ambient scene runs by default.
      await expect(page.locator(".ambient-toggle")).toHaveCount(0)
      const openingSwitch = page.locator(".intro-topbar .language-switch")
      const openingThumb = openingSwitch.locator(".language-thumb")
      const thumbNode = await openingThumb.elementHandle()
      expectTravel(await positions(openingThumb, () => openingSwitch.click(), 1200), 34)
      await expect(openingSwitch).toHaveAttribute("aria-checked", "true")
      expect(await openingThumb.evaluate((node, original) => node === original, thumbNode)).toBe(
        true,
      )
      expectTravel(await positions(openingThumb, () => openingSwitch.press("Space"), 1200), 34)
      await expect(openingSwitch).toHaveAttribute("aria-checked", "false")

      await page.locator(".hero-sequence .skip-link").focus()
      await page.keyboard.press("Enter")
      await expect(page.locator("#ecole")).toBeVisible()
      await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
      const mobile = await page.locator(".menu-button").isVisible()
      const scope = page.locator(mobile ? ".mobile-menu-links" : ".glass-header")
      const selection = scope.locator(".nav-selection")
      const pillNode = await selection.elementHandle()
      await expect(selection).toHaveCount(1)
      expect(await selection.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none")

      for (const id of ["programme", "infos", "ecole"]) {
        if (mobile) {
          await page.locator(".menu-button").click()
          await expect
            .poll(() =>
              page.locator(".mobile-menu-drawer").evaluate((node) => node.getAnimations().length),
            )
            .toBe(0)
        }
        const travel = await positions(
          selection,
          () => scope.locator(`a[href='#${id}']`).click(),
          1700,
          mobile ? "y" : "x",
        )
        if (!mobile) expectTravel(travel, 100)
        await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
        if (mobile) {
          await page.locator(".menu-button").click()
          await expect
            .poll(() =>
              page.locator(".mobile-menu-drawer").evaluate((node) => node.getAnimations().length),
            )
            .toBe(0)
        }
        await expect
          .poll(async () => {
            const pill = await selection.boundingBox()
            const link = await scope.locator(`a[href='#${id}']`).boundingBox()
            return Math.max(
              Math.abs(pill!.x - link!.x),
              Math.abs(pill!.y - link!.y),
              Math.abs(pill!.width - link!.width),
            )
          })
          .toBeLessThanOrEqual(1)
        expect(await selection.evaluate((node, original) => node === original, pillNode)).toBe(true)
        if (mobile) await page.keyboard.press("Escape")
      }

      const readingSwitch = page.locator(".glass-header .language-switch")
      const readingThumb = readingSwitch.locator(".language-thumb")
      // The accepted compact navbar controls have a 32px thumb journey.
      expectTravel(await positions(readingThumb, () => readingSwitch.click(), 1200), 30)
      await expect(page.locator("html")).toHaveAttribute("lang", "en")
      await readingSwitch.click()
      await readingSwitch.click()
      await expect(readingSwitch).toHaveAttribute("aria-checked", "true")
      await expect
        .poll(() =>
          readingThumb.evaluate(
            (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41,
          ),
        )
        .toBeCloseTo(32, 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false,
      )
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await browser.close()
    }
  })
}

test("highlight redirects without restarting its position and realigns on resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/?lang=fr")
  await page.locator(".hero-sequence .skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  const pill = page.locator(".glass-header .nav-selection")
  const start = (await pill.boundingBox())!.x
  await page.evaluate(() =>
    window.scrollTo({
      top: document.getElementById("programme")!.offsetTop + 300,
      behavior: "instant",
    }),
  )
  await expect.poll(async () => (await pill.boundingBox())!.x).toBeGreaterThan(start + 2)
  const samples = await positions(
    pill,
    () => page.locator(".glass-header .language-switch").click(),
    700,
  )
  expect(samples[0]).toBeGreaterThan(start)
  await expect
    .poll(async () =>
      Math.abs(
        (await pill.boundingBox())!.x -
          (await page.locator(".glass-header a[aria-current]").boundingBox())!.x,
      ),
    )
    .toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: 1200, height: 850 })
  await expect
    .poll(async () =>
      Math.abs(
        (await pill.boundingBox())!.x -
          (await page.locator(".glass-header a[aria-current]").boundingBox())!.x,
      ),
    )
    .toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0)
  await page.locator(".menu-button").click()
  await expect
    .poll(() => page.locator(".mobile-menu-drawer").evaluate((node) => node.getAnimations().length))
    .toBe(0)
  await expect
    .poll(async () =>
      Math.abs(
        (await page.locator(".mobile-menu-links .nav-selection").boundingBox())!.y -
          (await page.locator(".mobile-menu-links a[aria-current]").boundingBox())!.y,
      ),
    )
    .toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: 1200, height: 850 })
  await expect
    .poll(async () =>
      Math.abs(
        (await pill.boundingBox())!.x -
          (await page.locator(".glass-header a[aria-current]").boundingBox())!.x,
      ),
    )
    .toBeLessThanOrEqual(1)
  await page.locator(".header-apply").click()
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
  await expect(pill).toHaveCSS("opacity", "0")
  await page.locator(".desktop-links a[href='#ecole']").click()
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
  await expect(pill).toHaveCSS("opacity", "1")
  await expect
    .poll(async () =>
      Math.abs(
        (await pill.boundingBox())!.x -
          (await page.locator(".glass-header a[href='#ecole']").boundingBox())!.x,
      ),
    )
    .toBeLessThanOrEqual(1)
})
