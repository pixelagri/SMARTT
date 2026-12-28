# Current verification — sliding selection and language control (28 October 2026)

The selected navigation surface and blue lamp now move together between section links using one persistent element per desktop/mobile navigation. They stay behind native link text, never intercept input, retarget from the current painted position, and realign on resize. The desktop indicator is explicitly hidden at the mobile breakpoint to avoid stale off-screen geometry. Application controls retain their blue treatment.

The shared language control slides its 36px thumb over 420ms with eased acceleration/deceleration, or 360ms under reduced motion as explicitly requested. Semantic language and aria-checked update immediately. Two cancellable animation frames allow translated layout/glass measurements to paint before the decorative thumb target changes, preserving the beginning of the movement in WebKit. Rapid reversals cancel outdated targets. Both the opening control and reading-navbar control use this behavior.

- Build and formatting pass. **22/22 related tests pass**: six new motion cases, eight existing navigation cases and eight existing glass/control cases. An expanded resize/retarget regression also passes after the final mobile-breakpoint guard.
- New cases measure intermediate positions, persistent thumb/pill identity, target alignment, language changes during motion, repeated toggles, pointer/keyboard use, application return and desktop-to-phone-to-desktop resizing. Coverage includes Chromium desktop/phone, Firefox desktop, WebKit desktop/phone and both motion preferences; existing navigation cases include tablet and 320px phone layouts.
- For opening control trajectory measurements, ambient canvas animation is paused through its user control to isolate the short UI transition from software-renderer sampling pressure. Live-scene language/canvas continuity remains covered by the existing glass tests. No physical-device frame-rate claim is made.
- Independent subagent reviews found no blocking lifecycle, cleanup or stale-target issue in the selection tween or delayed decorative switch target. A source detector pass returned no findings; subsequent scheduling/resize changes were checked through code review and rendered tests.
- Final production captures use `/assets/index-Ck6RD6LF.js` on port 5177. Desktop and WebKit phone captures show correct highlight alignment, language selection, zero runtime errors and no document overflow. Evidence is in `C:/Users/hatim/AppData/Local/Temp/smartt-selection-review/`.

---
# Current verification — mobile drawer and section navigation (28 October 2026)

The mobile menu has no unnecessary horizontal or vertical scrollbars, opens downward over 480ms and closes over 280ms. Its separate inner scroll area preserves access on short landscape screens. The inactive drawer is immediately inert. Escape restores menu-button focus; outside input and switching to desktop width close it.

Same-page anchors share an interruptible eased scroll in both directions. Heading clearance and ordered active-section tracking are consistent, including L’école after scrolling back up. Native modified clicks, browser history, language changes and the cinematic SMARTT return remain available. Native text-control pointer targets survive focus-triggered removal of reveal wrappers, fixing a lost-footer-click bug discovered during tests.

## Verification evidence

- Production build and formatting pass. Full serial core suite: **33/33**, including eight new navigation regressions. Final navigation rerun after visual refinements: **8/8 pass**.
- Production entry/navigation/language test: **9/9**, covering Chromium, Firefox and WebKit desktop; Chromium/WebKit phone; WebKit iPad portrait/landscape; 320px Chromium phone; and Chromium tablet. The old 9.5-second wall-clock assertion conflicted with the already-approved HD painted-frame pacing. The test now permits bounded decoding time while still requiring progression, white handoff, reading content, navigation and English. No player speed, quality or asset was changed for this request. Software WebKit decoding is slower; this is not a physical-device frame-rate guarantee.
- Independent subagent review identified a cross-language history race. The corrected hook survives language changes and resolves live sections after React commits. The added history regression passes; final independent review found no blockers.
- Browser plugin not available. Regular repository Playwright was used. Binding the existing in-app tab through CUA failed with `browser.user is unavailable`; no claim is made of an in-app interaction test. The production preview itself was tested on port 5177, with final bundle `/assets/index-PM4Bs0wT.js`.
- Final screenshots at 1440×900, 390×844, 320×740 and 768×1024 cover desktop, Chromium phone and WebKit phone/tablet. All capture runs have no runtime errors or document overflow. Files: `C:/Users/hatim/AppData/Local/Temp/smartt-navigation-review/`.
- Visual review rejected the first reveal-mask implementation because it isolated the glass backdrop. The final transform-based arrival keeps the glass readable, with a stronger pale fallback for WebKit/Firefox. Normal menu layouts have no internal overflow; 740×320 retains hidden-bar internal scrolling and reachable application action.
- One Impeccable source detector pass returned no findings. The final visual correction was reviewed in rendered screenshots. Native keyboard semantics, target sizes, palette, type, artwork and event copy are preserved.

