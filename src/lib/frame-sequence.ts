interface SequenceVariant {
  frames: string[]
  width: number
  height: number
}

interface SequenceManifest extends SequenceVariant {
  version?: string
  variants?: { mobile?: SequenceVariant }
}

const NETWORK_TIMEOUT = 15_000
const NETWORK_CONCURRENCY = 4
const DECODE_CONCURRENCY = 2
const COMPRESSED_CACHE_LIMIT = 20 * 1024 * 1024
// Keep only compressed data between entry and return. Decoded bitmaps remain
// owned by one player and are closed on disposal, including on phones.
const compressedFrames = new Map<string, Blob>()
let compressedBytes = 0

function rememberFrame(key: string, blob: Blob) {
  if (compressedFrames.has(key)) return
  compressedFrames.set(key, blob)
  compressedBytes += blob.size
  while (compressedBytes > COMPRESSED_CACHE_LIMIT) {
    const oldest = compressedFrames.keys().next().value
    if (oldest === undefined) break
    compressedBytes -= compressedFrames.get(oldest)!.size
    compressedFrames.delete(oldest)
  }
}

/** Keep compressed frames, but only decode the small window around the playhead. */
export class FrameSequence {
  private canvas: HTMLCanvasElement
  private context: CanvasRenderingContext2D | null
  private manifest: SequenceVariant | null = null
  private version = ""
  private controller = new AbortController()
  private blobs = new Map<number, Blob>()
  private bitmaps = new Map<number, ImageBitmap>()
  private networkQueue: number[] = []
  private queued = new Set<number>()
  private downloading = new Set<number>()
  private decoding = new Set<number>()
  private unavailable = new Set<number>()
  private prepared = new Set<(ready: boolean) => void>()
  private desired = 0
  private direction: 1 | -1 = 1
  private paintedPosition = -1
  private paintRequest = 0
  private disposed = false
  private preloadRequested = false
  private failed = false
  private readonly mobile = window.innerWidth < 768
  private readonly cacheLimit = this.mobile ? 6 : 8
  private onError: () => void
  private onFinalFrame: () => void
  private onFrame: (frame: number) => void
  finished = false
  isReady = false
  readonly ready: Promise<boolean>
  private resolveReady: (ready: boolean) => void = () => {}

  constructor(
    canvas: HTMLCanvasElement,
    onError: () => void,
    staticOnly = false,
    onFinalFrame: () => void = () => {},
    onFrame: (frame: number) => void = () => {},
    private readonly manifestUrl = "/images/menara-video/manifest.json",
  ) {
    this.canvas = canvas
    this.context = canvas.getContext("2d", { alpha: false })
    this.onError = onError
    this.onFinalFrame = onFinalFrame
    this.onFrame = onFrame
    this.ready = new Promise((resolve) => {
      this.resolveReady = resolve
    })
    this.resize()
    if (staticOnly) this.resolveReady(false)
    else if (!this.context) this.fail()
    else void this.initialize()
  }

  private async initialize() {
    try {
      const manifest = await this.fetchAsset<SequenceManifest>(this.manifestUrl, (response) =>
        response.json(),
      )
      const selected =
        this.mobile && manifest.variants?.mobile ? manifest.variants.mobile : manifest
      if (
        !Array.isArray(selected.frames) ||
        !selected.frames.length ||
        selected.frames.some((path) => typeof path !== "string" || !path) ||
        !Number.isFinite(selected.width) ||
        selected.width <= 0 ||
        !Number.isFinite(selected.height) ||
        selected.height <= 0
      )
        throw new Error("Invalid sequence")
      if (this.disposed) return
      this.manifest = selected
      this.version = manifest.version ?? ""
      this.resize()
      this.updateWorkingSet()
      if (this.preloadRequested) this.queueRemainingFrames()
    } catch {
      this.fail()
    }
  }

  private async fetchAsset<T>(url: string, read: (response: Response) => Promise<T>): Promise<T> {
    // Older Safari/iPadOS supports AbortController but not AbortSignal.any().
    const request = new AbortController()
    const parent = this.controller.signal
    const abort = () => request.abort()
    if (parent.aborted) abort()
    else parent.addEventListener("abort", abort, { once: true })
    const timeout = setTimeout(abort, NETWORK_TIMEOUT)
    try {
      const response = await fetch(url, { signal: request.signal })
      if (!response.ok) throw new Error("Sequence asset unavailable")
      // Keep timeout and disposal active until the response body has finished.
      return await read(response)
    } finally {
      clearTimeout(timeout)
      parent.removeEventListener("abort", abort)
    }
  }

