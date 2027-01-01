# SMARTT website

This is the working repository for the SMARTT 2027 event website. All implementation, assets, documentation and commits belong here.

- Read PRODUCT.md, DESIGN.md and WEBSITE-RULES.md before changing the site.
- Preserve the supplied Menara/Atlas artwork, MiSans Latin, Six Caps, and sampled poster palette.
- English is the default language (organiser decision, 28 December 2026); French is at `?lang=fr`. Maintain parity in both.
- Keep original desktop PSDs and synced ChatGPT project sources unchanged. Extract owned copies only.
- The user approved full implementation on 27 October 2026, including the centered SMARTT glass header and Menara approach/lower-door/white-light sequence.
- Dates and venue are now 4–7 January 2027 at FSTG Marrakech, Université Cadi Ayyad, in person. The application deadline is 15 December 2026; the authorised public Google Form URL is in src/content/links.ts. Keep unknown room, fees, accommodation, contact and final session assignments explicit. Never invent them. See docs/content-follow-up.md for source status and unresolved organiser questions.
- Use React, TypeScript, Vite, Tailwind and shadcn-compatible src/components/ui paths. No backend is required.
- Keep native anchors, visible focus, reduced-motion and transparency fallbacks. The user explicitly requested a gated introductory sequence: wheel/touch/keyboard scrub it without document movement, or an arrow plays it. Restore native scrolling after the actual final white frame; keep the accessible skip route.
- The navbar stays hidden/inert until exact white has painted. Its compact glass capsule uses evenly spaced sections and an integrated centered SMARTT logo; it descends over 750ms after a 100ms delay. Reading text uses the chosen cover/reveal/retract block wipes, prepared before paint and lazily split near the viewport, without a global content fade.
- The landing scene has no introductory copy panels. Keep the #4960A0 to #D9CEEC title gradient, SMARTT/MARRAKESH scramble, independent satellite drift and calm reflection motion, with automatic ambient motion and a keyboard skip.
- The intro starts with SMARTT/MARRAKESH scrambling, satellite drift and reflection motion enabled, including on reduced-motion browsers, as explicitly requested. Scroll, swipe or keyboard scrubs the video immediately; « Entrer dans l’école » / “Enter the school” plays the same sequence. No enable step or stored consent is required. Keep hidden-page suspension and the keyboard skip; ambient motion runs automatically without playback controls. The OS setting is unchanged. The explicitly requested navbar entrance and reading-text block wipes also run by default for every system motion preference; ordinary hover, switch and disclosure transitions retain their reduced-motion fallbacks. Keep request timeouts compatible with ordinary AbortController, without requiring newer static AbortSignal helpers.
- The current sequence comes from the user-supplied door-opening video: 144 native frames from a six-second, 24fps source; forward autoplay targets 4.8 seconds of active progress. Preserve the desktop/mobile exports, bounded nearest-native-frame renderer and final-frame/white-overlay handoff. `docs/video-asset-provenance.md` owns its origin; the exact generation model is unknown. Earlier artwork captures and rejected Higgsfield attempts are historical.
- The responsive first video frame is the idle plate. Keep it and the opaque sequence canvas on one shared plane, with identical cover/crop and framing; do not crossfade two landscapes or blend adjacent video frames. The native video-derived sky alpha mask clips only the live title. Original artwork fills the upper sky gap, and water movement samples only frame-0 reflection pixels.
- Commit milestones and push to the existing private Hbechri/SMARTT-website repository. Never commit credentials, node_modules or build output.
- The former Vercel review site in Hatim (`hatim17`) is offline: all 12 deployments were removed and Git disconnected at the user's request on 30 October 2026. Do not create a new deployment; `haytamelyo` will handle the final deployment. Preserve `noindex, nofollow` until the user approves launch content. See docs/handoff.md for current status; retain the project configuration and domain assignments.
- Run npm run build and verify desktop/mobile behavior before the final commit.
- After white, hold the reading position through the navbar entrance: consume trailing scroll input for at least 900ms and until 180ms quiet, capped at 2 seconds. Click/tap navigation releases the guard. Programmatic section focus must not draw an outline; interactive keyboard focus stays visible. Reserve at least 110px school top padding with safe-area clearance.
- Navbar SMARTT and footer home links return through a 280ms white cover, then play the native 1920 × 1080 return.mp4 at 60fps for 2.4 seconds. Presented video frames drive framing through requestVideoFrameCallback, mapping media time over duration minus 1/60 second so the final native frame reaches exact opening progress. Prepare canvas frame zero beneath the opaque video; after video completion and canvas readiness, transfer the same crop without an image crossfade, flash or geometry jump. If native playback fails, use the bounded canvas return with a 2.4-second active-progress target, a maximum three-native-frame step and painted-frame pacing. Hide content/navigation during return, retain language, restore ambient motion and usable entry controls/focus, and keep recovery and keyboard skip.
- Raise the live title by clamp(10px, 1.8svh, 20px) without changing its native skyline mask.
- The idle landing has a balanced top row: approved “École thématique / 2027” label at left (“Thematic school / 2027” in English), shared tactile FR/EN switch at right, safe-area insets and no surrounding panel. Hide/inert this row while playback or return is active. Language changes must not restart the sequence. Keep the smaller unified reading navbar (56px desktop/tablet, 54px phone; 50px/48px SMARTT) and 44px minimum controls. Hover or keyboard-focus on its mark triggers one 0.65-second scramble without delaying navigation or shifting its width.
- Use the supplied Tahoe liquid-glass primitive for navbar, mobile menu, switches, entry/application buttons and native FAQ summaries. Preserve actual rim/refraction optics on Chromium, frosted fallback on WebKit/Firefox, reduced-motion/transparency and forced-color treatments. Keep optical motion behind text and native hit targets, bounded caches and no perpetual idle spring loop. Reading text links retain their editorial styling.
- Preserve native 1920 × 1080 frame exports (desktop WebP q90, mobile q85) and the matching skyline mask. Bound decoded frames to 8 desktop / 6 mobile, retain a 20MiB compressed-Blob cache between entry and return, and cap canvas backing resolution by DPR 2 and native source dimensions. Camera framing follows actual presented frames; the restored water reflection fades in over 240ms.
- Forward button playback uses a 4.8-second active-progress clock, waits for each requested frame to paint and advances by at most three native frames per step. Slow decoding can extend elapsed time instead of skipping ahead. Button intent immediately pauses title, satellite and water ambient motion, including while preparing the decode runway. Manual wheel/touch/keyboard following retains the 0.4-second GSAP response; native reverse playback remains 2.4 seconds.

