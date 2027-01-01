/** Web Mercator in degrees: x is the longitude, y grows southwards. */
export const mercator = (lat: number, lon: number) => ({
  x: lon,
  y: (-Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI,
})

export type Point = { x: number; y: number }
/** Centre of the view and its scale in CSS pixels per degree of longitude. */
export type Camera = Point & { k: number }
export type Size = { width: number; height: number }
type Box = { west: number; south: number; east: number; north: number }

export type MapStyle = "plan" | "satellite"
type Layer = Box & { name: string; style: MapStyle }
const region = { west: -10.2, south: 30.1, east: -6.3, north: 32.95 }
const basin = { west: -8.55, south: 31.05, east: -7.25, north: 31.87 }
const city = { west: -8.14, south: 31.52, east: -7.86, north: 31.77 }

/** Exact bounds requested from EOX for each stored image (EPSG:3857), widest first. */
export const layers: readonly Layer[] = [
  { name: "region", style: "satellite", ...region },
  { name: "basin", style: "satellite", ...basin },
  { name: "city", style: "satellite", west: -8.085, south: 31.58, east: -7.92, north: 31.695 },
  // The number is the zoom level at which the plan was drawn, one image pixel per map pixel.
  { name: "plan-8", style: "plan", ...region },
  { name: "plan-9", style: "plan", ...region },
  { name: "plan-10", style: "plan", ...basin },
  { name: "plan-11", style: "plan", ...basin },
  { name: "plan-12", style: "plan", ...city },
  { name: "plan-13", style: "plan", ...city },
  { name: "plan-14", style: "plan", west: -8.07, south: 31.585, east: -7.935, north: 31.675 },
  { name: "plan-15", style: "plan", west: -8.03, south: 31.605, east: -7.965, north: 31.655 },
]

export const corners = (box: Box) => ({
  from: mercator(box.north, box.west),
  to: mercator(box.south, box.east),
})
const world = corners(region)
// Sentinel-2 pixels are 10 m wide: closer than this, the image shows nothing more.
const MAX_SCALE = 15000

export const project = (point: Point, camera: Camera, size: Size): Point => ({
  x: (point.x - camera.x) * camera.k + size.width / 2,
  y: (point.y - camera.y) * camera.k + size.height / 2,
})

/** Frames the points without ever leaving the regional image. */
export function fit(points: Point[], size: Size): Camera {
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const [left, right, top, bottom] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ]
  const margin = Math.min(size.width, size.height) * 0.13 + 12
  const k = Math.max(
    size.width / (world.to.x - world.from.x),
    size.height / (world.to.y - world.from.y),
    Math.min(
      MAX_SCALE,
      (size.width - 2 * margin) / Math.max(right - left, 1e-6),
      (size.height - 2 * margin) / Math.max(bottom - top, 1e-6),
    ),
  )
  const clamp = (value: number, from: number, to: number, length: number) =>
    Math.min(to - length / 2 / k, Math.max(from + length / 2 / k, value))
  return {
    x: clamp((left + right) / 2, world.from.x, world.to.x, size.width),
    y: clamp((top + bottom) / 2, world.from.y, world.to.y, size.height),
    k,
  }
}

/** Groups markers that would overlap at this scale; a group needs a little more room. */
export function cluster<T extends Point>(points: T[], k: number, distance: number) {
  const groups = points.map((point) => ({ members: [point], x: point.x, y: point.y }))
  for (let i = 0; i < groups.length; i++) {
    const a = groups[i]!
    const j = groups.findIndex(
      (b, index) =>
        index > i &&
        Math.hypot(a.x - b.x, a.y - b.y) * k <
          distance + (a.members.length + b.members.length > 2 ? 10 : 0),
    )
    if (j < 0) continue
    a.members.push(...groups.splice(j, 1)[0]!.members)
    a.x = a.members.reduce((sum, p) => sum + p.x, 0) / a.members.length
    a.y = a.members.reduce((sum, p) => sum + p.y, 0) / a.members.length
    // The group moved: compare it with every other marker again.
    i = -1
  }
  return groups
}

const METRES_PER_DEGREE = 111320
const rad = Math.PI / 180

/** Round distance and its length in pixels for the scale bar. */
export function scaleBar(camera: Camera) {
  const latitude = 2 * Math.atan(Math.exp(-camera.y * rad)) - Math.PI / 2
  const metresPerPixel = (METRES_PER_DEGREE * Math.cos(latitude)) / camera.k
  const km = [0.5, 1, 2, 5, 10, 20, 50, 100]
    .filter((d) => (d * 1000) / metresPerPixel <= 110)
    .at(-1)
  return { km: km ?? 0.5, width: ((km ?? 0.5) * 1000) / metresPerPixel }
}

/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/**
 * Images to paint for a view, in order. Satellite images stack without a visible seam.
 * A plan carries labels, so only the one drawn nearest to this scale is used.
 */
export function visibleLayers(
  style: MapStyle,
  camera: Camera,
  size: Size,
  density: number,
  available: (name: string) => boolean = () => true,
) {
  const candidates = layers.filter((layer) => layer.style === style && available(layer.name))
  const span = size.width / camera.k
  if (style === "satellite")
    return candidates.filter(
      ({ name }) => name === "region" || span < (name === "basin" ? 1.6 : 0.3),
    )
  const covering = candidates.filter((layer) => {
    const { from, to } = corners(layer)
    const a = project(from, camera, size)
    const b = project(to, camera, size)
    return a.x <= 1 && a.y <= 1 && b.x >= size.width - 1 && b.y >= size.height - 1
  })
  const wanted = Math.log2((camera.k * Math.min(density, 1.5) * 360) / 256)
  const gap = (layer: Layer) => Math.abs(Number(layer.name.slice(5)) - wanted)
  const best = covering.sort((a, b) => gap(a) - gap(b))[0]
  return best ? [best] : []
}
