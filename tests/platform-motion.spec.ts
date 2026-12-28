import { test, expect, type Page } from "@playwright/test"

const route = "/?preview=menara-video&lang=fr#accueil"
const sourceHash = "2dbc896eb45ecf3680c3fc077381262406966d8cd7664f1b34ca63907a236263"
const progress = (page: Page) =>
  page.locator("#menara-intro").evaluate((node) => Number((node as HTMLElement).dataset.progress))
const frame = (page: Page) =>
  page.locator(".sequence-canvas").evaluate((node) => Number((node as HTMLElement).dataset.frame))

async function openReady(page: Page) {
  const manifestResponse = page.waitForResponse((response) =>
    response.url().includes("/images/menara-video/manifest.json"),
  )
  await page.goto(route)
  const response = await manifestResponse
  expect(response.ok()).toBe(true)
  const manifest = await response.json()
  expect(manifest.source).toBe("user-provided-video")
  expect(manifest.sourceSha256).toBe(sourceHash)
  expect(manifest.frameCount).toBe(144)
  expect([manifest.width, manifest.height]).toEqual([1920, 1080])
  expect([manifest.variants.mobile.width, manifest.variants.mobile.height]).toEqual([1920, 1080])
  expect(manifest.returnVideo.duration).toBe(2.4)
  expect(manifest.returnVideo.fps).toBe(60)
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator("#ecole")).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  return manifest
}

async function scrubBy(page: Page, pixels: number, mobile: boolean, engine: string) {
  if (mobile) {
    // Chromium supports native touch dispatch. WebKit exposes native taps but not
    // a swipe API, so its touch-handler path uses explicitly simulated DOM events.
    const viewport = page.viewportSize()!
    const cdp = engine === "chromium" ? await page.context().newCDPSession(page) : null
    const direction = Math.sign(pixels)
    let distance = (Math.abs(pixels) * 850) / 1350
    const dispatch = async (type: "touchStart" | "touchMove" | "touchEnd", y: number) => {
      const x = Math.round(viewport.width / 2)
      if (cdp)
        await cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x, y }],
        })
      else
        await page.evaluate(
          ({ type, x, y }) => {
            const target = document.querySelector(".hero-stage")!
            const touch = { identifier: 1, target, clientX: x, clientY: y }
            const event = new Event(type.toLowerCase(), { bubbles: true, cancelable: true })
            Object.defineProperties(event, {
              touches: { value: type === "touchEnd" ? [] : [touch] },
              targetTouches: { value: type === "touchEnd" ? [] : [touch] },
              changedTouches: { value: [touch] },
            })
            target.dispatchEvent(event)
          },
          { type, x, y },
        )
    }
    while (distance > 0.01) {
      const swipe = Math.min(distance, viewport.height * 0.35)
      const startY = viewport.height * (direction > 0 ? 0.7 : 0.3)
      await dispatch("touchStart", startY)
      for (let step = 1; step <= 8; step++)
        await dispatch("touchMove", startY - (direction * swipe * step) / 8)
      await dispatch("touchEnd", startY - direction * swipe)
      distance -= swipe
    }
    await cdp?.detach()
    await page.waitForTimeout(650)
    return
  }
  const sign = Math.sign(pixels)
  let remaining = Math.abs(pixels)
  while (remaining > 0) {
    const step = Math.min(220, remaining)
    await page.mouse.wheel(0, sign * step)
    remaining -= step
  }
  await page.waitForTimeout(650)
}

