import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

interface NavSelectionProps {
  activeId: string
  language: string
  enabled: boolean
}

/** One continuous surface follows the selected native link in each navigation. */
export function NavSelection({ activeId, language, enabled }: NavSelectionProps) {
  const selection = useRef<HTMLSpanElement>(null)
  const showing = useRef(false)
  const previous = useRef<{ x: number; y: number; width: number; height: number } | null>(null)

  useLayoutEffect(() => {
    const pill = selection.current
    const container = pill?.parentElement
    if (!pill || !container) return
    let frame = 0
    let tween: gsap.core.Tween | undefined
    const update = (animate: boolean) => {
      const link = container.querySelector<HTMLElement>(".glass-nav-link[aria-current]")
      if (!enabled || !link?.offsetWidth || !container.offsetWidth) {
        showing.current = false
        tween?.kill()
        gsap.to(pill, { opacity: 0, duration: 0.16, overwrite: true })
        if (!enabled || !container.offsetWidth) previous.current = null
        return
      }
      // Layout offsets ignore the header entrance and mobile drawer transforms.
      let x = 0
      let y = 0
      let node: HTMLElement | null = link
      while (node && node !== container) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      const next = { x, y, width: link.offsetWidth, height: link.offsetHeight }
      const last = previous.current
      if (
        !animate &&
        last &&
        Object.entries(next).every(([key, value]) => last[key as keyof typeof last] === value) &&
        showing.current
      )
        return
      tween?.kill()
      if (last && animate) {
        tween = gsap.to(pill, {
          ...next,
          opacity: 1,
          duration: 0.44,
          ease: "power3.out",
          overwrite: true,
        })
      } else {
        gsap.set(pill, { ...next, opacity: 1 })
      }
      previous.current = next
      showing.current = true
    }
    update(true)
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => update(false))
    })
    observer.observe(container)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      tween?.kill()
      gsap.killTweensOf(pill)
    }
  }, [activeId, language, enabled])

  return (
    <span ref={selection} className="nav-selection" aria-hidden="true">
      <span className="nav-lamp" />
    </span>
  )
}
