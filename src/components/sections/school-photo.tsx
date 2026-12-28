import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

/** The photograph shares the chosen cover/reveal/retract language of the heading. */
export function SchoolPhoto() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const layer = ref.current
    const image = layer?.querySelector("img")
    const wipe = layer?.querySelector("span")
    if (!layer || !image || !wipe) return
    let timeline: gsap.core.Timeline | undefined
    let disposed = false
    let started = false
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    gsap.set(image, { opacity: 0 })
    layer.dataset.photoReveal = "pending"
    const reveal = () => {
      if (disposed || started) return
      started = true
      layer.dataset.photoReveal = "revealing"
      timeline = gsap.timeline({
        delay: 0.16,
        onComplete: () => {
          layer.dataset.photoReveal = "revealed"
          gsap.set([image, wipe], { clearProps: "opacity,transform,transformOrigin" })
        },
      })
      if (reduced.matches) {
        timeline.to(image, { opacity: 1, duration: 0.24 })
      } else {
        timeline
          .fromTo(
            wipe,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.48, ease: "expo.inOut" },
          )
          .set(image, { opacity: 1 })
          .set(wipe, { transformOrigin: "right center" })
          .to(wipe, { scaleX: 0, duration: 0.48, ease: "expo.inOut" }, "+=0.025")
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        void image
          .decode()
          .catch(() => {})
          .then(reveal)
      },
      { threshold: 0.1 },
    )
    observer.observe(layer)
    const visibility = () => {
      if (document.hidden) timeline?.pause()
      else timeline?.resume()
    }
    document.addEventListener("visibilitychange", visibility)
    return () => {
      disposed = true
      observer.disconnect()
      timeline?.kill()
      gsap.set([image, wipe], { clearProps: "opacity,transform,transformOrigin" })
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])

  return (
    <div ref={ref} className="school-photo-layer" aria-hidden="true">
      <img
        className="school-photo"
        src="/images/menara-photographic.webp"
        alt=""
        width="1920"
        height="1080"
        decoding="async"
      />
      <span className="school-photo-wipe" />
    </div>
  )
}
