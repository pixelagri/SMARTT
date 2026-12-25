"use client"

// Ridgeline Dither Footer — a quiet, airy site footer that sits over a range of
// mountains printed in ordered dither. Seven ridges, each generated from ridged
// noise, recede into valley mist that drifts slowly across them, and the whole
// range dissolves upward into the paper behind the brand and navigation.
//
// Storyboard. When the footer scrolls into view the frame's hairline guides
// draw down, the brand and link columns rise out of a soft blur one after the
// other, and the range develops back to front: each ridge climbs a few pixels
// while its dither threshold sweeps from paper to full tone, so the dots
// arrive in their ordered pattern the way a print comes up in the tray. The
// mist lifts last. Afterwards the mist keeps drifting; the pointer parts it
// like a lantern, tilts the ridges in parallax and reads off the altitude of
// the crest beneath it. Click the range and a gust sweeps the mist sideways.
//
// One file, React only. A pixel-scaled 2D canvas for the range, real anchors
// for every link, a scoped <style> where every rule is .rdf- prefixed, and
// nothing fetched: the faces come from the host page or the fallback stacks.

import * as React from "react"

export interface RidgelinePalette {
  /** The footer background, and the colour the mist dissolves into. */
  paper: string
  /** Body text and the logo. */
  ink: string
  /** Headings and tagline. */
  muted: string
  /** Hairlines. */
  line: string
  /** Dither tones from mist to deepest ridge. The first should be the paper. */
  tones: string[]
}

export interface RidgelineLink {
  label: string
  href?: string
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  /** Opens in a new tab; the text is announced after the label. */
  newTabLabel?: string
}

export interface RidgelineColumn {
  title: string
  links: RidgelineLink[]
}

export interface RidgelineDitherFooterProps {
  /** Brand name beside the mark. */
  name?: string
  /** Where the brand links to. */
  brandHref?: string
  brandLabel?: string
  brandText?: React.ReactNode
  onBrandPointerEnter?: React.PointerEventHandler<HTMLAnchorElement>
  onBrandFocus?: React.FocusEventHandler<HTMLAnchorElement>
  onBrandClick?: React.MouseEventHandler<HTMLAnchorElement>
  /** The line under the brand. */
  tagline?: string
  /** Link columns. */
  columns?: RidgelineColumn[]
  /** Complete SMARTT theme palette supplied by the host. */
  palette: RidgelinePalette
  /** Which range to generate. Any integer. */
  seed?: number
  /** How many ridges recede into the mist, 2–9. Defaults to 6. */
  ridges?: number
  /** Size of one dither pixel in CSS px. Defaults to 2. */
  pixel?: number
  /** How thick the drifting mist is, 0–1. Defaults to 0.8. */
  mist?: number
  /** Speed the mist drifts at. 0 holds it still. Defaults to 1. */
  drift?: number
  /** Radius, in CSS px, of the clearing the pointer makes. Defaults to 130. */
  radius?: number
  /** Pointer parallax, mist clearing and the click gust. Defaults to true. */
  interactive?: boolean
  /** Read out the altitude of the crest under the pointer. Defaults to true. */
  altimeter?: boolean
  /** Labels make the procedural elevation explicitly illustrative. */
  altimeterLabel?: string
  interactionLabel?: string
  /** Widest the framed content gets. Defaults to "1120px". */
  maxWidth?: string
  /** Face for the body type. */
  fontFamily?: string
  /** Face for the headings and the altimeter. */
  monoFamily?: string
  /** Root height. A definite length, never a percentage. The footer grows past it rather than crush the range when its content needs more room. */
  height?: string
  /** The least height the range itself gets. Defaults to "260px". */
  sceneMinHeight?: string
  /** Extra root class names. */
  className?: string
}

const DEFAULT_COLUMNS: RidgelineColumn[] = []

const SANS_STACK = "var(--font-sans, sans-serif)"
const MONO_STACK = SANS_STACK

// #region ridge
// Pure helpers, lifted out and executed by tests/ridgeline-dither-footer.test.mjs.

/** Hex → [r, g, b] in 0–255, or null for anything that isn't #rgb / #rrggbb. */
export function rdfHex(hex: string) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h =
    m[1].length === 3
      ? m[1]
          .split("")
          .map((c) => c + c)
          .join("")
      : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** [r, g, b] → one opaque pixel for a little-endian Uint32 view of ImageData. */