## Reading navigation refinement — 28 October 2026

The mobile menu opens as a top drawer over 480ms with a decelerating curve and closes over 280ms. It stays mounted for exit continuity, becomes inert immediately on close, and restores menu-button focus on Escape. Closing also occurs on outside pointer input or switching to desktop width. Its optical surface is clipped separately from a scrollable inner list: normal phone/tablet layouts have no overflow or visible bars; short landscape screens retain touch/keyboard access to the last action. Reduced-motion browsers use a smaller 6px displacement while retaining the user-requested drawer reveal.

All same-page reading links share one interruptible 480–1050ms cubic eased scroll, including menu, editorial, application and footer routes. Links remain native anchors with normal modified-click behavior and history entries. Destination headings stop 32px below the stable header edge; L’école returns to the original school top. Wheel, touch, scroll keys, another pointer action, hiding the page or leaving reading mode cancels the journey without preventing native scrolling. Back/Forward resolves current content after any language remount. SMARTT/home links retain the separate cinematic return.

Active navigation is computed from ordered live heading positions at a line 48px below the header, in either scroll direction. The hidden landscape heading is excluded; application actions expose their active state too. A single animation-frame callback batches scroll observations and only changed sections update React state. The persistent content wrapper is observed for layout changes. Animated text wrappers inside links and summaries cannot intercept pointer hits, preserving clicks when focus restores the original text.

The explicitly requested drawer and section journeys remain animated under reduced-motion settings; ordinary hover/switch effects retain their existing fallbacks. No event copy, artwork, fonts, frame assets or application placeholders changed.

## Shared navigation feedback — 28 October 2026

The user's latest request replaces per-link highlight appearances with one persistent selection surface in each navigation: it follows the current section horizontally in the desktop bar and vertically in the mobile list, together with its blue lamp. A 440ms power3.out tween starts from the current painted position, including during rapid retargeting. Layout offsets avoid entrance-transform errors; resize snaps geometry into alignment without a sweeping animation. The surface remains behind text, ignores pointer input and preserves native aria-current links. Application actions retain their blue treatment and own lamp.

