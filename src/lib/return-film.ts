interface ReturnFilmCallbacks {
  onFirstFrame: () => void
  onProgress: (progress: number) => void
  onComplete: () => void
  onError: () => void
}

const STALL_TIMEOUT = 15_000
// The authored return is 60fps; its last image starts one frame before duration.
const FINAL_FRAME_TOLERANCE = 1.5 / 60

/** Native video decoding keeps the short return smooth without a bitmap queue. */
export class ReturnFilm {
  private started = false
  private disposed = false
  private completed = false
  private failed = false
  private firstFrame = false
  private loaded = false
  private ended = false
  private presentedTime = -1
  private playAttempt = 0
  private videoFrame = 0
  private animationFrame = 0
  private finishFrame = 0
  private endedFrame = 0
  private timeout: ReturnType<typeof setTimeout> | undefined
  private readonly useVideoFrames: boolean

  constructor(
    private readonly video: HTMLVideoElement,
    private readonly callbacks: ReturnFilmCallbacks,
  ) {
    this.useVideoFrames = typeof video.requestVideoFrameCallback === "function"
  }

  start() {
    if (this.started || this.inactive) return
    this.started = true
    this.video.muted = true
    this.video.playsInline = true
    this.video.preload = "auto"
    this.video.loop = false
    this.video.playbackRate = 1
    this.loaded = this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    this.video.addEventListener("loadeddata", this.onLoadedData)
    this.video.addEventListener("ended", this.onEnded)
    this.video.addEventListener("error", this.onError)
    document.addEventListener("visibilitychange", this.onVisibility)
    if (!document.hidden) this.resume()
  }

  private get inactive() {
    return this.disposed || this.completed || this.failed
  }

  private armTimeout() {
    clearTimeout(this.timeout)
    if (!this.inactive && !document.hidden)
      this.timeout = setTimeout(() => this.fail(), STALL_TIMEOUT)
  }

  private resume() {
    if (this.inactive || document.hidden) return
    this.armTimeout()
    this.observeFrame()
    if (this.ended) {
      this.maybeFinish()
      this.scheduleFinalPresentation()
      return
    }
    const attempt = ++this.playAttempt
    try {
      void Promise.resolve(this.video.play()).catch(() => {
        if (attempt === this.playAttempt && !document.hidden) this.fail()
      })
    } catch {
      this.fail()
    }
  }

  private onLoadedData = () => {
    if (this.inactive) return
    this.loaded = true
    this.armTimeout()
    this.observeFrame()
  }

  private onEnded = () => {
    if (this.inactive) return
    this.ended = true
    this.maybeFinish()
    this.scheduleFinalPresentation()
  }

  private onError = () => this.fail()

  private onVisibility = () => {
    if (this.inactive) return
    if (document.hidden) {
      ++this.playAttempt
      this.video.pause()
      clearTimeout(this.timeout)
      this.cancelFrameObservation()
      cancelAnimationFrame(this.finishFrame)
      this.finishFrame = 0
      cancelAnimationFrame(this.endedFrame)
      this.endedFrame = 0
    } else this.resume()
  }

  private observeFrame() {
    if (this.inactive || document.hidden || this.videoFrame || this.animationFrame) return
    if (this.useVideoFrames) {
      this.videoFrame = this.video.requestVideoFrameCallback((_time, metadata) => {
        this.videoFrame = 0
        this.present(metadata.mediaTime)
        this.observeFrame()
      })
    } else {
      this.animationFrame = requestAnimationFrame(() => {
        this.animationFrame = 0
        if (this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA)
          this.present(this.video.currentTime)
        this.observeFrame()
      })
    }
  }

  private present(time: number) {
    if (this.inactive || document.hidden || !this.loaded) return
    const advanced = time > this.presentedTime
    this.presentedTime = Math.max(time, this.presentedTime)
    if (advanced) this.armTimeout()
    if (!this.firstFrame) {
      this.firstFrame = true
      this.callbacks.onFirstFrame()
      if (this.inactive) return
    }
    const duration = this.video.duration
    if (Number.isFinite(duration) && duration > 0) {
      // Media duration includes the last frame's display interval. Map that
      // image, rather than its end time, to exactly zero before the canvas swap.
      const lastFrameTime = Math.max(0, duration - 1 / 60)
      const progress = lastFrameTime > 0 ? 1 - this.presentedTime / lastFrameTime : 0
      this.callbacks.onProgress(Math.max(0, Math.min(1, progress)))
      if (this.inactive) return
    }
    this.maybeFinish()
  }

  private maybeFinish() {
    if (this.inactive || document.hidden || !this.ended || !this.firstFrame || this.finishFrame)
      return
    const duration = this.video.duration
    if (!Number.isFinite(duration) || this.presentedTime < duration - FINAL_FRAME_TOLERANCE) return
    cancelAnimationFrame(this.endedFrame)
    this.endedFrame = 0
    // Preserve the final native image through a painted boundary before root
    // transfers to its identical frame-zero plate. Never clear or rewind it.
    this.finishFrame = requestAnimationFrame(() => {
      this.finishFrame = requestAnimationFrame(() => {
        this.finishFrame = 0
        if (this.inactive || document.hidden) return
        this.completed = true
        this.stopWatching()
        this.callbacks.onProgress(0)
        if (!this.disposed) this.callbacks.onComplete()
      })
    })
  }

  private scheduleFinalPresentation() {
    if (this.inactive || document.hidden || this.finishFrame || this.endedFrame) return
    // A browser may drop the final video callback although playback has ended
    // on its last image. Two visible paint opportunities verify that retained
    // native image without seeking, reloading, or exposing the poster early.
    this.endedFrame = requestAnimationFrame(() => {
      this.endedFrame = requestAnimationFrame(() => {
        this.endedFrame = 0
        if (this.inactive || document.hidden || !this.video.ended) return
        const duration = this.video.duration
        if (
          Number.isFinite(duration) &&
          duration > 0 &&
          this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          this.video.currentTime >= duration - FINAL_FRAME_TOLERANCE
        )
          this.present(Math.max(0, duration - 1 / 60))
      })
    })
  }

  private cancelFrameObservation() {
    if (this.videoFrame) this.video.cancelVideoFrameCallback(this.videoFrame)
    this.videoFrame = 0
    cancelAnimationFrame(this.animationFrame)
    this.animationFrame = 0
  }

  private stopWatching() {
    clearTimeout(this.timeout)
    this.cancelFrameObservation()
    cancelAnimationFrame(this.finishFrame)
    this.finishFrame = 0
    cancelAnimationFrame(this.endedFrame)
    this.endedFrame = 0
    this.video.removeEventListener("loadeddata", this.onLoadedData)
    this.video.removeEventListener("ended", this.onEnded)
    this.video.removeEventListener("error", this.onError)
    document.removeEventListener("visibilitychange", this.onVisibility)
  }

  private fail() {
    if (this.inactive) return
    this.failed = true
    ++this.playAttempt
    this.stopWatching()
    this.video.pause()
    this.callbacks.onError()
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    ++this.playAttempt
    this.stopWatching()
    this.video.pause()
  }
}
