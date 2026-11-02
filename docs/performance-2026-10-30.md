# Performance refinement — 30 October 2026

The accepted appearance, content, native artwork resolution, frame quality,
animation timings, glass material and navigation behaviour are preserved. Work
remains on the committee review branch; the original public checkpoint is intact.

## Changes and verified effects

- Repackage the four original font files as WOFF2 without subsetting or changing
  glyph outlines, metrics, kerning or font weights. Original source fonts and
  licence notices remain in the repository. Total font payload is **602,064 →
  220,932 bytes**, a **63.3% reduction**.
- Reuse the footer's typed-array work buffers and invariant calculations instead
  of allocating them for each drawing pass. Rendering dimensions, frame-rate
  limits, colours and interaction behaviour are unchanged. The separate footer
  audit compared 160 deterministic renders with identical pixel output.
- All eight institutional-logo placements now use native links to verified
  official websites. This requested navigation change adds no third-party
  runtime or tracking script.

Unused extraction intermediates and original font sources are retained outside
the deployed `public` directory. They are source material, not expendable artwork.
Superseded footer options and unused code are removed separately; no active
feature is removed.

## Repeatable local measurements

No real-user Core Web Vitals dataset was available for this private review audit.
These are **local laboratory observations**, not field measurements or a promise
of the same improvement on every device. No analytics service was introduced.

Baseline: compiled `c1edcc1` snapshot at `http://127.0.0.1:5190/`.
Refinement: production build at `http://127.0.0.1:5191/`, after the font,
footer-buffer and institutional-link updates, before the final dormant footer
options and dead CSS cleanup. Timing comparisons therefore refer to that
intermediate refinement, not to the final hosted deployment.
Both use `?theme=dark&banner=photo`, French, no interaction, Chromium
**156.0.8078.4** through the repository's Playwright, fresh contexts, disabled
browser cache and the same local Vite preview server. Three navigations per
profile; resource sizes and LCP are observed through browser performance APIs.

| Profile | Conditions | Before LCP, median [range] | After LCP, median [range] |
| --- | --- | --- | --- |
| Phone | 390×844, DPR 3, CPU 4× slowdown, 1.6 Mbps download, 150 ms latency | 7.844 s [7.812–7.944] | 6.172 s [6.088–6.220] |
| Desktop | 1440×900, DPR 1, CPU 1×, 10 Mbps download, 40 ms latency | 1.584 s [1.576–1.600] | 1.244 s [1.244–1.264] |

| Payload signal | Before | After |
| --- | ---: | ---: |
| Fonts, both profiles | 602,064 B | 220,932 B |
| Phone initial encoded response bodies | 1,491,790 B | 1,110,946 B |
| Desktop initial encoded response bodies | 1,643,086 B | 1,262,242 B |

The **final** build additionally reduced the compiled JavaScript from 471.96 to
465.22 kB (gzip 155.50 → 153.06 kB), and compiled CSS from 59.72 to 59.43 kB.
This is a build-size measurement; final hosted load timing remains unmeasured.

The accepted pre-optimisation review is preserved on GitHub by the annotated tag
`checkpoint-before-performance-2026-10-30`, pointing to `c1edcc1`. The original
production branch and earlier checkpoints are unchanged.

The deliberately disabled cache makes the first-frame image and canvas-fetch
requests count twice. A separate normal fresh-context check confirmed that the
second request reuses the first body: 196,856 bytes transferred for the image,
300 bytes for the fetch validation/header. This is **not** evidence of a full
duplicate image download for ordinary visitors. The frame player was not changed.

The intro's changing scramble text makes observed layout-shift values variable;
they are not used as a claimed optimisation gain. A single Lighthouse 13.6.0
diagnostic and trace supported the font/network diagnosis but was not used as a
before/after score claim. Its lower-image-quality recommendations were deliberately
not applied. The native 1080p frame assets remain unchanged.

## Appearance checks

- Exact before/after DOM geometry and computed-style comparison at **390 px and
  1440 px**, in both light and dark themes, found no differences in the sampled
  logo, controls, title, entry button, navigation and reading-section bounds,
  font settings or colours.
- Eight before and eight after screenshots cover the opening and reading page in
  these four viewport/theme combinations. Moving water, scramble letters and
  other ongoing motion naturally occur at different moments; stable composition
  is unchanged. A second geometry and raster check against the **final cleanup
  build** also passes: all four settled reading-page PNGs are byte-for-byte
  identical to their baseline captures.
- **100 browser raster comparisons** cover all four original/WOFF2 font pairs at
  12, 16, 24, 48 and 96 px using French accents, ligatures, punctuation, dates and
  English copy. Every canvas pixel channel and measured text width is identical.
- Logo-link checks cover all eight placements, bilingual accessible labels and
  preserving frame zero when a logo opens its official destination.

Raw local measurement JSON, the Lighthouse diagnostic/trace, geometry snapshots,
font-raster results and screenshots were saved under the task's temporary
`smartt-perf` evidence directory, rather than added to the deployable site.
See `docs/qa.md` for the final functional and cross-browser test results.
