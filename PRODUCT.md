# SMARTT website product record

<!-- impeccable:product-schema 1 -->

Latest update, 3 November 2026: foreground opening identity and thematic-school label; Météo-France/CNES opening logos; the supplied context/objectives in both languages; a 15 December 2026 application deadline; January dates with 2027; direct Committee navigation; 21 committee members including Anas CHARBAOUI; L3G retained in the opening only. The accepted 30 October version remains tagged, and the new revision is pushed to main for local review.

Previous update, 30 October 2026: the authentic L3G colour/white logos are now present beside FST and in the institutional footer. All 20 supplied organising-committee members are published with bilingual group labels/affiliations. The user confirmed that coordination is covered by this committee, so the separate Coordination section is omitted. Daylight entry camera/door phases now align with the accepted night sequence on the shared 4.8-second clock. Native image quality, white handoff and 2.4-second return are preserved. The user approved this final version for handoff on `main`, preserved at `handoff-2026-10-30`; see `docs/handoff.md`.

Updated 28 October 2026 with the approved opening utility row, smaller navbar, wordmark feedback and supplied glass material, retaining the native-detail exports, faster return and reading-text animation. This record describes the current product; the visual system is in `DESIGN.md` and the homepage contract is in `docs/homepage-surface.md`.

The latest refinement aligns the navbar to the content rails (1280px maximum, responsive 56/40/20px gutters) and balances its outer controls with 6px desktop/tablet and 5px phone clearance. Native programme/FAQ disclosures now animate their content height and support interruption. The application band uses the user-supplied satellite clip as a locally encoded, silent forward–reverse loop, with 40% blue tint plus contrast shading, lazy loading, offscreen/hidden pausing and automatic playback for every motion preference, without playback controls. See `docs/application-video.md`. This supersedes the earlier independent 1080px/624px navbar width limits and the unimplemented Flow background plan.

## Platform

web

## Stack

- React 19, TypeScript, Vite 8 and Tailwind v4, with shadcn-compatible `src/components/ui` paths and `@/` imports.
- GSAP 3.15.0 drives introductory progress and ScrambleText; the canvas frame player renders the user-supplied video sequence. SplitText, `@gsap/react` and IntersectionObserver support lazy content-text enhancement. Lucide supplies interface icons. Resolved dependencies are pinned in `package-lock.json`.
- Frontend-only single-page event site. No Express, Railway, Supabase, database or submission backend is implemented or required by the approved scope.
- The former Vercel review site under Hatim (`hatim17`) is offline: all 12 deployments were removed and the Git connection disconnected at the user's request on 30 October 2026. Project configuration/domain assignments remain available for the handoff to `haytamelyo`. Keep `noindex, nofollow` until launch content is approved. See `docs/handoff.md` for current instructions and `docs/deployment.md` for historical hosting details.

## Users

Second-year Master's and engineering students, doctoral students, researchers and resource managers evaluating the thematic school. They need scientific content, audience and preparation guidance, practical information and an honest route to application details. French is primary; English visitors receive the equivalent content and controls.

## Product Purpose

Present SMARTT 2027, the thematic school on observing water from space, and help visitors evaluate participation. The Menara–Atlas experience establishes place and identity; readable scientific and practical content supports the decision. The application section explains preparation and the 15 December 2026 deadline, then links to the organiser's public Google Form.

## Positioning

The source materials connect satellite remote sensing, the water cycle, water resources and environmental systems. Marrakech, the Menara pavilion, snowy Atlas, water reflection and satellite observation establish the event's distinctive setting. Menara is the artwork subject; it is not evidence of the school's venue.

## Operating Context

