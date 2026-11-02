# Historical Menara artwork frame sequence provenance

Prepared 27 October 2026; retired from the served website later that day when the user supplied the door-opening video. This record describes the **historical authored original-artwork fallback**, not the current player assets, a Higgsfield generation or an extraction from an AI video. The earlier Higgsfield request was rejected for insufficient credits; its exact result remains in `higgsfield-attempt-2026-10-27.md`. Current video provenance is in `video-asset-provenance.md`.

## Source and capture

- Source artwork: the user's `landingpage smartt.psd`, preserved on the desktop; the native layer exports are documented in `asset-provenance.md`.
- Render source: the approved SMARTT browser camera/lower-door/white-light animation at Git commit `4794386cba22a2a4777701db01dce90528f2b0f1`.
- The original base plate and ridge, lower-door texture halves, perspective transforms and white light are rendered by Chromium. The navbar, controls, information panels, live place lettering and satellite are hidden only in the capture page, without editing the original source files.
- The archived `assets/motion/interim-sequence/render-menara-frames.mjs` captured 144 settled samples of the original timeline. It expects that historical build running at the supplied preview URL. The current gated player is intentionally not a compatible capture source; use `scripts/extract-menara-video.mjs` for the current supplied video.
- Each sample is 1280 × 714 at device pixel ratio 1, encoded by Chromium's WebP encoder at quality 0.78. No image-generation or architecture replacement is involved.
- The former `public/images/sequence/` export is preserved outside the served tree at `assets/motion/interim-sequence/`. Its retained `manifest.json` records the historical runtime paths, dimensions, nominal 8-second playback duration, 18 samples per second and actual byte count. Each WebP has an adjacent JSON record with its frame number, timeline progress, source and SHA-256 hash. Historical manifest paths are evidence of the retired export and are not current website URLs.
- The completed 144-frame sequence transfers **3,843,104 bytes** before HTTP overhead (about 3.84 MB). All 144 files were checked against their hashes; the first landscape, intermediate close approach, lower-door opening and final white frame were inspected visually. This is a file-size and integrity check, not a frame-rate claim on a real device.

## Composition and limits

The first frame is the clean native landscape. The camera moves toward the lower central ground-floor doorway, opens the two authored texture halves and expands white light until the last frame is completely white. The upper doorway does not open. Text and the separate satellite are meant to remain independent page layers before playback.

This historical sequence preserved the source architecture. Its closest frames inherited the original raster's softness, particularly the 33 × 60 doorway crop. Those limits describe these retired captures, not the current supplied video. They are not evidence of a newly generated high-resolution architectural shot. The replacement preserves the lower-door and white-handoff intent using separately documented video frames.

Do not present these historical captures as generated video footage. They made the initial scroll/button player usable before the supplied clip arrived. The archive and legacy reproduction script remain available for provenance; neither is used by the current site.