The shared FR/EN thumb slides 36px over 420ms with cubic-bezier(0.4,0,0.2,1), or 360ms under reduced motion. This explicitly requested control animation overrides the earlier rule that disabled switch motion; the OS preference itself remains unchanged. The same switch is used in the opening scene and reading navbar. No copy, routes, frame assets or cinematic timings change.

When scrolling to a reading section, resolve its live destination during the journey. Lazy line reveals can reflow earlier paragraphs; a frozen target can stop short and leave the previous navigation item highlighted. Cancel when the target is detached, preserving ordinary user interruption and the existing easing.

## Satellite background and control continuity — 28 October 2026

The user's supplied satellite video belongs in Rejoignez SMARTT / Join SMARTT. Use the locally encoded silent forward–reverse MP4 (476 frames at 24fps, 19.833 seconds), with native looping, a 40% existing-blue overlay and a separate contrast scrim. Lazy-load near the section, pause offscreen/hidden, play automatically while visible for every motion preference, as explicitly requested, without playback controls. See docs/application-video.md for provenance and boundary recovery. The doorway intro remains separate.

Navbar bounds now match the content rails: maximum 1280px, gutters 56px / 40px at ≤1100px / 20px at ≤760px. Preserve 56px desktop/tablet and 54px phone heights, 44px controls, and equal outer clearance 6px / 5px on phones. A local 80%-white backing keeps the navigation readable while the application section is active; the glass rim and control optics remain.

Programme and FAQ disclosures retain native details/summary semantics. Their body opens over 400ms and closes over 260ms, reversing from its current height when interrupted and retargeting on reflow. Reduced motion uses 180/140ms. Closing bodies become inert immediately; clear measured heights after settling and preserve the existing text reveals.

The latest user refinement removes the landing ambient and satellite background play/pause controls. Both scenes animate automatically while visible, including for reduced-motion preferences; hidden/offscreen suspension remains. Preserve the contextual entry button, scroll gate and keyboard skip. Center the entry button on phones. Keep the footer SMARTT mark prominent on phones and omit font/design implementation credits from visitor-facing text; retain bundled font licence notices.

## Committee revision — 29 October 2026

The user approved implementation of committee feedback on `review/committee-2026-10-29`. This section supersedes conflicting earlier opening/content/footer descriptions. Preserve `checkpoint-2026-10-29` at `43bccc7054fb3fb86e0cf0aba2a64bedbe02eadf`; do not move the tag, merge to `main`, or update the live site until the revised composition is selected.

Use SMARTT-27 consistently. The opening now includes the formal school title, dates/venue, FST masthead and UCA/CNRS logos; keep the Menara animation and hide this information during playback. The professor's exact entry label is “Découvrir & Candidater” / “Discover & Apply”. A photographic band behind only the school headline is an optional review treatment enabled by `?banner=photo`, not the default and not an intro replacement. Preserve the option through language and return navigation.

Free participation and five supplied speaker topics are confirmed; accommodation/support, committee/coordination names and final session assignments remain pending. Use the verified faculty-address map query, not Menara or unverified entrance coordinates. Retain institutional logos and the L3G text affiliation until an authentic logo is provided. The user supplied the InteractiveGrid and Ridgeline Dither Footer: use their behaviour with SMARTT colours/fonts, bounded rendering, native navigation, responsive layouts and hidden/offscreen suspension. Keep the footer's own reveal outside the reading-text wipe. See `docs/archive/committee-review-2026-10-29.md` for scope, provenance and remaining inputs.

## Review refinement — 29 October 2026

The latest user feedback supersedes the committee preview's opening materials, fixed background grid and footer timing. Keep this work on `review/committee-2026-10-29`; the original main branch and `checkpoint-2026-10-29` stay unchanged.

Opening FST and UCA/CNRS groups use the existing LiquidGlass material. The FST flex group can receive a second supplied logo later; do not invent it. A disabled, bilingually labelled future dark-mode switch sits beside FR/EN; no dark theme is implemented. The formal school title uses poster-derived blue with key scientific phrases emphasised. Preserve the exact “Découvrir & Candidater” label. Its thin light rim rotates and its arrow moves periodically while idle/visible; both stop for reduced motion and during playback/return. The actual intro/return players and white gate are unchanged.

