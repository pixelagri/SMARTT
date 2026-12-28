import { memo, useEffect, useRef, type MouseEvent } from "react"
import gsap from "gsap"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import RidgelineDitherFooter from "@/components/ui/ridgeline-dither-footer"
import { LINKEDIN_URL, LINKTREE_URL } from "@/content/links"
import "./smartt-footer.css"

gsap.registerPlugin(ScrambleTextPlugin)

const palette = {
  paper: "#FFFFFF",
  ink: "#161F38",
  muted: "#516078",
  line: "#D9D7F0",
  tones: ["#FFFFFF", "#EEEAF8", "#D9CEEC", "#AFC4F0", "#869AD0", "#5166A6", "#263E7A"],
}

const nightPalette = {
  paper: "#090F26",
  ink: "#E8ECF8",
  muted: "#ACB8D3",
  line: "#2B3757",
  tones: ["#090F26", "#171F3B", "#293754", "#3B4B70", "#293B61", "#172949", "#0B1630"],
}

export const SmarttFooter = memo(function SmarttFooter({
  language,
  theme = "light",
  onReturnToLandscape,
}: {
  language: "fr" | "en"
  theme?: "light" | "dark"
  onReturnToLandscape: () => void
}) {
  const french = language === "fr"
  const wordmark = useRef<HTMLSpanElement>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const scramble = () => {
    const word = wordmark.current
    if (!word || document.hidden || tween.current?.isActive()) return
    tween.current = gsap.to(word, {
      duration: 0.65,
      scrambleText: { text: "SMARTT-27", chars: "SMARTTEHK27", speed: 0.45, tweenLength: false },
      onComplete: () => {
        word.textContent = "SMARTT-27"
        tween.current = null
      },
    })
  }
  useEffect(() => {
    const reset = () => {
      tween.current?.kill()
      tween.current = null
      if (wordmark.current) wordmark.current.textContent = "SMARTT-27"
    }
    const visibility = () => {
      if (document.hidden) reset()
    }
    document.addEventListener("visibilitychange", visibility)
    return () => {
      document.removeEventListener("visibilitychange", visibility)
      reset()
    }
  }, [])
  const returnLabel = french ? "Revenir au paysage" : "Back to the landscape"
  const returnHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    onReturnToLandscape()
  }

  return (
    <RidgelineDitherFooter
      className="smartt-footer"
      name="SMARTT-27"
      brandHref="#accueil"
      brandLabel={`SMARTT-27 — ${returnLabel}`}
      onBrandClick={returnHome}
      onBrandPointerEnter={(event) => {
        if (event.pointerType !== "touch" && matchMedia("(hover: hover)").matches) scramble()
      }}
      onBrandFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) scramble()
      }}
      brandText={
        <span className="footer-wordmark" aria-hidden="true">
          <span className="footer-wordmark-size">SMARTT-27</span>
          <span className="footer-wordmark-live" ref={wordmark}>
            SMARTT-27
          </span>
        </span>
      }
      tagline={french ? "Observer l’eau depuis l’espace." : "Observing water from space."}
      columns={[
        {
          title: french ? "Découvrir" : "Discover",
          links: [
            { label: french ? "L’école" : "The school", href: "#ecole" },
            { label: "Programme", href: "#programme" },
            { label: french ? "Intervenants" : "Speakers", href: "#intervenants" },
            { label: french ? "Comité" : "Committee", href: "#comite" },
            {
              label: french ? "Version texte" : "Text version",
              href: `/ecole/${french ? "fr" : "en"}.html`,
            },
          ],
        },
        {
          title: french ? "Participer" : "Take part",
          links: [
            { label: french ? "Infos pratiques" : "Practical info", href: "#infos" },
            { label: french ? "Candidatures" : "Applications", href: "#candidature" },
            {
              label: "LinkedIn",
              href: LINKEDIN_URL,
              newTabLabel: french ? "(nouvel onglet)" : "(new tab)",
            },
            {
              label: french ? "Tous les liens" : "All links",
              href: LINKTREE_URL,
              newTabLabel: french ? "(nouvel onglet)" : "(new tab)",
            },
            { label: returnLabel, href: "#accueil", onClick: returnHome },
          ],
        },
      ]}
      palette={theme === "dark" ? nightPalette : palette}
      fontFamily="var(--font-sans)"
      monoFamily="var(--font-sans)"
      seed={23}
      ridges={7}
      pixel={2}
      mist={0.8}
      drift={1}
      interactive
      altimeter
      altimeterLabel={french ? "Relief illustré" : "Illustrated terrain"}
      interactionLabel={
        french
          ? "Relief interactif illustré. Déplacez le pointeur ou utilisez les flèches pour explorer. Cliquez, touchez ou appuyez sur Entrée pour une brise. Échap efface le repère. Les altitudes sont illustratives."
          : "Interactive illustrated terrain. Move the pointer or use arrow keys to explore. Click, tap or press Enter for a breeze. Escape clears the marker. Elevations are illustrative."
      }
      maxWidth="1280px"
      height="680px"
      sceneMinHeight="320px"
    />
  )
})