  resize() {
    const width = Math.max(1, window.innerWidth)
    const height = Math.max(1, this.canvas.clientHeight)
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      2,
      (this.manifest?.width ?? 1920) / width,
      (this.manifest?.height ?? 1080) / height,
    )
    this.canvas.width = Math.max(1, Math.round(width * ratio))
    this.canvas.height = Math.max(1, Math.round(height * ratio))
    // Resizing clears the canvas; redraw its last native frame immediately.
    if (this.paintedPosition >= 0) this.paint(this.paintedPosition, true)
    this.schedulePaint()
  }

  seek(progress: number) {
    if (this.disposed || this.failed || !Number.isFinite(progress)) return
    const next = Math.min(1, Math.max(0, progress))
    if (next !== this.desired) this.direction = next > this.desired ? 1 : -1
    this.desired = next
    if (next < 1) this.finished = false
    if (next > 0) this.preload()
    this.updateWorkingSet()
    this.schedulePaint()
  }

  preload() {
    if (this.disposed || this.failed || this.preloadRequested) return
    this.preloadRequested = true
    this.queueRemainingFrames()
    this.updateWorkingSet()
  }

  /** Button playback can start with a decoded runway instead of waiting frame by frame. */
  async prepare(direction: 1 | -1 = this.direction): Promise<boolean> {
    if (!(await this.ready) || this.disposed || this.failed) return false
    this.direction = direction
    this.preload()
    return new Promise((resolve) => {
      this.prepared.add(resolve)
      this.updateWorkingSet()
      this.resolvePrepared()
    })
  }

  private get position() {
    return this.desired * Math.max(0, (this.manifest?.frames.length ?? 1) - 1)
  }

  get hasPresentedCurrentFrame() {
    return this.isReady && this.paintedPosition === Math.round(this.position)
  }

  get presentedProgress() {
    return Math.max(0, this.paintedPosition) / Math.max(1, (this.manifest?.frames.length ?? 1) - 1)
  }

  get frameCount() {
    return this.manifest?.frames.length ?? 144
  }

  private workingIndices() {
    if (!this.manifest) return []
    const last = this.manifest.frames.length - 1
    if (!this.isReady) {
      const first = Math.round(this.position)
      const adjacent = first === last ? first - 1 : first + 1
      return adjacent >= 0 ? [first, adjacent] : [first]
    }
    const lower = Math.floor(this.position)
    const upper = Math.min(last, lower + 1)
    const result = [lower]
    if (upper !== lower) result.push(upper)
    if (!this.preloadRequested) return result

    const add = (index: number) => {
      if (index >= 0 && index <= last && !result.includes(index)) result.push(index)
    }
    // Give the next few frames priority, but retain a short runway for a reversed gesture.
    for (let step = 1; result.length < this.cacheLimit - 2 && step <= last; step++) {
      add(this.direction > 0 ? upper + step : lower - step)
      if (step % 3 === 0) add(this.direction > 0 ? lower - step / 3 : upper + step / 3)
    }
    return result.slice(0, this.cacheLimit - 2)
  }

  private queueFrame(index: number) {
    if (
      this.blobs.has(index) ||
      this.queued.has(index) ||
      this.downloading.has(index) ||
      this.unavailable.has(index)
    )
      return
    this.queued.add(index)
    this.networkQueue.push(index)
  }

  private queueRemainingFrames() {
    if (!this.manifest || this.disposed || this.failed) return
    for (let index = 0; index < this.manifest.frames.length; index++) this.queueFrame(index)
    this.prioritizeDownloads()
    this.pumpDownloads()
  }

  private prioritizeDownloads() {
    const priority = this.workingIndices().filter((index) => this.queued.has(index))
    const first = new Set(priority)
    this.networkQueue = [...priority, ...this.networkQueue.filter((index) => !first.has(index))]
  }

  private updateWorkingSet() {
    if (!this.manifest || this.disposed || this.failed) return
    const indices = this.workingIndices()
    for (const index of indices) this.queueFrame(index)
    this.prioritizeDownloads()
    this.pumpDownloads()
    this.pumpDecodes()
    this.checkCurrentFailure()
  }

  private pumpDownloads() {
    if (!this.manifest || this.disposed || this.failed) return
    while (this.downloading.size < NETWORK_CONCURRENCY && this.networkQueue.length) {
      const index = this.networkQueue.shift()!
      this.queued.delete(index)
      if (this.blobs.has(index) || this.unavailable.has(index)) continue
      this.downloading.add(index)
      void this.download(index)
    }
  }

  private async download(index: number) {
    try {
      const url = this.manifest!.frames[index]
      const key = `${this.version}:${url}`
      const cached = compressedFrames.get(key)
      if (cached) {
        compressedFrames.delete(key)
        compressedFrames.set(key, cached)
      }
      const blob = cached ?? (await this.fetchAsset(url, (response) => response.blob()))
      if (!this.disposed && !this.failed) rememberFrame(key, blob)
      if (!this.disposed && !this.failed) this.blobs.set(index, blob)
    } catch {
      if (!this.disposed && !this.failed) this.unavailable.add(index)
    } finally {
      this.downloading.delete(index)
      if (!this.disposed && !this.failed) {
        this.checkCurrentFailure()
        this.pumpDecodes()
        this.pumpDownloads()
        this.resolvePrepared()
      }
    }
  }

  private pumpDecodes() {
    if (this.disposed || this.failed) return
    for (const index of this.workingIndices()) {
      if (this.decoding.size >= DECODE_CONCURRENCY) break
      const blob = this.blobs.get(index)
      if (
        !blob ||
        this.bitmaps.has(index) ||
        this.decoding.has(index) ||
        this.unavailable.has(index)
      )
        continue
      this.decoding.add(index)
      void this.decode(index, blob)
    }
  }

  private async decode(index: number, blob: Blob) {
    try {
      const bitmap = await createImageBitmap(blob)
      if (this.disposed || this.failed) bitmap.close()
      else {
        this.bitmaps.set(index, bitmap)
        this.evictBitmaps()
      }
    } catch {
      if (!this.disposed && !this.failed) this.unavailable.add(index)
    } finally {
      this.decoding.delete(index)
      if (!this.disposed && !this.failed) {
        this.checkCurrentFailure()
        if (this.failed) return
        if (!this.isReady && this.workingIndices().every((frame) => this.bitmaps.has(frame))) {
          this.paint(Math.round(this.position), true)
          this.isReady = true
          this.resolveReady(true)
          this.updateWorkingSet()
        }
        this.pumpDecodes()
        this.schedulePaint()
        this.resolvePrepared()
      }
    }
  }

  private evictBitmaps() {
    const current = this.workingIndices()
    const protectedFrames = new Set([
      ...current.slice(0, 2),
      Math.floor(this.paintedPosition),
      Math.ceil(this.paintedPosition),
    ])
    const candidates = [
      ...[...this.bitmaps.keys()].filter((index) => !current.includes(index)),
      ...this.bitmaps.keys(),
    ]
    for (const index of candidates) {
      if (this.bitmaps.size <= this.cacheLimit) break
      if (protectedFrames.has(index)) continue
      this.bitmaps.get(index)?.close()
      this.bitmaps.delete(index)
    }
  }

  private schedulePaint() {
    if (this.paintRequest || this.disposed || this.failed) return
    this.paintRequest = requestAnimationFrame(() => {
      this.paintRequest = 0
      if (this.isReady && !this.disposed && !this.failed) this.paint(Math.round(this.position))
    })
  }

  private paint(position: number, force = false) {
    if (!this.context || !this.manifest) return
    const atEnd = position === this.manifest.frames.length - 1 && this.desired === 1
    if (!force && position === this.paintedPosition && !(atEnd && !this.finished)) return
    const frame = Math.round(position)
    const bitmap = this.bitmaps.get(frame)
    if (!bitmap) return
    // Native camera frames remain sharp. Alpha-blending different zoom positions
    // creates a second pavilion/door edge; it is not motion interpolation.
    this.context.globalAlpha = 1
    this.context.imageSmoothingEnabled = true
    this.context.imageSmoothingQuality = "high"
    this.draw(bitmap)
    // Map insertion order is the LRU order.
    this.bitmaps.delete(frame)
    this.bitmaps.set(frame, bitmap)
    this.paintedPosition = position
    this.canvas.dataset.frame = String(frame)
    this.canvas.dataset.framePosition = position.toFixed(4)
    this.canvas.dataset.frameBlend = "0.0000"
    this.canvas.dataset.ready = "true"
    this.onFrame(frame)
    if (atEnd && !this.finished) {
      this.finished = true
      this.onFinalFrame()
    }
  }

  private draw(bitmap: ImageBitmap) {
    if (!this.context) return
    const scale = Math.max(this.canvas.width / bitmap.width, this.canvas.height / bitmap.height)
    const width = bitmap.width * scale
    const height = bitmap.height * scale
    this.context.drawImage(
      bitmap,
      (this.canvas.width - width) / 2,
      this.canvas.height - height,
      width,
      height,
    )
  }

  private checkCurrentFailure() {
    const indices = this.isReady
      ? [Math.floor(this.position), Math.ceil(this.position)]
      : this.workingIndices()
    if (indices.some((index) => this.unavailable.has(index))) this.fail()
  }

  private resolvePrepared() {
    if (!this.prepared.size) return
    const settled = this.workingIndices().every(
      (index) => this.bitmaps.has(index) || this.unavailable.has(index),
    )
    if (!settled && !this.failed && !this.disposed) return
    for (const resolve of this.prepared) resolve(!this.failed && !this.disposed)
    this.prepared.clear()
  }

  private fail() {
    if (this.disposed || this.failed) return
    this.failed = true
    this.resolveReady(false)
    this.controller.abort()
    cancelAnimationFrame(this.paintRequest)
    this.paintRequest = 0
    this.resolvePrepared()
    this.bitmaps.forEach((bitmap) => bitmap.close())
    this.bitmaps.clear()
    this.blobs.clear()
    this.networkQueue = []
    this.queued.clear()
    this.onError()
  }

  dispose() {
    this.disposed = true
    this.resolveReady(false)
    this.controller.abort()
    cancelAnimationFrame(this.paintRequest)
    this.paintRequest = 0
    this.resolvePrepared()
    this.bitmaps.forEach((bitmap) => bitmap.close())
    this.bitmaps.clear()
    this.blobs.clear()
    this.networkQueue = []
    this.queued.clear()
  }
}