test("production canvas shows the supplied video pixels, reverses and gates content until white", async ({
  page,
  isMobile,
  browserName,
}, testInfo) => {
  const errors: string[] = []
  const requests: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (request) => requests.push(request.url()))
  const manifest = await openReady(page)
  await page.screenshot({ path: testInfo.outputPath("initial.png") })
  await scrubBy(page, 920, isMobile, browserName)
  await expect.poll(() => frame(page)).toBeGreaterThan(90)
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame-blend", "0.0000")
  const paintedFrame = await frame(page)
  const selected = page.viewportSize()!.width < 768 ? manifest.variants.mobile : manifest
  const pixelProof = await page.locator(".sequence-canvas").evaluate(async (node, frameUrl) => {
    const canvas = node as HTMLCanvasElement
    const bitmap = await createImageBitmap(await (await fetch(frameUrl)).blob())
    const expected = document.createElement("canvas")
    expected.width = canvas.width
    expected.height = canvas.height
    const context = expected.getContext("2d")!
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"
    const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height)
    context.drawImage(
      bitmap,
      (canvas.width - bitmap.width * scale) / 2,
      canvas.height - bitmap.height * scale,
      bitmap.width * scale,
      bitmap.height * scale,
    )
    bitmap.close()
    const actualPixels = canvas
      .getContext("2d")!
      .getImageData(0, 0, canvas.width, canvas.height).data
    const expectedPixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    let absoluteDifference = 0
    let count = 0
    for (let i = 0; i < actualPixels.length; i += 68) {
      for (let channel = 0; channel < 3; channel++)
        absoluteDifference += Math.abs(actualPixels[i + channel] - expectedPixels[i + channel])
      count += 3
    }
    return {
      meanDifference: absoluteDifference / count,
      opacity: Number(getComputedStyle(canvas).opacity),
      scrollY,
    }
  }, selected.frames[paintedFrame] as string)
  expect(pixelProof.meanDifference).toBeLessThan(0.01)
  expect(pixelProof.opacity).toBeGreaterThan(0.99)
  expect(pixelProof.scrollY).toBe(0)
  await page.screenshot({ path: testInfo.outputPath("supplied-video-door.png") })
  await expect(page.locator("#ecole")).toHaveCount(0)
  await scrubBy(page, -135, isMobile, browserName)
  expect(await frame(page)).toBeLessThan(paintedFrame - 8)
  await scrubBy(page, 484, isMobile, browserName)
  // Native touch slop/rounding differs by engine. Assert the actual white pixels
  // below, with room inside the source's white plateau (frame128 onward).
  await expect.poll(() => progress(page)).toBeGreaterThan(0.91)
  expect(await progress(page)).toBeLessThan(0.99)
  const white = await page.locator(".sequence-canvas").evaluate((node) => {
    const canvas = node as HTMLCanvasElement
    return Array.from(
      canvas.getContext("2d")!.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data,
    ).slice(0, 3)
  })
  expect(white.every((channel) => channel >= 250)).toBe(true)
  await expect(page.locator(".site-header")).toBeHidden()
  await page.screenshot({ path: testInfo.outputPath("white-before-release.png") })
  await scrubBy(page, 220, isMobile, browserName)
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator(".site-header")).toHaveAttribute("data-visible", "true")
  expect(requests.some((url) => url.includes("/images/sequence/"))).toBe(false)
  expect(
    requests.some((url) =>
      url.includes(`/menara-video/${page.viewportSize()!.width < 768 ? "mobile" : "desktop"}/`),
    ),
  ).toBe(true)
  expect(errors).toEqual([])
})

test("pointer or touch entry plays the film then preserves responsive navigation and English", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await openReady(page)
  const started = Date.now()
  if (isMobile) await page.locator(".enter-school").tap()
  else await page.locator(".enter-school").click()
  await expect.poll(() => frame(page)).toBeGreaterThan(10)
  await expect(page.locator("#ecole")).toHaveCount(0)
  // Native HD frames use painted-frame pacing: 4.8s is active progress,
  // not a wall-clock deadline on software-decoding browser test runners.
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 20_000 })
  expect(Date.now() - started).toBeGreaterThan(4500)
  expect(Date.now() - started).toBeLessThan(22_000)
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const header = await page.locator(".glass-header").boundingBox()
  const wordmark = await page.locator(".header-wordmark").boundingBox()
  expect(header).not.toBeNull()
  expect(wordmark).not.toBeNull()
  expect(wordmark!.x - header!.x).toBeGreaterThanOrEqual(4)
  expect(wordmark!.x - header!.x).toBeLessThanOrEqual(10)
  await page.getByRole("switch", { name: "Version anglaise", exact: true }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  if (await page.locator(".menu-button").isVisible()) {
    await page.getByRole("button", { name: "Open menu", exact: true }).click()
    await expect(page.locator("#mobile-navigation")).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath("english-menu.png") })
    await page.locator("#mobile-navigation a[href='#programme']").click()
    await expect(page.locator(".mobile-menu-drawer")).toHaveAttribute("inert", "")
    await expect(page.locator("#mobile-navigation")).toBeHidden()
  } else await page.locator(".desktop-links a[href='#programme']").click()
  await expect(page).toHaveURL(/^(?!.*lang=fr).*#programme$/)
  await expect(page.locator("html")).not.toHaveAttribute("data-section-scrolling", "true")
  await page.locator(".event-footer").scrollIntoViewIfNeeded()
  await expect(page.locator(".footer-institutions img")).toHaveCount(6)
  await expect
    .poll(() =>
      page
        .locator(".footer-institutions img")
        .evaluateAll((nodes) => nodes.every((node) => (node as HTMLImageElement).naturalWidth > 0)),
    )
    .toBe(true)
  expect(errors).toEqual([])
})

