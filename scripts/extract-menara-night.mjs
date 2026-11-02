/** Preserve native night video detail, with bounded responsive delivery assets. */
import { spawnSync } from "node:child_process"
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import { createHash } from "node:crypto"
import { basename, resolve } from "node:path"

const root = process.cwd()
const returnOnly = process.argv.includes("--return-only")
const args = process.argv.slice(2).filter((argument) => argument !== "--return-only")
const input = resolve(args[0] || "assets/motion/menara-night-source.mp4")
const artwork = resolve(args[1] || "assets/motion/menara-night-artwork.jpg")
const sourcePath = resolve(root, "assets/motion/menara-night-source.mp4")
const artworkPath = resolve(root, "assets/motion/menara-night-artwork.jpg")
const output = resolve(root, "public/images/menara-night")
const artworkExport = resolve(root, "assets/extraction/night-artwork.webp")
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex")
function run(command, args, binary = false) {
  const result = spawnSync(command, args, {
    encoding: binary ? undefined : "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
  if (result.status !== 0) throw new Error(`${command}: ${result.stderr || result.error}`)
  return result.stdout
}
const probe = (file) =>
  JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]))
const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + "\n")
await mkdir(output, { recursive: true })
await mkdir(resolve(root, "assets/motion"), { recursive: true })
await mkdir(resolve(root, "assets/extraction"), { recursive: true })
if (input !== sourcePath) await copyFile(input, sourcePath)
if (artwork !== artworkPath) await copyFile(artwork, artworkPath)
const bytes = await readFile(sourcePath)
const sourceHash = hash(bytes)
const metadata = probe(sourcePath)
const video = metadata.streams.find((stream) => stream.codec_type === "video")
const [numerator, denominator] = video.avg_frame_rate.split("/").map(Number)
const sourceFps = numerator / denominator
const frameCount = Number(video.nb_frames)
if (!frameCount || !sourceFps) throw new Error("Source must have a known native frame count/rate")

// The enhancement master can be larger, but no viewport downloads a 4K image
// only to paint it into a bounded 1080p/1440p canvas. Never enlarge a native file.
const variants = {}
const previous = returnOnly
  ? JSON.parse(await readFile(resolve(output, "manifest.json"), "utf8"))
  : null
if (previous && previous.sourceSha256 !== sourceHash)
  throw new Error("Return-only requires matching native frame exports")
for (const [name, maximumWidth, quality] of [
  ["desktop", 2560, 93],
  ["mobile", 1920, 90],
]) {
  const width = Math.min(maximumWidth, video.width)
  const height = Math.round((video.height * width) / video.width / 2) * 2
  if (previous) {
    const variant = name === "desktop" ? previous : previous.variants.mobile
    variants[name] = {
      width: variant.width,
      height: variant.height,
      quality: variant.quality,
      bytes: variant.bytes,
      frames: variant.frames,
    }
    continue
  }
  const destination = resolve(output, name)
  await mkdir(destination, { recursive: true })
  run("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-i",
    sourcePath,
    "-an",
    "-vf",
    `scale=${width}:${height}:flags=lanczos`,
    "-fps_mode",
    "passthrough",
    "-c:v",
    "libwebp",
    "-quality",
    String(quality),
    "-compression_level",
    "6",
    "-start_number",
    "0",
    "-f",
    "image2",
    resolve(destination, "frame-%03d.webp"),
  ])
  const frames = []
  const frameHashes = []
  let total = 0
  for (let index = 0; index < frameCount; index++) {
    const filename = `frame-${String(index).padStart(3, "0")}.webp`
    const frame = await readFile(resolve(destination, filename))
    total += frame.length
    frames.push(`/images/menara-night/${name}/${filename}`)
    frameHashes.push(hash(frame))
  }
  variants[name] = { width, height, quality, bytes: total, frames }
  await save(resolve(output, `${name}-provenance.json`), {
    sourceSha256: sourceHash,
    frameHashes,
    operation: `Every native source frame encoded as WebP quality ${quality}; ${width}×${height}; no interpolated or independently generated frames.`,
  })
  console.log(`${name}: ${frameCount} frames; ${width}×${height}; ${total} bytes`)
}

