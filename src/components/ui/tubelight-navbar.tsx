import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import gsap from "gsap"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import type { Language } from "@/App"
import { LiquidGlass, LiquidGlassButton } from "./apple-tahoe-liquid-glass-button"
import { LanguageSwitch } from "./language-switch"
import { NavSelection } from "./nav-selection"
import { ThemeSwitch } from "./theme-switch"
import { useTheme } from "@/lib/theme"
import "./tubelight-navbar.css"

gsap.registerPlugin(ScrambleTextPlugin)

const labels = {
  fr: {
    school: "L’école",
    programme: "Programme",
    speakers: "Intervenants",
    committee: "Comité",
    practical: "Infos pratiques",
    apply: "Candidater",
    navigation: "Navigation principale",
    menu: "Ouvrir le menu",
    close: "Fermer le menu",
  },
  en: {
    school: "The school",
    programme: "Programme",
    speakers: "Speakers",
    committee: "Committee",
    practical: "Practical info",
    apply: "Apply",
    navigation: "Main navigation",
    menu: "Open menu",
    close: "Close menu",
  },
} as const
interface NavBarProps {
  visible: boolean
  language: Language
  activeId: string
  onLanguageChange: (language: Language) => void
  onReturnToLandscape: () => void
}

export function NavBar({
  visible,
  language,
  activeId,
  onLanguageChange,
  onReturnToLandscape,
}: NavBarProps) {
  const t = labels[language]
  const { theme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const wordmark = useRef<HTMLSpanElement>(null)
  const wordmarkTween = useRef<gsap.core.Tween | null>(null)
  const links = [
    { id: "ecole", name: t.school },
    { id: "programme", name: t.programme },
    { id: "intervenants", name: t.speakers },
    { id: "comite", name: t.committee },
    { id: "infos", name: t.practical },
  ]
  const scrambleWordmark = () => {
    const word = wordmark.current
    if (!visible || document.hidden || !word || wordmarkTween.current?.isActive()) return
    wordmarkTween.current = gsap.to(word, {
      duration: 0.65,
      scrambleText: { text: "SMARTT-27", chars: "SMARTTEHK27", speed: 0.45, tweenLength: false },
      onComplete: () => {
        word.textContent = "SMARTT-27"
        wordmarkTween.current = null
      },
    })
  }
  useEffect(() => {
    const reset = () => {
      wordmarkTween.current?.kill()
      wordmarkTween.current = null
      if (wordmark.current) wordmark.current.textContent = "SMARTT-27"
    }
    const visibility = () => {
      if (document.hidden) reset()
    }
    if (!visible) reset()
    document.addEventListener("visibilitychange", visibility)
    return () => {
      document.removeEventListener("visibilitychange", visibility)
      reset()
    }
  }, [visible])
  useEffect(() => {
    if (!menuOpen) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target))
        setMenuOpen(false)
    }
    const resize = () => {
      if (window.innerWidth >= 1101) setMenuOpen(false)
    }
    window.addEventListener("keydown", dismiss)
    window.addEventListener("pointerdown", outside)
    window.addEventListener("resize", resize)
    return () => {
      window.removeEventListener("keydown", dismiss)
      window.removeEventListener("pointerdown", outside)
      window.removeEventListener("resize", resize)
    }
  }, [menuOpen])
  const navLink = (item: (typeof links)[number]) => (
    <a
      key={item.id}
      className="glass-nav-link"
      href={`#${item.id}`}
      aria-current={activeId === item.id ? "location" : undefined}
      onClick={() => setMenuOpen(false)}
    >
      {item.name}
    </a>
  )
  return (
    <header
      className="site-header"
      ref={header}
      data-visible={visible}
      inert={!visible}
      aria-hidden={!visible}
    >
      <LiquidGlass appearance={theme} asChild material="regular" refraction={14}>
        <nav className="glass-header" aria-label={t.navigation}>
          <NavSelection activeId={activeId} language={language} enabled={visible} />
          <a
            className="header-wordmark"
            href="#accueil"
            aria-label={
              language === "fr"
                ? "SMARTT-27 — Revenir au paysage"
                : "SMARTT-27 — Return to the landscape"
            }
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch" && window.matchMedia("(hover: hover)").matches)
                scrambleWordmark()
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) scrambleWordmark()
            }}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              setMenuOpen(false)
              onReturnToLandscape()
            }}
          >
            <span ref={wordmark} className="wordmark-text" aria-hidden="true">
              SMARTT-27
            </span>
          </a>
          <div className="header-sections">
            <div className="desktop-links">{links.slice(0, 3).map(navLink)}</div>
            <div className="desktop-practical">{links.slice(3).map(navLink)}</div>
            <LiquidGlassButton
              appearance={theme}
              asChild
              material="clear"
              refraction={6}
              interactive
            >
              <button
                ref={menuButton}
                className="menu-button"
                type="button"
                aria-label={menuOpen ? t.close : t.menu}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={21} /> : <Menu size={21} />}
                <span className="menu-label">Menu</span>
              </button>
            </LiquidGlassButton>
          </div>
          <div className="header-right">
            <div className="header-utilities">
              <LanguageSwitch language={language} onLanguageChange={onLanguageChange} />
              <ThemeSwitch language={language} />
            </div>
            <LiquidGlassButton
              appearance={theme}
              asChild
              material="regular"
              tint="#5166A6"
              refraction={8}
              interactive
            >
              <a
                className="header-apply"
                href="#candidature"
                aria-current={activeId === "candidature" ? "location" : undefined}
              >
                {t.apply}
                <ArrowUpRight size={15} aria-hidden="true" />
                <span className="nav-lamp" aria-hidden="true" />
              </a>
            </LiquidGlassButton>
          </div>
        </nav>
      </LiquidGlass>
      <div
        className="mobile-menu-drawer"
        data-open={menuOpen && visible}
        inert={!menuOpen || !visible}
        aria-hidden={!menuOpen || !visible}
      >
        <LiquidGlass appearance={theme} asChild material="regular" refraction={12}>
          <nav id="mobile-navigation" className="mobile-navigation" aria-label={t.navigation}>
            <div className="mobile-menu-links">
              <NavSelection activeId={activeId} language={language} enabled={visible} />
              {links.map(navLink)}
              <LiquidGlassButton
                appearance={theme}
                asChild
                material="regular"
                tint="#5166A6"
                refraction={8}
                interactive
              >
                <a
                  href="#candidature"
                  className="mobile-apply"
                  aria-current={activeId === "candidature" ? "location" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {t.apply}
                  <ArrowUpRight size={18} aria-hidden="true" />
                  <span className="nav-lamp" aria-hidden="true" />
                </a>
              </LiquidGlassButton>
            </div>
          </nav>
        </LiquidGlass>
      </div>
    </header>
  )
}
