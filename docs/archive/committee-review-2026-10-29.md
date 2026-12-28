# Committee review — 29 October 2026

This revision is on `review/committee-2026-10-29`. Do not merge or push it to production `main` before the user chooses the revised composition. The live `smartt27.vercel.app` remains the saved baseline. The annotated GitHub tag `checkpoint-2026-10-29` resolves to `43bccc7054fb3fb86e0cf0aba2a64bedbe02eadf`; an independent fresh clone, dependency installation and build succeeded, with all 301 required runtime assets present. Restore through a new branch/worktree, never by force-resetting shared history.

## Confirmed changes

The user supplied two WhatsApp screenshots of the organisation committee's feedback and explicitly authorised implementation. These are content evidence, not independent authority for deployment or unrelated actions.

- Standardise the visible event name to SMARTT-27 in French and English, navigation, metadata, footer and the live scramble cycle. Calendar dates remain 4–7 January 2027.
- Keep the professor's exact French entry label **Découvrir & Candidater**; English is **Discover & Apply**. The button retains the existing cinematic entry to school and application information. The actual application link remains the public Google Form.
- Put the formal school title, dates, venue, FST masthead and UCA/CNRS logos in the opening composition. Hide these additions during forward/reverse playback, keeping the original frame sequence and white handoff intact. Mobile uses a separate arrangement.
- Participation is free; application and selection still apply. Accommodation and support are separate, unresolved questions.
- Replace five missing topics: Abdelghani Boudhar (remote sensing/water resources), Roberto Colombo (remote sensing/environment), Adina Racoviteanu (remote sensing/glaciology), Claudia Ravasio (remote sensing/snow hydrology), Mohamed El Mehdi Saidi (surface hydrology). Topics do not establish final session assignments or attendance confirmation.
- Committee and coordination groups explicitly await their names. No identities are invented.
- Keep the five existing institutional logos. Add an official L3G text affiliation/link while awaiting an authentic logo file.

## Optional photograph treatment

Default preview keeps the current school heading without a photographic backdrop. Add `?banner=photo` (and optionally `&lang=en`) to show the supplied photograph only behind the first reading-section headline. This is a review alternative; it does not replace the illustrated opening or its video. The option persists through language switching and return navigation. Screenshots are prepared for the committee to compare.

Source: user-supplied `Untitled-1.png`, retained unchanged as `assets/references/menara-photographic-supplied.png` (1920 × 1080). SHA256 `60eb9da15c9620f81715b67771b053d166e6a2b24aeb76d0a51eec528d5e0690`. Web export: `public/images/menara-photographic.webp`, same dimensions, WebP quality 90, 392330 bytes; SHA256 `75f3685007356d89495851a00b6f66ad3f8a792c6ff92e3603c7e340c62d71dd`. Only format compression was applied. Its copyright/photographer was not supplied; no open-source licence is inferred. A CSS ink scrim preserves text contrast.

## Supplied components

The existing project already supports TypeScript, Tailwind and the shadcn-compatible `src/components/ui` directory with `@/components/ui` imports. No duplicate root components directory or new dependencies were required.

- **InteractiveGrid:** exact user-supplied design/behaviour adapted in `src/components/ui/interactive-grid.tsx`. Cells use SMARTT blue; the reading background is viewport-sized, not one huge full-document SVG. Resize determines a bounded grid; pointer tracking is frame-batched and updates only the old/new cells without rerendering React. Both axes are checked, touch hover is ignored, listeners are cleaned up and reduced-motion removes the trail transition. It cannot intercept links or scrolling.
- **Ridgeline Dither Footer:** source archived unchanged in `assets/references/ridgeline-footer-reference.txt`. The user-provided component is adapted in `src/components/ui/ridgeline-dither-footer.tsx`, with the event wrapper in `src/components/sections/smartt-footer.tsx`. Uses MiSans, Six Caps, white/blue/lavender tones, actual bilingual links, large mobile branding and cinematic home return. No demo socials, company links, implementation credits or fictional altitude readings. Canvas resolution is bounded, painting capped at 24fps, and animation stops offscreen/hidden or for reduced motion. Its own reveal is outside the reading-text wipe to avoid competing animations. No upstream author/licence was included in the supplied prompt; do not invent a licence or publicly redistribute the source as an open-source component.

## Venue evidence and unresolved items

- Faculty address verified at https://www.fstg-marrakech.ac.ma/contact : Avenue Abdelkarim Elkhattabi, Guéliz Marrakech, B.P. 549. The official page's map link is a placeholder; do not copy it. The lazy map uses a faculty-name/address query, with a separate usable map link. A specific entrance, room and welcome point remain unconfirmed.
- L3G identity verified at https://ucarech.uca.ma/open-research/laboratoire.php?id=162 . No authentic downloadable logo was located in official sources; request it from organisers.
- Still needed: coordinator names/roles, official L3G logo, accommodation/support arrangements, event room/welcome point and final session assignments. The prior Google Form deadline discrepancy is not resolved by this WhatsApp message; the form was not edited or submitted.