The reading grid is now document-anchored and follows native scroll. Its outer rails match the 1280px content/nav bounds and responsive gutters; shared 24-unit desktop/tablet and 8-unit phone columns organise the major content groups. The grid uses one SVG pattern and 32 recycled pointer cells, avoiding thousands of document-height DOM nodes or continuous scroll rendering. Native programme/FAQ summaries and bodies have opaque light surfaces; no glass refraction exposes the moving grid behind these controls. Their interruptible native disclosure motion is preserved.

The optional `banner=photo` image uses the same cover/reveal/retract timing as the text, with a short opacity reveal for reduced motion. It waits for image decode and observes visibility; the image and its heading retain their existing crop and geometry.

The supplied footer's 2px pixel setting, mist 0.8 and drift 1 are restored. The ridge reveal starts when the actual mountain scene enters view, independently of the earlier footer copy reveal. Keep its SMARTT palette, native links, pointer parting, phone tap gust, hidden/offscreen suspension and static reduced-motion rendition. The canvas has a 180k-pixel budget, up to 45fps during reveal/interaction and 24fps for quiet drifting mist. The newly supplied exact source is archived in `assets/references/ridgeline-footer-animation-reference.txt`.

## Footer interaction correction — 29 October 2026

The user's repeated exact footer prompt restores its missing interactive cues. Enable the crest readout and the supplied Glacier demo's seven ridges. Label procedural elevation values “Relief illustré” / “Illustrated terrain”; they are not measurements of the Atlas. Mouse/pen movement clears mist and tilts ridges; clicking makes a gust. Touch activates the same point/marker, holds it briefly after release, and produces a gust on a short tap. Do not prevent native vertical scrolling or pinch zoom. The scene is keyboard-focusable: arrows explore, Enter/Space make a gust, Escape/blur clears the point. Add a quiet bilingual interaction hint.

Reduced motion disables ambient drift, entrance travel and parallax, but must not disable user interaction: point clearing, readout and a discrete gust response draw on input and then stop. Keep hidden/offscreen suspension, bounded canvas resolution, marker edge clamping, native footer links and the cinematic return. This supersedes earlier instructions to disable the altimeter or render an entirely noninteractive reduced-motion footer. The latest pasted prompt is byte-identical to `assets/references/ridgeline-footer-reference.txt` (SHA256 2c98a5e3dfafdf03111e509c8a2d206308a5c194b24c7d622e6fb696148ab845).

## Footer presentation — 29 October 2026

Remove the dated copyright/venue line and visible interaction instructions above the mountains. Preserve the brand, actual navigation and interactive crest marker. With the auxiliary bar absent, use two footer rows and no negative scene overlap. Remove the extra copyright-clearance clamp that flattened the ridge tops. Footer SMARTT-27 matches the navbar's 0.65s ScrambleText hover/focus animation, with fixed text bounds, hidden-page cleanup and unchanged cinematic click action.

## Night theme — 29 October 2026

The user authorised a complete dark theme using the supplied night artwork/video and then explicitly chose native 1080p for now because Higgsfield upscaling is unavailable through the connected tools. Do not claim AI enhancement. Preserve checkpoint-before-dark-mode-2026-10-29 at bf9eae5dd1fe95c0e682969998e164078de75600 and the original main checkpoint; continue on the review branch.

The formerly disabled theme control is now a shared working switch in the opening and reading navbar. ?theme=dark|light overrides saved preference; fresh visitors see light mode. Retain theme through language and cinematic return. Resolve it before paint and decode the alternate idle frame before switching. Only the selected sequence downloads.

Night media: /images/menara-night/, 143 native1920x1080 frames, desktopq93/mobileq90, matching first-frame plate and skyline mask, 2.4-second60fps return, supplied artwork as upper-sky filler. Derive frame bounds from the selected manifest; day remains144frames. Retain four fetch/two decode workers,8/6decoded-frame bounds and20MiB compressed cache. Exact white precedes content; in dark mode the white veil recedes650ms to navy. No frame blending or synthetic detail.

Dark surfaces use navy, moonlit blue and lavender with actual dark glass calibration, opaque disclosures, readable text/grid/photo treatments, authentic logos on light plates and matching interactive footer. Maintain both switches at320px+. See docs/night-video-assets.md and DESIGN.md.

