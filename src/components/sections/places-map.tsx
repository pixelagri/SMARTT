import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import gsap from "gsap"
import type { Language } from "@/lib/language"
import { discoverCopy, venue, type Place } from "@/content/places"
import {
  cluster,
  corners,
  fit,
  mercator,
  project,
  scaleBar,
  visibleLayers,
  type Camera,
  type MapStyle,
  type Size,
} from "@/lib/map-camera"

// A descending Sentinel-2 pass runs about ten degrees west of due south.
const TRACK = (10 * Math.PI) / 180
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const venuePoint = mercator(venue.lat, venue.lon)
/** The pass plays once per visit, even if the language or theme changes. */
let passDone = false

function Source({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

/** Decorative twin of the list: every place stays reachable without this map. */
export function PlacesMap({
  language,
  places,
  activeId,
  onSelect,
}: {
  language: Language
  places: Place[]
  activeId: string | null
  onSelect: (id: string) => void
}) {
  const t = discoverCopy[language]
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const markers = useRef<HTMLDivElement>(null)
  const pass = useRef<HTMLDivElement>(null)
  const images = useRef(new Map<string, HTMLImageElement>())
  const camera = useRef<Camera | null>(null)
  const passTween = useRef<gsap.core.Tween | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  const [style, setStyle] = useState<MapStyle>("plan")
  const [near, setNear] = useState(false)
  const [ready, setReady] = useState(false)
  const [waiting, setWaiting] = useState(() => !passDone && !reducedMotion())
  // A tapped group zooms in until the visitor changes the selection of places.
  const [zoom, setZoom] = useState<{ places: Place[]; ids: string[] } | null>(null)
  const zoomed = zoom?.places === places ? zoom.ids : null

  const target = useMemo(() => {
    if (!size) return null
    const points = places
      .filter((place) => !zoomed || zoomed.includes(place.id))
      .map((place) => mercator(place.lat, place.lon))
    return fit(zoomed ? points : [...points, venuePoint], size)
  }, [places, size, zoomed])

  const groups = useMemo(() => {
    if (!target) return []
    const points = places.map((place) => ({ ...mercator(place.lat, place.lon), place }))
    return [
      ...cluster(
        points.filter((p) => p.place.id !== activeId),
        target.k,
        22,
      ),
      // The chosen place always keeps its own marker, at its own position.
      ...points
        .filter((p) => p.place.id === activeId)
        .map((p) => ({ members: [p], x: p.x, y: p.y })),
    ]
  }, [places, target, activeId])

  const draw = useCallback(() => {
    const node = canvas.current
    const view = camera.current
    if (!node || !view || !size) return
    const ratio = Math.min(devicePixelRatio || 1, 2)
    const [width, height] = [Math.round(size.width * ratio), Math.round(size.height * ratio)]
    if (node.width !== width || node.height !== height) Object.assign(node, { width, height })
    const context = node.getContext("2d")
    if (context) {
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.imageSmoothingQuality = "high"
      for (const layer of visibleLayers(style, view, size, ratio, (name) =>
        images.current.has(name),
      )) {
        const image = images.current.get(layer.name)
        if (!image) continue
        const { from, to } = corners(layer)
        const a = project(from, view, size)
        const b = project(to, view, size)
        // Draw only the visible part, so a close view never asks for a huge image.
        const [x0, y0] = [Math.max(0, a.x), Math.max(0, a.y)]
        const [x1, y1] = [Math.min(size.width, b.x), Math.min(size.height, b.y)]
        if (x1 <= x0 || y1 <= y0) continue
        const sx = image.naturalWidth / (b.x - a.x)
        const sy = image.naturalHeight / (b.y - a.y)
        context.drawImage(
          image,
          (x0 - a.x) * sx,
          (y0 - a.y) * sy,
          (x1 - x0) * sx,
          (y1 - y0) * sy,
          x0,
          y0,
          x1 - x0,
          y1 - y0,
        )
      }
    }
    for (const marker of markers.current?.querySelectorAll<HTMLElement>("[data-x]") ?? []) {
      const point = project(
        { x: Number(marker.dataset.x), y: Number(marker.dataset.y) },
        view,
        size,
      )
      if (marker.dataset.venue !== undefined) {
        // Outside a close view, the venue waits at the edge and points to its direction.
        const x = Math.min(size.width - 20, Math.max(68, point.x))
        const y = Math.min(size.height - 46, Math.max(22, point.y))
        const away = x !== point.x || y !== point.y
        marker.dataset.away = String(away)
        marker.style.setProperty("--bearing", `${Math.atan2(point.y - y, point.x - x)}rad`)
        Object.assign(point, { x, y })
      }
      marker.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`
    }
  }, [size, style])

  useEffect(() => {
    const node = frame.current
    if (!node) return
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      if (width && height) setSize({ width, height })
    })
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return
        setNear(true)
        approach.disconnect()
      },
      { rootMargin: "500px 0px" },
    )
    resize.observe(node)
    approach.observe(node)
    return () => {
      resize.disconnect()
      approach.disconnect()
    }
  }, [])

  // Images arrive only near the section, and the closer ones only when they are needed.
  useEffect(() => {
    if (!near || !target || !size) return
    let current = true
    const load = (name: string) => {
      if (images.current.has(name)) return
      const image = new Image()
      const small = style === "satellite" && innerWidth < 768
      image.src = `/images/discover/${name}${small ? "-small" : ""}.webp`
      image.decode().then(
        () => {
          images.current.set(name, image)
          setReady(true)
          if (current) draw()
        },
        // The markers and the list stay usable over the plain background.
        () => setReady(true),
      )
    }
    for (const layer of visibleLayers(style, target, size, devicePixelRatio || 1)) load(layer.name)
    return () => {
      current = false
    }
  }, [near, target, size, style, draw])

  const previousSize = useRef<Size | null>(null)
  useLayoutEffect(() => {
    if (!target) return
    const resized = previousSize.current !== size
    previousSize.current = size
    const from = camera.current
    if (!from || resized || reducedMotion()) {
      camera.current = target
      draw()
      return
    }
    const view = { ...from, progress: 0 }
    const tween = gsap.to(view, {
      progress: 1,
      duration: 1.1,
      ease: "power2.inOut",
      onUpdate: () => {
        // Interpolate the scale geometrically, and the centre so that the zoom stays steady.
        const p = view.progress
        const k = from.k * (target.k / from.k) ** p
        const travel =
          Math.abs(target.k - from.k) < 1 ? p : (1 / from.k - 1 / k) / (1 / from.k - 1 / target.k)
        camera.current = {
          x: from.x + (target.x - from.x) * travel,
          y: from.y + (target.y - from.y) * travel,
          k,
        }
        draw()
      },
    })
    return () => {
      tween.kill()
    }
  }, [target, size, draw])
  // New markers take their place in the same frame, before they are painted.
  useLayoutEffect(draw, [groups, draw])

  useEffect(() => {
    const node = frame.current
    if (!waiting || !ready || !size || !node) return
    const finish = () => {
      passDone = true
      setWaiting(false)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting || passTween.current) return
        observer.disconnect()
        const reach = (size.height * Math.cos(TRACK) + size.width * Math.sin(TRACK)) / 2 + 70
        const state = { at: -reach }
        passTween.current = gsap.to(state, {
          at: reach,
          duration: 3.4,
          ease: "sine.inOut",
          onUpdate: () => {
            if (pass.current)
              pass.current.style.transform = `rotate(${TRACK}rad) translateY(${state.at}px)`
            const view = camera.current
            if (!view) return
            for (const marker of node.querySelectorAll<HTMLElement>("[data-x]")) {
              const point = project(
                { x: Number(marker.dataset.x), y: Number(marker.dataset.y) },
                view,
                size,
              )
              const along =
                (point.y - size.height / 2) * Math.cos(TRACK) -
                (point.x - size.width / 2) * Math.sin(TRACK)
              if (along < state.at) marker.dataset.lit = ""
            }
          },
          onComplete: finish,
        })
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      passTween.current?.kill()
      passTween.current = null
    }
  }, [waiting, ready, size])

  // Any choice made during the pass shows everything at once.
  const firstPlaces = useRef(places)
  useEffect(() => {
    if (places !== firstPlaces.current || activeId) {
      passDone = true
      setWaiting(false)
    }
  }, [places, activeId])

  const bar = target && scaleBar(target)
  return (
    <div className="discover-map">
      <div
        className="discover-frame"
        ref={frame}
        data-pass={waiting ? "waiting" : "done"}
        data-style={style}
      >
        <canvas ref={canvas} role="img" aria-label={t.map} />
        {waiting && (
          <div className="discover-pass" ref={pass} aria-hidden="true">
            <img
              src="/images/layers/satellite-optimized.webp"
              width="318"
              height="216"
              alt=""
              loading="lazy"
            />
          </div>
        )}
        {/* The list beside the map offers the same choices to keyboard and screen readers. */}
        <div className="discover-markers" ref={markers} aria-hidden="true">
          <span
            className="discover-venue"
            data-x={venuePoint.x}
            data-y={venuePoint.y}
            data-venue=""
            title={t.venue}
          >
            <span>{venue.name}</span>
          </span>
          {groups.map(({ members, x, y }) => {
            const first = members[0]!.place
            const single = members.length === 1
            return (
              <button
                key={members.map((m) => m.place.id).join()}
                type="button"
                tabIndex={-1}
                className={single ? "discover-marker" : "discover-marker discover-group"}
                data-x={x}
                data-y={y}
                data-place={single ? first.id : undefined}
                data-active={first.id === activeId}
                // A group over the venue steps aside so that both stay readable.
                data-aside={
                  !single &&
                  target !== null &&
                  Math.hypot(x - venuePoint.x, y - venuePoint.y) * target.k < 30
                }
                title={single ? first.name[language] : t.zoom(members.length)}
                onClick={() =>
                  single
                    ? onSelect(first.id)
                    : setZoom({ places, ids: members.map((m) => m.place.id) })
                }
              >
                <span>{single ? first.number : `×${members.length}`}</span>
              </button>
            )
          })}
        </div>
        <div className="discover-style" role="group" aria-label={t.background}>
          {(["plan", "satellite"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={style === value}
              onClick={() => setStyle(value)}
            >
              {t[value]}
            </button>
          ))}
        </div>
        {bar && (
          <div className="discover-scale" aria-hidden="true">
            <span style={{ width: bar.width }} />
            {bar.km.toLocaleString(language)} km
          </div>
        )}
        {/* The OpenStreetMap licence requires this short notice on the map. */}
        {style === "plan" && (
          <small className="discover-source">
            <Source href="https://www.openstreetmap.org/copyright">© OpenStreetMap</Source>
            {" · "}
            <Source href="https://maps.eox.at">EOX</Source>
          </small>
        )}
      </div>
      {style === "satellite" && (
        <small className="discover-attribution">
          <Source href="https://cloudless.eox.at">EOxCloudless https://cloudless.eox.at</Source>
          {" by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017) · "}
          <Source href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Source>
        </small>
      )}
    </div>
  )
}
