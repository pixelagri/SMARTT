import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { flushSync } from "react-dom"
import { organizationLogo, organizationWebsites, type Organization } from "./organization-logo"
import "./theme-transition.css"

export type Theme = "light" | "dark"
const ThemeContext = createContext({
  theme: "light" as Theme,
  changing: false,
  toggleTheme: () => {},
})
export const sceneDirectory = (theme: Theme) =>
  `/images/${theme === "dark" ? "menara-night" : "menara-video"}`

function initialTheme(): Theme {
  const query = new URLSearchParams(location.search).get("theme")
  if (query === "light" || query === "dark") return query
  try {
    return localStorage.getItem("smartt-theme") === "dark" ? "dark" : "light"
  } catch {
    return "light"
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [changing, setChanging] = useState(false)
  const pending = useRef(false)
  const cleanupTransition = useRef<() => void>(() => {})
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      cleanupTransition.current()
      delete document.documentElement.dataset.themeTransition
    }
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.documentElement.style.backgroundColor = theme === "dark" ? "#090F26" : "#fff"
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#090F26" : "#AFC4F0")
    try {
      localStorage.setItem("smartt-theme", theme)
    } catch {
      /* Storage may be disabled. */
    }
    const url = new URL(location.href)
    url.searchParams.set("theme", theme)
    history.replaceState(null, "", url)
  }, [theme])
  const toggleTheme = useCallback(async () => {
    if (pending.current) return
    const next = theme === "dark" ? "light" : "dark"
    const restoreSwitchFocus = document.activeElement?.classList.contains("theme-switch")
    pending.current = true
    setChanging(true)
    // Prepare just the next idle plate/mask and marks, never the whole sequence.
    const decode = (url: string) => {
      const image = new Image()
      image.src = url
      return image.decode().then(
        () => true,
        () => false,
      )
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const directory = sceneDirectory(next)
    const ready = await Promise.race([
      Promise.all([
        decode(`${directory}/${innerWidth < 768 ? "mobile" : "desktop"}/frame-000.webp`),
        decode(`${directory}/sky-mask.png`),
        ...(Object.keys(organizationWebsites) as Organization[]).map((name) =>
          decode(organizationLogo(name, next)),
        ),
      ]).then(([plate, mask]) => plate && mask),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), 4000)
      }),
    ])
    clearTimeout(timer)
    if (!alive.current) return
    const finish = () => {
      cleanupTransition.current()
      cleanupTransition.current = () => {}
      delete document.documentElement.dataset.themeTransition
      pending.current = false
      if (!alive.current) return
      flushSync(() => setChanging(false))
      if (restoreSwitchFocus)
        document
          .querySelector<HTMLButtonElement>(
            ".intro-controls .theme-switch, .site-header[data-visible='true'] .theme-switch",
          )
          ?.focus({ preventScroll: true })
    }
    // Keep the current complete scene if the new assets cannot be prepared.
    if (!ready) {
      finish()
      return
    }
    let applied = false
    const apply = () => {
      if (!alive.current || applied) return
      applied = true
      flushSync(() => setTheme(next))
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    document.documentElement.dataset.themeTransition = "active"
    try {
      if (typeof document.startViewTransition === "function" && !document.hidden) {
        // Capture the old scene before swapping media; the controls retain their
        // DOM and their own live layer, including the travelling switch thumb.
        const transition = document.startViewTransition(apply)
        cleanupTransition.current = () => transition.skipTransition()
        await transition.finished.catch(() => {})
        apply()
      } else {
        // Older browsers get a short twilight dissolve instead of a hard cut.
        const curtain = document.createElement("div")
        curtain.className = "theme-transition-curtain"
        curtain.setAttribute("aria-hidden", "true")
        document.body.append(curtain)
        let animation: Animation | undefined
        cleanupTransition.current = () => {
          animation?.cancel()
          curtain.remove()
        }
        const duration = reduced ? 70 : 220
        animation = curtain.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration,
          easing: "ease-in-out",
          fill: "forwards",
        })
        await animation.finished.catch(() => {})
        apply()
        animation = curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration,
          easing: "ease-out",
          fill: "forwards",
        })
        await animation.finished.catch(() => {})
      }
    } catch {
      // A browser may reject snapshot capture when its tab changes visibility.
      // The decoded new scene is still safe to use, and controls must recover.
      apply()
    } finally {
      clearTimeout(timer)
      finish()
    }
  }, [theme])
  return (
    <ThemeContext.Provider value={{ theme, changing, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
