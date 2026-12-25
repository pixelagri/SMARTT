import { useEffect, useRef, type ReactNode } from "react"
import "./animated-disclosure.css"

interface AnimatedDisclosureProps {
  className?: string
  summaryClassName: string
  summary: ReactNode
  children: ReactNode
  /** Initial state only; the reader stays in control afterwards. */
  defaultOpen?: boolean
}

/** Native disclosure semantics with an interruptible, measured body reveal. */
export function AnimatedDisclosure({
  className,
  summaryClassName,
  summary,
  children,
  defaultOpen = false,
}: AnimatedDisclosureProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const initiallyOpen = useRef(defaultOpen)

  useEffect(() => {
    const details = detailsRef.current
    const panel = panelRef.current
    const content = contentRef.current
    const trigger = details?.querySelector("summary")
    if (!details || !panel || !content || !trigger) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (initiallyOpen.current) details.open = true
    initiallyOpen.current = false
    let expanded = details.open
    let animation: Animation | null = null
    let endTime = 0
    let targetHeight = 0
    let resizeFrame = 0

    const reflectState = () => {
      details.dataset.expanded = String(expanded)
      trigger.setAttribute("aria-expanded", String(expanded))
      panel.inert = !expanded
      panel.setAttribute("aria-hidden", String(!expanded))
    }
    const settle = () => {
      animation = null
      details.open = expanded
      panel.style.removeProperty("height")
      panel.style.removeProperty("overflow")
      delete details.dataset.animating
      reflectState()
    }
    const run = (from: number, to: number, duration: number) => {
      if (animation) {
        animation.onfinish = null
        animation.cancel()
      }
      targetHeight = to
      endTime = performance.now() + duration
      panel.style.height = `${from}px`
      panel.style.overflow = "hidden"
      details.dataset.animating = expanded ? "opening" : "closing"
      if (!panel.animate || Math.abs(to - from) < 0.5) {
        settle()
        return
      }
      animation = panel.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration,
        easing: expanded ? "cubic-bezier(0.16, 1, 0.3, 1)" : "cubic-bezier(0.4, 0, 1, 1)",
      })
      animation.onfinish = settle
    }
    const toggle = (event: MouseEvent) => {
      // Preserve any nested link/button's own action if one is added later.
      const interactive = (event.target as Element).closest("a, button, input, select, textarea")
      if (event.defaultPrevented || (interactive && trigger.contains(interactive))) return
      event.preventDefault()
      const from = details.open ? panel.getBoundingClientRect().height : 0
      expanded = !expanded
      reflectState()
      // Opening must expose the intrinsic body before it can be measured.
      // A fixed zero height keeps that measurement from flashing the full body.
      if (!details.open) {
        panel.style.height = "0px"
        panel.style.overflow = "hidden"
        details.open = true
      }
      const to = expanded ? content.getBoundingClientRect().height : 0
      const duration = reducedMotion.matches ? (expanded ? 180 : 140) : expanded ? 400 : 260
      run(from, to, duration)
    }
    const nativeToggle = () => {
      // Also reflect native/programmatic changes when no enhanced journey runs.
      if (animation) return
      expanded = details.open
      reflectState()
    }
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        if (!expanded || !animation) return
        const nextHeight = content.getBoundingClientRect().height
        if (Math.abs(nextHeight - targetHeight) < 0.5) return
        const from = panel.getBoundingClientRect().height
        // SplitText/font/viewport reflow can change the destination mid-reveal.
        run(from, nextHeight, Math.max(80, endTime - performance.now()))
      })
    })
    reflectState()
    resizeObserver.observe(content)
    trigger.addEventListener("click", toggle)
    details.addEventListener("toggle", nativeToggle)
    return () => {
      cancelAnimationFrame(resizeFrame)
      resizeObserver.disconnect()
      trigger.removeEventListener("click", toggle)
      details.removeEventListener("toggle", nativeToggle)
      if (animation) {
        animation.onfinish = null
        animation.cancel()
      }
      panel.style.removeProperty("height")
      panel.style.removeProperty("overflow")
      delete details.dataset.animating
    }
  }, [])

  return (
    <details ref={detailsRef} className={className}>
      <summary className={summaryClassName}>{summary}</summary>
      <div ref={panelRef} className="disclosure-panel">
        <div ref={contentRef} className="disclosure-content">
          {children}
        </div>
      </div>
    </details>
  )
}