export function rdfPack(rgb: number[]) {
  return ((255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0
}

/** The classic 8×8 Bayer matrix, as thresholds in (0, 1). */
export const RDF_BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64)

/** Palette index for a tone in [0, 1] across `n` colours at Bayer threshold `b`. */
export function rdfDither(tone: number, n: number, b: number) {
  const t = tone < 0 ? 0 : tone > 1 ? 1 : tone
  const v = Math.floor(t * (n - 1) + b)
  return v > n - 1 ? n - 1 : v
}

/** Integer lattice hash → [0, 1). */
export function rdfHash(x: number, y: number, seed: number) {
  let h =
    Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/** Smooth value noise in [0, 1). */
export function rdfNoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = rdfHash(xi, yi, seed)
  const b = rdfHash(xi + 1, yi, seed)
  const c = rdfHash(xi, yi + 1, seed)
  const d = rdfHash(xi + 1, yi + 1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Fractal value noise, normalised back into [0, 1). */
export function rdfFbm(x: number, y: number, seed: number, octaves: number) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  for (let o = 0; o < octaves; o++) {
    sum += rdfNoise(x, y, seed + o * 31) * amp
    norm += amp
    x *= 2.03
    y *= 2.03
    amp *= 0.5
  }
  return norm > 0 ? sum / norm : 0
}

/** Hermite step from e0 to e1, clamped. */
export function rdfSmooth(e0: number, e1: number, x: number) {
  const t = e1 === e0 ? (x < e0 ? 0 : 1) : Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

/** Ease-out cubic over a progress that may run outside [0, 1]. */
export function rdfEase(t: number) {
  const c = t < 0 ? 0 : t > 1 ? 1 : t
  return 1 - Math.pow(1 - c, 3)
}

/**
 * Crest row of ridge `i` of `layers` (0 is the farthest) for every column of
 * a `cols` × `rows` grid, plus `margin` columns either side for parallax.
 * Farther ridges sit higher with more, smaller peaks; nearer ones are lower,
 * broader and taller.
 */
export function rdfRidgeline(
  cols: number,
  rows: number,
  i: number,
  layers: number,
  seed: number,
  margin: number,
) {
  const k = layers > 1 ? i / (layers - 1) : 1
  const n = cols + margin * 2
  const out = new Float32Array(n)
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4))
  const amp = rows * (0.2 + 0.24 * k)
  const freq = 6 - 3.8 * k
  // Near ridges climb toward both edges, one side more than the other, so the
  // range opens into a valley. Nothing climbs into the faded band at the top.
  const flankL = rows * 0.5 * k * k * k * (0.55 + 0.6 * rdfHash(i, 11, seed))
  const flankR = rows * 0.5 * k * k * k * (0.55 + 0.6 * rdfHash(i, 13, seed))
  const ceil = rows * 0.17
  const tilt = (rdfHash(i, 7, seed) - 0.5) * rows * 0.34 * (0.4 + k)
  const s = (seed | 0) * 13 + i * 101
  for (let x = 0; x < n; x++) {
    const u = (x - margin) / cols
    const r1 = 1 - Math.abs(rdfNoise(u * freq + i * 3.7, 0.5, s) * 2 - 1)
    const r2 = 1 - Math.abs(rdfNoise(u * freq * 2.3, 3.5, s + 1) * 2 - 1)
    const f = rdfFbm(u * freq * 4.1, 9.5, s + 2, 3)
    const h = r1 * r1 * 0.62 + r2 * 0.24 + f * 0.14
    const e = Math.min(1.2, Math.abs(u * 2 - 1))
    const y =
      base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e)
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y
  }
  return out
}

/** Altitude in metres shown for a crest at `crest` rows down a `rows`-tall range. */
export function rdfElevation(crest: number, rows: number, layer: number, layers: number) {
  const up = rows > 0 ? 1 - Math.min(1, Math.max(0, crest / rows)) : 0
  return Math.round(420 + up * 2600 + (layers - 1 - layer) * 140)
}
// #endregion

