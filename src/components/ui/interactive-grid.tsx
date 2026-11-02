import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

export interface InteractiveGridProps extends ComponentProps<"svg"> {
  cellSize?: number
}

const TRAIL_LENGTH = 32

/** Document-anchored grid: one repeated pattern and a bounded pool of pointer cells. */
export function InteractiveGrid({ cellSize = 48, className, ...props }: InteractiveGridProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const patternId = useId().replace(/:/g, "")
  const [grid, setGrid] = useState({ width: cellSize, height: cellSize })

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const resize = () => {
      const style = getComputedStyle(svg)
      const columns = Number(style.getPropertyValue("--reading-columns"))
      const width = columns > 0 ? svg.getBoundingClientRect().width / columns : cellSize
      const height = Number(style.getPropertyValue("--reading-row")) || cellSize
      setGrid((current) =>
        current.width === width && current.height === height ? current : { width, height },
      )
    }
    const observer = new ResizeObserver(resize)
    observer.observe(svg)
    resize()
    return () => observer.disconnect()
  }, [cellSize])

  useEffect(() => {
    const svg = svgRef.current
    const parent = svg?.parentElement
    if (!svg || !parent) return
    const cells = [...svg.querySelectorAll<SVGRectElement>("[data-grid-trail]")]
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let active: SVGRectElement | null = null
    let activeKey = ""
    let next = 0
    let frame = 0
    let x = 0
    let y = 0
    const release = () => {
      if (active) {
        active.style.transitionDuration = reduced.matches ? "0ms" : "1000ms"
        active.style.fillOpacity = "0"
      }
      active = null
      activeKey = ""
    }
    const clear = () => {
      cancelAnimationFrame(frame)
      frame = 0
      release()
    }
    const move = (event: PointerEvent) => {
      if (!pointer.matches || event.pointerType === "touch" || document.hidden) return
      x = event.clientX
      y = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const bounds = svg.getBoundingClientRect()
        if (x < bounds.left || x >= bounds.right || y < bounds.top || y >= bounds.bottom) {
          release()
          return
        }
        const column = Math.floor((x - bounds.left) / grid.width)
        const row = Math.floor((y - bounds.top) / grid.height)
        const key = `${column}:${row}`
        if (key === activeKey) return
        release()
        active = cells[next++ % cells.length]
        activeKey = key
        active.setAttribute("x", String(column * grid.width))
        active.setAttribute("y", String(row * grid.height))
        active.style.transitionDuration = "0ms"
        active.style.fillOpacity = "0.15"
      })
    }
    parent.addEventListener("pointermove", move, { passive: true })
    parent.addEventListener("pointerleave", clear)
    window.addEventListener("scroll", clear, { passive: true })
    document.addEventListener("visibilitychange", clear)
    return () => {
      clear()
      parent.removeEventListener("pointermove", move)
      parent.removeEventListener("pointerleave", clear)
      window.removeEventListener("scroll", clear)
      document.removeEventListener("visibilitychange", clear)
    }
  }, [grid])

  return (
    <svg
      {...props}
      ref={svgRef}
      data-slot="interactive-grid"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none absolute inset-0 h-full w-full text-primary", className)}
    >
      <defs>
        <pattern
          id={patternId}
          width={grid.width}
          height={grid.height}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M ${grid.width} 0 H 0 V ${grid.height}`}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.1}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      {Array.from({ length: TRAIL_LENGTH }, (_, index) => (
        <rect
          key={index}
          data-grid-trail=""
          x="0"
          y="0"
          width={grid.width}
          height={grid.height}
          fill="currentColor"
          style={{ fillOpacity: 0, transition: "fill-opacity 1000ms ease-out" }}
        />
      ))}
    </svg>
  )
}

export default InteractiveGrid
