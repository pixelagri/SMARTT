import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowUpRight, ChevronDown, Download } from "lucide-react"
import type { Language } from "@/lib/language"
import {
  discoverCopy,
  GUIDE_URL,
  landscapes,
  licences,
  places,
  venue,
  type Landscape,
  type Place,
  type Time,
} from "@/content/places"
import { distanceKm } from "@/lib/map-camera"
import { Poster } from "@/components/shared/poster"
import { PlacesMap } from "./places-map"
import "./discover.css"

type Duration = Time | "any"
const select = (landscape: Landscape | null, time: Duration) => {
  const chosen: readonly string[] | undefined = landscapes.find((l) => l.id === landscape)?.places
  return places.filter(
    (place) =>
      (!chosen || chosen.includes(place.id)) && (time === "any" || place.times.includes(time)),
  )
}
// Below this width the places become a row of cards to swipe.
const SWIPE = "(max-width: 999px)"

function PlaceDetails({ place, language }: { place: Place; language: Language }) {
  const t = discoverCopy[language]
  const number = (value: number, digits: number) =>
    value.toLocaleString(language, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return (
    <div className="discover-details">
      <img
        src={`/places/${place.id}.webp`}
        width="584"
        height="288"
        alt={place.name[language]}
        loading="lazy"
      />
      {place.id === "oukaimeden" && <strong className="discover-badge">{t.excursion}</strong>}
      <span>{place.text[language]}</span>
      <span className="discover-coordinates">
        {number(Math.abs(place.lat), 4)}° N · {number(Math.abs(place.lon), 4)}°{" "}
        {language === "fr" ? "O" : "W"}
      </span>
      <span className="discover-distance">
        {place.roadKm ? t.road(place.roadKm) : t.straight(number(distanceKm(venue, place), 1))}
      </span>
      <a href={place.mapsUrl} target="_blank" rel="noopener noreferrer">
        {t.maps}
        <ArrowUpRight size={17} aria-hidden="true" />
        <span className="sr-only">
          {` — ${place.name[language]}`}
          {t.newTab}
        </span>
      </a>
      {/* Required by the photo licences: keep the author, the licence and the mention of cropping. */}
      <small className="discover-credit">
        {t.photo} <bdi>{place.author}</bdi>,{" "}
        <a href={licences[place.licence]} target="_blank" rel="noopener noreferrer">
          {place.licence}
          <span className="sr-only">{t.newTab}</span>
        </a>
        {t.cropped}
      </small>
    </div>
  )
}

/** Places to visit on a map of the region, with an equivalent list and the PDF guide. */
export function Discover({ language }: { language: Language }) {
  const t = discoverCopy[language]
  const [landscape, setLandscape] = useState<Landscape | null>(null)
  const [time, setTime] = useState<Duration>("any")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [swipe, setSwipe] = useState(() => matchMedia(SWIPE).matches)
  const list = useRef<HTMLUListElement>(null)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const visible = useMemo(() => select(landscape, time), [landscape, time])

  useEffect(() => {
    const query = matchMedia(SWIPE)
    const update = () => setSwipe(query.matches)
    query.addEventListener("change", update)
    return () => {
      query.removeEventListener("change", update)
      clearTimeout(settle.current)
    }
  }, [])

  const change = (nextLandscape: Landscape | null, nextTime: Duration) => {
    setLandscape(nextLandscape)
    setTime(select(nextLandscape, nextTime).length ? nextTime : "any")
    setActiveId(null)
    list.current?.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }

  /** From the map: bring the card into view inside its own list, never the page. */
  const show = (id: string) => {
    setActiveId(id)
    requestAnimationFrame(() => {
      const node = list.current
      const card = node?.querySelector<HTMLElement>(`[data-id="${id}"]`)
      if (!node || !card) return
      const from = node.getBoundingClientRect()
      const to = card.getBoundingClientRect()
      node.scrollBy({
        top: to.top - from.top - 8,
        left: to.left - from.left - (from.width - to.width) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      })
    })
  }

  /** While swiping, the card that settles in the middle becomes the active place. */
  const swiped = () => {
    if (!swipe) return
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const node = list.current
      if (!node) return
      const middle = node.getBoundingClientRect().left + node.clientWidth / 2
      const offset = (card: Element) => {
        const box = card.getBoundingClientRect()
        return Math.abs(box.left + box.width / 2 - middle)
      }
      const cards = [...node.querySelectorAll<HTMLElement>("[data-id]")]
      // A new selection rewinds the row: wait for a real swipe before choosing.
      if (!cards.length || (node.scrollLeft < 4 && !activeId)) return
      setActiveId(cards.reduce((a, b) => (offset(b) < offset(a) ? b : a)).dataset.id!)
    }, 140)
  }

  return (
    <section className="event-section discover" id="discover" aria-labelledby="discover-heading">
      <div className="discover-copy">
        <div className="discover-title">
          <h2 id="discover-heading">{t.title}</h2>
          <svg viewBox="0 0 90 60" role="img" aria-label={t.flag}>
            <rect width="90" height="60" fill="#c1272d" />
            {/* Five-pointed star drawn as one continuous, interlaced line. */}
            <path
              d="M45 14 54.4 42.94 29.78 25.06H60.22L35.6 42.94Z"
              fill="none"
              stroke="#006233"
              strokeWidth="2.6"
            />
          </svg>
        </div>
        <p>{t.intro}</p>
      </div>
      <div className="discover-landscapes" role="group" aria-label={t.landscape}>
        {landscapes.map(({ id, photo }) => (
          <button
            key={id}
            type="button"
            aria-pressed={landscape === id}
            onClick={() => change(landscape === id ? null : id, time)}
          >
            <img src={`/places/${photo}.webp`} width="584" height="288" alt="" loading="lazy" />
            <span>{t.landscapes[id]}</span>
          </button>
        ))}
      </div>
      <div className="discover-filters">
        <fieldset>
          <legend>{t.time}</legend>
          {(["any", "evening", "half-day", "full-day"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={time === value}
              disabled={!select(landscape, value).length}
              onClick={() => change(landscape, value)}
            >
              {t.times[value]}
            </button>
          ))}
        </fieldset>
        <button type="button" disabled={!landscape} onClick={() => change(null, time)}>
          {t.all}
        </button>
      </div>
      <div className="discover-view">
        <PlacesMap language={language} places={visible} activeId={activeId} onSelect={show} />
        <div className="discover-panel">
          <span className="discover-count" role="status">
            {t.count(visible.length)}
          </span>
          <ul ref={list} aria-label={t.list} onScroll={swiped}>
            {visible.map((place) => {
              const active = place.id === activeId
              return (
                <li key={place.id} data-id={place.id} data-active={active}>
                  <button
                    type="button"
                    aria-expanded={swipe ? undefined : active}
                    aria-pressed={swipe ? active : undefined}
                    onClick={() => (swipe ? show(place.id) : setActiveId(active ? null : place.id))}
                  >
                    <span className="discover-number">{place.number}</span>
                    <span className="discover-name">{place.name[language]}</span>
                    {!swipe && !active && (
                      <img
                        className="discover-thumb"
                        src={`/places/${place.id}-thumb.webp`}
                        width="144"
                        height="108"
                        alt=""
                        loading="lazy"
                      />
                    )}
                    {!swipe && <ChevronDown size={18} aria-hidden="true" />}
                  </button>
                  {(swipe || active) && <PlaceDetails place={place} language={language} />}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <div className="discover-guide">
        <div>
          <h3>{t.guideTitle}</h3>
          <p>{t.guideBody}</p>
          <a className="discover-download" href={GUIDE_URL} download>
            <Download size={19} aria-hidden="true" />
            {t.guide}
          </a>
        </div>
        <ul>
          {t.guidePages.map((title, index) => (
            <li key={title}>
              <Poster
                image={`/images/discover/guide-${index + 1}`}
                title={`${t.page} ${index + 1} — ${title}`}
                width={720}
                ratio={1018 / 720}
                language={language}
              />
              <span>{title}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
