import { chromium, firefox, webkit, expect, test } from "@playwright/test"

const profiles = [
  { width: 1440, height: 900, language: "fr", theme: "light", engine: chromium },
  { width: 1440, height: 900, language: "en", theme: "dark", engine: firefox },
  { width: 768, height: 1024, language: "fr", theme: "dark", engine: webkit },
  { width: 768, height: 1024, language: "en", theme: "light", engine: chromium },
  { width: 390, height: 844, language: "fr", theme: "light", engine: webkit },
  { width: 390, height: 844, language: "en", theme: "dark", engine: chromium },
  { width: 320, height: 568, language: "fr", theme: "dark", engine: chromium },
  { width: 320, height: 568, language: "en", theme: "light", engine: webkit },
] as const

for (const profile of profiles) {
  test(`reading alignment and left navigation: ${profile.width} ${profile.language} ${profile.theme}`, async ({
    baseURL,
  }, testInfo) => {
    test.setTimeout(60000)
    const browser = await profile.engine.launch()
    const context = await browser.newContext({
      baseURL,
      viewport: { width: profile.width, height: profile.height },
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      await page.goto(`/?lang=${profile.language}&theme=${profile.theme}`)
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveTitle(/SMARTT/)
      await expect(page.locator(".intro-school-name")).toBeVisible()
      await expect(page.locator("vite-error-overlay")).toHaveCount(0)
      await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
      const stripe = await page.locator(".identity-plane").evaluate((node) => {
        const style = getComputedStyle(node, "::before")
        return {
          background: style.backgroundColor,
          filter: style.filter,
          pointer: style.pointerEvents,
        }
      })
      expect(stripe.background).toBe(
        profile.theme === "dark" ? "rgba(2, 9, 39, 0.2)" : "rgba(255, 255, 255, 0.2)",
      )
      expect(stripe.filter).toBe("blur(20px)")
      expect(stripe.pointer).toBe("none")
      await page.screenshot({ path: testInfo.outputPath("opening.png") })

      // Observe the real line wipe before entry so even initially visible
      // paragraphs are measured before SplitText restores native markup.
      await page.evaluate(() => {
        const snapshots: Record<number, unknown> = {}
        const measure = (paragraph: HTMLElement) => {
          const box = paragraph.getBoundingClientRect()
          const rows: { top: number; left: number; right: number }[] = []
          const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            const node = walker.currentNode
            const value = node.textContent ?? ""
            for (let index = 0; index < value.length; index++) {
              if (/\s/.test(value[index])) continue
              const range = document.createRange()
              range.setStart(node, index)
              range.setEnd(node, index + 1)
              const rect = range.getBoundingClientRect()
              if (!rect.width || !rect.height) continue
              const row = rows.find((candidate) => Math.abs(candidate.top - rect.top) < 1)
              if (row) {
                row.left = Math.min(row.left, rect.left)
                row.right = Math.max(row.right, rect.right)
              } else rows.push({ top: rect.top, left: rect.left, right: rect.right })
            }
          }
          return {
            height: box.height,
            width: box.width,
            align: getComputedStyle(paragraph).textAlign,
            text: paragraph.textContent,
            rows: rows
              .sort((a, b) => a.top - b.top)
              .map((row) => ({
                left: row.left - box.left,
                right: box.right - row.right,
              })),
          }
        }
        Object.assign(window, { readabilitySnapshots: snapshots, measureReadability: measure })
        const observer = new MutationObserver(() => {
          document.querySelectorAll<HTMLElement>(".school-body-grid p").forEach((p, index) => {
            if (!(index in snapshots) && p.querySelector(".text-reveal-content"))
              snapshots[index] = measure(p)
          })
          if (Object.keys(snapshots).length === 4) observer.disconnect()
        })
        observer.observe(document.body, { childList: true, subtree: true })
      })
      await page.locator(".skip-link").focus()
      await page.keyboard.press("Enter")
      await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
      await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")

      const layout = await page.locator(".glass-header").evaluate((header) => {
        const rect = header.getBoundingClientRect()
        const controls = Array.from(header.querySelectorAll<HTMLElement>("a, button"))
          .filter((element) => element.getBoundingClientRect().width > 0)
          .map((element) => {
            const box = element.getBoundingClientRect()
            return {
              brand: element.matches(".header-wordmark"),
              left: box.left,
              right: box.right,
              height: box.height,
            }
          })
        return { left: rect.left, right: rect.right, controls }
      })
      const brand = layout.controls.find((control) => control.brand)!
      expect(layout.controls[0].brand).toBe(true)
      expect(brand.left - layout.left).toBeLessThanOrEqual(10)
      expect(brand.left).toBeGreaterThanOrEqual(layout.left)
      for (const control of layout.controls.filter((control) => !control.brand)) {
        expect(control.left).toBeGreaterThanOrEqual(brand.right - 1)
        expect(control.right).toBeLessThanOrEqual(layout.right + 1)
        expect(control.height).toBeGreaterThanOrEqual(44)
      }
      const ordered = [...layout.controls].sort((a, b) => a.left - b.left)
      for (let index = 1; index < ordered.length; index++)
        expect(ordered[index].left).toBeGreaterThanOrEqual(ordered[index - 1].right - 1)

      const paragraphs = page.locator(".school-body-grid p")
      const narrow = page.viewportSize()!.width <= 760
      await expect(paragraphs).toHaveCount(4)
      for (let index = 0; index < 4; index++) {
        const paragraph = paragraphs.nth(index)
        await paragraph.evaluate((node) =>
          node.scrollIntoView({ block: "center", behavior: "instant" }),
        )
        await expect(paragraph).toHaveAttribute("data-reveal-state", "revealed")
        const measurements = await paragraph.evaluate((node, paragraphIndex) => {
          type Measurement = {
            height: number
            width: number
            align: string
            text: string
            rows: { left: number; right: number }[]
          }
          const state = window as unknown as {
            readabilitySnapshots: Record<number, Measurement>
            measureReadability: (paragraph: HTMLElement) => Measurement
          }
          return {
            during: state.readabilitySnapshots[paragraphIndex],
            after: state.measureReadability(node as HTMLElement),
          }
        }, index)
        await testInfo.attach(`paragraph-${index}.json`, {
          body: JSON.stringify(measurements, null, 2),
          contentType: "application/json",
        })
        expect(measurements.during).toBeDefined()
        expect(measurements.during.text).toBe(measurements.after.text)
        expect(measurements.after.align).toBe(narrow ? "left" : "justify")
        expect(Math.abs(measurements.during.height - measurements.after.height)).toBeLessThan(1)
        expect(measurements.during.rows.length).toBe(measurements.after.rows.length)
        for (const measurement of [measurements.during, measurements.after]) {
          expect(measurement.rows.length).toBeGreaterThan(1)
          for (const row of measurement.rows.slice(0, -1)) {
            expect(Math.abs(row.left)).toBeLessThan(2)
            if (!narrow) expect(Math.abs(row.right)).toBeLessThan(3)
          }
          // Final lines remain naturally short instead of distributing a few
          // words across the entire paragraph width.
          expect(measurement.rows.at(-1)!.right).toBeGreaterThan(3)
        }
        await expect(paragraph.locator(".text-reveal-line")).toHaveCount(0)
      }
      await paragraphs
        .first()
        .evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }))
      await page.screenshot({ path: testInfo.outputPath("reading.png") })

      const menu = page.locator(".menu-button")
      const mobile = await menu.isVisible()
      const scope = mobile ? "#mobile-navigation" : ".glass-header"
      if (mobile) {
        await menu.click()
        await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("data-open", "true")
        await page.keyboard.press("Escape")
        await expect(menu).toBeFocused()
        await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("inert", "")
        await menu.click()
      }
      const committee = page.locator(`${scope} a[href='#comite']`)
      await committee.click()
      await expect(page).toHaveURL(/#comite$/)
      await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true", {
        timeout: 10000,
      })
      await expect(committee).toHaveAttribute("aria-current", "location")
      await expect(page.locator("#comite")).toBeFocused()
      if (mobile) await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("inert", "")
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      expect(errors).toEqual([])
    } finally {
      await context.close()
      await browser.close()
    }
  })
}