No public deployment or physical-device test is claimed. Content remains ready for the user's next revision.

---
# Current verification — opening utilities and supplied liquid glass (28 October 2026)

The approved two-line event label balances the shared FR/EN switch in the opening corners. Both hide and become inert during playback/return. Language changes preserve the existing canvas and current sequence state. The unified navbar is now 56px tall on desktop/tablet and 54px on phones, with 50px/48px SMARTT lettering. Hover or keyboard focus triggers a 0.65-second scramble without shifting its link or delaying navigation.

The supplied Tahoe component provides real edge displacement/rim optics on Chromium and a frosted material on Firefox/WebKit. The same primitive covers navigation, switches, application/entry/pause/menu buttons and native FAQ summaries. Optical spring motion stays behind stable text/hit targets, and its loop stops when settled. Clear reading links keep their editorial styling. Blue application controls use white labels; the scene controls use the regular material for legibility over water. No package or media asset changed.

## Current evidence

- Production build and TypeScript pass. Final assets: `index-BCe4V3dM.js` (418.82 kB / 137.92 kB gzip) and `index-C1LO-Yua.css` (31.77 kB / 7.72 kB gzip). Formatting and diff checks pass.
- **25/25 core tests pass** in one serial run (2.0 minutes). Eight new cases cover balanced corners at 1440/768/320px, keyboard language switching without replacing the canvas, hidden/inert utilities during entry and return, preserved language, compact centered navigation, transient hover/focus scramble with stable width, native click return, Chromium SVG refraction and Firefox/WebKit frosting. Existing 17 cases continue to cover sequence boundaries, failures, callback fallbacks, input methods, language/menu behavior and institutional content.
- Initial isolated Firefox/WebKit material checks inherited the core runner's Desktop Chrome user-agent. Diagnostics established the mismatch. Explicit matching engine profiles corrected the test setup; the final checks assert both detected engine and material. No production detection workaround was added for that artificial UA.
- **9/9 production return/re-entry profiles pass** in one untraced serial run (2.2 minutes): Chromium/Firefox/WebKit desktop, Chromium/WebKit phone, WebKit iPad portrait/landscape, 320px Chromium phone and Chromium tablet. This is the targeted native-return scenario, not the entire platform suite. The original final-frame/white/content boundary and 2.4-second return remain intact.
- Final production captures at 1440 × 900, 390 × 844 and 768 × 1024 show opening utilities, compact navigation, mobile menu and expanded FAQ. All have no runtime errors or horizontal overflow. Expanded answers were captured only after their authored text reveal settled; an earlier transitional still was correctly rejected as insufficient evidence. Files are outside the repository at `C:/Users/hatim/AppData/Local/Temp/smartt-glass-review/`.
- Independent subagents implemented/reviewed the material and navbar, authored the new behavioral checks, checked cleanup/cache/input semantics, and inspected desktop/phone renders. The visual review led to white labels on saturated blue application controls and fuller scene-button glass. No remaining blocking issue was found.
- Fresh in-app preview at `http://127.0.0.1:5177/?preview=glass#accueil` loads `index-BCe4V3dM.js`. Opening language toggle changes copy and document language while retaining frame zero. Button entry hides the top row; keyboard focus visibly scrambles SMARTT (observed “SMMKER”), and Enter still triggers return. Completion restores the French corner label, active switch, ready frame zero and usable entry button, with no console warnings/errors. The inspected 1280 × 720 tab is retained as the deliverable preview.
- One Impeccable source scan returned the user-pinned gradient warning and 26 type/radius advisories. Newly changed roles (50/48px marks, 11px switch/menu labels, 16px FAQ and 25px mobile-action radii) are recorded in the updated design system. Unchanged editorial type sizes remain outside this refinement. The detector was not rerun.

