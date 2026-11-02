import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import "./glowing-shadow.css"

interface GlowingShadowProps {
  active?: boolean
  className?: string
}

/** Decorative adaptation of the supplied glow; the parent owns native button semantics. */
export function GlowingShadow({ active = true, className }: GlowingShadowProps) {
  const element = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const glow = element.current
    const parent = glow?.parentElement
    if (!glow || !parent) return
    let visible = false
    const update = () => {
      glow.dataset.running = String(active && visible && !document.hidden)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(parent)
    document.addEventListener("visibilitychange", update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [active])

  return (
    <span
      ref={element}
      className={cn("glowing-shadow", className)}
      data-running="false"
      aria-hidden="true"
    >
      <span className="glowing-shadow-aura" />
      <span className="glowing-shadow-rim" />
    </span>
  )
}