const RDF_CSS = `
.rdf-root {
  position: relative; display: grid; width: 100%; overflow: hidden; isolation: isolate;
  background: var(--rdf-paper); color: var(--rdf-ink); font-family: var(--rdf-sans);
  -webkit-font-smoothing: antialiased; --rdf-pad: clamp(20px, 3.2vw, 30px);
}
.rdf-frame {
  position: relative; display: grid; grid-template-rows: auto auto minmax(var(--rdf-scene-min), 1fr);
  width: 100%; max-width: var(--rdf-max); margin: 0 auto;
}
.rdf-frame[data-has-bar="false"] { grid-template-rows: auto minmax(var(--rdf-scene-min), 1fr); }
.rdf-frame[data-has-bar="false"] .rdf-scene { margin-top: 0; }
.rdf-frame::before, .rdf-frame::after {
  content: ""; position: absolute; top: 0; bottom: 0; width: 1px; z-index: 3; pointer-events: none;
  background: var(--rdf-line); transform: scaleY(0); transform-origin: 50% 0;
  transition: transform 1.4s cubic-bezier(.2,.7,.1,1);
}
.rdf-frame::before { left: 0; }
.rdf-frame::after { right: 0; transition-delay: .08s; }
.rdf-in .rdf-frame::before, .rdf-in .rdf-frame::after { transform: scaleY(1); }

.rdf-r {
  opacity: 0; transform: translateY(12px); filter: blur(5px);
  transition: opacity .9s cubic-bezier(.2,.7,.1,1), transform 1s cubic-bezier(.2,.7,.1,1), filter .9s ease;
  transition-delay: calc(var(--d, 0) * 1ms);
}
.rdf-in .rdf-r { opacity: 1; transform: none; filter: none; }

.rdf-top {
  position: relative; z-index: 2; display: grid;
  grid-template-columns: minmax(0, 1.9fr) repeat(var(--rdf-n), minmax(0, 1fr));
  gap: 28px; padding: clamp(44px, 6.4vw, 80px) var(--rdf-pad) clamp(30px, 4vw, 52px);
}
.rdf-brand { display: flex; flex-direction: column; align-items: flex-start; gap: 22px; }
.rdf-logo {
  display: inline-flex; align-items: center; gap: 10px; color: var(--rdf-ink); text-decoration: none;
  font-size: 23px; font-weight: 500; letter-spacing: -.035em; line-height: 1;
}
.rdf-tag { margin: 0; max-width: 30ch; font-size: 13.5px; line-height: 1.55; color: var(--rdf-muted); text-wrap: pretty; }

.rdf-col h3 {
  margin: 4px 0 18px; font: 500 10.5px/1 var(--rdf-mono); letter-spacing: .12em; text-transform: uppercase; color: var(--rdf-muted);
}
.rdf-col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 11px; }
.rdf-link {
  position: relative; display: inline-flex; align-items: center; gap: 8px;
  color: var(--rdf-ink); text-decoration: none; font-size: 14px; line-height: 1.35; letter-spacing: -.005em;
  transition: color .3s ease, transform .5s cubic-bezier(.2,.7,.1,1);
}
.rdf-link::before {
  content: ""; position: absolute; left: -12px; top: 50%; width: 7px; height: 1px; background: var(--rdf-accent);
  transform: scaleX(0); transform-origin: 0 50%; transition: transform .45s cubic-bezier(.2,.7,.1,1);
}
.rdf-link:hover { color: var(--rdf-accent); transform: translateX(7px); }
.rdf-link:hover::before { transform: scaleX(1); }
.rdf-link:focus-visible, .rdf-logo:focus-visible {
  outline: 1px solid var(--rdf-accent); outline-offset: 4px; border-radius: 3px;
}

.rdf-scene { position: relative; z-index: 1; margin-top: -64px; overflow: hidden; }
.rdf-scene[data-interactive="true"] { cursor: crosshair; touch-action: pan-y pinch-zoom; }
.rdf-scene:focus-visible { outline: 2px solid var(--rdf-accent); outline-offset: -3px; }
.rdf-scene canvas {
  position: absolute; left: 0; bottom: 0; display: block; max-width: none;
  image-rendering: pixelated; image-rendering: crisp-edges;
}
.rdf-alt {
  position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; opacity: 0;
  transition: opacity .35s ease; font: 500 10px/1 var(--rdf-mono); letter-spacing: .08em; color: var(--rdf-ink);
}
.rdf-alt i {
  position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%;
  background: var(--rdf-paper); box-shadow: 0 0 0 1.5px var(--rdf-ink);
}
.rdf-alt b { position: absolute; left: -.5px; bottom: 6px; width: 1px; height: 26px; background: var(--rdf-ink); opacity: .55; }
.rdf-alt span {
  position: absolute; left: 0; bottom: 34px; transform: translateX(-50%); white-space: nowrap; padding: 5px 7px 4px;
  border-radius: 5px; background: color-mix(in srgb, var(--rdf-paper) 88%, transparent); box-shadow: 0 0 0 1px var(--rdf-line);
  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
}

@media (max-width: 760px) {
  .rdf-top { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); row-gap: 36px; }
  .rdf-brand { grid-column: 1 / -1; }
  .rdf-scene { margin-top: -40px; }
}
@media (prefers-reduced-motion: reduce) {
  .rdf-r, .rdf-frame::before, .rdf-frame::after, .rdf-link, .rdf-link::before { transition: none; }
  .rdf-r { filter: none; }
}
`