The dedicated Browser plugin is not listed, so repository Playwright supplies multi-engine verification and CUA verifies the in-app preview. Emulated browser/device checks do not certify physical hardware, older browser versions, actual device frame rates or field performance. No public deployment is claimed.

---

# Previous verification — native-resolution artwork and faster return (28 October 2026)

Both 144-frame sequences are exported at their native 1920 × 1080 resolution: desktop WebP q90 (14,370,336 bytes), mobile q85 (11,307,140 bytes). The earlier desktop/phone frames were 1280 × 720 and 768 × 432. The skyline mask is regenerated at matching resolution. The original source video and supplied artwork remain unchanged; the 1080p film cannot recover detail present only in the larger 2752 × 1536 artwork.

Home links now use a native 2.4-second, 60fps reverse clip (3,929,735 bytes) behind the existing white return cover. All 144 original frames appear in exact reverse order, including true source frame zero at the end. Native presentation drives camera framing. Frame zero is prepared beneath the opaque movie; the movie stays visible until both playback and the landing canvas are ready. The bounded frame-sequence fallback remains available if native playback fails. Water resumes with a 240ms fade. Forward button playback now waits for each requested frame to paint rather than allowing its clock to outrun HD decoding.

## Current evidence

- Build, TypeScript, formatting and `git diff --check` pass. Delivered production assets: `index-DLnXt6Gk.js` (391.02 kB / 128.60 kB gzip), `index-B3xoUAwz.css` (27.72 kB / 6.89 kB gzip). No new dependencies.
- The core suite passed 15/15 before the final forward-pacing correction. Two new native-callback regressions and two return-boundary checks then passed 4/4. After the forward correction, button entry, slow-frame loading and callback-fallback checks passed 3/3. All 17 distinct core cases have passing evidence across these runs; this is not a single final 17/17 run.
- The final production native-return/re-entry scenario passed **9/9** in one untraced, serial run (2.9 minutes): Chromium/Firefox/WebKit desktop, Chromium/WebKit phone, WebKit iPad portrait and landscape, 320px Chromium phone and Chromium tablet. Assertions cover monotonic presented progress, white-cover behavior, identical video/canvas geometry, retained final image until frame-zero readiness, language/focus restoration and usable repeat entry. The full platform suite was not rerun.
- Recorded native return time was 2.43–3.33 seconds in the final phone/tablet profiles, including presentation/decoding overhead. Chromium reported 144 video frames with 3–4 dropped in those profiles. WebKit exposed no usable decoder frame counters. JavaScript callback samples are not a measurement of displayed video FPS; the test checks meaningful progress coverage rather than an arbitrary callback count. Encoded 60fps is not a promise of real-device 60fps playback.
- Earlier WebKit re-entry checks exposed a real decode-starvation problem: the forward clock could request the final frame before intermediate HD frames painted. The final paced clock waits for presentation, advances by at most three native frames per step, and pauses ambient animation immediately on button intent. All nine final re-entry checks pass with that correction.
- Asset review verified dimensions/decoding for all 288 WebPs and reverse-frame mapping at the beginning, middle and end. It caught an encoder timestamp error that initially omitted source frame zero; the corrected export retains it. Source and derived-file hashes are recorded in the provenance sidecars.
- Independent subagents reviewed controller cleanup, cold frame-zero handoff, missing/final video-frame callbacks, repeat entry and captures. Final desktop and phone still-image review returned **ship** with no visible doubling, black frame, clipping or layer mismatch. Still images alone do not establish temporal smoothness.
- Final production captures at 1440 × 900 and 390 × 844 (DPR 2) are in `C:/Users/hatim/AppData/Local/Temp/smartt-quality-return-review/`. Both return to ready frame zero with white opacity zero, native 1920 × 1080 source dimensions, no horizontal overflow and no runtime errors. The mobile canvas is capped at its native source height instead of allocating an unnecessarily large bitmap.
- The user's actual in-app preview was reloaded onto `index-DLnXt6Gk.js`. Button entry and SMARTT-logo return complete; frame zero is ready, `returning=false`, ambient motion resumes, entry-button focus returns, and console warnings/errors are empty. The tab remains on the landing scene.
- One Impeccable detector pass reports only the user-pinned gradient text. No unrelated visual redesign was made.

