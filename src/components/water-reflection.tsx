import { useEffect, useRef } from "react"

/** Sample the same first video frame as the idle plate, never a second landscape. */
export function WaterReflection({
  active,
  directory = "/images/menara-video",
}: {
  active: boolean
  directory?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!active || !canvas.current) return
    const element = canvas.current
    const context = element.getContext("2d")
    if (!context) return
    const source = new Image()
    source.src = `${directory}/${innerWidth < 768 ? "mobile" : "desktop"}/frame-000.webp`
    let disposed = false
    let frame = 0
    let last = 0
    const size = () => {
      const ratio = Math.min(
        devicePixelRatio || 1,
        2,
        source.naturalWidth / element.clientWidth,
        source.naturalHeight / element.clientHeight,
      )
      element.width = Math.round(element.clientWidth * ratio)
      element.height = Math.round(element.clientHeight * ratio)
    }
    const draw = (time: number) => {
      if (disposed) return
      frame = requestAnimationFrame(draw)
      if (time - last < 1000 / 24) return
      last = time
      const { width, height } = element
      context.clearRect(0, 0, width, height)
      const scale = Math.max(width / source.naturalWidth, height / source.naturalHeight)
      const imageWidth = source.naturalWidth * scale
      const imageHeight = source.naturalHeight * scale
      const imageTop = height - imageHeight
      const waterTop = Math.max(0, imageTop + imageHeight * (520 / 720))
      const band = 3
      for (let y = waterTop; y < height; y += band) {
        const depth = (y - waterTop) / Math.max(1, height - waterTop)
        const shift = Math.sin(depth * 28 + time / 2400) * 0.7 * depth
        const slice = Math.min(band, height - y)
        context.globalAlpha = Math.min(1, (y - waterTop) / 12)
        context.drawImage(
          source,
          0,
          (y - imageTop) / scale,
          source.naturalWidth,
          slice / scale,
          (width - imageWidth) / 2 + shift,
          y,
          imageWidth,
          slice,
        )
      }
      if (element.dataset.ready !== "true") element.dataset.ready = "true"
    }
    const observer = new ResizeObserver(size)
    observer.observe(element)
    void source
      .decode()
      .then(() => {
        if (!disposed) {
          size()
          frame = requestAnimationFrame(draw)
        }
      })
      .catch(() => {})
    return () => {
      disposed = true
      delete element.dataset.ready
      cancelAnimationFrame(frame)
      observer.disconnect()
      context.clearRect(0, 0, element.width, element.height)
    }
  }, [active, directory])
  return <canvas ref={canvas} className="water-reflection" aria-hidden="true" />
}
