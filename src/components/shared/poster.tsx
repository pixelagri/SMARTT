import { useState, type CSSProperties } from "react"
import { X } from "lucide-react"
import type { Language } from "@/lib/language"
import "./poster.css"

/** A 4:5 poster (or another height/width `ratio`) that enlarges in a native dialog; expects `${image}.webp` and `${image}-large.webp`. */
export function Poster({
  image,
  title,
  width,
  ratio = 1.25,
  language,
}: {
  image: string
  title: string
  width: number
  ratio?: number
  language: Language
}) {
  const french = language === "fr"
  const shape = { "--poster-ratio": ratio } as CSSProperties
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="poster-button"
        style={shape}
        aria-haspopup="dialog"
        aria-label={french ? `Agrandir : ${title}` : `Enlarge: ${title}`}
        onClick={() => setOpen(true)}
      >
        <img
          src={`${image}.webp`}
          alt=""
          width={width}
          height={Math.round(width * ratio)}
          loading="lazy"
          decoding="async"
        />
      </button>
      {open && (
        // Escape closes natively; a click outside the poster reaches the dialog itself.
        <dialog
          ref={(dialog) => {
            if (dialog && !dialog.open) dialog.showModal()
          }}
          className="poster-dialog"
          style={shape}
          aria-label={title}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close()
          }}
          onClose={() => setOpen(false)}
        >
          <img
            src={`${image}-large.webp`}
            alt={french ? `${title} (en anglais)` : title}
            width="1440"
            height={Math.round(1440 * ratio)}
          />
          <button
            type="button"
            className="poster-close"
            aria-label={french ? "Fermer" : "Close"}
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </dialog>
      )}
    </>
  )
}