Browser/device profiles are emulated on this workstation. These checks do not certify physical phones/iPads, older browser binaries or real-device frame rates. No public deployment is claimed.

---

# Previous verification — reading arrival and reverse home journey

The section-sized black rectangle was the browser's programmatic focus outline. The fix is scoped to focused content sections; interactive keyboard outlines remain. The reading page holds its arrival position through the navbar entrance, consuming trailing wheel/touch/scroll-key input for at least 900ms and until 180ms quiet (maximum 2 seconds). Deliberate click/tap navigation releases it immediately. School top padding remains at least 110px across breakpoints.

Navbar SMARTT and both footer home links fade through white, prepare frame 143 and a backward decode window, and reverse the native video to frame zero. Reverse progress waits for painted frames on slower decoders. Completion follows the actual first-frame paint, avoiding a nearest-frame rounding stall. Language, ambient motion, entry-button focus and re-entry survive the return. The landscape title is raised by 10–20px.

## Current evidence

- Build, TypeScript, formatting and `git diff --check` pass. Final production assets: `index-BfnZGQWT.js` (384.68 kB / 127.02 kB gzip) and `index-CENDWuWl.css` (27.40 kB / 6.83 kB gzip). No new packages or image/video assets.
- Final core suite: **14/14 pass**, one worker, 1.4 minutes. Includes scroll/button/touch entry, scramble and pause, missing/slow/late-failing assets, reverse failure recovery, bilingual navigation, institutional logos and the new deterministic return-rounding regression.
- Two new production scenarios cover scroll momentum, focused-section outline, heading clearance, keyboard focus, reverse native-frame history, language retention, title lift and repeat entry. Across all nine profiles the first final matrix run passed **16/18**; iPad portrait reproduced the rounding stall, and an iPad landscape synthetic-touch check delivered events too late because of automation overhead. The rounding fix completes at the actual frame-zero paint. The touch test now schedules its unchanged six cancellation assertions at content mount in the page.
- After both corrections, the two scenarios passed **8/8** on Firefox desktop, WebKit phone and WebKit iPad portrait/landscape, in 1.6 minutes. All 18 distinct scenarios have passing evidence across these runs; this is not one uninterrupted final 18/18 run. Earlier Chromium desktop/phone/320px phone/tablet and WebKit desktop checks passed. The full 90-case platform suite was not rerun.
- Independent subagent source review found the frame-zero edge and added a deterministic 16ms-frame regression. It fails with the old condition and passes with the fix, observing frame zero near progress 0.003. The reviewer found no additional actionable issue in the guard, heading clearance, focus styling, cleanup or recovery paths.
- Final production captures: desktop 1440×900 has heading top 144px, header bottom 84px; phone 320×740 has heading top 110px, header bottom 74px. Both have `scrollY=0`, section outline `none`, no horizontal overflow and no runtime errors. The desktop capture also verifies footer return and interrupting reverse playback with the keyboard skip. Images are outside the repository at `C:/Users/hatim/AppData/Local/Temp/smartt-return-review/`.
- Actual in-app preview loads `index-BfnZGQWT.js`. Five PageDown inputs reach content at scrollY 0; the heading is at 121.28px and navbar bottom at 84px, with no section outline. The live opening and return were visually inspected.
- One Impeccable detector pass reports the user-required gradient title and 20 advisories for existing font sizes outside the documented ramp. These type sizes are unchanged; no unrelated typography redesign was made.