test("live identity alternates real words automatically without playback controls", async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    const words = new Set<string>()
    Object.assign(window, { platformWords: words })
    new MutationObserver(() => {
      const word = document.querySelector(".place-title span")?.textContent
      if (word) words.add(word)
    }).observe(document, { childList: true, characterData: true, subtree: true })
  })
  await openReady(page)
  const identity = page.locator(".place-title")
  await expect(identity).toHaveText("SMARTT-27")
  await page.screenshot({ path: testInfo.outputPath("smartt-identity.png") })
  await expect(identity).toHaveText("MARRAKESH")
  await expect(page.locator(".ambient-toggle")).toHaveCount(0)
  const words = await page.evaluate(() =>
    Array.from((window as Window & { platformWords: Set<string> }).platformWords),
  )
  expect(words).toEqual(expect.arrayContaining(["SMARTT-27", "MARRAKESH"]))
  expect(words.some((word) => word !== "SMARTT-27" && word !== "MARRAKESH")).toBe(true)
  await expect(identity).toHaveText("SMARTT-27")
})

test("reduced-motion browsers get default scramble and scroll with no enable step", async ({
  page,
  isMobile,
  browserName,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openReady(page)
  await expect(page.locator("#menara-intro")).toHaveAttribute("data-motion-enabled", "true")
  await expect(page.locator(".enter-school")).toContainText("Découvrir l’école")
  await expect(page.locator(".motion-options")).toHaveCount(0)
  await expect(page.locator(".place-title")).toHaveText("SMARTT-27")
  await expect(page.locator(".place-title")).toHaveText("MARRAKESH")
  expect(await progress(page)).toBe(0)
  const entry = await page.locator(".enter-school").boundingBox()
  await expect(page.locator(".ambient-toggle")).toHaveCount(0)
  const viewportWidth = await page.evaluate(() => innerWidth)
  expect(entry!.x).toBeGreaterThanOrEqual(0)
  expect(entry!.x + entry!.width).toBeLessThanOrEqual(viewportWidth)
  expect(Math.abs(entry!.x + entry!.width / 2 - viewportWidth / 2)).toBeLessThan(1)
  await page.screenshot({ path: testInfo.outputPath("default-motion.png") })
  await scrubBy(page, 700, isMobile, browserName)
  await expect.poll(() => frame(page)).toBeGreaterThan(60)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("#school-heading")).toHaveAttribute("data-reveal-state", "revealed", {
    timeout: 5000,
  })
})

