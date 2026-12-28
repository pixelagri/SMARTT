import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { NavBar } from "@/components/ui/tubelight-navbar"
import { MenaraHero } from "@/components/intro/menara-hero"
import { loadContent, loadedContent } from "@/lib/load-content"
import { sectionIds, sectionScrollTop, useSectionNavigation } from "@/hooks/use-section-navigation"
import type { Language } from "@/lib/language"
import { useTheme } from "@/lib/theme"
import { SITE_URL } from "@/content/links"

export default function App() {
  const { theme } = useTheme()
  const [nightArrival, setNightArrival] = useState(false)
  const photoBanner = new URLSearchParams(window.location.search).get("banner") === "photo"
  const [language, setLanguage] = useState<Language>(() =>
    new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "fr",
  )
  // A shared link such as #programme goes straight to its section.
  const [phase, setPhase] = useState<"intro" | "reading" | "return-cover" | "return-video">(() =>
    (sectionIds as readonly string[]).includes(window.location.hash.slice(1)) ? "reading" : "intro",
  )
  const introComplete = phase === "reading"
  const activeId = useSectionNavigation(introComplete)
  const showContent = introComplete || phase === "return-cover"
  const finishIntro = useCallback(() => {
    const arrive = () => {
      setNightArrival(theme === "dark")
      setPhase("reading")
    }
    if (loadedContent()) arrive()
    // On a very slow connection the final white frame simply holds a little longer.
    else
      void loadContent().then(arrive, () => {
        // A new version may have replaced this file: reload straight to the content.
        location.hash = "ecole"
        location.reload()
      })
  }, [theme])
  const finishReturn = useCallback(() => setPhase("intro"), [])
  const returnToLandscape = useCallback(() => {
    window.history.replaceState(null, "", "#accueil")
    setPhase("return-cover")
  }, [])
  useEffect(() => {
    // Fetch the reading page as soon as the opening has had the network first.
    const timer = setTimeout(() => void loadContent().catch(() => {}), 600)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    document.documentElement.lang = language
    document.title =
      language === "fr"
        ? "SMARTT-27 — Observer l’eau depuis l’espace | École thématique, Marrakech 2027"
        : "SMARTT-27 — Observing water from space | Thematic school, Marrakech 2027"
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        language === "fr"
          ? "SMARTT-27 : télédétection spatiale et ressources en eau, du 4 au 7 janvier 2027 à la FSTG de Marrakech. Programme, intervenants et informations pratiques."
          : "SMARTT-27: satellite remote sensing and water resources, 4–7 January 2027 at FSTG Marrakech. Programme, speakers and practical information.",
      )
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", language === "en" ? `${SITE_URL}?lang=en` : SITE_URL)
    const url = new URL(window.location.href)
    if (language === "en") url.searchParams.set("lang", "en")
    else url.searchParams.delete("lang")
    window.history.replaceState(null, "", url)
  }, [language])
  useEffect(() => {
    const updateLanguage = () =>
      setLanguage(new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "fr")
    window.addEventListener("popstate", updateLanguage)
    return () => window.removeEventListener("popstate", updateLanguage)
  }, [])
  useLayoutEffect(() => {
    if (!introComplete) return
    const destination = window.location.hash.slice(1)
    const element = document.getElementById(
      destination === "accueil" || !destination ? "ecole" : destination,
    )
    if (element) {
      element.setAttribute("tabindex", "-1")
      element.focus({ preventScroll: true })
      window.scrollTo({ top: sectionScrollTop(element), behavior: "instant" })
    }
    // Consume the tail of the gesture that finished the video. The reading page
    // stays at its intended arrival position while the header descends.
    const start = performance.now()
    let lastInput = start
    let released = false
    // Resolve the destination live: on a direct link, late fonts move the section.
    const holdPosition = () => {
      const top = element ? sectionScrollTop(element) : 0
      if (Math.abs(window.scrollY - top) >= 1) window.scrollTo({ top, behavior: "instant" })
    }
    let timer: ReturnType<typeof setTimeout>
    document.documentElement.dataset.entrySettling = "true"
    const release = () => {
      if (released) return
      released = true
      clearTimeout(timer)
      delete document.documentElement.dataset.entrySettling
      window.removeEventListener("wheel", consume, true)
      window.removeEventListener("touchmove", consume, true)
      window.removeEventListener("keydown", consumeKey, true)
      window.removeEventListener("scroll", holdPosition)
      window.removeEventListener("pointerdown", release, true)
      window.removeEventListener("click", release, true)
    }
    const check = () => {
      holdPosition()
      const now = performance.now()
      if (now - start >= 2000 || (now - start >= 900 && now - lastInput >= 180)) release()
      else timer = setTimeout(check, 60)
    }
    const consume = (event: Event) => {
      if (event instanceof WheelEvent && event.ctrlKey) return
      event.preventDefault()
      lastInput = performance.now()
    }
    const consumeKey = (event: KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(event.key))
        return
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("a, button, input, textarea, select, summary")
      )
        return
      consume(event)
    }
    window.addEventListener("wheel", consume, { passive: false, capture: true })
    window.addEventListener("touchmove", consume, { passive: false, capture: true })
    window.addEventListener("keydown", consumeKey, true)
    window.addEventListener("scroll", holdPosition, { passive: true })
    // A deliberate click/tap can navigate immediately; only residual scrolling waits.
    window.addEventListener("pointerdown", release, true)
    window.addEventListener("click", release, true)
    timer = setTimeout(check, 900)
    return release
  }, [introComplete])
  const EventContent = loadedContent()
  return (
    <>
      {introComplete && (
        <a className="skip-link" href="#ecole">
          {language === "fr" ? "Aller au contenu" : "Skip to content"}
        </a>
      )}
      <NavBar
        visible={introComplete}
        language={language}
        activeId={activeId}
        onLanguageChange={setLanguage}
        onReturnToLandscape={returnToLandscape}
      />
      <main id="main-content">
        <h1 id="accueil" className="sr-only">
          SMARTT-27 —{" "}
          {language === "fr" ? "École thématique à Marrakech" : "Thematic school in Marrakech"}
        </h1>
        {!showContent && (
          <MenaraHero
            language={language}
            onLanguageChange={setLanguage}
            onComplete={finishIntro}
            reverseOnMount={phase === "return-video"}
            onReturnComplete={finishReturn}
          />
        )}
        {showContent && EventContent && (
          <div className="content-arrival" inert={!introComplete} aria-hidden={!introComplete}>
            <EventContent
              key={language}
              language={language}
              photoBanner={photoBanner}
              onReturnToLandscape={returnToLandscape}
            />
          </div>
        )}
      </main>
      {nightArrival && introComplete && (
        <div
          className="night-arrival-light"
          aria-hidden="true"
          onAnimationEnd={() => setNightArrival(false)}
        />
      )}
      {phase === "return-cover" && (
        <div
          className="return-to-landscape"
          aria-hidden="true"
          onAnimationEnd={() => setPhase("return-video")}
        />
      )}
    </>
  )
}
