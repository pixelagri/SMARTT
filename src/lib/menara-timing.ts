import type { Theme } from "./theme"

export const MENARA_FORWARD_DURATION = 4800

// The two generated films have different camera/door timing. These corresponding
// native-frame landmarks put the daylight approach and door opening on the night
// film's timeline. Frames, resolution, the opening crop and exact endpoints stay intact.
const dayPhases = [
  [0.2, 0.2],
  [60 / 142, 60 / 143],
  [80 / 142, 96 / 143],
  [100 / 142, 110 / 143],
  [135 / 142, 128 / 143],
  [1, 1],
] as const

const intervals = dayPhases.slice(1).map(([x], index) => x - dayPhases[index][0])
const slopes = intervals.map(
  (width, index) => (dayPhases[index + 1][1] - dayPhases[index][1]) / width,
)
// A monotone cubic joins phases without a speed discontinuity or frame reversal.
const tangents = dayPhases.map((_, index) => {
  if (index === 0) return 1
  if (index === dayPhases.length - 1) return slopes[index - 1]
  const before = intervals[index - 1]
  const after = intervals[index]
  const weightBefore = 2 * after + before
  const weightAfter = after + 2 * before
  return (
    (weightBefore + weightAfter) / (weightBefore / slopes[index - 1] + weightAfter / slopes[index])
  )
})

/** Map the shared interaction timeline to a native frame position. */
export function menaraFrameProgress(progress: number, theme: Theme): number {
  const p = Math.max(0, Math.min(1, progress))
  if (theme === "dark" || p <= 0.2 || p === 1) return p
  const index = dayPhases.findIndex(([x], next) => next > 0 && p <= x) - 1
  const [start, from] = dayPhases[index]
  const to = dayPhases[index + 1][1]
  const width = intervals[index]
  const t = (p - start) / width
  const t2 = t * t
  const t3 = t2 * t
  return (
    (2 * t3 - 3 * t2 + 1) * from +
    (t3 - 2 * t2 + t) * width * tangents[index] +
    (-2 * t3 + 3 * t2) * to +
    (t3 - t2) * width * tangents[index + 1]
  )
}

/** Advance only after presentation; even a slow frame may move at most 3 frames. */
export function advanceMenaraTimeline(
  progress: number,
  elapsed: number,
  frameCount: number,
  theme: Theme,
): number {
  const candidate = Math.min(1, progress + Math.max(0, elapsed) / MENARA_FORWARD_DURATION)
  const maximumFrame = menaraFrameProgress(progress, theme) + 3 / Math.max(1, frameCount - 1)
  if (menaraFrameProgress(candidate, theme) <= maximumFrame) return candidate
  // Invert only an unusually long step. The cap applies to native frames, not
  // the remapped timeline, so slow devices still hold rather than jump ahead.
  let low = progress
  let high = candidate
  for (let iteration = 0; iteration < 20; iteration++) {
    const middle = (low + high) / 2
    if (menaraFrameProgress(middle, theme) <= maximumFrame) low = middle
    else high = middle
  }
  return low
}
