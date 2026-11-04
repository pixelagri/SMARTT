import { useRef, type ReactNode } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"
import { cn } from "@/lib/utils"

gsap.registerPlugin(SplitText, useGSAP)

interface TextBlockAnimationProps {
  children: ReactNode
  className?: string
  selector?: string
  animateOnScroll?: boolean
  delay?: number
  blockColor?: string
  stagger?: number
  duration?: number
}

/** The selected block-cover / text-reveal / block-retract sequence, prepared lazily. */
export default function TextBlockAnimation({
  children,
  className,
  selector,
  animateOnScroll = true,
  delay = 0.16,
  blockColor,
  stagger = 0.055,
  duration = 0.48,
}: TextBlockAnimationProps) {
  const container = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const element = container.current
      if (!element) return
      const targets = selector
        ? Array.from(element.querySelectorAll<HTMLElement>(selector))
        : element.firstElementChild instanceof HTMLElement
          ? [element.firstElementChild]
          : []
      const splits = new Map<HTMLElement, SplitText>()
      const timelines = new Map<HTMLElement, gsap.core.Timeline>()
      let disposed = false
      let observer: IntersectionObserver | undefined
      let fontsTimeout: ReturnType<typeof setTimeout> | undefined

      // useGSAP runs before paint. Keep the original markup for assistive tech,
      // but prevent an unanimated flash while fonts and the first wipe prepare.
      for (const target of targets) {
        target.dataset.revealState = "pending"
        target.style.opacity = "0"
      }
      const show = (target: HTMLElement) => {
        timelines.get(target)?.kill()
        timelines.delete(target)
        splits.get(target)?.revert()
        splits.delete(target)
        target.style.removeProperty("opacity")
        target.dataset.revealState = "revealed"
        observer?.unobserve(target)
      }
      const reveal = (target: HTMLElement, arrivalDelay = delay) => {
        if (disposed || target.dataset.revealState !== "pending") return
        if (!target.getBoundingClientRect().height) return
        target.dataset.revealState = "revealing"
        observer?.unobserve(target)
        const originalMarkup = target.innerHTML
        try {
          const split = SplitText.create(target, {
            type: "lines",
            linesClass: "text-reveal-line",
            // Native text can wrap after a literal hyphen. Keep that opportunity
            // when measuring plain paragraphs so cleanup cannot remove a line.
            wordDelimiter:
              target.matches("p") && !target.children.length && target.textContent?.includes("-")
                ? /(?<=-)|(?= )|(?<= )/
                : undefined,
            autoSplit: true,
            // Keep native link/summary names and heading semantics throughout.
            aria: "none",
            onSplit(self) {
              const lines = self.lines as HTMLElement[]
              const lineDelay = Math.min(stagger, 0.28 / Math.max(1, lines.length - 1))
              const color =
                blockColor ?? (target.closest(".application-section") ? "#D9D7F0" : "#5166A6")
              const timeline = gsap.timeline({
                delay: arrivalDelay,
                defaults: { ease: "expo.inOut" },
                onComplete: () => {
                  // Restore native markup once readable; completed text reflows
                  // normally without retaining hundreds of split-line observers.
                  queueMicrotask(() => {
                    if (!disposed) show(target)
                  })
                },
              })
              for (const [index, line] of lines.entries()) {
                const content = document.createElement("span")
                content.className = "text-reveal-content"
                content.style.opacity = "0"
                while (line.firstChild) content.appendChild(line.firstChild)
                line.appendChild(content)
                const block = document.createElement("span")
                block.className = "text-reveal-block"
                block.setAttribute("aria-hidden", "true")
                block.style.backgroundColor = color
                line.appendChild(block)
                const start = index * lineDelay
                timeline
                  .fromTo(
                    block,
                    { scaleX: 0, transformOrigin: "left center" },
                    { scaleX: 1, duration },
                    start,
                  )
                  // Each line stays invisible until its own block fully covers it.
                  .set(content, { opacity: 1 }, start + duration)
                  .to(
                    block,
                    { scaleX: 0, transformOrigin: "right center", duration },
                    start + duration + 0.025,
                  )
              }
              target.style.removeProperty("opacity")
              timelines.set(target, timeline)
              return timeline
            },
          })
          splits.set(target, split)
        } catch {
          // A partially-created split must not leave invisible inner spans.
          target.innerHTML = originalMarkup
          show(target)
        }
      }
      const prepare = () => {
        if (disposed) return
        clearTimeout(fontsTimeout)
        if (!animateOnScroll || !("IntersectionObserver" in window)) {
          targets.forEach((target, index) => reveal(target, delay + Math.min(index * 0.035, 0.2)))
          return
        }
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.filter(
              (entry) => entry.isIntersecting && entry.boundingClientRect.height > 0,
            )
            visible.forEach((entry, index) =>
              reveal(entry.target as HTMLElement, delay + Math.min(index * 0.035, 0.2)),
            )
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0 },
        )
        targets.forEach((target) => observer!.observe(target))
      }
      // Fonts normally loaded during the intro. A stalled font must not strand
      // the reading page; SplitText's autoSplit handles a later font reflow.
      let prepared = false
      const prepareOnce = () => {
        if (prepared) return
        prepared = true
        prepare()
      }
      fontsTimeout = setTimeout(prepareOnce, 1500)
      void document.fonts.ready.then(prepareOnce, prepareOnce)

      const focus = (event: FocusEvent) => {
        if (!(event.target instanceof HTMLElement)) return
        // The page focuses its section after entry for navigation semantics.
        // Only an actual control focus should bypass that control's wipe.
        if (!event.target.matches("a, button, summary, input, select, textarea")) return
        for (const target of targets)
          if (target.contains(event.target) || event.target.contains(target)) show(target)
      }
      element.addEventListener("focusin", focus)
      return () => {
        disposed = true
        clearTimeout(fontsTimeout)
        observer?.disconnect()
        element.removeEventListener("focusin", focus)
        for (const target of targets) {
          show(target)
          delete target.dataset.revealState
        }
      }
    },
    {
      scope: container,
      dependencies: [children, selector, animateOnScroll, delay, blockColor, stagger, duration],
      revertOnUpdate: true,
    },
  )
  return (
    <div ref={container} className={cn("text-block-animation", className)}>
      {children}
    </div>
  )
}
