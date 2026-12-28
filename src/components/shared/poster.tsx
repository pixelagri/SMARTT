import { useState } from "react"
import { X } from "lucide-react"
import type { Language } from "@/lib/language"
import "./poster.css"

/** A 4:5 poster that enlarges in a native dialog; expects `${image}.webp` and `${image}-large.webp`. */
export function Poster({
  image,
  title,
  width,
  language,
}: {
  image: string
  title: string
  width: number
  language: Language
}) {
  const french = language === "fr"
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="poster-button"
        aria-haspopup="dialog"
        aria-label={french ? `Agrandir : ${title}` : `Enlarge: ${title}`}
        onClick={() => setOpen(true)}
      >
        <img
          src={`${image}.webp`}
          alt=""
          width={width}
          height={width * 1.25}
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
            height="1800"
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
