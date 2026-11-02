/** Extract every native video frame; faster playback is a runtime timing change, not frame synthesis. */
import { spawnSync } from "node:child_process"
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import { createHash } from "node:crypto"
import { basename, resolve } from "node:path"

const root = process.cwd()
const destination = resolve(root, "assets/motion/menara-door-source.mp4")
const returnOnly = process.argv.includes("--return-only")
const input = resolve(
  process.argv.slice(2).find((argument) => argument !== "--return-only") || destination,
)
const output = resolve(root, "public/images/menara-video")
const digest = (buffer) => createHash("sha256").update(buffer).digest("hex")
const run = (command, args, extra = {}) => {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    ...extra,
  })
  if (result.status !== 0) throw new Error(`${command}: ${result.stderr || result.error}`)
  return result.stdout
}

await mkdir(resolve(root, "assets/motion"), { recursive: true })
await mkdir(output, { recursive: true })
if (input !== destination) await copyFile(input, destination)
const sourceBytes = await readFile(destination)
const sourceHash = digest(sourceBytes)
const probe = JSON.parse(
  run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", destination]),
)
const video = probe.streams.find((stream) => stream.codec_type === "video")
const sourceRate = video.avg_frame_rate.split("/").map(Number)
const sourceFps = sourceRate[0] / sourceRate[1]
const frameCount = Number(video.nb_frames)
if (!frameCount || !sourceFps)
  throw new Error("Video must have a known native frame count and frame rate")

const variants = {}
const previousManifest = returnOnly
  ? JSON.parse(await readFile(resolve(output, "manifest.json"), "utf8"))
  : null
if (returnOnly && previousManifest.sourceSha256 !== sourceHash)
  throw new Error("Return-only export requires frame exports from the identical source")
// Preserve the video's native detail at every viewport. A portrait crop already
// discards horizontal pixels; downscaling the whole film to 432p made that crop
// visibly soft. Mobile saves transfer through encoding quality, not resolution.
for (const [name, width, quality] of [
  ["desktop", video.width, 90],
  ["mobile", video.width, 85],
]) {
  if (returnOnly) {
    const previous = name === "desktop" ? previousManifest : previousManifest.variants.mobile
    if (
      previous.width !== video.width ||
      previous.height !== video.height ||
      previous.quality !== quality
    )
      throw new Error("Run a full export before regenerating only the return clip")
    variants[name] = {
      width: previous.width,
      height: previous.height,
      quality: previous.quality,
      bytes: previous.bytes,
      frames: previous.frames,
    }
    continue
  }
  const variantDir = resolve(output, name)
  await mkdir(variantDir, { recursive: true })
  const height = video.height
  const args = [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-i",
    destination,
    "-an",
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
    resolve(variantDir, "frame-%03d.webp"),
  ]
  run("ffmpeg", args)
  let bytes = 0
  const frames = []
  for (let index = 0; index < frameCount; index++) {
    const filename = `frame-${String(index).padStart(3, "0")}.webp`
    const frame = await readFile(resolve(variantDir, filename))
    bytes += frame.length
    frames.push(`/images/menara-video/${name}/${filename}`)
    await writeFile(
      resolve(variantDir, `${filename}.json`),
      JSON.stringify(
        {
          prompt: `Native frame ${index} from the user-provided Menara door video; retained at native ${width}x${height} resolution and encoded as WebP quality ${quality}. No resizing, sharpening, generated detail or interpolated replacement frame.`,
          createdAt: new Date().toISOString(),
          source: "user-provided-video",
          origin: "assets/motion/menara-door-source.mp4",
          sourceFilename: "Door_opens_with_white_light_9b67ae4b_1080p.mp4",
          sourceSha256: sourceHash,
          sourceFrame: index,
          sourceTimeSeconds: index / sourceFps,
          width,
          height,
          sha256: digest(frame),
          note: "Video supplied directly by the user. The assistant did not generate it and makes no model-provider provenance claim. Audio is not included in the frame sequence.",
        },
        null,
        2,
      ) + "\n",
    )
  }
  variants[name] = { width, height, quality, bytes, frames }
  console.log(`${name}: ${frameCount} frames, ${width}x${height}, ${bytes} bytes`)
}