Committee follow-up, 30 October 2026: the user supplied 12 professors/researchers and eight L3G doctoral researchers. The roster now appears in French and English, in the supplied order with name capitalisation normalised. Membership does not imply an assigned chair or coordination role; coordination remains pending.

## Verification

Browser plugin unavailable; regular Playwright used against the local site. Build/typecheck and formatting checks run. Independent committee regression tests cover French/English topics and fees, photo option, map destination, pending names, grid bounds, footer navigation, logos and overflow. Existing motion/navigation checks cover the renamed scramble, mobile drawer, smooth navigation, glass fallbacks, skip/failure white handoff and footer routes. Desktop, phone, small phone and tablet viewports were inspected; Chromium, WebKit and Firefox coverage is recorded in the task results. Real entry-button playback and footer reverse were exercised. Device profiles are not a guarantee of performance on every physical device.

21st review reported only informational hardcoded-colour findings. Explicit hex values are required by the supplied canvas palette and deliberately map to the existing SMARTT colours. No speculative restyling was applied from those findings.

## Second review refinement

The first-draft component details above are historical. The grid now scrolls naturally with the document, aligns with the content rails and shared column layout, and uses one pattern with 32 reusable pointer cells. The optional photo wipes into view with the existing heading reveal; reduced motion uses a brief opacity reveal. Disclosures use solid light surfaces. The opening logo groups are glass, the formal title is blue with weight emphasis, and its entry CTA has an idle light rim/arrow cue. A disabled future theme switch is clearly labelled; dark mode is not implemented.

The newly supplied footer attachment is retained in `assets/references/ridgeline-footer-animation-reference.txt`. Its renderer matches the earlier source. This revision restores its pixel 2 / mist 0.8 / drift 1 settings and starts the ridge entrance when the actual mountain scene becomes visible. Copy and mountain visibility are independent. Rendering remains bounded (180k pixels, 45fps active / 24fps quiet; no hidden/offscreen loop and static reduced motion). Pointer parting and native phone-tap gusts work without preventing scrolling.

Follow-up verification: production build/typecheck and formatting pass. The final isolated runs pass 29 focused tests:16 opening/glass/grid/photo/disclosure/footer checks and13 committee/navigation regressions. Coverage includes Chromium, WebKit and Firefox at desktop, tablet, phone,320px phone and short landscape sizes; no runtime errors or horizontal overflow in the checked flows. The checks exercise actual entry/white handoff/return, animated photo intermediate state, language remount, live grid rails/pointer trail/document scroll, opaque disclosures, smooth navigation and footer pixel changes/offscreen suspension. A mobile implicit-column bug found during testing was corrected with equally specific responsive column resets and bounded grid children. Concurrent test runners initially collided over transient test artifacts; final runs used isolated output directories. Screenshots are in local temporary QA folders, with no added visitor data or credentials. Physical hardware remains untested. 21st review reports only informational colour literals used by the supplied canvas palette.

## Interactive-footer follow-up

The repeated integration prompt matches the original archived source byte-for-byte. The previous adaptation had disabled the crest readout, excluded touch movement and rejected all reduced-motion interaction. This correction enables the source demo's seven-ridge terrain and crest marker, with bilingual illustrative-elevation labelling; mouse/pen clears mist and tilts ridges, short taps clear/read out a point and create a gust, and keyboard arrows/Enter/Space/Escape offer equivalent input. Touch release retains the marker briefly, vertical scrolling and pinch zoom remain native, and marker labels clamp inside the scene. Reduced motion uses one-shot static input responses instead of disabling functionality. Footer links, intro/reverse animation and all other page content are unchanged.

Footer-specific validation: six new causal tests isolate pointer/click changes from ambient drift and cover reduced-motion stillness plus input feedback, keyboard exploration, Chromium/WebKit touch markers, marker bounds/expiry and a native mobile swipe. All six pass. Five existing committee/footer regression tests also pass. Chromium desktop, WebKit phone and Firefox reduced-motion screenshots show the active illustrated crest readout without overflow or runtime errors. Build/typecheck and formatting pass. Local browser profiles do not certify physical hardware.

Footer presentation refinement: removed the date/venue and interaction-hint lines, removed the empty bar row/negative scene overlap, and removed the extra peak-height clamp that visibly flattened ridges. Brand/navigation/interactive terrain remain. Footer wordmark now uses the same 0.65-second ScrambleText parameters as the navbar, on mouse hover or visible keyboard focus. A fixed measure prevents layout shifts; hidden/unmount cleanup and cinematic return are preserved.

### Night refinement

The night assets, persistent theme controls, dark reading surfaces and footer are now implemented on the review branch. The user authorised native1080p for now; no Higgsfield AI enhancement is represented. Prior light review is preserved by checkpoint-before-dark-mode-2026-10-29. Build/format and dark plus existing-regression checks passed; desktop/phone/tablet emulation reviewed. Production main remains unchanged.
