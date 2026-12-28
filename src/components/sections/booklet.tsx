import { useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Download } from "lucide-react"
import type { Language } from "@/lib/language"
import { Poster } from "@/components/shared/poster"
import { copy } from "@/content/copy"
import { BOOKLET_URL } from "@/content/links"
import "./booklet.css"

/** The supplied booklet as a swipeable row of pages, with its PDF. */
export function Booklet({ language }: { language: Language }) {
  const t = copy[language].booklet
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  const update = () => {
    const node = track.current
    if (!node) return
    const start = node.scrollLeft < 8
    const end = node.scrollLeft > node.scrollWidth - node.clientWidth - 8
    if (start !== edge.start || end !== edge.end) setEdge({ start, end })
  }
  const move = (direction: 1 | -1) => {
    const node = track.current
    const page = node?.firstElementChild
    if (!node || !page) return
    const gap = parseFloat(getComputedStyle(node).columnGap)
    node.scrollBy({
      left: direction * (page.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return (
    <section className="booklet" id="livret" aria-labelledby="booklet-heading">
      <div className="booklet-copy">
        <h3 id="booklet-heading">{t.title}</h3>
        <p>{t.body}</p>
        <ul className="booklet-figures">
          {t.figures.map((figure) => (
            <li key={figure.label}>
              <strong>{figure.value}</strong> {figure.label}
            </li>
          ))}
        </ul>
        <a className="booklet-download" href={BOOKLET_URL} download>
          <Download size={19} aria-hidden="true" />
          {t.download}
        </a>
        <small>{t.format}</small>
      </div>
      <div className="booklet-viewer">
        <ul className="booklet-pages" ref={track} onScroll={update}>
          {t.pages.map((page, index) => (
            <li key={page.title}>
              <Poster
                image={`/images/booklet/page-${index + 1}`}
                title={`${t.page} ${index + 1} — ${page.title}`}
                width={720}
                ratio={1018 / 720}
                language={language}
              />
              <strong>{page.title}</strong>
              <span>{page.body}</span>
            </li>
          ))}
        </ul>
        <div className="booklet-arrows">
          <button
            type="button"
            aria-label={t.previous}
            aria-disabled={edge.start}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t.next}
            aria-disabled={edge.end}
            onClick={() => move(1)}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
