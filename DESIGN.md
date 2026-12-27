---
name: SMARTT 2027
description: Native Menara and Atlas artwork, gradient Six Caps identity, a gated white-light entrance and compact unified glass navigation.
colors:
  primary: "#5166A6"
  foreground: "#161F38"
  background: "#FFFFFF"
  muted: "#F8F8FC"
  muted-foreground: "#516078"
  border: "#D9D7F0"
  sky: "#AFC4F0"
  night-sky: "#020927"
  application-action-face: "#F4F5FB"
  application-action-face-dark: "#E8ECF8"
  glass-fill: "rgb(248 248 252 / 8%)"
  glass-regular-fill: "rgb(255 255 255 / 34%)"
  glass-edge: "rgb(255 255 255 / 70%)"
  nav-hover: "rgb(255 255 255 / 35%)"
  nav-selection: "rgb(255 255 255 / 65%)"
  switch-well: "rgb(255 255 255 / 34%)"
  switch-label: "#45506D"
  switch-label-selected: "#263E7A"
  switch-thumb-end: "#EDF1FD"
  scene-control-glass: "rgb(255 255 255 / 34%)"
  scene-control-hover: "rgb(255 255 255 / 30%)"
  identity-gradient-start: "#4960A0"
  identity-gradient-end: "#D9CEEC"
  menu-glass: "rgb(255 255 255 / 34%)"