## Opening and application refinement — 30 October 2026

The top-left glass banner now contains the FST logo only. Remove the former school/edition text; keep its flex logo group ready for the authentic lab logo when supplied, without invented artwork or a visible placeholder. The five user-supplied white PNGs live in public/images/organizations and replace day marks in dark mode throughout the opening and institutional footer; no added light plates. See docs/organization-logo-variants.md. Never rely on dist as source storage.

The night upper-sky extension is solid #020927. Do not repeat the artwork or stars above the native video. The native frame and small sky join remain unchanged.

Theme switching preserves the hero/control DOM and pauses entry/ambient motion during preparation. Decode the alternate idle plate, skyline mask and marks before changing; retain the current theme if essentials fail or time out. Use a 620ms snapshot dissolve with live switch controls, 180ms for reduced motion. Older browsers use a bounded twilight curtain. This intentional theme transition is separate from, and must not change, the native entry/return frame handoff. Reset canvas readiness when changing media so a cleared opaque canvas never replaces the decoded plate.

The supplied GlowingShadow reference adds a palette-matched rotating rim and outer glow to Découvrir & Candidater. Preserve its real native button, periodic arrow and hidden/playback/reduced-motion suspension. The final Google Form action is a conspicuous pale filled glass pill with navy label and blue arrow disc, minimum64px high; preserve the existing URL, translation and text reveal.

## Performance and institutional links — 30 October 2026

The user explicitly requires the accepted appearance, content and motion to remain unchanged during optimisation. Serve the four full WOFF2 font files; their original OTF/TTF files are preserved in assets/fonts and scripts/compress-fonts.py verifies all rendering tables after lossless repacking. Do not subset glyphs or alter metrics. Native media frames, resolution, encoding, entry/return timing and canvas budgets remain unchanged.

The footer reuses layer work buffers, with identical pixel output, and accepts only the SMARTT palette supplied by its caller. Unused demo palettes, social icons, credit/copyright/interaction-hint branches and their dead CSS have been removed; keep the actual brand, navigation and interactive terrain. Retired artwork exports and the historical capture script live outside public/active scripts, with their provenance intact. TypeScript now rejects unused locals and parameters. See docs/archive/performance-2026-10-30.md for measured scope and limitations.

All eight institutional logo placements link to their verified official sites through OrganizationLink, including theme variants. Preserve native accessible links, bilingual new-tab notices and existing image geometry. SMARTT brand marks retain their cinematic return action. Continue using the review branch; the pre-optimisation version is preserved at checkpoint-before-performance-2026-10-30.

## L3G, committee and matched entry pacing — 30 October 2026

The user supplied authentic light/white L3G marks and the full organising roster. L3G now sits beside FST in the opening capsule and joins FST/UCA in the institutional footer; all ten logo placements link to official destinations. Use the lossless WebP delivery variants and retain unmodified PNG sources in assets/references/organizations. Preserve transparent proportions and both controls at 320px.

Publish all 12 professors/researchers and eight L3G doctoral researchers in the supplied order, normalising capitalisation only. French and English labels/affiliations have parity. The user confirmed coordination is covered by the organising committee: omit the separate Coordination section and pending notice in both languages. Do not infer roles or reorder names.

Both entry modes retain the 4.8-second active-progress target. Match daylight camera/door phases to the accepted night footage with the monotone mapping in src/lib/menara-timing.ts, used by button and wheel/touch/keyboard entry. Keep native-frame rendering, actual presentation gating and the maximum three-native-frame autoplay advance. Night timing, the first 20% framing, endpoints, exact-white handoff and native 2.4-second return are unchanged. See docs/archive/menara-pacing-2026-10-30.md for measured landmarks and checks. Continue preview-only on the existing review branch.

## Final handoff — 30 October 2026

The user approved the final version, requested it on GitHub for haytamelyo to deploy, and requested removal of all SMARTT Vercel deployments. This supersedes the earlier review-only/no-main restriction. Keep all checkpoint tags; fast-forward main to the accepted review plus documentation, preserve a handoff-2026-10-30 tag, and do not publish a new deployment. The old Vercel Git connection is disconnected to prevent automatic builds. See docs/handoff.md. The separate Coordination section is removed in both languages.