- Canonical working root: `E:/CODING PROJECTS/SMARTT website`. Code, owned exports, documentation and commits belong in this root; there is no nested website preview directory.
- Canonical private repository: [Hbechri/SMARTT-website](https://github.com/Hbechri/SMARTT-website).
- The user authorised full local implementation and the 27 October 2026 refinement: a clean animated landscape, the gated approach → lower-door opening → white-light sequence, and a smaller unified centered glass header revealed after entry.
- The user then supplied `Door_opens_with_white_light_9b67ae4b_1080p.mp4` and authorised a faster, smoother intro and SMARTT/MARRAKESH scramble within the same visual system.
- The user-pinned poster, landscape and refined header settle the visual direction. The approved header has seven equal desktop tracks and a 50px Six Caps mark in one shared glass capsule. The 28 October refinement adds the selected “École thématique / 2027” opening label opposite a language switch and the supplied Tahoe glass material, without replacing the identity.
- The user authorised the 28 October content update: 4–7 January 2027, FSTG Marrakech at Cadi Ayyad University, in person; application deadline 15 December 2026; and the supplied Google Form's verified public respondent URL. Room, fees, support and public contact remain pending. `docs/content-follow-up.md` records remaining organiser questions and the form's stale deadline.
- The source-backed programme and speaker topics remain visibly provisional. Institutional relationship wording requires organiser confirmation before public launch.
- The page retains `noindex, nofollow` while publication facts are unresolved. Client-side language changes update document language, title and description; this is not server-rendered localisation.

## Capabilities and Constraints

### Implemented

- Forward button playback uses a 4.8-second active-progress clock, waits for each requested frame to paint and advances by at most three native frames per step. Slow decoding can extend elapsed time instead of skipping ahead. Button intent immediately pauses title, satellite and water ambient motion, including while preparing the decode runway. Manual wheel/touch/keyboard following retains the 0.4-second GSAP response; native reverse playback remains 2.4 seconds.

- Scroll entry holds the reading arrival position through the navbar descent (900ms minimum, 180ms quiet, 2-second maximum), preventing gesture momentum from moving the heading under the navbar. The school top padding is at least 110px with safe-area clearance. Section focus has no outline; interactive keyboard focus remains visible.
- Navbar SMARTT and footer home links return through a 280ms white cover, then play the native 1920 × 1080 return.mp4 at 60fps for 2.4 seconds. Presented video frames drive framing through requestVideoFrameCallback, mapping media time over duration minus 1/60 second so the final native frame reaches exact opening progress. Prepare canvas frame zero beneath the opaque video; after video completion and canvas readiness, transfer the same crop without an image crossfade, flash or geometry jump. If native playback fails, use the bounded canvas return with a 2.4-second active-progress target, a maximum three-native-frame step and painted-frame pacing. Hide content/navigation during return, retain language, restore ambient motion and usable entry controls/focus, and keep recovery and keyboard skip. The landing title remains raised by 10–20px depending on viewport height; the water reflection fades in over 240ms.

- Full responsive event website with school introduction and event facts, four scientific themes, a four-day preliminary agenda, practical workshops, 14 provisional speaker entries, practical FAQ disclosures and a public application link. The four original institutional logos are joined by an official CNRS mark.
- A compact fixed header appears after entry: one glass capsule, seven equal desktop tracks, a 56px desktop/tablet minimum height and centered 50px SMARTT wordmark without a separate panel (54px shell/48px mark on phones). It retains the tactile FR/EN switch. Below 1000px, three equal tracks hold menu, mark and switch; the menu includes all sections and the application route. The hidden header is inert until exact white has painted; its entrance uses a 100ms delay and 750ms downward transition, with a 450ms opacity transition. Hover or keyboard focus triggers a one-shot 0.65-second scramble of SMARTT without moving the link or delaying its return action.
- The opening shows the responsive first frame of the supplied landscape video, live Six Caps MARRAKESH/SMARTT identity, independent drifting satellite, a contextual entry button and automatic ambient motion. Font-ready lettering begins scrambling after 1.1 seconds, uses 1.15-second transitions and 2.3-second readable holds, and keeps the approved vertical #4960A0 to #D9CEEC gradient behind a pixel-derived native ridge mask. Pause freezes and resumes the existing cycle. Subtle water displacement samples that same first video frame and stays below source row 520/720. The original artwork only fills the upper sky gap. There is no opening tagline, application chip or navbar. The opening balances a quiet two-line “École thématique / 2027” label at the top left with the shared FR/EN switch at the top right. English reads “Thematic school / 2027”. Safe-area-aware insets and responsive text preserve the artwork on phones and tablets. This utility row becomes hidden and inert during progression and reverse playback, returning only with the landing scene. Language changes update copy and metadata without restarting or rebuilding the player.
- The one-viewport intro temporarily locks page scrolling. Wheel, single-touch swipe and keyboard input scrub the supplied video frames forward or backward with a 0.4-second `power3.out` response; the button autoplays the same progression with a 4.8-second active-progress target from the beginning, or the proportional remaining progress; slower decoding can extend elapsed time. It approaches the lower central ground-floor doorway, shows the supplied door opening and ends on the source's near-white plateau. The final source frame must render before a 0.28-second overlay reaches exact white and releases content and the header; the intro is removed and native document scrolling resumes. The idle plate and ready canvas show the same first frame, on the same opaque plane with identical cover/crop. There is no source-image dissolve or doubled landscape. Their shared initial 18%-height downward framing settles smoothly during the first 20% of progress.
- The intro starts with SMARTT/MARRAKESH scrambling, satellite drift and reflection motion enabled, including on reduced-motion browsers, as explicitly requested. Scroll, swipe or keyboard scrubs the video immediately; « Entrer dans l’école » / “Enter the school” plays the same sequence. No enable step or stored consent is required. Keep hidden-page suspension and the keyboard skip; ambient motion runs automatically without playback controls. The OS setting is unchanged. The explicitly requested navbar entrance and reading-text block wipes also run by default for every system motion preference; ordinary hover, switch and disclosure transitions retain their reduced-motion fallbacks. The actual final source frame precedes a 0.28-second exact-white overlay. Wait for white to paint before mounting content or revealing navigation. Keyboard skip and failed-asset recovery use that same white handoff without requiring video completion. Failed assets retain translated recovery. Native anchors and requested section hashes receive focus after entry.
- The sequence retains all 144 native frames of the six-second, 24fps supplied video. Desktop WebPs retain native 1920 × 1080 at q90 and total 14,370,336 bytes; below 768px the same-resolution q85 variant totals 11,307,140 bytes. The renderer prepares the first adjacent pair initially, then uses four download workers and two decode workers after interaction. Its LRU cache is capped at 8 desktop or 6 mobile bitmaps. Each paint uses the nearest native frame without adjacent-frame alpha blending, avoiding doubled edges during the camera approach. The last completed frame remains visible while a requested frame loads. Automatic forward playback presents the 144 native images with a 4.8-second active-progress target, nominally 30 frames per second; decoding waits can extend elapsed time. Button playback prepares a decoded runway. Requests time out after 15 seconds and decoded resources are released at unmount; a shared compressed-Blob cache remains bounded at 20MiB between entry and return. Canvas backing resolution follows DPR up to 2 within native source dimensions. Camera framing follows actual presented frames.
- The selected line-block wipes cover reading text throughout the school, programme, workshops, speakers, practical details, application area and footer. Targets are visually prepared before paint, then lazily split near the viewport after font readiness (with a 1.5-second loading fallback). Each line is covered over 0.48 seconds, revealed while covered, held for 0.025 seconds and uncovered over 0.48 seconds; the initial delay is 0.16 seconds and staggering is capped. There is no global content fade. Native markup and names remain accessible, focused controls become readable immediately, completed splits revert, and language/reflow/unmount cleanup prevents duplicate wrappers.
- The supplied Tahoe component supplies actual edge refraction in Chromium and a frosted fallback in WebKit/Firefox. Its generated lens/rim and pointer glow sit behind the real text. Interactive press/release springs settle and stop; hosts, hit targets and text do not transform. Maps and caches are bounded, with resize/unmount cleanup. Reduced motion, reduced transparency, forced colours and unsupported effects have explicit fallbacks. The shared material covers navigation, the language switch, scene controls, application/menu actions and native FAQ summary controls; ordinary reading text links retain their existing appearance.
- English by default (organiser’s decision, 28 December 2026) and French at `/?lang=fr`. The switch preserves the current section/hash and updates all interface copy, document language, title and description. Stable section IDs and native anchors support both versions.
- Native practical disclosures, translated menu labels, visible focus, Escape focus return, reduced-transparency treatments and forced-colors fallbacks.
- Navbar application actions reach `#candidature`, which explains preparation and the deadline. Its final action opens the verified public Google Form in the same tab. The no-script notice also supplies that public link. There is no local form, database or submission handling.

### Deliberate limits

- Applications are handled externally by the organiser's Google Form. No contact address, checkout, registration database or ticket model is invented.
- Event dates, faculty venue, deadline and public form URL are source-backed. Room/arrival directions, contact, costs, accommodation/support, selection notification and final talk assignments remain unresolved. All programme details and speaker participation remain explicitly provisional.
- Source material states a deadline of 15 November 2026. It is not the event date, its time/time zone are unknown and it is not presented as a confirmed live deadline or countdown.
- The original 2752 × 1536 artwork is preserved, but it is not pixel-identical to the supplied video. The visible idle plate therefore uses video frame 0 for exact source continuity; original artwork supplies only the upper sky gap. A shared framing offset retains the intended landmark composition before settling into the clip's camera view. Video playback is bounded by the supplied 1920 × 1080 source and the compressed desktop/mobile exports; it does not enlarge the historical doorway crop.
- The supplied video's container encoder metadata says `Google`; this does not establish its generation tool or model. Earlier Higgsfield retries returned no job or output and remain historical evidence, not a current dependency or blocker.
- The full React experience requires JavaScript. A short no-script event notice is available; the full programme is not statically rendered in the HTML.
- Local checks and finish review support the current local build; `docs/qa.md` owns browser/profile results. Emulated browser/device coverage does not certify physical devices, public hosting, field Core Web Vitals, screen-reader combinations or real-device frame rates.

## Brand Commitments

- Name: SMARTT 2027. French source tagline: « Observer l’eau depuis l’espace ».
- Preserve the recognizable Menara, snowy Atlas, illustrated atmosphere, water reflection and satellite observation theme.
- Six Caps Regular (400) is fixed for SMARTT and MARRAKESH; MiSans Latin carries supporting text, navigation, headings and reading. Preserve the actual web-face mapping Regular 400 / Medium 500 / Semibold 600 and disable font synthesis.
- Preserve poster blue, ink, sky, mist and white, with the approved #4960A0 → #D9CEEC gradient for the opening identity. Artwork-derived terracotta and vegetation remain faithful to the source.
- Keep institutional logos proportional, legible and in their original colours. Do not generate replacement marks.
- Preserve original desktop PSDs and the synced ChatGPT project's reference files. The synced `sources/` directory is read-only.

## Evidence on Hand

- Supplied poster and information flyer are preserved in `assets/references/poster-smartt-v4.png` and `assets/references/poster-smartt-2.png`.
- Supplied landing and header compositions are preserved in `assets/references/landingpage-smartt.png` and `assets/references/header.png`.
- Original PSDs remain on the desktop: `landingpage smartt.psd` (2752 × 1536, 6 layers) and `poster smartt v4.psd` (2480 × 3508, 25 layers). Native PhotoCraft extraction read them without overwriting them.
- The doorway annotation identifies the lower central ground-floor door. The orange mark is an annotation and is not reproduced.
- The original artwork rasters retain their provenance. All 288 video-derived WebPs (144 per variant) have adjacent JSON sidecars with source and output hashes. The 1920 × 1080 `public/images/menara-video/sky-mask.png` is derived from frame 0 native pixels by `scripts/extract-video-sky-mask.py`, with a neighboring provenance sidecar; it clips the title without adding a second mountain image. Native artwork layers/crops are detailed in `docs/asset-provenance.md`; video exports and the retained original at `assets/motion/menara-door-source.mp4` are detailed in `docs/video-asset-provenance.md`. Intermediate artwork exports and inspection crops remain outside the served directory in `assets/extraction/`.
- Four original logo extracts identify FST Marrakech, Université Cadi Ayyad, Météo-France and CNES. Source identity is preserved; final organisation/collaboration wording still needs confirmation for publication.
- Real font files and notices ship in `public/fonts/`. Third-party adaptation/source records are in `docs/navbar-component.md` and `THIRD-PARTY-NOTICES.md`.
- `docs/motion-production.md` records the current player and lower-door handoff. `docs/video-asset-provenance.md` records the current source, extraction, variants and hashes. `docs/frame-sequence-provenance.md` records the retired artwork capture source; `docs/archive/higgsfield-attempt-2026-10-27.md` preserves the exact historical rejected generation retry.
- `docs/qa.md` records current build, formatting, interaction and preference checks. `docs/archive/finish-review.md` records the local visual disposition within the supplied artwork's resolution and declared scope; those records do not establish public hosting or real-device performance.

## Product Principles

1. Let the science, place and supplied artwork establish the identity.
2. Keep an accessible skip route through the intro, then make scientific content and participation information easy to navigate.
3. Preserve factual uncertainty and visible provisional status.
4. Extend one implemented system instead of inventing a replacement brand.
5. Give mobile, keyboard and motion-sensitive visitors the same information and destinations.

## Reading navigation refinement — 28 October 2026

The mobile menu opens as a top drawer over 480ms with a decelerating curve and closes over 280ms. It stays mounted for exit continuity, becomes inert immediately on close, and restores menu-button focus on Escape. Closing also occurs on outside pointer input or switching to desktop width. Its optical surface is clipped separately from a scrollable inner list: normal phone/tablet layouts have no overflow or visible bars; short landscape screens retain touch/keyboard access to the last action. Reduced-motion browsers use a smaller 6px displacement while retaining the user-requested drawer reveal.

All same-page reading links share one interruptible 480–1050ms cubic eased scroll, including menu, editorial, application and footer routes. Links remain native anchors with normal modified-click behavior and history entries. Destination headings stop 32px below the stable header edge; L’école returns to the original school top. Wheel, touch, scroll keys, another pointer action, hiding the page or leaving reading mode cancels the journey without preventing native scrolling. Back/Forward resolves current content after any language remount. SMARTT/home links retain the separate cinematic return.

Active navigation is computed from ordered live heading positions at a line 48px below the header, in either scroll direction. The hidden landscape heading is excluded; application actions expose their active state too. A single animation-frame callback batches scroll observations and only changed sections update React state. The persistent content wrapper is observed for layout changes. Animated text wrappers inside links and summaries cannot intercept pointer hits, preserving clicks when focus restores the original text.

The explicitly requested drawer and section journeys remain animated under reduced-motion settings; ordinary hover/switch effects retain their existing fallbacks. No event copy, artwork, fonts, frame assets or application placeholders changed.

## Shared navigation feedback — 28 October 2026

The user's latest request replaces per-link highlight appearances with one persistent selection surface in each navigation: it follows the current section horizontally in the desktop bar and vertically in the mobile list, together with its blue lamp. A 440ms power3.out tween starts from the current painted position, including during rapid retargeting. Layout offsets avoid entrance-transform errors; resize snaps geometry into alignment without a sweeping animation. The surface remains behind text, ignores pointer input and preserves native aria-current links. Application actions retain their blue treatment and own lamp.

The shared FR/EN thumb slides 36px over 420ms with cubic-bezier(0.4,0,0.2,1), or 360ms under reduced motion. This explicitly requested control animation overrides the earlier rule that disabled switch motion; the OS preference itself remains unchanged. The same switch is used in the opening scene and reading navbar. No copy, routes, frame assets or cinematic timings change.

## Committee revision — 29 October 2026

The user approved implementation of committee feedback on `review/committee-2026-10-29`. This section supersedes conflicting earlier opening/content/footer descriptions. Preserve `checkpoint-2026-10-29` at `43bccc7054fb3fb86e0cf0aba2a64bedbe02eadf`; do not move the tag, merge to `main`, or update the live site until the revised composition is selected.

Use SMARTT-27 consistently. The opening now includes the formal school title, dates/venue, FST masthead and UCA/CNRS logos; keep the Menara animation and hide this information during playback. The professor's exact entry label is “Découvrir & Candidater” / “Discover & Apply”. A photographic band behind only the school headline is an optional review treatment enabled by `?banner=photo`, not the default and not an intro replacement. Preserve the option through language and return navigation.

Free participation and five supplied speaker topics are confirmed; accommodation/support, committee/coordination names and final session assignments remain pending. Use the verified faculty-address map query, not Menara or unverified entrance coordinates. Retain institutional logos and the L3G text affiliation until an authentic logo is provided. The user supplied the InteractiveGrid and Ridgeline Dither Footer: use their behaviour with SMARTT colours/fonts, bounded rendering, native navigation, responsive layouts and hidden/offscreen suspension. Keep the footer's own reveal outside the reading-text wipe. See `docs/archive/committee-review-2026-10-29.md` for scope, provenance and remaining inputs.

## Review follow-up — 29 October 2026

The review branch now includes glass opening logo groups, a clearly unavailable future theme switch, blue formal title emphasis and an animated entry-button rim/arrow. No dark mode or new institutional identity is claimed. Reading background scrolls with the document and shares content-column rails; native disclosures are opaque. The optional photograph receives a coordinated wipe; the footer's original source motion is restored and triggered by actual scene visibility. Original public main/checkpoint are preserved.

## Dark-mode refinement — 29 October 2026

Added a persistent, bilingual light/dark control in the opening and reading navbar, night Menara sequence/return and a complete navy reading/footer theme. Explicit query theme takes precedence over saved preference; no preference means the approved light experience. User chose native1080p for now after Higgsfield enhancement-tool unavailability was explained. No AI enhancement is claimed. Existing light review preserved by checkpoint-before-dark-mode-2026-10-29 at bf9eae5.