Browser/device profiles are emulated. WebKit swipes use simulated DOM touch; Chromium uses browser touch dispatch. These checks do not certify physical phones/iPads, older browser binaries or real-device frame rates. No public deployment is claimed.

---

# Previous verification — seamless video and authored reading reveal

The landing landscape and canvas now use the same responsive native video frame, cover crop and camera transform. The live identity is occluded by an alpha mask measured from that frame's actual mountain ridge; water samples the same frame. Only the upper sky edge is feathered, up to 32px, shrinking to zero with the opening offset. The mountains and pavilion stay opaque. Playback presents one sharp native frame at a time, without dissolving different camera positions.

The actual final source frame precedes the exact-white overlay and two animation-frame callbacks. Content then mounts with text hidden before paint; the navbar descends over 750ms after a 100ms delay. The supplied GSAP line-block cover/reveal/retract runs throughout reading content, lazily near the viewport, and restores native markup on completion. These authored entrances run by default as requested, including under a reduced-motion preference; ambient pause and keyboard skip remain.

## Current evidence

- Build, TypeScript and formatting pass. Final production assets are `index-BL2FO48z.js` (381.23 kB / 125.93 kB gzip) and `index-CYY-nnPM.css` (26.87 kB / 6.68 kB gzip). No dependency or source-video changes.
- Core suite: **12/12 pass** in 1.2 minutes, one worker. Covers wheel/reverse, button playback, native-style touch input, default scramble/pause, loading/error recovery, late-error skip, navigation, languages and four institutional logos.
- Targeted production matrix: **27/27 pass**, in two serial batches (9 + 18). Three scenarios run across all nine configured profiles: blocked-storage playback with painted-white gating, shared-frame alignment at first scroll, and white-before-navbar/text with hidden glyphs during the block cover. Desktop Chromium/Firefox/WebKit; Chromium/WebKit phones; WebKit iPad portrait/landscape; 320px Chromium phone; Chromium tablet. The complete 72-case platform suite was not rerun this turn.
- After the final sky-only feather adjustment, both new regressions passed again on Chromium desktop, Firefox desktop and WebKit phone: **6/6** in 30.4 seconds. No failed cases or relaxed assertions in these runs.
- Independent subagent browser audit on Chromium 1440×900 and WebKit 320×740 observed white before content, initial hidden heading glyphs, block wipes, and navbar movement from offscreen to its final position. No runtime errors or horizontal overflow. The reviewer identified the faint upper-sky seam; the final feather correction was then visually rechecked.
- Fresh in-app browser tab at `http://127.0.0.1:5177/?preview=seamless#accueil` loads the final production bundle with OS reduced motion still true. PageDown input reaches native frame 66 at progress 0.460 with content absent and navbar hidden; contextual button finishes entry. Default identity scrambling remains active. Opening, doorway and reading surface inspected without framework overlays or relevant console errors.
- Final screenshots and independent measurements are outside the repository at `C:/Users/hatim/AppData/Local/Temp/smartt-seamless-review/`. Desktop and phone captures show one landscape, the native-ridge title occlusion, the block wipe and restored readable content.
- One Impeccable source detector pass returned the intentionally user-pinned gradient title and 24 advisory entries for existing font sizes/radius values absent from the documented token ramp. Those typography/radius declarations are unchanged by this refinement; no visual redesign or unrelated token repair was performed.

Browser plugin was not available as a listed dedicated skill, so repository Playwright provided multi-engine checks and CUA checked the in-app preview. WebKit swipes in the platform suite use simulated DOM touch; Chromium uses browser touch dispatch. Tests emulate viewport/input conditions, not physical phones/iPads or device frame rates. Portrait crops remain bounded by the supplied landscape video's resolution. No public deployment is claimed.

---

# Previous verification — default motion and white handoff

The latest user request supersedes the explicit motion-choice workflow described in the historical section below. The intro now runs its ambient identity/satellite/water by default, and scroll/swipe/keyboard advances the supplied video without an enable action. The bilingual play action is « Entrer dans l’école » / “Enter the school”. Pause and keyboard skip remain; reading-surface motion follows the OS preference.