export default function RidgelineDitherFooter({
  name = "SMARTT-27",
  brandHref = "#",
  brandLabel,
  brandText,
  onBrandPointerEnter,
  onBrandFocus,
  onBrandClick,
  tagline,
  columns = DEFAULT_COLUMNS,
  palette,
  seed = 7,
  ridges = 6,
  pixel = 2,
  mist = 0.8,
  drift = 1,
  radius = 130,
  interactive = true,
  altimeter = true,
  altimeterLabel = "Illustrated elevation",
  interactionLabel = "Interactive mountain illustration. Move the pointer or use the arrow keys to explore. Click, tap or press Enter for a gust. Escape clears the marker.",
  maxWidth = "1120px",
  fontFamily = SANS_STACK,
  monoFamily = MONO_STACK,
  height = "680px",
  sceneMinHeight = "260px",
  className = "",
}: RidgelineDitherFooterProps) {
  const rootRef = React.useRef(null as HTMLElement | null)
  const sceneRef = React.useRef(null as HTMLDivElement | null)
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const altRef = React.useRef(null as HTMLDivElement | null)
  const altTextRef = React.useRef(null as HTMLSpanElement | null)
  // The range starts developing when the range itself arrives on screen. The
  // brand can be visible well before it on a phone; sharing their clock used to
  // finish the mountain entrance before visitors could actually see it.
  const revealAt = React.useRef(null as number | null)
  const [inView, setInView] = React.useState(false)
  const colors = palette
  const tones = colors.tones
  const layers = Math.max(2, Math.min(9, Math.round(ridges)))

  const opts = React.useRef({ mist, drift, radius, interactive, altimeter, altimeterLabel })
  opts.current = { mist, drift, radius, interactive, altimeter, altimeterLabel }
  const key = [seed, layers, pixel, tones.join(",")].join("|")

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setInView(true)
        observer.disconnect()
      },
      { threshold: 0.15 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const root = rootRef.current
    const scene = sceneRef.current
    const canvas = canvasRef.current
    if (!root || !scene || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) {
      // Navigation remains available when a canvas context cannot be allocated.
      setInView(true)
      return
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reduced = motionQuery.matches
    const pal = new Uint32Array(tones.map((t) => rdfPack(rdfHex(t) || [128, 128, 128])))
    const nTones = pal.length

    let p = 2
    let cols = 1
    let rows = 1
    let margin = 2
    let img = null as ImageData | null
    let buf = new Uint32Array(0)
    let tops = [] as Float32Array[]
    // Per layer, how deep the valley mist reaches under the crest, along its length.
    let pools = [] as Float32Array[]
    // Per frame, per layer per column: crest row and slope.
    let colTop = new Float32Array(0)
    let colSlope = new Float32Array(0)
    let colPool = new Float32Array(0)
    let fog = new Float32Array(0)
    let fw = 1
    let fh = 1
    let fadeTo = 1
    // Retain the same Float32 rounding as the original renderer while reusing
    // layer buffers instead of allocating four typed arrays on every frame.
    const rev = new Float32Array(layers)
    const k = new Float32Array(layers)
    const toneBase = new Float32Array(layers)
    const fogDepth = new Float32Array(layers)
    for (let i = 0; i < layers; i++) {
      k[i] = i / (layers - 1)
      toneBase[i] = 0.16 + 0.76 * Math.pow(k[i], 1.6)
    }

    let raf = 0
    let visible = false
    let awake = true
    let lastDraw = 0
    let lastTick = performance.now()
    // Pointer, in grid cells: target and eased.
    let tx = 0
    let ty = 0
    let ex = 0
    let ey = 0
    let inside = false
    let clear = 0
    // Parallax in -1..1, target and eased.
    let pt = 0
    let pe = 0
    let windV = 0
    let windX = 0
    let altShown = false
    let altLabel = ""
    let labelWidth = 0
    let touchId: number | null = null
    let touchStart = { x: 0, y: 0 }
    let releaseTimer: ReturnType<typeof setTimeout> | undefined

    const layout = () => {
      const rect = scene.getBoundingClientRect()
      // Bound the CPU raster even on very wide/high-DPI screens.
      p = Math.max(2, Math.round(pixel), Math.ceil(Math.sqrt((rect.width * rect.height) / 180_000)))
      cols = Math.max(8, Math.ceil(rect.width / p))
      rows = Math.max(8, Math.ceil(rect.height / p))
      canvas.width = cols
      canvas.height = rows
      canvas.style.width = cols * p + "px"
      canvas.style.height = rows * p + "px"
      img = ctx.createImageData(cols, rows)
      buf = new Uint32Array(img.data.buffer)
      margin = Math.ceil(cols * 0.045) + 3
      fadeTo = Math.max(rows * 0.3, 128 / p)
      tops = []
      pools = []
      for (let i = 0; i < layers; i++) {
        fogDepth[i] = rows * (0.08 + 0.42 * k[i])
        const t = rdfRidgeline(cols, rows, i, layers, seed, margin)
        const pool = new Float32Array(t.length)
        for (let x = 0; x < t.length; x++)
          pool[x] = 0.45 + 1.1 * rdfFbm(((x - margin) / cols) * 4, i * 5.3, seed + 9, 2)
        tops.push(t)
        pools.push(pool)
      }
      colTop = new Float32Array(layers * cols)
      colSlope = new Float32Array(layers * cols)
      colPool = new Float32Array(layers * cols)
      fw = (cols >> 1) + 2
      fh = (rows >> 1) + 2
      fog = new Float32Array(fw * fh)
      awake = true
    }

    const draw = (now: number) => {
      if (!img) return
      const o = opts.current
      const dt = Math.min(64, now - lastTick)
      lastTick = now
      const live = o.interactive
      const age = revealAt.current === null ? -1 : now - revealAt.current

      // Ease the pointer, the clearing and the parallax toward their targets.
      const ease = reduced ? 1 : 1 - Math.pow(0.82, dt / 16.7)
      const slow = reduced ? 1 : 1 - Math.pow(0.93, dt / 16.7)
      ex += (tx - ex) * ease
      ey += (ty - ey) * ease
      clear += ((inside && live ? 1 : 0) - clear) * slow
      pe += ((live && !reduced ? pt : 0) - pe) * slow
      windV *= Math.pow(0.965, dt / 16.7)
      windX += (windV * dt) / 1000
      const fogT = (reduced ? 0 : (now / 1000) * 0.045 * Math.max(0, o.drift)) + windX

      // The mist: a wide, slow fractal field at half resolution.
      const sx = 9 / cols
      const sy = 4.4 / rows
      for (let gy = 0; gy < fh; gy++) {
        const ny = gy * sy
        for (let gx = 0; gx < fw; gx++) {
          const nx = gx * sx + fogT
          const warp = rdfNoise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6
          const v = rdfFbm(nx + warp, ny + warp * 0.4, 31, 3)
          fog[gy * fw + gx] = rdfSmooth(0.3, 0.74, v)
        }
      }

      // Each ridge's reveal, back to front, and where its crest sits this frame.
      for (let i = 0; i < layers; i++) {
        rev[i] = age < 0 ? 0 : rdfEase((age - 380 - i * 170) / 1300)
        const rise = (1 - rev[i]) * rows * 0.09
        const shift = Math.round(pe * (0.25 + k[i]) * 0.75 * (margin - 3))
        const t = tops[i]
        const last = t.length - 1
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift
          colTop[i * cols + x] = t[at] + rise
          colSlope[i * cols + x] = t[Math.min(last, at + 2)] - t[Math.max(0, at - 2)]
          colPool[i * cols + x] = fogDepth[i] * pools[i][at]
        }
      }
      const lift = age < 0 ? 1 : 1 - rdfEase((age - 900) / 1800)
      const mistK = Math.max(0, Math.min(1, o.mist))
      const r = Math.max(1, o.radius / p)
      const r2 = r * r

      for (let y = 0; y < rows; y++) {
        const fade = rdfSmooth(0, fadeTo, y)
        const frow = (y >> 1) * fw
        const by = (y & 7) * 8
        const dyc = (y - ey) * 1.5
        for (let x = 0; x < cols; x++) {
          let L = -1
          for (let i = layers - 1; i >= 0; i--) {
            if (y >= colTop[i * cols + x]) {
              L = i
              break
            }
          }
          let tone = 0
          let mk = 0.3
          if (L >= 0) {
            const kk = k[L]
            const d = y - colTop[L * cols + x]
            const depth = colPool[L * cols + x]
            const crest = 1 - rdfSmooth(0, depth, d) * (0.88 - 0.45 * kk)
            tone = toneBase[L] * crest
            const sl = colSlope[L * cols + x] * 0.06
            tone += (sl < -0.2 ? -0.2 : sl > 0.2 ? 0.2 : sl) * (1 - rdfSmooth(0, depth * 0.5, d))
            tone += (rdfHash(x + Math.round(colTop[L * cols + x] * 7), d | 0, L) - 0.5) * 0.07 * kk
            tone *= rev[L]
            mk = 0.95 - 0.5 * kk
          } else {
            tone = 0.05 * rdfSmooth(rows * 0.15, rows * 0.6, y)
          }

          let m = fog[frow + (x >> 1)] * mistK * mk
          if (clear > 0.01) {
            const dx = x - ex
            const q = (dx * dx + dyc * dyc) / r2
            if (q < 4) {
              const c = clear * Math.exp(-q)
              m *= 1 - c * 0.92
              if (L >= 0) tone += c * 0.16 * rev[L]
            }
          }
          // Just under full tone, so even the deepest slope keeps its texture.
          if (tone > 0.93) tone = 0.93
          m += lift * 0.55
          if (m > 1) m = 1
          tone = (tone * (1 - m) + 0.09 * m * (1 - lift)) * fade

          buf[y * cols + x] = pal[rdfDither(tone, nTones, RDF_BAYER[by + (x & 7)])]
        }
      }
      ctx.putImageData(img, 0, 0)

      // The altimeter rides the crest of the ridge under the pointer.
      const alt = altRef.current
      const label = altTextRef.current
      let show = false
      if (alt && label && o.altimeter && inside && age > 1600) {
        const x = Math.max(0, Math.min(cols - 1, Math.round(ex)))
        for (let i = layers - 1; i >= 0; i--) {
          const crest = colTop[i * cols + x]
          if (ey >= crest - 6) {
            show = true
            alt.style.transform =
              "translate(" + (x * p).toFixed(1) + "px," + (crest * p).toFixed(1) + "px)"
            const text =
              o.altimeterLabel +
              " · " +
              rdfElevation(crest, rows, i, layers).toLocaleString(
                document.documentElement.lang || "fr",
              ) +
              " m"
            if (text !== altLabel) {
              altLabel = text
              label.textContent = text
              labelWidth = label.offsetWidth
            }
            const labelLeft = Math.max(
              8 - x * p,
              Math.min(-labelWidth / 2, scene.clientWidth - x * p - labelWidth - 8),
            )
            label.style.transform = `translateX(${labelLeft}px)`
            break
          }
        }
      }
      if (alt && show !== altShown) {
        altShown = show
        alt.style.opacity = show ? "1" : "0"
      }

      const settling =
        Math.abs(tx - ex) + Math.abs(ty - ey) > 0.05 ||
        Math.abs((inside && o.interactive ? 1 : 0) - clear) > 0.005 ||
        Math.abs((live ? pt : 0) - pe) > 0.001 ||
        Math.abs(windV) > 0.002
      awake = !reduced && ((age >= 0 && age < 3400) || settling || o.drift > 0)
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      // Nothing to show until the reveal starts; just wait for it.
      if (revealAt.current === null) {
        return
      }
      // Match the supplied scene's smooth response while keeping quiet mist
      // cheaper than pointer/gust/reveal frames. No work runs outside the view.
      const age = now - (revealAt.current ?? now)
      const busy = age < 3400 || inside || Math.abs(windV) > 0.002 || Math.abs(pt - pe) > 0.001
      if (reduced || now - lastDraw >= 1000 / (busy ? 45 : 24)) {
        draw(now)
        lastDraw = now
      }
      if (awake) raf = requestAnimationFrame(loop)
    }
    const wake = () => {
      awake = true
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop)
    }

    const point = (clientX: number, clientY: number) => {
      const s = scene.getBoundingClientRect()
      pt = s.width > 0 ? Math.max(-1, Math.min(1, ((clientX - s.left) / s.width) * 2 - 1)) : 0
      const lx = (clientX - s.left) / p
      const ly = (clientY - s.top) / p
      const was = inside
      inside = lx >= 0 && ly >= 0 && lx < cols && ly < rows
      tx = lx
      ty = ly
      if (inside && !was) {
        ex = tx
        ey = ty
      }
      wake()
    }
    const onMove = (e: PointerEv) => {
      const o = opts.current
      if (
        (!o.interactive && !o.altimeter) ||
        (e.pointerType === "touch" && touchId !== e.pointerId)
      )
        return
      clearTimeout(releaseTimer)
      point(e.clientX, e.clientY)
    }
    const onLeave = () => {
      clearTimeout(releaseTimer)
      touchId = null
      pt = 0
      inside = false
      wake()
    }
    const gust = () => {
      if (!opts.current.interactive || !inside) return
      const direction = tx < cols / 2 ? 1 : -1
      // Reduced-motion users still get a direct, stationary response to input.
      if (reduced) windX += direction * 0.4
      else windV += direction * 1.4
      wake()
    }
    const onDown = (e: PointerEv) => {
      if (e.button > 0) return
      if (!opts.current.interactive && !opts.current.altimeter) return
      if ((e.target as HTMLElement).closest("a,button")) return
      clearTimeout(releaseTimer)
      point(e.clientX, e.clientY)
      if (!inside) return
      if (e.pointerType === "touch") {
        touchId = e.pointerId
        touchStart = { x: e.clientX, y: e.clientY }
      } else gust()
    }
    const onUp = (e: PointerEv) => {
      if (e.pointerId !== touchId) return
      touchId = null
      if (Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) < 12) gust()
      // Briefly retain the touched crest, without capturing vertical scrolling.
      releaseTimer = setTimeout(onLeave, 1600)
    }
    const onPointerLeave = (e: PointerEv) => {
      if (e.pointerType !== "touch") onLeave()
    }
    const focusPoint = () => {
      const bounds = scene.getBoundingClientRect()
      point(bounds.left + bounds.width / 2, bounds.top + bounds.height * 0.74)
    }
    const onFocus = () => {
      if (scene.matches(":focus-visible")) focusPoint()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onLeave()
        return
      }
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " "].includes(e.key)) return
      e.preventDefault()
      if (!inside) focusPoint()
      if (e.key === "Enter" || e.key === " ") {
        gust()
        return
      }
      const bounds = scene.getBoundingClientRect()
      const nextX = Math.max(
        4,
        Math.min(
          cols - 4,
          tx + (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0) * cols * 0.08,
        ),
      )
      const nextY = Math.max(
        rows * 0.35,
        Math.min(
          rows - 4,
          ty + (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0) * rows * 0.08,
        ),
      )
      point(bounds.left + nextX * p, bounds.top + nextY * p)
    }

    layout()
    draw(performance.now())

    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onPointerLeave)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onLeave)
    scene.addEventListener("focus", onFocus)
    scene.addEventListener("blur", onLeave)
    scene.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onLeave, { passive: true })
    const ro = new ResizeObserver(() => {
      layout()
      draw(performance.now())
      wake()
    })
    ro.observe(scene)
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        visible = entry?.isIntersecting ?? false
        if (visible) {
          if (revealAt.current === null && entry.intersectionRatio >= 0.2) {
            revealAt.current = reduced ? -Infinity : performance.now()
          }
          lastTick = performance.now()
          wake()
        } else {
          onLeave()
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { threshold: [0, 0.2] },
    )
    io.observe(scene)
    const onVisibility = () => {
      if (document.hidden) onLeave()
      cancelAnimationFrame(raf)
      raf = 0
      if (!document.hidden) {
        lastTick = performance.now()
        wake()
      }
    }
    const onMotionPreference = () => {
      reduced = motionQuery.matches
      if (reduced && revealAt.current !== null) revealAt.current = -Infinity
      inside = false
      pt = 0
      pe = 0
      clear = 0
      windV = 0
      wake()
    }
    document.addEventListener("visibilitychange", onVisibility)
    motionQuery.addEventListener("change", onMotionPreference)

    return () => {
      clearTimeout(releaseTimer)
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onPointerLeave)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onLeave)
      scene.removeEventListener("focus", onFocus)
      scene.removeEventListener("blur", onLeave)
      scene.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onLeave)
      document.removeEventListener("visibilitychange", onVisibility)
      motionQuery.removeEventListener("change", onMotionPreference)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <footer
      ref={rootRef}
      className={"rdf-root" + (inView ? " rdf-in" : "") + (className ? " " + className : "")}
      style={
        {
          minHeight: height,
          "--rdf-scene-min": sceneMinHeight,
          "--rdf-paper": colors.paper,
          "--rdf-ink": colors.ink,
          "--rdf-muted": colors.muted,
          "--rdf-line": colors.line,
          "--rdf-accent": tones[Math.max(1, tones.length - 3)],
          "--rdf-n": columns.length,
          "--rdf-max": maxWidth,
          "--rdf-sans": fontFamily,
          "--rdf-mono": monoFamily,
        } as React.CSSProperties
      }
    >
      <style>{RDF_CSS}</style>
      <div className="rdf-frame" data-has-bar={false}>
        <div className="rdf-top">
          <div className="rdf-brand">
            <a
              className="rdf-logo rdf-r"
              style={{ "--d": 140 } as React.CSSProperties}
              href={brandHref}
              aria-label={brandLabel}
              onClick={onBrandClick}
              onPointerEnter={onBrandPointerEnter}
              onFocus={onBrandFocus}
            >
              {brandText ?? <span>{name}</span>}
            </a>
            {tagline !== "" ? (
              <p className="rdf-tag rdf-r" style={{ "--d": 230 } as React.CSSProperties}>
                {tagline ?? ""}
              </p>
            ) : null}
          </div>
          {columns.map((col, ci) => (
            <nav className="rdf-col" key={col.title} aria-label={col.title}>
              <h3 className="rdf-r" style={{ "--d": 260 + ci * 110 } as React.CSSProperties}>
                {col.title}
              </h3>
              <ul>
                {col.links.map((l, li) => (
                  <li
                    key={l.label}
                    className="rdf-r"
                    style={{ "--d": 330 + ci * 110 + li * 55 } as React.CSSProperties}
                  >
                    <a
                      className="rdf-link"
                      href={l.href || "#"}
                      onClick={l.onClick}
                      target={l.newTabLabel ? "_blank" : undefined}
                      rel={l.newTabLabel ? "noopener noreferrer" : undefined}
                    >
                      {l.label}
                      {l.newTabLabel && <span className="sr-only"> {l.newTabLabel}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div
          ref={sceneRef}
          className="rdf-scene"
          data-interactive={interactive}
          role="group"
          tabIndex={interactive || altimeter ? 0 : undefined}
          aria-label={interactionLabel}
        >
          <canvas ref={canvasRef} aria-hidden="true" />
          <div ref={altRef} className="rdf-alt" aria-hidden="true">
            <b />
            <i />
            <span ref={altTextRef} />
          </div>
        </div>
      </div>
    </footer>
  )
}

type PointerEv = PointerEvent