test("contextual play works with blocked storage and waits for a painted white screen", async ({
  page,
  isMobile,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage unavailable", "SecurityError")
      },
    })
  })
  await page.goto(route)
  await expect(page.locator("#menara-intro")).toHaveAttribute("data-motion-enabled", "true")
  await page.evaluate(() => {
    const audit = {
      frames: [] as number[],
      contentBeforeFinal: false,
      enabled: false,
      paintedWhite: false,
      revealedBeforeWhite: false,
      start: 0,
      end: 0,
    }
    Object.assign(window, { explicitPlayAudit: audit })
    const samplePaint = () => {
      const light = document.querySelector(".scene-white-light")
      if (
        light &&
        Number(getComputedStyle(light).opacity) === 1 &&
        !document.querySelector("#ecole")
      )
        audit.paintedWhite = true
      if (!document.querySelector("#ecole")) requestAnimationFrame(samplePaint)
    }
    requestAnimationFrame(samplePaint)
    const observer = new MutationObserver(() => {
      const intro = document.querySelector<HTMLElement>("#menara-intro")
      const canvas = document.querySelector<HTMLCanvasElement>(".sequence-canvas")
      const currentFrame = Number(canvas?.dataset.frame ?? -1)
      if (currentFrame >= 0 && audit.frames.at(-1) !== currentFrame) audit.frames.push(currentFrame)
      if (intro?.dataset.motionEnabled === "true") audit.enabled = true
      if (Number(intro?.dataset.progress) > 0 && !audit.start) audit.start = performance.now()
      if (document.querySelector("#ecole")) {
        audit.contentBeforeFinal = audit.frames.at(-1) !== 143
        audit.revealedBeforeWhite = !audit.paintedWhite
        audit.end = performance.now()
        observer.disconnect()
      }
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-frame", "data-progress", "data-motion-enabled"],
    })
  })
  if (isMobile) await page.locator(".enter-school").tap()
  else await page.locator(".enter-school").click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 9000 })
  const audit = await page.evaluate(
    () =>
      (
        window as Window & {
          explicitPlayAudit: {
            frames: number[]
            contentBeforeFinal: boolean
            enabled: boolean
            paintedWhite: boolean
            revealedBeforeWhite: boolean
            start: number
            end: number
          }
        }
      ).explicitPlayAudit,
  )
  expect(audit.enabled).toBe(true)
  expect(audit.paintedWhite).toBe(true)
  expect(audit.revealedBeforeWhite).toBe(false)
  expect(audit.frames.some((value) => value > 20 && value < 143)).toBe(true)
  expect(audit.frames.at(-1)).toBe(143)
  expect(audit.contentBeforeFinal).toBe(false)
  expect(audit.end - audit.start).toBeGreaterThan(4300)
  expect(audit.end - audit.start).toBeLessThan(8000)
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(
    true,
  )
  expect(errors).toEqual([])
})

test("motion starts again on reload without a stored choice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(route)
  await expect(page.locator(".place-title")).toHaveText("SMARTT-27")
  expect(await progress(page)).toBe(0)
  expect(await page.evaluate(() => sessionStorage.getItem("smartt-intro-motion"))).toBeNull()
  await page.reload()
  await expect(page.locator("#menara-intro")).toHaveAttribute("data-motion-enabled", "true")
  await expect(page.locator(".place-title")).toHaveText("SMARTT-27")
  expect(await progress(page)).toBe(0)
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(
    true,
  )
})

test("shared opening frame stays opaque and aligned when scrolling begins", async ({
  page,
  isMobile,
  browserName,
}) => {
  await openReady(page)
  const aligned = await page.evaluate(() => {
    const plate = document.querySelector<HTMLImageElement>(".scene-base")!
    const canvas = document.querySelector<HTMLCanvasElement>(".sequence-canvas")!
    const a = plate.getBoundingClientRect(),
      b = canvas.getBoundingClientRect()
    return {
      source: plate.currentSrc,
      frame: canvas.dataset.frame,
      opacity: getComputedStyle(canvas).opacity,
      delta:
        Math.abs(a.x - b.x) +
        Math.abs(a.y - b.y) +
        Math.abs(a.width - b.width) +
        Math.abs(a.height - b.height),
      videoTop: b.y,
      legacy: !!document.querySelector(".scene-ridge"),
    }
  })
  expect(aligned.source).toContain("/menara-video/")
  expect(aligned.source).toContain("frame-000.webp")
  expect(aligned.frame).toBe("0")
  expect(aligned.opacity).toBe("1")
  expect(aligned.delta).toBeLessThan(0.1)
  expect(aligned.legacy).toBe(false)
  // One short gesture leaves the opening near its first native frame.
  await scrubBy(page, 28, isMobile, browserName)
  const started = await page.locator(".sequence-canvas").evaluate((node) => ({
    opacity: getComputedStyle(node).opacity,
    blend: (node as HTMLElement).dataset.frameBlend,
    top: node.getBoundingClientRect().y,
  }))
  expect(started.opacity).toBe("1")
  expect(started.blend).toBe("0.0000")
  expect(Math.abs(started.top - aligned.videoTop)).toBeLessThan(8)
  await expect(page.locator("#ecole")).toHaveCount(0)
})