## Verified behavior

- Actual in-app browser at http://127.0.0.1:5177/?preview=menara-video#ecole: system reduced motion remains true; the new build starts ambient motion without any click. Three PageDown inputs reach progress 0.690 and native video frame 99, with header hidden and content absent. The contextual button completes entry; reload shows SMARTT scrambling automatically. No relevant console errors or warnings.
- The final video frame renders before the 0.28-second exact-white overlay. Two animation-frame callbacks allow white to paint before React mounts content and reveals navigation. Tests observe actual white opacity before content and retain the frame history through unmount.
- Keyboard skip shares the white boundary, hides its focus label during the fade, and cannot be cancelled by a late frame-loading failure. A dedicated regression checks that race.
- The intro no longer reads or writes session storage. Blocked storage and reload work without an enable step.

## Validation results

- Production build and TypeScript pass. Current served assets: index-DHfR-Yi1.js and index-DmmZZKlk.css; JS 423.28 kB (142.90 kB gzip), CSS 26.15 kB (6.55 kB gzip).
- Formatting passes. No dependencies or source-video assets changed.
- Core suite: **12/12 pass** with one worker in 1.2 minutes, including real wheel/reverse frames, button playback, slow/missing assets, touch, default motion under a reduced-motion preference, late-error skip, navigation, English and all four logos.
- Platform matrix: **48/54 passed** in the initial three-worker run. Six playback timing/frame-history failures occurred while concurrent animated pages competed on this workstation. All six failed cases, plus two companion cases, then passed **8/8** with one worker on the final build. Assertions were unchanged. All 54 distinct scenarios have passing evidence across those runs; this is not a single uninterrupted 54/54 run. The platform runner now defaults to one worker to avoid competing media decoders/capture overhead.
- Nine profiles cover Chromium/Firefox/WebKit desktop, Chromium/WebKit phone, WebKit iPad portrait/landscape, a 320px Chromium phone and a Chromium tablet. Exact dimensions remain in playwright.platform.config.ts. WebKit swipe input is simulated DOM touch; Chromium uses browser touch dispatch. These checks do not certify physical devices, old browser binaries or real-device frame rates.
- Fresh final screenshots at 1440×900, 320×740 and 768×1024 confirm the contextual button and pause control fit, identity overlaps the native ridge, and no navbar/content is present on arrival. Page title/URL, meaningful content, lack of error overlay, runtime errors and horizontal overflow were checked. Captures are outside the repository at C:/Users/hatim/AppData/Local/Temp/smartt-default-motion/.
- Independent subagent review found and rechecked the two skip-path fixes, inspected all three final captures, and returned **ship** with no further findings. It did not independently rerun the browser suites.
- The single Impeccable detector pass reports only the user-required gradient lettering and the existing black alpha-mask stop. Both are intentional, unchanged visual choices.

Browser plugin not available as a listed dedicated skill; the repository's Playwright suites were used for multi-engine tests, with CUA for verification in the user's actual in-app tab. No public deployment or physical hardware certification is claimed.

---

# Previous verification — explicit motion choice (superseded flow)

## Finding and correction

The user's actual in-app preview was serving the current video build, but reported `prefers-reduced-motion: reduce`. The prior implementation silently bypassed the video and disabled ScrambleText for that preference, including when the visitor activated the play-labelled arrow. Earlier Chromium tests used normal motion and therefore did not reproduce the user's browser state.

The corrected intro respects reduced motion by default and offers visible choices: **Lire l’animation / Play animation**, **Animer le paysage / Animate the scene**, and **Passer / Skip**. Explicit consent enables the requested intro motion without changing the OS preference. The choice lasts for the tab when session storage is available; blocked storage does not prevent playback. The rest of the reading interface continues to respect the system preference.

A separate compatibility review removed the dependency on recent `AbortSignal.any()` and `AbortSignal.timeout()` APIs. Ordinary per-request AbortController cancellation retains the 15-second timeout and cleanup. A portrait-tablet adjustment keeps the live title behind the mountain ridge.