typography:
  display:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "clamp(150px, 25vw, 365px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
  display-tablet:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "27vw"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
  display-mobile:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "39vw"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
  wordmark:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "50px"
    fontWeight: 400
    lineHeight: 0.85
    letterSpacing: "0.01em"
  wordmark-mobile:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "48px"
    fontWeight: 400
    lineHeight: 0.85
    letterSpacing: "0.01em"
  opening-label:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.35
  opening-label-mobile:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.35
  opening-year:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.35
  footer-wordmark:
    fontFamily: '"Six Caps", sans-serif'
    fontSize: "clamp(80px, 8.5vw, 128px)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "0"
  headline:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(38px, 4.6vw, 68px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  school-headline:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(42px, 6.4vw, 88px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline-mobile:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(34px, 8.7vw, 54px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  application-headline:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(36px, 4.2vw, 60px)"
    fontWeight: 500
    lineHeight: 1.13
    letterSpacing: "-0.035em"
  title:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(23px, 2.3vw, 31px)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  introduction:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "clamp(20px, 2vw, 27px)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.65
  body-mobile:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  programme-body:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  supporting:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.65
  navigation:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "13px"
    fontWeight: 500
  text-link:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "15px"
    fontWeight: 500
  switch-label:
    fontFamily: '"MiSans Latin", sans-serif'
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1
rounded:
  glass-shell: "999px"
  navigation-link: "24px"
  primary-action: "24px"
  mobile-primary-action: "25px"
  switch: "23px"
  mobile-menu: "26px"
  practical-disclosure: "16px"
  workshops: "14px"
  workshops-mobile: "12px"
  skip-link: "8px"
  lamp: "4px"
  circle: "50%"
spacing:
  switch-inset: "4px"
  header-shell-block: "6px"
  header-shell-inline: "6px"
  navigation-link-inline: "8px"
  primary-action-inline: "12px"
  touch-target: "44px"
  content-gutter: "56px"
  content-gutter-tablet: "40px"
  content-gutter-mobile: "20px"
  content-gap-mobile: "32px"
  content-gap: "44px"
  content-gap-wide: "80px"
  section-block: "clamp(88px, 10vw, 156px)"
  section-block-mobile: "78px"
  application-block: "clamp(76px, 8vw, 112px)"
components:
  navigation:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.glass-shell}"
    padding: "6px"
    height: "56px"
  navigation-link:
    textColor: "{colors.foreground}"
    typography: "{typography.navigation}"
    rounded: "{rounded.navigation-link}"
    padding: "0 8px"
  navigation-link-active:
    backgroundColor: "{colors.nav-selection}"
    textColor: "{colors.primary}"
    rounded: "{rounded.navigation-link}"
  navigation-link-hover:
    backgroundColor: "{colors.nav-hover}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.background}"
    rounded: "{rounded.primary-action}"
    padding: "0 12px"
    height: "44px"
    width: "min(100%, 116px)"
  scene-entry:
    backgroundColor: "{colors.scene-control-glass}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.primary-action}"
    width: "max-content"
    height: "48px"
    padding: "0 18px"
  scene-entry-hover:
    backgroundColor: "{colors.scene-control-hover}"
  language-switch:
    backgroundColor: "{colors.switch-well}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.switch}"
    padding: "{spacing.switch-inset}"
    width: "80px"
    height: "44px"
  practical-disclosure:
    backgroundColor: "{colors.glass-regular-fill}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.practical-disclosure}"
    padding: "12px 16px"
    minHeight: "44px"
  workshop-container:
    backgroundColor: "{colors.muted}"
    rounded: "{rounded.workshops}"
    padding: "42px 44px 46px"
  mobile-menu:
    backgroundColor: "{colors.menu-glass}"
    rounded: "{rounded.mobile-menu}"
    padding: "15px"
---

# Design System: SMARTT 2027

The 28 October content extension adds a quiet three-column facts row (stacked on phones) below the school identity, plus four native day disclosures within Programme. Reuse the existing typography, dividers and glass summary controls. Dates, venue and application deadline are real HTML; the fifth institutional mark is the original CNRS asset. The supplied satellite video now fills the application band with a 40% blue overlay and a separate reading scrim, preserving white-text contrast. It does not change the doorway intro.

## Overview

**Creative North Star: "The supplied Menara–Atlas composition"**

The visual authority is the user's Menara–Atlas artwork, landing composition and refined centered header. Preserve the recognizable pavilion, snowy ridge, vegetation, water reflection, independent satellite and tall live lettering. The approved refinement keeps the landscape clear, then introduces one compact glass navigation capsule after entry.

The opening is an illustrated arrival through the lower doorway to a true-white scientific reading surface. Glass is shared by navigation and button-like controls, including the opening language switch and native practical disclosures. The information layout retains expressive MiSans headings, editorial rows, quiet dividers and a limited pale workshop surface. Surface-specific composition and interaction are recorded in `docs/homepage-surface.md`.

**Key Characteristics:**

- Original illustrated landscape with independent HTML identity and depth.
- Gradient Six Caps lettering paired with MiSans Latin reading and controls.
- One compact glass header with a centered wordmark and recessed language switch.
- A white editorial content surface with blue emphasis and honest pending information.
- A bounded introductory sequence, then native scrolling with bilingual and preference parity.

## Colors

The frontmatter records the palette, fallback fills and control geometry. Runtime refraction and rim lighting are procedural; the glass fill tokens describe the host and frosted fallback, not a flat substitute for the optical layers. The scene-control-hover token is the pointer glow colour, not an opaque hover fill.

### Primary

SMARTT blue carries the school headline, application band, primary actions, active navigation and focus outline. Blue application actions keep white text and a blue base beneath the optical rim for contrast. The live place and event lettering uses the approved vertical blue-to-lavender identity gradient. Those endpoints belong to the opening identity, while the established reading palette remains unchanged.

### Neutral

Ink carries ordinary text and navigation. White is the light handoff, reading background and inverse text on blue. The muted pale surface groups workshops and supplies the opaque glass fallback; muted foreground carries affiliations, descriptions and provisional notes. Mist creates fine editorial dividers. Sky is the scene's background. Translucent whites and the blue-tinted switch values have component-specific roles.

**The Source Palette Rule.** Preserve the artwork's sampled hues and the approved identity gradient. Terracotta, vegetation and snow remain in the original rasters; they are not additional invented UI accents. No source tonal ramp exists, so the sidecar does not introduce a synthetic one.

## Typography

**Display Font:** Six Caps, regular, with sans-serif fallback.  
**Body and Controls Font:** MiSans Latin, with sans-serif fallback.

Six Caps is used for MARRAKESH and SMARTT only. The opening identity is live HTML between the base plate and transparent ridge, alternating between the two words. MiSans carries scientific headings, body, navigation, actions and metadata. The real files ship in `public/fonts/` with their notices.

### Hierarchy

The normative roles are in frontmatter. The place display changes at the scene's tablet and mobile boundaries. The header wordmark uses 50px on desktop/tablet and 48px below 600px; it has no separate backing panel. The footer wordmark becomes 86px below 761px. These are independent identity roles rather than a general heading font.

Information headings use MiSans Medium, with the larger blue school introduction and smaller application-band heading as deliberate variants. Mobile school headings use `clamp(38px, 9.8vw, 64px)`; mobile application headings use `clamp(32px, 8.5vw, 48px)`. Reading summaries step from the body role to the mobile body role. The lead introduction is limited to 37ch on desktop; programme summaries use 41ch, descriptive programme rows 55ch and speaker topics 32ch.

**The Real Face Rule.** Preserve the explicit `@font-face` mapping: MiSans Regular → 400, Medium → 500, Semibold → 600; Six Caps Regular → 400. The installed MiSans metadata's unusual source numbers do not change those web roles. Semibold is registered but the current information headings use Medium (500); do not relabel them as 600. Global `font-synthesis: none` forbids fake bold or condensing. Preserve French accents and English line lengths.

## Layout

The header appears only after entry and remains fixed over the reading surface. Its maximum width is 1280px, aligned with the content rails (56px gutters, 40px at widths up to 1100px, 20px at widths up to 760px) and a safe-area-aware top position of at least 20px. Seven equal desktop tracks place school, programme and speakers before SMARTT, followed by practical information, language and application. The shell has a 56px desktop/tablet minimum height and a 50px Six Caps mark. Below 1000px, three equal tracks hold menu, mark and language switch within those same content rails; the application route moves into the menu. Below 600px, the shell is 54px minimum height with a 48px mark, 20px side insets and a top position of at least 14px. All interactive targets remain at least 44px high.

The opening occupies one small viewport height. The responsive first video frame and opaque sequence canvas share one 16:9, cover/cropped, bottom-centered plane. A native video-derived sky alpha mask clips only the live identity behind the ridge; the satellite occupies its own layer. Original artwork fills only the upper sky gap. Mobile changes title size and position, satellite placement and control inset. In portrait viewports from 600px through 999px, the title uses `top: calc(45% - 0.9em)` within the landscape layer to align it with the ridge. The starting view has no tagline, application chip or navbar. The opening balances a quiet two-line “École thématique / 2027” label at the top left with the shared FR/EN switch at the top right. English reads “Thematic school / 2027”. Safe-area-aware insets and responsive text preserve the artwork on phones and tablets. This utility row becomes hidden and inert during progression and reverse playback, returning only with the landing scene. Language changes update copy and metadata without restarting or rebuilding the player. The contextual entry button is centered near the lower edge on every screen size.

During the intro, page scrolling is locked and wheel, single-touch swipe and keyboard input scrub the frame sequence. The arrow autoplays the same progression. Content is mounted and navigation becomes available only after the final white frame and handoff, or through the accessible skip route. The intro is then removed, listeners and resources are released, and ordinary document scrolling resumes. There is no extended document runway.

Reading sections and footer retain a 1280px maximum width and the frontmatter's responsive gutters. Below 1101px they narrow to 40px sides; below 761px they use 20px sides and one-column introductions. Themes are divided rows. Workshops have three desktop columns and one mobile column. Speakers use three columns, then two below 761px, then one below 371px. The footer groups five proportional logos and changes its content grid separately. The full-width blue application section contains a centered reading grid.

Native anchor fallback retains the 106px global offset and section scroll margins. Enhanced reading links align the actual heading 32px below the stable header edge, avoiding stacked offsets. Native link semantics and browser history remain available after entry. A requested section hash is honored when the content mounts. The keyboard skip link can reveal content immediately without requiring the camera sequence.

## Elevation & Depth

The shared video-frame-0 plate, native skyline alpha mask and live text establish landscape depth before entry. The supplied video's frames carry the camera, doorway and light progression. White content remains predominantly flat, separated by spacing and mist rules. Glass and tactile shadows are shared by the unified header and button-like controls; their shadow and motion vocabulary is in `.impeccable/design.json`.

The supplied Tahoe component supplies actual edge refraction in Chromium and a frosted fallback in WebKit/Firefox. Its generated lens/rim and pointer glow sit behind the real text. Interactive press/release springs settle and stop; hosts, hit targets and text do not transform. Maps and caches are bounded, with resize/unmount cleanup. Reduced motion, reduced transparency, forced colours and unsupported effects have explicit fallbacks. The shared material covers navigation, the language switch, scene controls, application/menu actions and native FAQ summary controls; ordinary reading text links retain their existing appearance. SMARTT sits directly in the same capsule. The language control retains its recessed well and a raised 36px white-to-pale-blue thumb; its pressed shadow is shallower. The entry control uses the regular material for legibility over the reflection.

**The White Handoff Rule.** The lower central ground-floor doorway opens before light fills the viewport. Preserve the supplied clip's architecture and confirm that its final near-white frame has rendered before the 0.28-second exact-white overlay releases ordinary content. The current sequence comes from the user's supplied video; its generation model is unverified.

The intro starts with SMARTT/MARRAKESH scrambling, satellite drift and reflection motion enabled, including on reduced-motion browsers, as explicitly requested. Scroll, swipe or keyboard scrubs the video immediately; « Entrer dans l’école » / “Enter the school” plays the same sequence. No enable step or stored consent is required. Keep hidden-page suspension and the keyboard skip; ambient motion runs automatically without playback controls. The OS setting is unchanged. The explicitly requested navbar entrance and reading-text block wipes also run by default for every system motion preference; ordinary hover, switch and disclosure transitions retain their reduced-motion fallbacks. The actual final source frame precedes a 0.28-second exact-white overlay. Wait for white to paint before mounting content or revealing navigation. Keyboard skip and failed-asset recovery use that same white handoff without requiring video completion. Unsupported/reduced transparency and forced colors keep their existing fallbacks.

## Shapes

Rounded geometry belongs to controls and selected groups: one pill-shaped header shell, locally rounded navigation links and actions, the recessed switch, a pill entry button, a rounded mobile menu and a modest workshop container. The frontmatter records each current radius, including the responsive workshop variant. Editorial themes, speaker entries, FAQ answers and footer groups remain flat; only the native FAQ summary control receives a 16px-radius glass surface with 12px 16px padding. The pavilion arch is native architecture, not a general UI container shape.

## Components

### Header and navigation

The compact unified header uses seven equal desktop tracks and a centered live SMARTT mark. It is hidden, inert and excluded from accessibility until entry completes. Its downward entrance takes 750ms after a 100ms delay, with a 450ms opacity transition. This specifically requested entrance runs for every system motion preference; ordinary hover/switch transitions retain their fallbacks. The earlier Tubelight component name remains in the file path. Hover or keyboard focus triggers one 0.65-second SMARTT scramble; it keeps the outer link width and accessible name stable, does not repeat while active, and does not delay the return action. The explicit wordmark effect runs on request independently of ordinary glass physics preferences. Ordinary anchors and `aria-current="location"` identify observed sections. Active links receive a pale selection, blue text and a small blue lamp.

The mobile disclosure exposes all four sections and the application anchor. It closes after section selection, outside pointer interaction or desktop resize. Escape closes it and returns focus to its button. The toggle exposes translated accessible names, expanded state and its controlled navigation. It is an inline navigation disclosure, not a modal dialog.

### Language switch

The native button uses switch semantics; English is the checked state. French is the default URL, English uses `?lang=en`. The current hash survives the language update. Visible FR/EN labels, selected text and thumb position communicate state; document language, title, description and content change together. The same 80 × 44px shared control appears in the opening utility row and the reading navbar, with 36px thumb travel at every breakpoint. Opening language changes do not reset the scene or its frame-loading state.

### Actions and text links

Blue header and mobile-menu actions point to the local application-information section. The centered wordmark returns to the landscape through the reverse sequence described below. The scene-entry button plays the same native frames as scroll input, targeting 4.8 seconds of active progress from the beginning or the proportional remaining progress; its loading indicator exposes busy state while a decoded runway becomes ready. Title, satellite and water motion run automatically while the landing scene is visible. A visible-on-focus skip link bypasses the video through the same painted-white handoff. Global keyboard focus uses a blue outline (2px with 5px offset). Principal controls retain at least 44px touch targets.

Underlined reading links use a small arrow response. No public submission endpoint or input/form component exists. Do not imply that the application anchor sends an application.

The contextual play button is a 48px-high pill with 18px horizontal padding, 24px corners, 14px Medium text and a 10px icon gap. It uses the shared regular glass material, behind-text pointer feedback, visible focus and transparency/forced-colour fallbacks. It is centered on every screen size. No separate enable-motion controls remain.

### Reading patterns

The school combines a large blue heading, lead copy and supporting copy. Programme themes use two-column ruled rows; workshops use a single muted group with three internal columns. Speaker entries preserve source names and affiliations with a visible provisional notice and pending-topic copy. Native `details/summary` disclosures carry practical questions; the summary has a 16px-radius glass surface and 12px 16px padding, retains native keyboard/toggle behavior, and its chevron rotates only when open. The application band carries participation guidance and a truthful pending-form status. The approved intro refinement does not change this bilingual information content.

### Scene and text enhancement

The live identity is raised by `clamp(10px, 1.8svh, 20px)` from its existing responsive position, exposing more of the letter A while preserving the native ridge mask and font size.

After white, hold the intended reading position through the navbar descent: consume trailing scroll input for at least 900ms and until 180ms quiet, with a 2-second maximum. Click/tap navigation releases this guard. Programmatically focused sections have no outline; control focus remains visible. The school top padding is `max(clamp(110px, 10vw, 150px), calc(env(safe-area-inset-top) + 96px))` at every breakpoint.

Navbar SMARTT and footer home links return through a 280ms white cover, then play the native 1920 × 1080 return.mp4 at 60fps for 2.4 seconds. Presented video frames drive framing through requestVideoFrameCallback, mapping media time over duration minus 1/60 second so the final native frame reaches exact opening progress. Prepare canvas frame zero beneath the opaque video; after video completion and canvas readiness, transfer the same crop without an image crossfade, flash or geometry jump. If native playback fails, use the bounded canvas return with a 2.4-second active-progress target, a maximum three-native-frame step and painted-frame pacing. Hide content/navigation during return, retain language, restore ambient motion and usable entry controls/focus, and keep recovery and keyboard skip. Modified link clicks keep normal browser behavior.

At rest, font-ready GSAP ScrambleText alternates MARRAKESH and SMARTT with the approved vertical gradient. The first transition begins after 1.1 seconds; each transition lasts 1.15 seconds with 2.3-second readable holds. Pausing or hiding the page freezes the existing timeline; the cycle runs by default for all motion preferences. The satellite drifts over 14 seconds in alternating directions, with no enable step. Water movement samples frame 0 only below source row 520/720 and displaces shallow horizontal bands subtly; the scene does not add a new water texture. Ambient effects stop during progression.

The player retains all 144 native frames of the user's six-second, 24fps video. Its desktop variant is 1920 × 1080 (14,370,336 bytes); below 768px it selects 1920 × 1080 (11,307,140 bytes). Automatic forward playback targets 4.8 seconds of active progress; slow frame preparation can extend elapsed time. Wheel input is capped at ±220 pixels and divided by 1350; touch displacement is divided by 850. One 0.4-second `power3.out` tween follows input. The idle plate and ready canvas show the identical first frame at full opacity, with no landscape crossfade. An initial shared vertical offset of 18% of the rendered source height settles with smoothstep during the first 20% of progress. The title mask follows this same plane; no second mountain layer is painted over the video.

Canvas backing resolution follows device pixel ratio up to 2 within the native 1920 × 1080 source dimensions, preserving source-height detail on portrait phones. The decoded LRU holds 8 desktop / 6 mobile bitmaps; a shared compressed-Blob cache retains at most 20MiB between entry and return. The camera transform follows actual frame presentation. Restored water reflection fades in over 240ms.

Forward button playback uses a 4.8-second active-progress clock, waits for each requested frame to paint and advances by at most three native frames per step. Slow decoding can extend elapsed time instead of skipping ahead. Button intent immediately pauses title, satellite and water ambient motion, including while preparing the decode runway. Manual wheel/touch/keyboard following retains the 0.4-second GSAP response; native reverse playback remains 2.4 seconds.

The initial adjacent pair is decoded before progress starts. Four download workers and two decode workers prepare a bounded working set; button playback waits for a decoded runway. Animation-frame callbacks paint the nearest native source image without alpha blending; the last completed image stays visible if the requested frame is still loading. The 144 images with a 4.8-second active-progress target provide nominal 30-frame-per-second forward playback; decoding waits can extend elapsed time. The LRU cache retains at most 8 desktop or 6 mobile bitmaps; requests time out after 15 seconds. The actual final source frame precedes the exact-white handoff and unlock. `docs/video-asset-provenance.md` records the supplied source, extraction, variants and hashes. The older artwork captures and rejected Higgsfield attempts remain historical records.

GSAP/SplitText wipes cover reading text throughout all information sections and the footer. Targets are prepared before paint to prevent an unanimated flash; after font readiness or a 1.5-second fallback, IntersectionObserver splits only targets near the viewport. Each line stays hidden until a block covers it from the left over 0.48 seconds, then the block retracts from the right over 0.48 seconds after a 0.025-second covered beat. The starting delay is 0.16 seconds, line staggering is capped at 0.28 seconds per target, and target staggering at 0.2 seconds. There is no global content fade. Native semantics remain; keyboard focus on an actual control makes that control readable immediately. Completed splits restore native markup, and reflow/language/unmount cleanup avoids duplicates. These explicitly requested wipes run for every system motion preference. The React page needs JavaScript; `index.html` supplies a brief no-script event notice.

## Do's and Don'ts

### Do

- Do preserve Six Caps, MiSans Latin, the supplied poster palette and approved identity gradient.
- Do keep one compact glass capsule with seven equal desktop tracks and a centered SMARTT wordmark.
- Do clip live text with the native video skyline mask and keep the satellite independent of the shared landscape plane.
- Do target the lower central ground-floor doorway and render the final white frame before releasing the page.
- Do preserve the accessible skip route, visible focus, bilingual content and preference fallbacks.
- Do restore native scrolling after the intro and keep all information and application destinations usable.
- Do keep logos proportional and preserve explicit provisional and pending content.

### Don'ts

- Don't synthesize font weights, condense type or replace the supplied architecture.
- Don't add a separate wordmark panel or cover the opening landscape with informational panels or navigation.
- Don't apply glass, pill geometry or card surfaces to every reading section.
- Don't bake essential text or institutional logos into generated images.
- Don't introduce invented dates, venue, speaker confirmations or an application endpoint.
- Don't infer a generation model from the supplied video's encoder metadata or claim a public deployment or detail beyond the supplied assets.

## Reading navigation refinement — 28 October 2026

The mobile menu opens as a top drawer over 480ms with a decelerating curve and closes over 280ms. It stays mounted for exit continuity, becomes inert immediately on close, and restores menu-button focus on Escape. Closing also occurs on outside pointer input or switching to desktop width. Its optical surface is clipped separately from a scrollable inner list: normal phone/tablet layouts have no overflow or visible bars; short landscape screens retain touch/keyboard access to the last action. Reduced-motion browsers use a smaller 6px displacement while retaining the user-requested drawer reveal.

All same-page reading links share one interruptible 480–1050ms cubic eased scroll, including menu, editorial, application and footer routes. Links remain native anchors with normal modified-click behavior and history entries. Destination headings stop 32px below the stable header edge; L’école returns to the original school top. Wheel, touch, scroll keys, another pointer action, hiding the page or leaving reading mode cancels the journey without preventing native scrolling. Back/Forward resolves current content after any language remount. SMARTT/home links retain the separate cinematic return.

Active navigation is computed from ordered live heading positions at a line 48px below the header, in either scroll direction. The hidden landscape heading is excluded; application actions expose their active state too. A single animation-frame callback batches scroll observations and only changed sections update React state. The persistent content wrapper is observed for layout changes. Animated text wrappers inside links and summaries cannot intercept pointer hits, preserving clicks when focus restores the original text.

The explicitly requested drawer and section journeys remain animated under reduced-motion settings; ordinary hover/switch effects retain their existing fallbacks. No event copy, artwork, fonts, frame assets or application placeholders changed.

The drawer uses a readable pale backing beneath the optical layers (80% normally, 94% in the frosted fallback). Its arrival uses 28px downward travel and scaleY(0.94 to 1); reduced motion uses 6px without scaling. Avoid a clip-path on the drawer wrapper: it isolates the backdrop and makes the underlying heading bleed through the glass.

## Shared navigation feedback — 28 October 2026

The user's latest request replaces per-link highlight appearances with one persistent selection surface in each navigation: it follows the current section horizontally in the desktop bar and vertically in the mobile list, together with its blue lamp. A 440ms power3.out tween starts from the current painted position, including during rapid retargeting. Layout offsets avoid entrance-transform errors; resize snaps geometry into alignment without a sweeping animation. The surface remains behind text, ignores pointer input and preserves native aria-current links. Application actions retain their blue treatment and own lamp.

The shared FR/EN thumb slides 36px over 420ms with cubic-bezier(0.4,0,0.2,1), or 360ms under reduced motion. This explicitly requested control animation overrides the earlier rule that disabled switch motion; the OS preference itself remains unchanged. The same switch is used in the opening scene and reading navbar. No copy, routes, frame assets or cinematic timings change.

## Committee revision — 29 October 2026

The user approved implementation of committee feedback on `review/committee-2026-10-29`. This section supersedes conflicting earlier opening/content/footer descriptions. Preserve `checkpoint-2026-10-29` at `43bccc7054fb3fb86e0cf0aba2a64bedbe02eadf`; do not move the tag, merge to `main`, or update the live site until the revised composition is selected.

Use SMARTT-27 consistently. The opening now includes the formal school title, dates/venue, FST masthead and UCA/CNRS logos; keep the Menara animation and hide this information during playback. The professor's exact entry label is “Découvrir & Candidater” / “Discover & Apply”. A photographic band behind only the school headline is an optional review treatment enabled by `?banner=photo`, not the default and not an intro replacement. Preserve the option through language and return navigation.

Free participation and five supplied speaker topics are confirmed; accommodation/support, committee/coordination names and final session assignments remain pending. Use the verified faculty-address map query, not Menara or unverified entrance coordinates. Retain institutional logos and the L3G text affiliation until an authentic logo is provided. The user supplied the InteractiveGrid and Ridgeline Dither Footer: use their behaviour with SMARTT colours/fonts, bounded rendering, native navigation, responsive layouts and hidden/offscreen suspension. Keep the footer's own reveal outside the reading-text wipe. See `docs/archive/committee-review-2026-10-29.md` for scope, provenance and remaining inputs.

## Follow-up composition and motion — 29 October 2026

Opening institutional marks now share the existing glass material, including a flex host group ready for another supplied mark. A disabled Sun/Moon switch beside language is a reserved future feature, labelled accordingly in French/English; it does not activate a theme. The formal title is blue with semantic weight emphasis. Only the entry button receives a rotating thin rim and periodic arrow cue, paused with scene visibility/playback and static for reduced motion.

Reading uses one document-relative grid aligned to the content rails and common column layout (24 units desktop/tablet,8 phone,32px rows). Its pointer trail is bounded to 32 reusable cells. Major multi-column starts and reading-panel insets use shared column units instead of unrelated percentages/gaps. Programme/FAQ controls and answer bodies use solid light surfaces. The photographic option now wipes in with the chosen text-reveal language, without moving its content geometry.

Footer mist/pixel/drift now match supplied source defaults and its scene starts animating only when mountains enter view, independently from footer-copy reveal. The public baseline remains unchanged; this is a review-branch refinement. Earlier archived screenshots represent the first committee draft, not this latest revision.

## Footer interaction fidelity — 29 October 2026

Restore the supplied Glacier demo's seven ridges, pointer-following crest readout, mist clearing and click gust. The altitude is procedural and explicitly labelled as illustrated terrain. Pointer, short touch and keyboard exploration receive visible feedback; touch scrolling stays native. The interaction hint is small and bilingual, with no implementation credits. Reduced-motion mode retains immediate input-driven clearing/readout and discrete gust changes, while suppressing ambient movement and spatial parallax. These rules replace the earlier disabled-altimeter/static-only fallback.

## Night colour system — 29 October 2026

The supplied starry Menara artwork establishes the optional dark theme. The light presentation remains the default for visitors without a saved selection. The operating control is available beside FR/EN in both the opening and reading navbar.

Night tokens: background #090F26; foreground #E8ECF8; primary #B9C9FF; secondary text #ACB8D3; raised opaque surface #121D36; rule #2B3757. Glass uses #15213D/#111B33 surfaces and native dark optical calibration. Hover surfaces #1B2A48; thumb ramps #455B8C/#2B3C65 and #53658F/#293958. Pale logo plates #F4F5FB retain authentic artwork. Night title #BDCCFF to #7C89BD is clipped only to Six Caps letters. Intro copy #D9E2FF and emphasis #F0EAFF are legible over sky. Slate-blue footer ridges recede into the same navy paper.

The 44px theme switch has a 32px travelling thumb. Navbar keeps existing rails; desktop utilities share a cell, tablet has balanced150pxoutertracks, narrowphone mark38px and32pxbelow360px to preserve controls without overlap. Typography elsewhere is unchanged. Button and focus surfaces remain visible; measured reading body contrast16.05:1, secondary9.52:1 on navy. Reduced motion shortens toggle travel; prior expressly requested cinematic motion stays enabled.

Media follows the same first-frame/white-gate contract, using143nightframes instead of144dayframes. White recedes650ms into the dark reading theme; the native night return remains2.4s. Source native1080p is preserved without generative enhancement. See docs/night-video-assets.md.

## Opening and application refinement — 30 October 2026

User-selected changes supersede the earlier night light-plate and sky-fill rules. Night upper sky is solid #020927, with no repeated artwork. Supplied *-white institutional assets render directly on navy/glass; day marks remain unchanged. FST is the sole top-left mark until the lab logo is supplied; no school/edition label remains.

The theme control stays mounted. Predecoded scene changes use a 620ms old-snapshot dissolve over the new scene; the switch thumb remains live on its own layer. Reduced motion uses 180ms. A 220ms-in/220ms-out twilight curtain covers older-browser media swaps. Entry/scramble/water pause during preparation and resume when the transition ends; cinematic entry and reverse retain their prior exact-frame contracts.

The supplied rotating glow is confined to the Discover & Apply rim/outer aura, using blue #4960A0, sky #AFC4F0, lavender #D9CEEC and white. Its inner face has a 92% pale/navy fill for label contrast. The application form destination uses an opaque pale #F4F5FB (night #E8ECF8) 64px pill with navy #263E7A semibold label and a 40px blue #5166A6 arrow disc. Text wraps within phone rails. Preserve native anchor, visible focus and line-block reveal.

## L3G and committee — 30 October 2026

The opening glass capsule now pairs FST with the supplied proportional L3G mark; its white variant renders directly on dark glass. Compact logo spacing and a 72px language switch below 371px keep both marks and both switches on one row down to 320px. In the institutional footer, two three-column groups balance FST/UCA/L3G with the collaborators. All marks retain native external links and transparent artwork.

The organising committee is an open editorial roster on the existing grid: three faculty/researcher columns on desktop, two on tablets, one on phones; doctoral names use four/two columns and one shared L3G affiliation. MiSans names use the normal foreground; smaller affiliations use the existing secondary colour. Keep the established reading-text reveal. Coordination remains a separate quiet pending item.

The daylight entry uses a continuous monotone source-phase map to align its approach/door/light milestones with the night film. Both use the existing 4.8-second active-progress clock, native HD frames and exact-white gate. This does not change the 2.4-second native return or opening composition.


## Opening and content revision — 3 November 2026

The current user request moves the live gradient Six Caps identity in front of the mountains, without the skyline mask. A MiSans thematic-school label sits above it, with the supporting scientific description and dates below; the image and native film remain unchanged. The opening partner capsule now includes UCA, CNRS, Météo-France and CNES. L3G remains beside FST at the top but is omitted from the institutional footer. The school reading area uses the new context/objectives heading and four paragraphs in two balanced desktop columns, stacked in reading order on phones. Committee navigation preserves the shared moving selection and centered wordmark. These decisions supersede earlier descriptions of a masked identity or four opening logos.

Short, narrow panes use height-led title sizing and tighter copy spacing to keep the entry action separate from the dates and partner capsule. The desktop navbar balances flexible link groups around its centered mark, with a drawer at 1100px and below. The smooth journey follows its destination through a bounded 1.8-second text-reveal cleanup window; manual input still interrupts immediately.

The Impeccable detector's gradient warning is intentional: the opening blue/lavender lettering is an explicit user requirement. Its palette/type/radius advisories reflect the established bespoke glass and responsive typography documented here; they do not justify replacing that approved visual system.

## Latest readability and navigation alignment

Paragraphs throughout the reading sections are justified, with manual hyphenation, natural word wrapping and a natural final line. Nonfinal split lines keep justified last-line alignment during the existing wipe; native paragraph markup is still restored afterward. Plain paragraphs preserve literal-hyphen wrapping during SplitText measurement so compound words keep identical line breaks on narrow phones; overflow wrapping protects long tokens. The opening description uses justification with a centered final line. Headings and navigation labels retain their existing alignment.

The live opening identity has a noninteractive backdrop strip: white at 20% alpha by day, #020927 at 20% alpha by night, softened by a 20px Gaussian blur. The pseudo-element sits behind text inside the identity layer so it disappears with the same entry/return sequence. Forced-colour mode omits it.

SMARTT-27 is now the far-left navbar item in both visual and keyboard order. Desktop places all five section links after it in a continuous row, then language/theme controls and the application button. Compact layouts place the menu after the brand with switches to its right, preserving 44px controls and the existing descending drawer. This supersedes centered-brand rules above.