// A native video decoder presents the fast return more evenly than repeated
// full-resolution image decoding on phones. Preserve every source frame in
// reverse order; speeding timestamps is not interpolating new frames.
const returnDuration = 2.4
const returnRate = frameCount / returnDuration
const returnPath = resolve(output, "return.mp4")
const returnFilter = `reverse,setpts=(PTS-STARTPTS)/${Number(video.duration) / returnDuration},fps=${returnRate}`
run("ffmpeg", [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-i",
  destination,
  "-an",
  "-vf",
  returnFilter,
  "-fps_mode",
  "passthrough",
  "-c:v",
  "libx264",
  "-preset",
  "medium",
  "-crf",
  "17",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  returnPath,
])
const returnBytes = await readFile(returnPath)
const returnProbe = JSON.parse(
  run("ffprobe", ["-v", "error", "-show_streams", "-of", "json", returnPath]),
)
const returnStream = returnProbe.streams.find((stream) => stream.codec_type === "video")
if (
  Number(returnStream.nb_frames) !== frameCount ||
  Number(returnStream.duration) !== returnDuration
)
  throw new Error("Return clip does not preserve the expected frame count and duration")
const returnVideo = {
  url: "/images/menara-video/return.mp4",
  width: video.width,
  height: video.height,
  duration: returnDuration,
  fps: returnRate,
  frameCount,
  bytes: returnBytes.length,
  codec: "h264",
}
await writeFile(
  `${returnPath}.json`,
  JSON.stringify(
    {
      source: "user-provided-video",
      sourceFilename: "Door_opens_with_white_light_9b67ae4b_1080p.mp4",
      sourceSha256: sourceHash,
      origin: "assets/motion/menara-door-source.mp4",
      operation: `Reverse all ${frameCount} native source frames; retime ${video.duration}s to ${returnDuration}s at ${returnRate}fps. No interpolation, generated detail, scaling or audio.`,
      script: "scripts/extract-menara-video.mjs",
      filter: returnFilter,
      encoding: {
        codec: "h264",
        encoder: "libx264",
        preset: "medium",
        crf: 17,
        pixelFormat: "yuv420p",
        faststart: true,
      },
      ...returnVideo,
      sha256: digest(returnBytes),
    },
    null,
    2,
  ) + "\n",
)
console.log(
  `return: ${frameCount} frames, ${video.width}x${video.height}, ${returnDuration}s, ${returnBytes.length} bytes`,
)

const manifest = {
  source: "user-provided-video",
  version: `${sourceHash.slice(0, 12)}-native-${video.width}-q90-q85`,
  sourceFilename: basename(destination),
  sourceSha256: sourceHash,
  sourceDuration: Number(video.duration),
  sourceFps,
  frameCount,
  duration: 4.8,
  fps: frameCount / 4.8,
  firstNearWhiteFrame: 128,
  ...variants.desktop,
  variants: { mobile: variants.mobile },
  returnVideo,
}
await writeFile(resolve(output, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n")
const sourceSidecar = resolve(root, "assets/motion/menara-door-source.json")
const previousSource = await readFile(sourceSidecar, "utf8")
  .then((text) => JSON.parse(text))
  .catch(() => null)
// Re-exporting the retained source must not replace its original supplied path.
if (previousSource?.sha256 !== sourceHash)
  await writeFile(
    sourceSidecar,
    JSON.stringify(
      {
        source: "user-provided-video",
        originalFilename: "Door_opens_with_white_light_9b67ae4b_1080p.mp4",
        originalPath: input,
        sha256: sourceHash,
        bytes: sourceBytes.length,
        duration: Number(video.duration),
        width: video.width,
        height: video.height,
        fps: sourceFps,
        frameCount,
        audioPresent: probe.streams.some((stream) => stream.codec_type === "audio"),
        encoderMetadata: probe.format.tags?.encoder,
        note: "Source retained unchanged. User says they generated it themselves; no specific generation model is asserted.",
      },
      null,
      2,
    ) + "\n",
  )
console.log(`Source SHA-256: ${sourceHash}`)