## Actual user-preview verification

Using the user's existing in-app browser tab at http://127.0.0.1:5177/?preview=menara-video#accueil, the implementation agent verified:

- Current script loaded, system reduced motion true, with no runtime warnings/errors.
- “Animer le paysage” enabled the live SMARTT/MARRAKESH scramble and satellite drift.
- Three PageDown inputs reached progress 0.690 and supplied-video frame 99. The central door and light were visually present; the navbar remained hidden and content absent.
- The entry button completed the remaining video and revealed the content after white.
- Reload retained explicit motion consent while system reduced motion remained true.
- The final preview loads `index-BIFrGUZE.js` and remains on the enabled opening scene.

An independent subagent also verified HTTP hashes for the HTML, JavaScript, manifest and source frames against the canonical E-drive build. No stale server root or service-worker cache was found.

## Browser and device-size matrix

`playwright.platform.config.ts` exercises the production preview with six scenarios per profile:

| Profile        | Engine                | CSS viewport |
| -------------- | --------------------- | ------------ |
| PC             | Chromium 156.0.8078.4 | 1440 × 900   |
| PC             | Firefox 157.0         | 1440 × 900   |
| PC             | WebKit 27.2           | 1440 × 900   |
| Phone          | Chromium              | 390 × 844    |
| Phone          | WebKit                | 390 × 844    |
| Small phone    | Chromium              | 320 × 740    |
| Tablet         | Chromium              | 800 × 1280   |
| iPad portrait  | WebKit                | 768 × 1024   |
| iPad landscape | WebKit                | 1024 × 768   |

The scenarios cover delivered source-video pixels, forward/reverse scrubbing, final-white gating, button/tap playback, responsive navigation and English, live scramble/pause, static reduced-motion entry, explicit playback with storage blocked, and ambient opt-in retained across reload. Pixel checks compare the actual visible canvas with the expected supplied native frame, rather than relying only on progress attributes.

All **54 distinct platform scenarios have passing evidence**. The full matrix initially returned 52 passes and two iPad test-observation failures: external polling missed the short intermediate state while browser communication was delayed. The tests were strengthened to retain intermediate frames and final-frame gating inside the page. That regression then passed all nine profiles (9/9, 30.9 seconds). After the CSS-only tablet adjustment, nine targeted tablet cases passed (9/9, 32.9 seconds). This is combined full-run and targeted-rerun evidence, not a claim of one uninterrupted 54/54 run.

Chromium swipes use browser-protocol touch events; WebKit taps use the browser's touch interface, and its swipe-handler checks use explicitly simulated DOM touch events. These are emulated viewports and browser inputs, not physical-device observations. Chromium covers the shared Chrome/Edge rendering engine; installed Edge, physical iPhones/iPads, Safari on Apple hardware and older browser versions were not directly exercised.

## Core checks and evidence

- Production build, TypeScript and formatting pass.
- The core Chromium suite passes **11/11 in 31.0 seconds**, including the ten prior flows and a regression with both recent AbortSignal static methods unavailable. An earlier eight-worker run had three timing failures; the isolated playback case passed, and the complete suite passed with three workers. The configuration now limits concurrency to three to avoid competing animated browsers on one test workstation without relaxing playback assertions.
- A fresh independent visual reviewer returned **ship** for the current controls, source-video imagery and tablet composition. See `finish-review.md`.
- Final screenshots are retained locally in `.impeccable/review/platform/` and as `compatibility-desktop.png`, `compatibility-mobile.png`, and `compatibility-tablet.png`. They are excluded from Git.
- Production assets: approximately 423.90KB JavaScript / 143.09KB gzip and 26.72KB CSS / 6.66KB gzip. Video variants and bounded decode caches are unchanged.
- One detector pass found the user-required identity gradient, black alpha-mask geometry, and the local rounded play pill. These are intentional, documented treatments; no second scan ran.

