import type { Language } from "@/lib/language"
import { useTheme } from "@/lib/theme"
import { useLayoutEffect, useState } from "react"
import { LiquidGlassButton } from "./apple-tahoe-liquid-glass-button"
import { cn } from "@/lib/utils"
import "./language-switch.css"

interface LanguageSwitchProps {
  language: Language
  onLanguageChange: (language: Language) => void
  className?: string
}

export function LanguageSwitch({ language, onLanguageChange, className }: LanguageSwitchProps) {
  const { theme } = useTheme()
  const [thumbLanguage, setThumbLanguage] = useState(language)
  useLayoutEffect(() => {
    if (thumbLanguage === language) return
    // Let translated content and glass measurements paint before starting this
    // short compositor transition. Otherwise a busy language commit can consume
    // most of the slide before WebKit presents its first moving frame.
    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setThumbLanguage(language))
    })
    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }
  }, [language, thumbLanguage])
  return (
    <LiquidGlassButton asChild appearance={theme} material="regular" refraction={6} interactive>
      <button
        className={cn("language-switch", className)}
        type="button"
        role="switch"
        aria-checked={language === "en"}
        aria-label={language === "fr" ? "Version anglaise" : "English version"}
        onClick={() => onLanguageChange(language === "fr" ? "en" : "fr")}
      >
        <span className="language-thumb" data-language={thumbLanguage} aria-hidden="true" />
        <span className="language-option" data-selected={language === "fr"} aria-hidden="true">
          FR
        </span>
        <span className="language-option" data-selected={language === "en"} aria-hidden="true">
          EN
        </span>
      </button>
    </LiquidGlassButton>
  )
}
