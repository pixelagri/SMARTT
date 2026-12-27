# SMARTT-27 content and opening review — 3 November 2026

## Supervision and scope

The implementation was divided between opening composition and responsive navigation agents, with the primary agent updating bilingual content and an independent supervisor reviewing source changes and running browser regression checks. No deployment was created; the existing Vercel handoff remains in effect.

The reviewed changes put the live SMARTT-27/MARRAKESH title in front of the mountains, place supporting copy below it and identify the thematic school; add authentic Météo-France/CNES opening logos; replace the school context with four supplied French paragraphs and an English translation; simplify programme/speaker headings; show 2027 on January dates; use 15 December 2026 for the deadline; add direct Committee navigation and Anas CHARBAOUI; and remove only the footer L3G logo.

## Verification results

The final TypeScript/production build passed using a fresh temporary output directory (`npm run build -- --outDir C:/Users/hatim/AppData/Local/Temp/smartt-nov3-final-build`), as did the complete `npm run format:check` and `git diff --check`. No dependency or native-media export changed. The focused React review retained native links/buttons, hidden-state semantics, stable list keys and cleaned-up animation/listener lifetimes. The design scan's intentional gradient and established palette/type/radius advisories are recorded in `DESIGN.md`.

23 focused browser tests passed across the final verification runs:

- `npx playwright test tests/content-revision-nov3.spec.ts tests/navigation.spec.ts --workers=1`: 13 passed (the five new main profiles plus eight existing navigation tests).
- `npx playwright test tests/content-revision-nov3.spec.ts --grep "short portrait" --workers=1 --output test-results/short-portrait-nov3`: one additional test passed, checking four short-viewport/language/theme combinations after the final CSS correction.
- `tests/organising-committee.spec.ts`: four profiles passed, verifying the exact 21-name roster, affiliation order, responsive columns and absence of Coordination.
- `tests/organization-links.spec.ts`: two profiles passed, verifying actual native popup navigation for six opening and five footer logo links. Official destinations were intercepted locally rather than relying on third-party uptime.
- `npx playwright test tests/website.spec.ts --grep "the entry button plays|native return holds|ambient identity cycles" --workers=1`: three passed, covering the automatic word scramble, real button entry and white handoff, and native return continuity.

The new main profiles cover Chromium desktop French/light at 1440×900, Firefox desktop English/dark at 1280×900, WebKit tablet French/dark at 768×1024, WebKit phone English/light at 390×844, and Chromium compact French/dark at 320×568. Additional geometry checks cover 424×434 and 320×390 in both languages and themes. Existing navigation tests cover Chromium and WebKit phones, WebKit tablet, Firefox desktop, a 320px phone and a short landscape drawer.

Assertions verify foreground title visibility, supporting-copy ordering, all four context paragraphs, revised headings, January years, the new deadline, Committee hash/focus/highlight and heading clearance, smooth intermediate scroll positions, interruption/history, logo destinations, footer removal and absence of page errors or horizontal overflow. The tests retain real text animations and native navigation.

The navigation agent also checked 1101px, 1280px and 1440px desktop navbar geometry: the SMARTT wordmark remains centered, controls do not overlap, and equal 6px outer clearance is retained. The opening agent reviewed desktop, tablet, phone, compact phone and 844×390 landscape screenshots in light/dark variants.

## Issues found and corrected

- At 320×568, late text-reveal cleanup shifted the Committee heading to roughly 4px below navigation instead of the intended 32px. The smooth journey now follows the live destination through a bounded reveal-cleanup period and two final frames, while retaining immediate wheel/touch/keyboard/pointer interruption. The compact Committee and full navigation regression checks pass.
- In a 424×434 browser pane, the entry button overlapped the supporting text/date row. A narrow, short-viewport composition now sizes the title from available height and reduces copy spacing; geometry checks confirm clear separation between facts, entry action and partner logos at 424×434 and 320×390.
- Initial concurrent runs overburdened animation sampling and exceeded an old popup-test budget. The final motion runs use one worker and start sampling at the actual click, while the expanded eleven-link popup test has a 60-second total budget. No application timing was weakened to accommodate those harness corrections.

## Local screenshot evidence

Main-flow captures are under `test-results/core/content-revision-nov3-*`, with `opening.png` and `committee-navigation.png` for every profile. Short-viewport captures are under `test-results/short-portrait-nov3/content-revision-nov3-short-*/opening-*.png`. These are generated local QA artifacts and are excluded from Git.

This is browser-engine and viewport emulation, not certification of every physical phone or tablet. No Google Form was submitted, and no external organisation website was modified. Historical snapshots and the prior handoff tag remain available.