// A 2.4-second return at 60fps. The 143-frame source gets one repeated white
// endpoint; every original frame is retained and the last frame is exactly 0.
const returnCount = 144
const returnPath = resolve(output, "return.mp4")
const padding = Math.max(0, returnCount - frameCount)
const returnFilter =
  frameCount <= returnCount
    ? `reverse,tpad=start=${padding}:start_mode=clone,setpts=N/(60*TB),fps=60,scale=${variants.mobile.width}:${variants.mobile.height}:flags=lanczos`
    : `reverse,setpts=(PTS-STARTPTS)*${2.4 / Number(video.duration)},fps=60,scale=${variants.mobile.width}:${variants.mobile.height}:flags=lanczos`
run("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-i",
  sourcePath,
  "-an",
  "-vf",
  returnFilter,
  "-fps_mode",
  "passthrough",
  "-c:v",
  "libx264",
  "-preset",
  "slow",
  "-crf",
  "16",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  returnPath,
])
const returning = probe(returnPath).streams.find((stream) => stream.codec_type === "video")
if (Number(returning.nb_frames) !== 144 || Number(returning.duration) !== 2.4)
  throw new Error("Unexpected return duration/frame count")
const returnVideo = {
  url: "/images/menara-night/return.mp4",
  width: returning.width,
  height: returning.height,
  duration: 2.4,
  fps: 60,
  frameCount: 144,
  bytes: (await readFile(returnPath)).length,
  codec: "h264",
}
await save(`${returnPath}.json`, {
  sourceSha256: sourceHash,
  operation: returnFilter,
  ...returnVideo,
})

// Measure the source's actual white plateau, rather than inheriting day indices.
const samples = run(
  "ffmpeg",
  [
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    sourcePath,
    "-an",
    "-vf",
    "scale=160:90",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "pipe:1",
  ],
  true,
)
const whiteFractions = []
for (let index = 0; index < frameCount; index++) {
  let white = 0
  for (let pixel = 0; pixel < 160 * 90; pixel++) {
    const at = index * 160 * 90 * 3 + pixel * 3
    if (samples[at] >= 245 && samples[at + 1] >= 245 && samples[at + 2] >= 245) white++
  }
  whiteFractions.push(white / (160 * 90))
}
const firstNearWhiteFrame = whiteFractions.findIndex((fraction) => fraction > 0.99)
run("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-i",
  artworkPath,
  "-frames:v",
  "1",
  "-c:v",
  "libwebp",
  "-quality",
  "96",
  "-compression_level",
  "6",
  artworkExport,
])
const manifest = {
  source: "user-provided-night-video",
  version: `${sourceHash.slice(0, 12)}-night-q93-q90`,
  sourceFilename: basename(sourcePath),
  sourceSha256: sourceHash,
  sourceDuration: Number(video.duration),
  sourceFps,
  frameCount,
  duration: 4.8,
  fps: frameCount / 4.8,
  firstNearWhiteFrame,
  finalNearWhiteFraction: whiteFractions.at(-1),
  ...variants.desktop,
  variants: { mobile: variants.mobile },
  returnVideo,
}
await save(resolve(output, "manifest.json"), manifest)
const sourceSidecar = resolve(root, "assets/motion/menara-night-source.json")
const originalMetadata = await readFile(sourceSidecar, "utf8")
  .then(JSON.parse)
  .catch(() => null)
await save(sourceSidecar, {
  originalFilename:
    originalMetadata?.sha256 === sourceHash ? originalMetadata.originalFilename : basename(input),
  sha256: sourceHash,
  bytes: bytes.length,
  width: video.width,
  height: video.height,
  duration: Number(video.duration),
  sourceFps,
  frameCount,
  audioPresent: metadata.streams.some((stream) => stream.codec_type === "audio"),
  note: "User supplied source retained unchanged. Web exports have no audio. AI enhancement provenance, when available, must be separately recorded.",
})
await save(`${artworkExport}.json`, {
  source: "user-provided-night-artwork",
  origin: "assets/motion/menara-night-artwork.jpg",
  sha256: hash(await readFile(artworkPath)),
  operation:
    "WebP quality 96; original dimensions; archived former upper-sky filler. Current night sky is solid #020927.",
})
console.log(
  JSON.stringify(
    { frameCount, firstNearWhiteFrame, finalNearWhiteFraction: whiteFractions.at(-1), returnVideo },
    null,
    2,
  ),
)
