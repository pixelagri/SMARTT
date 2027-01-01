import { useEffect, useState } from "react"

export const sectionIds = [
  "ecole",
  "programme",
  "intervenants",
  "comite",
  "infos",
  "candidature",
] as const
/** Every address that opens the reading page; only sectionIds appear in the menu. */
export const linkedIds = [...sectionIds, "discover"] as const

function headerBottom() {
  const header = document.querySelector<HTMLElement>(".site-header")
  const bar = document.querySelector<HTMLElement>(".glass-header")
  // Layout coordinates stay stable while the header's entrance transform runs.
  return header && bar ? parseFloat(getComputedStyle(header).top) + bar.offsetHeight : 76
}

export function sectionScrollTop(section: HTMLElement) {
  if (section.id === "ecole") return 0
  const heading = section.querySelector("h2, h3") ?? section
  const top = window.scrollY + heading.getBoundingClientRect().top - headerBottom() - 32
  return Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight))
}

/** One owner for deliberate anchor journeys and the section actually being read. */
export function useSectionNavigation(enabled: boolean) {
  const [activeId, setActiveId] = useState("ecole")

  useEffect(() => {
    if (!enabled) return
    const getSections = (ids: readonly string[] = sectionIds) =>
      ids
        .map((id) => document.getElementById(id))
        .filter((element): element is HTMLElement => Boolean(element))
    let scrollFrame = 0
    let spyFrame = 0
    let viewportWidth = window.innerWidth
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = "manual"

    const updateActive = () => {
      spyFrame = 0
      const sections = getSections()
      // Evaluate every section in document order, in either scroll direction.
      // The arrival heading sits 32px below the header; the reading line is 48px.
      const readingLine = headerBottom() + 48
      let current = sections[0]?.id ?? "ecole"
      for (const section of sections) {
        const heading = section.querySelector("h2, h3") ?? section
        if (heading.getBoundingClientRect().top <= readingLine) current = section.id
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
        current = sections.at(-1)?.id ?? current
      setActiveId((previous) => (previous === current ? previous : current))
    }
    const scheduleSpy = () => {
      if (!spyFrame) spyFrame = requestAnimationFrame(updateActive)
    }
    const cancel = () => {
      cancelAnimationFrame(scrollFrame)
      scrollFrame = 0
      delete document.documentElement.dataset.sectionScrolling
    }
    const navigate = (section: HTMLElement, addHistory: boolean) => {
      cancel()
      if (addHistory && window.location.hash !== `#${section.id}`)
        window.history.pushState(null, "", `#${section.id}`)
      section.setAttribute("tabindex", "-1")
      section.focus({ preventScroll: true })
      const from = window.scrollY
      const to = sectionScrollTop(section)
      const distance = to - from
      if (Math.abs(distance) < 1) {
        scheduleSpy()
        return
      }
      const duration = Math.min(1050, 480 + Math.abs(distance) * 0.12)
      const start = performance.now()
      let settledFrames = 0
      document.documentElement.dataset.sectionScrolling = "true"
      const step = (now: number) => {
        if (!section.isConnected) {
          cancel()
          return
        }
        const progress = Math.min(1, (now - start) / duration)
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
        // Lazy line reveals can reflow earlier paragraphs while travelling.
        // Follow the live destination so the heading still lands below the bar.
        const liveDistance = sectionScrollTop(section) - from
        window.scrollTo({ top: from + liveDistance * eased, behavior: "instant" })
        // A line wipe can restore its original markup after arrival and reflow
        // earlier copy. Keep the live destination through that bounded cleanup;
        // wheel, touch, keys and another click still release it immediately.
        const waitingForText =
          progress === 1 &&
          // The longest grouped wipe is 1.625s; allow its final cleanup paint.
          now - start < duration + 1800 &&
          document.querySelector('.content-arrival [data-reveal-state="revealing"]') !== null
        if (progress < 1 || waitingForText || settledFrames++ < 2)
          scrollFrame = requestAnimationFrame(step)
        else {
          cancel()
          scheduleSpy()
        }
      }
      scrollFrame = requestAnimationFrame(step)
    }
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      )
        return
      const url = new URL(anchor.href)
      if (
        url.origin !== location.origin ||
        url.pathname !== location.pathname ||
        url.search !== location.search
      )
        return
      const section = getSections(linkedIds).find((element) => `#${element.id}` === url.hash)
      if (!section) return
      event.preventDefault()
      navigate(section, true)
    }
    const historyNavigation = () => {
      cancel()
      // Resolve after React commits a possible language change from the URL.
      scrollFrame = requestAnimationFrame(() => {
        const sections = getSections(linkedIds)
        const id = window.location.hash.slice(1)
        const section = sections.find((element) => element.id === id) ?? sections[0]
        if (section) navigate(section, false)
      })
    }
    const key = (event: KeyboardEvent) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
          "Escape",
          "Tab",
        ].includes(event.key)
      )
        cancel()
    }
    const resize = () => {
      // Mobile browser chrome can change height during a scroll. Only an
      // actual width/layout change invalidates the current destination.
      if (window.innerWidth !== viewportWidth) cancel()
      viewportWidth = window.innerWidth
      scheduleSpy()
    }
    const visibility = () => {
      if (document.hidden) cancel()
    }
    const observer = new ResizeObserver(scheduleSpy)
    const content = document.querySelector(".content-arrival")
    if (content) observer.observe(content)
    document.addEventListener("click", click)
    window.addEventListener("scroll", scheduleSpy, { passive: true })
    window.addEventListener("resize", resize)
    window.addEventListener("popstate", historyNavigation)
    window.addEventListener("hashchange", historyNavigation)
    window.addEventListener("wheel", cancel, { passive: true })
    window.addEventListener("touchstart", cancel, { passive: true })
    window.addEventListener("pointerdown", cancel, { passive: true })
    window.addEventListener("keydown", key)
    document.addEventListener("visibilitychange", visibility)
    scheduleSpy()
    return () => {
      cancel()
      cancelAnimationFrame(spyFrame)
      observer.disconnect()
      window.history.scrollRestoration = previousRestoration
      document.removeEventListener("click", click)
      window.removeEventListener("scroll", scheduleSpy)
      window.removeEventListener("resize", resize)
      window.removeEventListener("popstate", historyNavigation)
      window.removeEventListener("hashchange", historyNavigation)
      window.removeEventListener("wheel", cancel)
      window.removeEventListener("touchstart", cancel)
      window.removeEventListener("pointerdown", cancel)
      window.removeEventListener("keydown", key)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [enabled])

  return activeId
}
