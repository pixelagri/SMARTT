import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/lib/theme"
import { LiquidGlassButton } from "./apple-tahoe-liquid-glass-button"
import "./theme-switch.css"

export function ThemeSwitch({ language }: { language: "fr" | "en" }) {
  const { theme, changing, toggleTheme } = useTheme()
  return (
    <LiquidGlassButton asChild appearance={theme} material="regular" refraction={6} interactive>
      <button
        className="theme-switch"
        type="button"
        role="switch"
        aria-checked={theme === "dark"}
        aria-label={language === "fr" ? "Mode sombre" : "Dark mode"}
        aria-busy={changing}
        disabled={changing}
        onClick={toggleTheme}
        data-theme={theme}
      >
        <span className="theme-thumb" aria-hidden="true" />
        <Sun size={16} strokeWidth={1.7} aria-hidden="true" />
        <Moon size={15} strokeWidth={1.7} aria-hidden="true" />
      </button>
    </LiquidGlassButton>
  )
}
