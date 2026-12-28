import { useEffect, useRef, useState } from "react"
import "./application-background.css"

export function ApplicationBackground() {
  const host = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const shouldPlay = useRef(false)
  const loopRecovery = useRef(0)
  const [source, setSource] = useState<string>()
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(!document.hidden)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element) return
    const load = () =>
      setSource(
        (current) =>
          current ??
          (window.matchMedia("(max-width: 767px)").matches
            ? "/media/satellite-ping-pong-mobile.mp4"
            : "/media/satellite-ping-pong.mp4"),
      )
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        load()
        preload.disconnect()
      },
      { rootMargin: "400px" },
    )
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0,
    })
    preload.observe(element)
    visibility.observe(element)
    const onVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      preload.disconnect()
      visibility.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  useEffect(() => {
    const media = video.current
    if (!media) return
    shouldPlay.current = Boolean(source && inView && pageVisible && !failed)
    if (shouldPlay.current) {
      void media.play().catch(() => {
        // Browser autoplay restrictions retain the decorative poster fallback.
      })
    } else media.pause()
    return () => {
      shouldPlay.current = false
      cancelAnimationFrame(loopRecovery.current)
      media.pause()
    }
  }, [source, inView, pageVisible, failed])

  return (
    <div ref={host} className="application-background">
      <div className="application-media" aria-hidden="true">
        <video
          ref={video}
          src={source}
          poster={source && "/media/satellite-poster.webp"}
          preload="metadata"
          muted
          loop
          playsInline
          disablePictureInPicture
          onPause={() => {
            // WebKit can pause at the native loop's seek back to frame zero.
            // Resume only that boundary, never an offscreen/hidden pause.
            cancelAnimationFrame(loopRecovery.current)
            loopRecovery.current = requestAnimationFrame(() => {
              const media = video.current
              if (shouldPlay.current && !document.hidden && media && media.currentTime < 0.25)
                void media.play().catch(() => {
                  // A blocked recovery leaves the current frame visible.
                })
            })
          }}
          onError={() => setFailed(true)}
        />
        <div className="application-video-tint" />
      </div>
    </div>
  )
}