`npm run test:platforms` rebuilds the production bundle before the matrix. Its configuration starts the local preview if necessary; `SMARTT_PREVIEW_URL` can target another explicit preview. Core and platform suites use separate output directories. No public deployment or live application endpoint is claimed.

## Night theme verification — 29 October 2026

Production build and formatting pass. Seven new dark-mode cases verify button and scroll entry, final native frame142 and painted-white boundary, selected-theme-only resource loading, native night return toframe0, persistence, language switching, and320/390/820/1440px layouts including WebKit phone/tablet emulation. A visual review caught a gradient mistakenly applied to the title container; it was corrected to the text span and guarded by a regression assertion. Two targeted cinematic cases passed again after that correction.

Sixteen existing refinement/frame-compatibility/footer cases were checked. Fourteen passed together; two footer cases interrupted by concurrent development updates passed when rerun sequentially. Independent visual review covered desktop/phone reading, disclosure, institutional marks and footer. This is browser emulation, not certification on physical devices.

Native frames remain1920x1080, with143nightframes, q93desktop15.90MB total and q90phone12.24MB total. Only two idle-adjacent frames load before intent; downloads/decoding are bounded to the existing4/2workers,8/6bitmap cache and20MiB cross-session compressed cache. JS gzip154.86kB versus154.03kB before theme work. No new runtime dependencies. Original main/checkpoint unchanged; separate pre-dark checkpoint preserves the accepted light review.

## 30 October 2026 — opening, theme continuity and calls to action

Build and existing dark/refinement suites:15 tests passed. New independent theme-refinement suite:6 tests passed, including retained switch DOM/intermediate thumb positions in both directions, delayed asset preparation with gated entry, API-unavailable fallback cleanup, and native night entry/return. Chromium320/1440 and WebKit390/820 layouts were checked; supplied logos loaded transparently without light plates and both themes retained their correct marks. Night upper sky computed#020927 with no background image. Application action checked at1440/390/320 in both themes: no horizontal overflow,64px touch target, unchanged external destination, readable complete French/English labels. Emulated browser coverage is not a physical-device frame-rate certification.

The mechanical design scan was run once. Its gradient-text warning is the user-pinned SMARTT/Marrakesh identity; palette/radius advisories reflect the established night/glass system and the newly requested #020927 sky, now documented. The new entry glow is clipped away from the label and the entry face retains a92% pale/navy fill for contrast. No new runtime dependencies were added.

## 30 October 2026 — performance cleanup and official logo links

Build, strict unused-local/parameter typecheck, formatting and diff checks pass.
The 36 targeted cases across dark mode, theme refinement, footer interaction,
navigation motion, review composition and institutional links pass across the
combined runs. The initial run passed 31; three navigation cases exposed stale
36px navbar-thumb assertions (the accepted compact navbar already travels32px),
and two phone cases exceeded the sampling helper's five-second wait on the local
development run. Corrected the navbar expectation without changing CSS; bounded
the sampler at10seconds and the multi-engine flow at45seconds. All intermediate
position, travel-distance, persistent-node and settled-geometry assertions remain.
The three desktop cases passed again; both phone cases passed against the final
production build, in21.2s/25.4s, with no application changes.

Independent production verification additionally passed three frame-alignment
cases (FirefoxPC, WebKitphone/iPad), plus six light/dark smoke cases covering those
profiles. All four WOFF2 faces load; institutional links open the intended sites;
footer keyboard exploration/Escape works; no application errors, missing local
assets or horizontal overflow were found. External logo destinations were verified
separately; navigation tests intercept them without relying on third-party uptime.
These are browser/device emulations, not physical-device certification.

Appearance evidence:100 font-raster comparisons and160 deterministic footer
renders match pixel-for-pixel. Four settled reading screenshots (390/1440px,
light/dark) are byte-identical to the pre-optimisation build. Intro geometry,
colours and typography also match; moving artwork is compared at its stable bounds.
No native frame, video, crop, motion timing or canvas budget changed. Details and
controlled loading measurements are in docs/archive/performance-2026-10-30.md.
