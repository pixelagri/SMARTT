# L3G, committee and matched Menara pacing

Scope: the user's supplied light/dark lab marks, 20-member organising roster, and daylight entrance pacing aligned to the accepted night film. Changes remain on `review/committee-2026-10-29`; main and existing checkpoint tags stay unchanged. The previous accepted review is recoverable at `67b42f962e7ffa1259110d15e12a8c26c959f086`.

## Verification

- Production build/typecheck and formatting pass. Bundle: JS 467.89kB (154.22kB gzip), CSS 60.96kB (13.04kB gzip).
- Four focused committee browser cases pass: desktop light/French, desktop dark/English, tablet dark/French and phone light/English. All 20 names, affiliations, supplied order, translations, responsive columns and text reveal completion are checked. Coordination remains pending.
- Four pacing cases pass: monotonic native-frame mapping, the three-frame advancement cap, and real desktop/phone journeys in both themes with button, wheel/touch and return. See `menara-pacing-2026-10-30.md` for phase measurements.
- Eight institution/theme regression cases pass, including all ten official logo links, both logo formats, preparation/failure fallback, persistent switches and 320px, iPhone and iPad layouts.
- A separate production-preview visual pass covers Chromium desktop/320px phone and WebKit 390px phone/820px tablet in both themes. It verifies decoded logos, non-overlapping opening controls, full roster, footer logo destinations, entry/return and absence of horizontal overflow, missing assets or browser errors. Opening, committee and logo-group screenshots were inspected.
- Independent agent review found no defects in name/affiliation fidelity, theme/preload selection, forward-only phase mapping, reverse continuity or final-white gating.
- Three Firefox production checks pass: exact native canvas pixels with scroll/white gating, pointer entry with English navigation, and opaque aligned first-frame handoff. The older language test selected any switch; it now identifies the language switch by its accessible name, since the site also has a theme switch.
- The design detector's one primary finding is the previously approved live-title gradient, explicitly required by the user. Existing palette/type advisories reflect historical sidecar drift; no unrelated design change was made. Visual inspection supplements the static scan.

Original L3G PNGs remain unchanged in `assets/references/organizations/`. Web delivery uses proportional 800px lossless WebP exports; RGBA pixels match the intermediate PNG exports exactly. No video frame was recompressed or synthetically enhanced. These checks use desktop browser engines and emulated device profiles, not physical-device certification.