## Content and opening update — 3 November 2026

The user authorised updates on main and a GitHub push, followed by local preview only. Keep handoff-2026-10-30 unchanged; no Vercel deployment is requested. Live SMARTT-27/MARRAKESH lettering is now in front of the mountains, with the bilingual thematic-school label and supporting copy below. This supersedes the earlier title skyline mask. Keep the existing native entry/return timings and white handoff. Add Météo-France/CNES to the opening partner group; L3G remains beside FST but is omitted from the institutional footer.

Use the supplied four-paragraph context and objectives in French with equivalent English, the headings Au programme/Programme and Intervenants/Speakers. Every January date includes 2027. The new application deadline is 15 December 2026 everywhere, including metadata/no-script content; the external form still needs organiser verification. The Comité/Committee navigation links directly to #comite with the existing scroll/selection animation. Add Anas CHARBAOUI with FST/UCA Marrakech affiliation (13 faculty, eight doctoral researchers). Preserve other names and pending facts.

## Latest readability and navbar refinement

The user now requests justified section paragraphs and a far-left SMARTT-27 navbar logo. These override the earlier centered-logo layout. Keep the brand first in DOM/keyboard order, followed by section links (the menu on compact widths), switches and application action. Preserve the scramble, cinematic return and sliding active selection. Justify body paragraphs with a natural final line and keep that alignment through text-wipe splitting/restoration. Opening copy uses a centered final line. Behind the opening text, use a softly blurred white strip at 20% alpha in light mode and #020927 at 20% alpha in dark mode; it must follow the identity's entry/return visibility and never intercept pointer input.

## Closed applications, access and delivery update — 25 December 2026

The user confirmed that applications are closed and approved the following, which supersedes earlier conflicting instructions:

- Every application action states closure; no form link remains. The entry label is « Découvrir l’école » / “Discover the school”.
- Participants attend 4–6 January; 7 January is for speakers only. Practical information is marked as being prepared.
- The speaker list contains exactly the people named in the programme (`src/content/programme.ts`). On 28 December 2026 Mohamed Elmehdi Saidi replaced the Tensift basin agency on Monday at 14:30.
- The supplied booklet is `public/booklet/smartt-27-booklet.pdf`; its page previews are `public/images/booklet/page-N(.webp|-large.webp)`. Replace both when a new version arrives.
- Section links (`#programme`, …) bypass the intro, and a visible “Passer l’intro” / “Skip intro” button accompanies the keyboard skip.
- Below 761px, reading paragraphs are left-aligned; wider layouts stay justified.
- Entry frames are WebP q76 desktop / q68 mobile at native 1920 × 1080 (frame 000 untouched); the satellite film is CRF28. Use `scripts/compress-delivery-media.py` with the original exports.
- Indexing is allowed. Canonical, sharing and Event metadata use https://www.smartt.website/. `npm run programme:files` regenerates the PDF, calendar, static programme pages and sharing image: run it after any programme change.
- LinkedIn: https://www.linkedin.com/showcase/nivatlas/
- Committee order: Boudhar, Hanich, Karbou, Nadia Rhoujjati, Haytam El Youssfi, then the other members in their previous order.
- L3G Laboratory (Cadi Ayyad University) is shown again as a partner throughout the site (requested 1 January 2027; supersedes the 27 December 2026 removal): opening capsule, school text, footer partners, programme logos and doctoral researchers’ affiliation.
- “Visit Marrakech” (`#discover`, after `#candidature`, just before the partners and footer, 1 January 2027): a tourist invitation built around what Marrakech brings together (old city, new city, nature, mountains, desert, ocean). Places, texts, coordinates and credits come from the organisers’ kit and live in `src/content/places.ts`. Backgrounds: an OpenStreetMap plan rendered by EOX (default) and EOxCloudless 2016 (CC BY 4.0, the only EOX year under that licence). Keep the short “© OpenStreetMap · EOX” notice in the corner of the plan (the long line was removed at the organisers’ request), the exact EOxCloudless text under the satellite view, and the photo credit line in every place card (the separate credits block was removed at the organisers’ request, the licences still require the line); never use Google tiles, NDVI or NDSI. Image bounds are in `src/lib/map-camera.ts`; change them only together with the files. Terracotta #B4502B marks the active place only.
