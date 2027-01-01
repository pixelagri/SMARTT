import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowDown, ChevronsRight, LoaderCircle } from "lucide-react"
import gsap from "gsap"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import type { Language } from "@/lib/language"
import { FrameSequence } from "@/lib/frame-sequence"
import { ThemeSwitch } from "@/components/ui/theme-switch"
import { useTheme, sceneDirectory } from "@/lib/theme"
import { organizationLogo } from "@/lib/organization-logo"
import { OrganizationLink } from "@/components/shared/organization-link"
import { GlowingShadow } from "@/components/ui/glowing-shadow"
import { ReturnFilm } from "@/lib/return-film"
import { advanceMenaraTimeline, menaraFrameProgress } from "@/lib/menara-timing"
import { WaterReflection } from "./water-reflection"
import { LanguageSwitch } from "@/components/ui/language-switch"
import { LiquidGlass, LiquidGlassButton } from "@/components/ui/apple-tahoe-liquid-glass-button"
import "./menara-hero.css"

gsap.registerPlugin(ScrambleTextPlugin)

interface MenaraHeroProps {
  language: Language
  onLanguageChange: (language: Language) => void
  onComplete: () => void
  reverseOnMount?: boolean
  onReturnComplete?: () => void
}

export function MenaraHero({
  language,
  onLanguageChange,
  onComplete,
  reverseOnMount = false,
  onReturnComplete,
}: MenaraHeroProps) {
  const { theme, changing } = useTheme()
  const themeChanging = useRef(changing)
  themeChanging.current = changing
  const directory = sceneDirectory(theme)
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const returnVideo = useRef<HTMLVideoElement>(null)
  const title = useRef<HTMLSpanElement>(null)
  const enter = useRef<HTMLButtonElement>(null)
  const start = useRef<() => void>(() => {})
  const skip = useRef<() => void>(() => {})
  const progress = useRef({ value: reverseOnMount ? 1 : 0 })
  const reversePending = useRef(reverseOnMount)
  const [returning, setReturning] = useState(reverseOnMount)
  const [moving, setMoving] = useState(reverseOnMount)
  const [pageHidden, setPageHidden] = useState(document.hidden)
  const [assetError, setAssetError] = useState(false)
  const [loading, setLoading] = useState(false)
  const scramble = useRef<gsap.core.Timeline | null>(null)
  // Ambient motion runs automatically while the opening scene is visible.
  const ambient = !moving && !pageHidden && !changing
  const ambientAllowed = useRef(ambient)
  ambientAllowed.current = ambient
  const complete = useRef(onComplete)
  complete.current = onComplete
  const returned = useRef(onReturnComplete)
  returned.current = onReturnComplete

  useEffect(() => {
    const visibility = () => setPageHidden(document.hidden)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [])

  useEffect(() => {
    if (!title.current) return
    const word = title.current
    word.textContent = "MARRAKESH"
    let disposed = false
    // Measure the real display font before ScrambleText interpolates word lengths.
    void document.fonts.ready.then(() => {
      if (disposed) return
      const cycle = gsap.timeline({ repeat: -1, paused: !ambientAllowed.current })
      const characters = "SMARTTMAREKH27"
      cycle
        .to(
          word,
          {
            duration: 1.15,
            scrambleText: { text: "SMARTT-27", chars: characters, speed: 0.35, tweenLength: true },
          },
          1.1,
        )
        .to(
          word,
          {
            duration: 1.15,
            scrambleText: { text: "MARRAKESH", chars: characters, speed: 0.35, tweenLength: true },
          },
          "+=2.3",
        )
        .to({}, { duration: 2.3 })
      scramble.current = cycle
    })
    return () => {
      disposed = true
      scramble.current?.kill()
      scramble.current = null
      word.textContent = "MARRAKESH"
    }
  }, [])

  useEffect(() => {
    scramble.current?.paused(!ambient)
  }, [ambient])

  useLayoutEffect(() => {
    if (!canvas.current || !root.current) return
    const element = root.current
    const state = progress.current
    let finishing = false
    let disposed = false
    let reversing = reversePending.current
    let reversePrepared = false
    let reverseStarted = false
    let nativeReturn = reversing && !assetError && Boolean(returnVideo.current)
    let nativeReturnEnded = false
    let film: ReturnFilm | undefined
    // A theme change keeps the controls mounted. Hide the cleared canvas until
    // its new first frame is painted; the predecoded matching plate stays visible.
    canvas.current.dataset.ready = "false"
    delete canvas.current.dataset.frame
    const renderer = new FrameSequence(
      canvas.current,
      () => {
        if (!finishing && !disposed) setAssetError(true)
      },
      assetError,
      () => {
        if (reversing) playReturn()
        else if (state.value >= 0.999) finish()
      },
      (frame) => {
        if (nativeReturn) {
          if (nativeReturnEnded && frame === 0) finishReturn()
          return
        }
        paintScene(renderer.presentedProgress)
        // Nearest-frame rounding can present frame zero just before logical zero.
        // That painted image is the end of the return; waiting for a second draw
        // would stall because the renderer correctly skips unchanged frames.
        if (reversing && reverseStarted && frame === 0) finishReturn()
      },
      `${directory}/manifest.json`,
    )
    let whitePaint = 0
    let releaseContent = 0
    let returnFocus = 0
    let returnFrame = 0
    let autoplayFrame = 0
    let autoplayRunning = false
    let queued: (() => void) | null = null
    let waiting = false
    let intent = 0
    let touchY: number | null = null
    let active = state.value > 0
    let target = state.value
    let resumeScroll = false
    let imageHeight = Math.max(element.clientHeight, innerWidth / (16 / 9))
    const priorOverflow = document.documentElement.style.overflow
    const priorBodyOverflow = document.body.style.overflow
    const priorRestoration = window.history.scrollRestoration
    document.documentElement.style.overflow = "hidden"
    document.body.style.overflow = "hidden"
    window.history.scrollRestoration = "manual"
    window.scrollTo({ top: 0, behavior: "instant" })

    const finish = () => {
      if (finishing) return
      finishing = true
      setMoving(true)
      reversing = false
      film?.dispose()
      reversePending.current = false
      cancelAnimationFrame(returnFrame)
      cancelAnimationFrame(autoplayFrame)
      autoplayRunning = false
      followScroll.tween.pause()
      const skipLink = element.querySelector<HTMLAnchorElement>(".skip-link")
      if (skipLink) skipLink.hidden = true
      // White holds while content mounts; navigation enters only after this boundary.
      gsap.to(element, {
        "--handoff-opacity": 1,
        duration: 0.28,
        onComplete: () => {
          // Give exact white a painted frame before React removes the scene.
          // This boundary is shared by scroll, button, keyboard skip and recovery.
          whitePaint = requestAnimationFrame(() => {
            releaseContent = requestAnimationFrame(() => {
              if (!disposed) complete.current()
            })
          })
        },
      })
    }
    skip.current = finish
    if (assetError) {
      element.dataset.assetError = "true"
      element.style.setProperty("--idle-opacity", "1")
      element.style.setProperty("--entry-opacity", "1")
      if (enter.current) enter.current.inert = false
    }
    const whenReady = (action: () => void) => {
      if (renderer.isReady) {
        action()
        return
      }
      queued = action
      if (waiting) return
      waiting = true
      setLoading(true)
      renderer.preload()
      void renderer.ready.then((ready) => {
        if (disposed) return
        waiting = false
        setLoading(false)
        const pending = queued
        queued = null
        if (ready) pending?.()
      })
    }
    // Visual framing follows the image actually presented, not a pending seek.
    // This keeps an old bitmap from sliding before its replacement is decoded.
    const setSceneProperty = (name: string, value: string) => {
      if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
    }
    const paintScene = (p: number) => {
      const isMoving = p > 0.001 || autoplayRunning
      if (isMoving !== active) {
        active = isMoving
        setMoving(isMoving)
      }
      element.dataset.presentedProgress = p.toFixed(5)
      const settledCamera = String(p >= 0.2)
      if (element.dataset.cameraSettled !== settledCamera)
        element.dataset.cameraSettled = settledCamera
      // Idle and playback share frame zero, crop and camera position. Only the
      // live lettering/satellite fade; two landscapes are never dissolved.
      setSceneProperty("--idle-opacity", String(Math.max(0, 1 - p / 0.06)))
      // Settle from the poster-like opening composition into the supplied camera.
      const framing = Math.min(1, p / 0.2)
      const settled = framing * framing * (3 - 2 * framing)
      setSceneProperty("--video-offset", `${0.18 * imageHeight * (1 - settled)}px`)
      if (!reversing) {
        setSceneProperty("--entry-opacity", String(gsap.utils.clamp(0, 1, (0.84 - p) / 0.1)))
        if (enter.current) enter.current.inert = p >= 0.84
      }
    }
    const paint = () => {
      const p = state.value
      element.dataset.progress = p.toFixed(3)
      if (assetError) paintScene(p)
      // Both inputs share the night film's pacing; the daylight source reaches
      // its corresponding camera/door phases earlier without changing frames.
      renderer.seek(reversing ? p : menaraFrameProgress(p, theme))
      if (!reversing && p >= 0.999 && renderer.finished) finish()
    }
    // Reuse one responsive tween for continuous wheel/touch input.
    const followScroll = gsap.quickTo(state, "value", {
      duration: 0.4,
      ease: "power3.out",
      onUpdate: paint,
    })
    const finishReturn = () => {
      if (disposed || !reversing) return
      reversing = false
      nativeReturn = false
      nativeReturnEnded = false
      reversePending.current = false
      film?.dispose()
      cancelAnimationFrame(returnFrame)
      state.value = 0
      target = 0
      setReturning(false)
      setMoving(false)
      paintScene(0)
      paint()
      returned.current?.()
      returnFocus = requestAnimationFrame(() => enter.current?.focus({ preventScroll: true }))
    }
    const playReturn = () => {
      if (disposed || !reversing || reverseStarted || !reversePrepared || !renderer.finished) return
      reverseStarted = true
      // The last native frame is painted under white before revealing the
      // reverse journey. Keep its decoded runway behind the playhead.
      gsap.to(element, { "--handoff-opacity": 0, duration: 0.2, ease: "power2.out" })
      let lastTime = 0
      const retreat = (time: number) => {
        if (disposed || !reversing || finishing) return
        // Do not let wall-clock playback outrun reverse downloads/decoding.
        // Waiting on the displayed frame prevents a jump from white to frame 0
        // on slower renderers. Native video normally handles the fast return;
        // this bounded fallback prioritizes continuity over catching up.
        if (!document.hidden && lastTime && renderer.hasPresentedCurrentFrame) {
          state.value = Math.max(
            0,
            state.value -
              Math.min((time - lastTime) / 2400, 3 / Math.max(1, renderer.frameCount - 1)),
          )
          target = state.value
          paint()
        }
        lastTime = document.hidden ? 0 : time
        returnFrame = requestAnimationFrame(retreat)
      }
      returnFrame = requestAnimationFrame(retreat)
    }
    const advance = (amount: number) => {
      if (finishing || reversing || themeChanging.current) return
      if (assetError) {
        finish()
        return
      }
      const currentIntent = ++intent
      cancelAnimationFrame(autoplayFrame)
      autoplayRunning = false
      target = gsap.utils.clamp(0, 1, target + amount)
      whenReady(() => {
        if (currentIntent !== intent) return
        setLoading(false)
        followScroll(target, state.value)
      })
    }
    start.current = () => {
      if (finishing || reversing || themeChanging.current) return
      if (assetError) {
        finish()
        return
      }
      const currentIntent = ++intent
      cancelAnimationFrame(autoplayFrame)
      autoplayRunning = true
      active = true
      setMoving(true)
      followScroll.tween.pause()
      setLoading(true)
      void renderer.prepare().then((ready) => {
        if (disposed || currentIntent !== intent) return
        setLoading(false)
        if (!ready) return
        let lastTime = 0
        const step = (time: number) => {
          if (disposed || finishing || currentIntent !== intent) return
          // HD decoding must catch the playhead instead of continually
          // discarding obsolete requests and remaining on the first image.
          if (!document.hidden && lastTime && renderer.hasPresentedCurrentFrame) {
            state.value = advanceMenaraTimeline(
              state.value,
              time - lastTime,
              renderer.frameCount,
              theme,
            )
            target = state.value
            paint()
          }
          lastTime = document.hidden ? 0 : time
          if (!finishing) autoplayFrame = requestAnimationFrame(step)
        }
        autoplayFrame = requestAnimationFrame(step)
      })
    }
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      event.preventDefault()
      const pixels =
        event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
      if (Math.abs(pixels) > 1) advance(gsap.utils.clamp(-220, 220, pixels) / 1350)
    }
    const touchStart = (event: TouchEvent) => {
      touchY = event.touches.length === 1 ? event.touches[0].clientY : null
    }
    const touchMove = (event: TouchEvent) => {
      if (touchY === null || event.touches.length !== 1) return
      event.preventDefault()
      const nextY = event.touches[0].clientY
      advance((touchY - nextY) / 850)
      touchY = nextY
    }
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("button, a, input, textarea, select")
      )
        return
      if (["ArrowDown", "PageDown", " ", "End"].includes(event.key)) {
        event.preventDefault()
        if (event.key === "End") start.current()
        else advance(event.key === "ArrowDown" ? 0.1 : 0.23)
      } else if (["ArrowUp", "PageUp", "Home"].includes(event.key)) {
        event.preventDefault()
        advance(event.key === "Home" ? -1 : -0.18)
      }
    }
    const visibility = () => {
      if (document.hidden) {
        resumeScroll = followScroll.tween.isActive()
        followScroll.tween.pause()
      } else {
        if (resumeScroll) followScroll.tween.resume()
      }
    }
    const resize = () => {
      imageHeight = Math.max(element.clientHeight, innerWidth / (16 / 9))
      renderer.resize()
      paintScene(nativeReturn ? state.value : renderer.presentedProgress)
    }
    const prepareFrameReturn = () => {
      element.dataset.returnPlayer = "frames"
      state.value = 1
      paint()
      setLoading(true)
      void renderer.prepare(-1).then((ready) => {
        if (disposed || !reversing) return
        setLoading(false)
        reversePrepared = ready
        playReturn()
      })
    }
    if (reversing) {
      if (assetError) {
        // Recover to the first-frame plate if a return frame cannot be loaded.
        state.value = 0
        paint()
        gsap.to(element, { "--handoff-opacity": 0, duration: 0.28, onComplete: finishReturn })
      } else if (nativeReturn && returnVideo.current) {
        element.dataset.returnPlayer = "video"
        paintScene(1)
        // Prepare the exact idle canvas underneath the opaque native video.
        // Keep the video's final frame until that canvas is ready to replace it.
        renderer.seek(0)
        setLoading(true)
        film = new ReturnFilm(returnVideo.current, {
          onFirstFrame: () => {
            setLoading(false)
            gsap.to(element, { "--handoff-opacity": 0, duration: 0.16, ease: "power2.out" })
          },
          onProgress: (p) => {
            state.value = p
            element.dataset.progress = p.toFixed(3)
            paintScene(p)
          },
          onComplete: () => {
            nativeReturnEnded = true
            if (renderer.hasPresentedCurrentFrame) finishReturn()
          },
          onError: () => {
            film?.dispose()
            nativeReturn = false
            gsap.killTweensOf(element)
            element.style.setProperty("--handoff-opacity", "1")
            prepareFrameReturn()
          },
        })
        film.start()
      } else prepareFrameReturn()
    }
    window.addEventListener("wheel", wheel, { passive: false })
    window.addEventListener("touchstart", touchStart, { passive: true })
    window.addEventListener("touchmove", touchMove, { passive: false })
    window.addEventListener("keydown", key)
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      cancelAnimationFrame(autoplayFrame)
      followScroll.tween.kill()
      disposed = true
      cancelAnimationFrame(whitePaint)
      cancelAnimationFrame(releaseContent)
      cancelAnimationFrame(returnFocus)
      cancelAnimationFrame(returnFrame)
      film?.dispose()
      gsap.killTweensOf(element)
      renderer.dispose()
      document.documentElement.style.overflow = priorOverflow
      document.body.style.overflow = priorBodyOverflow
      window.history.scrollRestoration = priorRestoration
      window.removeEventListener("wheel", wheel)
      window.removeEventListener("touchstart", touchStart)
      window.removeEventListener("touchmove", touchMove)
      window.removeEventListener("keydown", key)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", visibility)
    }
  }, [assetError, directory, theme])

  return (
    <section
      ref={root}
      id="menara-intro"
      className="hero-sequence"
      data-progress={reverseOnMount ? "1" : "0"}
      data-returning={returning}
      data-camera-settled={reverseOnMount}
      style={{ "--handoff-opacity": reverseOnMount ? 1 : 0 } as CSSProperties}
      data-ambient={ambient}
      data-motion-enabled="true"
      aria-label={
        language === "fr"
          ? "Le pavillon de la Ménara, les montagnes de l’Atlas et leur reflet"
          : "The Menara pavilion, the Atlas Mountains and their reflection"
      }
    >
      <a
        className="skip-link"
        href="#ecole"
        onClick={(event) => {
          event.preventDefault()
          window.history.replaceState(null, "", "#ecole")
          skip.current()
        }}
      >
        {language === "fr" ? "Aller au contenu" : "Skip to content"}
      </a>
      <div className="hero-stage">
        <div
          className="intro-topbar"
          data-visible={!moving && !returning}
          inert={moving || returning}
          aria-hidden={moving || returning}
        >
          <LiquidGlass appearance={theme} asChild material="regular" refraction={12}>
            <div className="intro-host">
              <div className="intro-host-logos">
                <OrganizationLink organization="fst-marrakech" language={language}>
                  <img
                    src={organizationLogo("fst-marrakech", theme)}
                    width="260"
                    height="92"
                    alt={
                      language === "fr"
                        ? "Faculté des Sciences et Techniques de Marrakech"
                        : "Faculty of Sciences and Techniques of Marrakech"
                    }
                  />
                </OrganizationLink>
                <OrganizationLink organization="l3g" language={language}>
                  <img
                    className="intro-lab-logo"
                    src={organizationLogo("l3g", theme)}
                    width="480"
                    height={theme === "dark" ? 358 : 351}
                    alt="L3G — Laboratoire de Géoressources, Géoenvironnement et Génie civil"
                  />
                </OrganizationLink>
              </div>
            </div>
          </LiquidGlass>
          <div className="intro-controls">
            <LanguageSwitch language={language} onLanguageChange={onLanguageChange} />
            <ThemeSwitch language={language} />
          </div>
        </div>
        <div
          className="intro-information"
          data-visible={!moving && !returning}
          aria-hidden={moving || returning}
          inert={moving || returning}
        >
          <LiquidGlass appearance={theme} asChild material="regular" refraction={12}>
            <div className="intro-partners">
              <OrganizationLink organization="uca" language={language}>
                <img
                  src={organizationLogo("uca", theme)}
                  width="160"
                  height="100"
                  alt="Université Cadi Ayyad"
                />
              </OrganizationLink>
              <OrganizationLink organization="cnrs" language={language}>
                <img src={organizationLogo("cnrs", theme)} width="100" height="100" alt="CNRS" />
              </OrganizationLink>
              <OrganizationLink organization="meteo-france" language={language}>
                <img
                  src={organizationLogo("meteo-france", theme)}
                  width="206"
                  height="100"
                  alt="Météo-France"
                />
              </OrganizationLink>
              <OrganizationLink organization="cnes" language={language}>
                <img src={organizationLogo("cnes", theme)} width="240" height="100" alt="CNES" />
              </OrganizationLink>
              <OrganizationLink organization="amuss" language={language}>
                <img src={organizationLogo("amuss", theme)} width="560" height="151" alt="AMUSS" />
              </OrganizationLink>
            </div>
          </LiquidGlass>
        </div>
        <div className="scene-video-plane" aria-hidden="true">
          <picture>
            <source media="(max-width: 767px)" srcSet={`${directory}/mobile/frame-000.webp`} />
            <img
              className="scene-base"
              src={`${directory}/desktop/frame-000.webp`}
              alt=""
              width="1920"
              height="1080"
              fetchPriority="high"
            />
          </picture>
          <canvas ref={canvas} className="sequence-canvas" />
          {reverseOnMount && returning && (
            <video
              ref={returnVideo}
              className="return-film"
              src={`${directory}/return.mp4`}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          )}
          <WaterReflection active={ambient} directory={directory} />
        </div>
        <div
          className="identity-plane"
          data-visible={!moving && !returning}
          aria-hidden={moving || returning}
        >
          <p className="intro-school-type">
            {language === "fr" ? "École thématique" : "Thematic school"}
          </p>
          <div className="place-title" aria-hidden="true">
            <span ref={title}>MARRAKESH</span>
          </div>
          <p className="intro-school-name">
            {language === "fr" ? (
              <>
                Observations et méthodes avancées pour un meilleur suivi des{" "}
                <strong>ressources en eau</strong> par <strong>télédétection spatiale.</strong>
              </>
            ) : (
              <>
                Observations and advanced methods for improved{" "}
                <strong>water resource monitoring</strong> through{" "}
                <strong>satellite remote sensing.</strong>
              </>
            )}
          </p>
          <div className="intro-event-facts">
            <p>{language === "fr" ? "4–7 janvier 2027" : "4–7 January 2027"}</p>
            <p>FSTG Marrakech</p>
            <span>{language === "fr" ? "Participation gratuite" : "Free participation"}</span>
          </div>
        </div>
        <div className="satellite-orbit" aria-hidden="true">
          <img
            className="scene-satellite"
            src="/images/layers/satellite-optimized.webp"
            alt=""
            width="318"
            height="216"
          />
        </div>
        <LiquidGlassButton
          appearance={theme}
          asChild
          material="regular"
          refraction={12}
          interactive
        >
          <button
            ref={enter}
            type="button"
            className="enter-school glowing-shadow-host"
            disabled={returning || changing}
            onClick={() => start.current()}
            aria-busy={loading}
            aria-label={
              language === "fr"
                ? "Découvrir l’école — lancer l’animation d’entrée"
                : "Discover the school — play the opening animation"
            }
          >
            <GlowingShadow />
            {loading ? (
              <LoaderCircle
                className="entry-loading"
                size={22}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            ) : (
              <ArrowDown className="entry-arrow" size={22} strokeWidth={1.6} aria-hidden="true" />
            )}
            <span>{language === "fr" ? "Découvrir l’école" : "Discover the school"}</span>
          </button>
        </LiquidGlassButton>
        {assetError && (
          <p className="sequence-error" role="status">
            {language === "fr"
              ? "Animation indisponible. « Découvrir l’école » ouvre le contenu."
              : "Animation unavailable. Choose “Discover the school” to continue."}
          </p>
        )}
        {!returning && (
          <button
            type="button"
            className="skip-intro"
            onClick={() => {
              window.history.replaceState(null, "", "#ecole")
              skip.current()
            }}
          >
            {language === "fr" ? "Passer l’intro" : "Skip intro"}
            <ChevronsRight size={17} aria-hidden="true" />
          </button>
        )}
        <div className="scene-white-light" aria-hidden="true" />
      </div>
    </section>
  )
}
