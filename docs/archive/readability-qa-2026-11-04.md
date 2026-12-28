# Reading and navigation refinement — 4 November 2026

The verified flow is local opening → keyboard entry → justified reading paragraphs and their line wipes → left-aligned navbar → mobile drawer or desktop Committee navigation. The opening stripe uses 20% white in light mode and 20% navy in dark mode, with a 20px blur. SMARTT-27 is the first visible and keyboard-reachable navbar item; the other controls follow it.

## Environment and coverage

The existing Playwright workflow tested `http://127.0.0.1:5176`. The affected platform navigation test separately uses a local preview of the fresh `smartt-readability-build` production output at `http://127.0.0.1:5178`. No browser dependencies were installed and no site was deployed.

All eight focused profiles passed in `tests/readability-refinement.spec.ts`:

| Browser | Viewport | Language | Theme |
| --- | --- | --- | --- |
| Chromium | 1440 × 900 | French | Light |
| Firefox | 1440 × 900 | English | Dark |
| WebKit | 768 × 1024 | French | Dark |
| Chromium | 768 × 1024 | English | Light |
| WebKit | 390 × 844 | French | Light |
| Chromium | 390 × 844 | English | Dark |
| Chromium | 320 × 568 | French | Dark |
| WebKit | 320 × 568 | English | Light |

The checks verify meaningful opening content and page title, no Vite error overlay or page exceptions, stripe colour/opacity/blur, logo-first DOM and visual order, no control overlap or horizontal overflow, minimum 44px control heights, Escape focus restoration, drawer inertness, and Committee URL/focus/active state. Screenshots cover each opening and reading layout. The main agent also visually reviewed the desktop opening in both themes and the desktop/phone navigation.

Each of the four context paragraphs is measured during the real split-line wipe and after native markup restoration. The tests compare exact text content, paragraph height and line count, and measure actual glyph bounds to confirm justified full lines and naturally short final lines. Completed paragraphs have no remaining split wrappers.

## Reflow correction

Initial tests exposed a real one-line height change when automatic hyphenation reflowed native paragraphs after SplitText cleanup. Reading paragraphs now use manual hyphenation. At 320px, the literal hyphen in `multi-capteurs` still created a native break opportunity that SplitText's default word measurement did not preserve. The installed SplitText implementation and type declarations were inspected; its supported regular-expression `wordDelimiter` now preserves spaces and literal-hyphen breaks for plain paragraph targets containing a hyphen. Original text is restored unchanged, and animation timing, lazy splitting and cleanup remain intact. The final eight-profile run passes the stricter text and geometry checks.

## Evidence

The focused command was `npx playwright test tests/readability-refinement.spec.ts --workers=1 --output C:/Users/hatim/AppData/Local/Temp/smartt-readability-verified-2026-11-04` (eight passed). Each profile directory there contains `opening.png` and `reading.png`; diagnostic traces from earlier failed runs remain in separate temporary directories. Generated evidence is outside the repository.

The two affected existing core tests also passed: `npx playwright test tests/website.spec.ts tests/glass-controls.spec.ts --grep "the entry button plays|compact glass navbar scrambles" --workers=1`. These preserve actual entry/white handoff, the brand's hover and keyboard scramble, stable width, accessible label and native cinematic return. Historical centered-brand and keyboard-predecessor assertions now reflect the approved leftmost logo. The platform test selects its menu by actual visibility, including the current 1100px drawer breakpoint.

Three production-preview profiles passed for the affected platform navigation test: Chromium desktop 1440 × 900, Chromium phone 320 × 740 and WebKit tablet 1024 × 768. The command used `SMARTT_PREVIEW_URL=http://127.0.0.1:5178` and `npx playwright test --config playwright.platform.config.ts --grep "pointer or touch entry plays" --project chromium-pc --project chromium-small-phone --project webkit-ipad-landscape --workers=1`. This covers real button/touch entry, responsive navigation, language switching, menu closure and programme navigation. A preliminary run against the development server encountered an unavailable aborted-manifest response body in the Chromium test harness; the fresh production-preview run passed without an application change for that issue.

In total, 13 final browser cases passed. The main agent's final production build, complete formatting check and diff whitespace check also passed. The main agent separately exercised the visible local preview through computer use and left it open for review.

This is local browser-engine and viewport coverage. It does not certify physical-device rendering or hosted production behaviour.