test("painted white precedes navbar descent and the selected text block reveal", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openReady(page)
  await page.evaluate(() => {
    const audit = {
      white: false,
      premature: false,
      firstTextHidden: false,
      headerY: [] as number[],
      covered: false,
      hiddenUnderBlock: false,
      pendingCount: 0,
    }
    Object.assign(window, { handoffAudit: audit })
    let ended = 0
    const sample = () => {
      const white = document.querySelector(".scene-white-light")
      const content = document.querySelector("#ecole")
      if (white && Number(getComputedStyle(white).opacity) === 1 && !content) audit.white = true
      if (content) {
        if (!ended) {
          ended = performance.now() + 2400
          audit.premature = !audit.white
          const heading = document.querySelector("#school-heading")!
          const glyphs = heading.querySelector<HTMLElement>(".text-reveal-content")
          audit.firstTextHidden =
            Number(getComputedStyle(heading).opacity) === 0 ||
            (!!glyphs && Number(getComputedStyle(glyphs).opacity) === 0)
          audit.pendingCount = document.querySelectorAll(
            '[data-reveal-state="pending"], [data-reveal-state="revealing"]',
          ).length
        }
        audit.headerY.push(document.querySelector(".site-header")!.getBoundingClientRect().y)
        for (const block of document.querySelectorAll<HTMLElement>("#ecole .text-reveal-block")) {
          const scale = new DOMMatrix(getComputedStyle(block).transform).a
          if (scale > 0.2) audit.covered = true
          const glyphs = block.parentElement!.querySelector<HTMLElement>(".text-reveal-content")!
          if (scale > 0.2 && scale < 0.9 && Number(getComputedStyle(glyphs).opacity) === 0)
            audit.hiddenUnderBlock = true
        }
      }
      if (!ended || performance.now() < ended) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  if (isMobile) await page.locator(".enter-school").tap()
  else await page.locator(".enter-school").click()
  await expect(page.locator("#school-heading")).toHaveAttribute("data-reveal-state", "revealed", {
    timeout: 12000,
  })
  await expect
    .poll(() => page.locator(".site-header").evaluate((node) => node.getBoundingClientRect().y))
    .toBeGreaterThan(10)
  const audit = await page.evaluate(
    () =>
      (
        window as Window & {
          handoffAudit: {
            white: boolean
            premature: boolean
            firstTextHidden: boolean
            headerY: number[]
            covered: boolean
            hiddenUnderBlock: boolean
            pendingCount: number
          }
        }
      ).handoffAudit,
  )
  expect(audit.white).toBe(true)
  expect(audit.premature).toBe(false)
  expect(audit.firstTextHidden).toBe(true)
  expect(audit.pendingCount).toBeGreaterThan(50)
  expect(audit.headerY.some((y) => y < 0)).toBe(true)
  expect(audit.headerY.some((y) => y > 0 && y < 10)).toBe(true)
  expect(audit.covered).toBe(true)
  expect(audit.hiddenUnderBlock).toBe(true)
  await expect(page.locator("#school-heading .text-reveal-block")).toHaveCount(0)
})

test("scroll handoff consumes gesture momentum and leaves an unframed heading below navigation", async ({
  page,
  isMobile,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openReady(page)
  if (isMobile && browserName === "webkit") {
    // Schedule the residual gesture at arrival, not after slow automation RPCs.
    // Mobile WebKit has no wheel API, so these are cancelable DOM touch events.
    await page.evaluate(() => {
      const consumed: boolean[] = []
      Object.assign(window, { arrivalTouchConsumed: consumed })
      const observer = new MutationObserver(() => {
        if (!document.querySelector("#ecole")) return
        observer.disconnect()
        for (let i = 0; i < 6; i++) {
          setTimeout(() => {
            const event = new Event("touchmove", { bubbles: true, cancelable: true })
            document.body.dispatchEvent(event)
            consumed.push(event.defaultPrevented)
          }, i * 35)
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
    })
  }
  await scrubBy(page, 1400, isMobile, browserName)
  await expect(page.locator("#ecole")).toBeVisible()
  // Residual wheel events must not scroll the newly mounted reading page.
  if (isMobile && browserName === "webkit") {
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as Window & { arrivalTouchConsumed: boolean[] }).arrivalTouchConsumed,
        ),
      )
      .toEqual([true, true, true, true, true, true])
  } else {
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, 90)
      await page.waitForTimeout(35)
    }
  }
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  const placement = await page.evaluate(() => ({
    heading: document.querySelector("#school-heading")!.getBoundingClientRect().top,
    header: document.querySelector(".site-header")!.getBoundingClientRect().bottom,
    outline: getComputedStyle(document.querySelector("#ecole")!).outlineStyle,
    focus: document.activeElement?.id,
  }))
  expect(placement.focus).toBe("ecole")
  expect(placement.outline).toBe("none")
  expect(placement.heading).toBeGreaterThan(placement.header + 5)
  await page.keyboard.press("Tab")
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)
  expect(outline).not.toBe("none")
  if (isMobile && browserName === "webkit") await page.keyboard.press("PageDown")
  else await page.mouse.wheel(0, 500)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test("SMARTT home reverses the native film to frame zero and can enter again", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/?lang=en#accueil")
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-ready", "true")
  const originalPlane = await page.locator(".scene-video-plane").boundingBox()
  await page.locator(".skip-link").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("#ecole")).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-entry-settling", "true")
  await page.locator("#programme").scrollIntoViewIfNeeded()
  await page.evaluate(() => {
    const audit = {
      progress: [] as number[],
      native: false,
      videoWidth: 0,
      videoHeight: 0,
      duration: 0,
      start: 0,
      end: 0,
      whiteReleased: false,
      whiteReappeared: false,
      maxPlaneMismatch: 0,
      readyAtRemoval: false,
      qualitySupported: false,
      totalVideoFrames: 0,
      droppedVideoFrames: 0,
    }
    Object.assign(window, { reverseAudit: audit })
    const sampleQuality = (film: HTMLVideoElement) => {
      if (typeof film.getVideoPlaybackQuality !== "function") return
      const quality = film.getVideoPlaybackQuality()
      // Some WebKit builds expose the API but never populate its counters.
      if (quality.totalVideoFrames <= 0) return
      audit.qualitySupported = true
      audit.totalVideoFrames = quality.totalVideoFrames
      audit.droppedVideoFrames = quality.droppedVideoFrames
    }
    const arrival = new MutationObserver(() => {
      const scene = document.querySelector<HTMLElement>(".hero-sequence")
      if (scene?.dataset.returning !== "true") return
      arrival.disconnect()
      const canvas = scene.querySelector<HTMLCanvasElement>(".sequence-canvas")!
      const film = scene.querySelector<HTMLVideoElement>(".return-film")!
      const light = scene.querySelector(".scene-white-light")!
      const measuredBands = new Set<number>()
      let handoffValue: string | null = null
      const sampleWhite = (force = false) => {
        const value = scene.style.getPropertyValue("--handoff-opacity")
        if (!force && value === handoffValue) return
        handoffValue = value
        const opacity = Number(getComputedStyle(light).opacity)
        if (opacity < 0.05) audit.whiteReleased = true
        if (audit.whiteReleased && opacity > 0.1) audit.whiteReappeared = true
      }
      const sampleVisualBand = (p: number) => {
        if (!film || film.readyState < 2) return
        const band = [0.98, 0.75, 0.5, 0.25, 0.01].findLastIndex((threshold) => p <= threshold)
        if (measuredBands.has(band)) return
        measuredBands.add(band)
        // Geometry/computed-style reads are bounded to five progress bands,
        // rather than forcing layout on every native video presentation.
        sampleWhite(true)
        sampleQuality(film)
        if (film.isConnected) {
          audit.native = scene.dataset.returnPlayer === "video"
          audit.videoWidth = film.videoWidth
          audit.videoHeight = film.videoHeight
          audit.duration = film.duration
          const a = film.getBoundingClientRect(),
            b = canvas.getBoundingClientRect()
          audit.maxPlaneMismatch = Math.max(
            audit.maxPlaneMismatch,
            Math.abs(a.x - b.x) +
              Math.abs(a.y - b.y) +
              Math.abs(a.width - b.width) +
              Math.abs(a.height - b.height),
          )
        }
      }
      const sample = () => {
        const p = Number(scene.dataset.presentedProgress)
        if (Number.isFinite(p) && audit.progress.at(-1) !== p) {
          audit.progress.push(p)
          if (p < 1 && !audit.start) audit.start = performance.now()
          sampleVisualBand(p)
        }
        // Only the white-cover CSS variable causes a computed-style read here.
        // Camera and identity updates do not add work to each presented frame.
        sampleWhite()
        if (scene.dataset.returning === "false") {
          audit.end = performance.now()
          if (film) sampleQuality(film)
          audit.readyAtRemoval =
            !film?.isConnected &&
            canvas.dataset.ready === "true" &&
            canvas.dataset.frame === "0" &&
            getComputedStyle(canvas).opacity === "1"
          observer.disconnect()
        }
      }
      const observer = new MutationObserver(sample)
      observer.observe(scene, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-presented-progress", "data-returning", "style"],
      })
      sample()
    })
    arrival.observe(document.body, { childList: true, subtree: true })
  })
  if (isMobile) await page.locator(".header-wordmark").tap()
  else await page.locator(".header-wordmark").click()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "true")
  await expect(page.locator("#ecole")).toHaveCount(0)
  await expect(page.locator(".site-header")).toBeHidden()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-returning", "false", {
    timeout: 12000,
  })
  await expect(page.locator(".sequence-canvas")).toHaveAttribute("data-frame", "0")
  await expect(page.locator(".enter-school")).toBeEnabled()
  await expect(page.locator(".enter-school")).toBeVisible()
  await expect(page.locator(".hero-sequence")).toHaveAttribute("data-ambient", "true")
  await expect(page).toHaveURL(/^(?!.*lang=fr).*#accueil$/)
  await expect
    .poll(() =>
      page.evaluate(() => (window as Window & { reverseAudit: { end: number } }).reverseAudit.end),
    )
    .toBeGreaterThan(0)
  const audit = await page.evaluate(
    () =>
      (
        window as Window & {
          reverseAudit: {
            progress: number[]
            native: boolean
            videoWidth: number
            videoHeight: number
            duration: number
            start: number
            end: number
            whiteReleased: boolean
            whiteReappeared: boolean
            maxPlaneMismatch: number
            readyAtRemoval: boolean
            qualitySupported: boolean
            totalVideoFrames: number
            droppedVideoFrames: number
          }
        }
      ).reverseAudit,
  )
  await testInfo.attach("reverse-playback-metrics", {
    body: JSON.stringify(audit, null, 2),
    contentType: "application/json",
  })
  console.log(
    JSON.stringify({
      profile: testInfo.project.name,
      reverseMs: Math.round(audit.end - audit.start),
      sampledProgress: audit.progress.length,
      totalVideoFrames: audit.qualitySupported ? audit.totalVideoFrames : null,
      droppedVideoFrames: audit.qualitySupported ? audit.droppedVideoFrames : null,
    }),
  )
  expect(audit.native).toBe(true)
  const manifest = await (await page.request.get("/images/menara-video/manifest.json")).json()
  expect([manifest.returnVideo.width, manifest.returnVideo.height]).toEqual([1920, 1080])
  // WebKit can report a display-sized decode surface (1500×844 on a 390×844
  // phone) rather than the encoded dimensions. It must still fill the view
  // without enlarging a smaller decode, retaining the source aspect ratio.
  expect(audit.videoWidth / audit.videoHeight).toBeCloseTo(16 / 9, 2)
  expect(audit.videoHeight).toBeGreaterThanOrEqual(Math.min(1080, page.viewportSize()!.height))
  expect(audit.duration).toBeCloseTo(2.4, 2)
  expect(audit.progress[0]).toBe(1)
  expect(audit.progress.at(-1)).toBe(0)
  // JS callback sampling is not the native decoder's displayed frame rate.
  // Verify coverage of the return journey without asserting physical FPS.
  expect(audit.progress.some((p) => p > 0.65 && p < 0.95)).toBe(true)
  expect(audit.progress.some((p) => p > 0.3 && p < 0.65)).toBe(true)
  expect(audit.progress.some((p) => p > 0 && p < 0.3)).toBe(true)
  expect(audit.progress.every((p, i) => i === 0 || p <= audit.progress[i - 1])).toBe(true)
  expect(audit.end - audit.start).toBeGreaterThan(1800)
  expect(audit.end - audit.start).toBeLessThan(4300)
  expect(audit.whiteReleased).toBe(true)
  expect(audit.whiteReappeared).toBe(false)
  expect(audit.maxPlaneMismatch).toBeLessThan(0.1)
  expect(audit.readyAtRemoval).toBe(true)
  const returnedPlane = await page.locator(".scene-video-plane").boundingBox()
  expect(
    Math.abs(returnedPlane!.x - originalPlane!.x) +
      Math.abs(returnedPlane!.y - originalPlane!.y) +
      Math.abs(returnedPlane!.width - originalPlane!.width) +
      Math.abs(returnedPlane!.height - originalPlane!.height),
  ).toBeLessThan(0.1)
  const backing = await page.locator(".sequence-canvas").evaluate((node) => ({
    width: (node as HTMLCanvasElement).width,
    height: (node as HTMLCanvasElement).height,
    cssHeight: node.getBoundingClientRect().height,
  }))
  expect(backing.width).toBeLessThanOrEqual(1920)
  expect(backing.height).toBeLessThanOrEqual(1080)
  expect(backing.height).toBeGreaterThanOrEqual(Math.min(1080, Math.floor(backing.cssHeight)))
  const titleLift = await page
    .locator(".place-title")
    .evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)
  expect(titleLift).toBeLessThanOrEqual(-10)
  expect(titleLift).toBeGreaterThanOrEqual(-20)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  // Keep the transient middle-of-entry evidence in the page. Slow mobile
  // automation can return from tap after the whole transition has completed.
  await page.evaluate(() => {
    const audit = {
      movingFrameSeen: false,
      cameraSettled: false,
      ambientStopped: false,
      titleHidden: false,
    }
    Object.assign(window, { reentryAudit: audit })
    const observer = new MutationObserver(() => {
      const scene = document.querySelector<HTMLElement>(".hero-sequence")
      const p = Number(scene?.dataset.presentedProgress)
      if (scene && p > 0.2 && p < 1) {
        audit.movingFrameSeen = true
        audit.cameraSettled ||= scene.dataset.cameraSettled === "true"
        audit.ambientStopped ||= scene.dataset.ambient === "false"
        const title = scene.querySelector(".place-title")
        audit.titleHidden ||= !!title && getComputedStyle(title).opacity === "0"
      }
      if (Object.values(audit).every(Boolean) || document.querySelector("#ecole"))
        observer.disconnect()
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-presented-progress", "data-camera-settled", "data-ambient"],
    })
  })
  if (isMobile) await page.locator(".enter-school").tap()
  else await page.locator(".enter-school").click()
  await expect(page.locator("#ecole")).toBeVisible({ timeout: 10000 })
  expect(
    await page.evaluate(
      () =>
        (
          window as Window & {
            reentryAudit: {
              movingFrameSeen: boolean
              cameraSettled: boolean
              ambientStopped: boolean
              titleHidden: boolean
            }
          }
        ).reentryAudit,
    ),
  ).toEqual({ movingFrameSeen: true, cameraSettled: true, ambientStopped: true, titleHidden: true })
  await expect(page.locator("#school-heading")).toHaveAttribute("data-reveal-state", "revealed")
  const placement = await page.evaluate(() => ({
    heading: document.querySelector("#school-heading")!.getBoundingClientRect().top,
    header: document.querySelector(".site-header")!.getBoundingClientRect().bottom,
  }))
  expect(placement.heading).toBeGreaterThan(placement.header + 5)
  expect(errors).toEqual([])
})
