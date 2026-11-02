# Menara door video assets

## Supplied source

The user supplied `C:\Users\hatim\Downloads\Door_opens_with_white_light_9b67ae4b_1080p.mp4` on 27 October 2026 and requested a faster, smooth scroll-controlled introduction. The original file has not been modified. Its identical working copy is retained at `assets/motion/menara-door-source.mp4`, outside the public website assets.

- SHA-256: `2dbc896eb45ecf3680c3fc077381262406966d8cd7664f1b34ca63907a236263`
- Source size: 4,232,162 bytes.
- Video: H.264, 1920 × 1080, 24 fps, 144 native frames, 6.0 seconds.
- Audio: AAC stereo, 48 kHz. Audio is excluded from the visual introduction.
- Container encoder metadata says `Google`. The exact generation tool/model is not established by this metadata. No assistant-generated or Higgsfield-generated provenance is claimed for this clip.

The inspected source contains the Menara pavilion, snowy mountains, water and the opening lower central door. It has no baked SMARTT/MARRAKESH title or satellite, and no visible watermark was found in the inspected representative frames. Those separate live scene elements remain a website concern.

## Reproducible extraction

Run `node scripts/extract-menara-video.mjs` from the project root with FFmpeg and FFprobe installed. An optional first argument supplies a replacement source path. The script copies that source into the retained source location before extracting. Review any replacement clip and its white transition before using the resulting manifest: the currently recorded white-frame boundary belongs to this supplied clip.

The extraction uses FFmpeg 8.1 and WebP encoding at the video's native 1920 × 1080 resolution. Every one of the 144 native source frames is retained in order. There is no resizing, sharpening, frame interpolation, synthetic detail, retouching or baked title. Each frame has an adjacent JSON sidecar recording its source frame index/time, source hash, dimensions, extraction description and output hash. Re-exporting the retained source preserves its original supplied-path metadata.

| Variant | Dimensions | WebP quality | Frames | Total image bytes |
| --- | --- | --- | --- | --- |
| Desktop | 1920 × 1080 | 90 | 144 | 14,370,336 |
| Mobile | 1920 × 1080 | 85 | 144 | 11,307,140 |

These 28 October 2026 exports replace the earlier 1280 × 720/q78 desktop and 768 × 432/q76 mobile sets. They restore 2.25× and 6.25× as many source pixels respectively. The mobile set now saves transfer through encoding quality while preserving the same full-resolution 16:9 framing and frame indices. Its first image is 180,678 bytes; desktop frame zero is 219,174 bytes. Full-sequence compressed transfer increases to approximately 11.31 MB mobile / 14.37 MB desktop; the renderer must keep its decoded image window bounded. Decoding one native RGBA frame is approximately 8.3 MB.

The supplied poster artwork is 2752 × 1536 and is not pixel-identical to the generated video. Native exports recover detail previously discarded by web downsampling/compression; they cannot recreate poster detail absent from the supplied 1080p video. The idle plate and video continue to share the same frame zero to avoid a source-image jump.

The website manifest is `public/images/menara-video/manifest.json`. Its top-level `frames`, `width`, `height`, `quality` and `bytes` describe desktop images; `variants.mobile` provides the more compressed alternative with the same dimensions and frame indexes. Version `2dbc896eb45ec-native-1920-q90-q85` distinguishes these export settings from the source hash alone. `duration: 4.8` describes the nominal forward active-progress target: 1.25 times the original speed, with nominal 30 native frames per active playback second. The runtime waits for requested frame presentation and caps progress at three native frames per step, so decoding waits can extend elapsed time. Return timing is owned by the runtime. Scroll progression remains controlled by the visitor. The manifest also retains the original 24 fps and 6-second source duration.

## Native return video

`public/images/menara-video/return.mp4` contains all 144 original frames in reverse order, retimed to 2.4 seconds at 60fps. Its first frame is source frame 143 (near white); its final frame is source frame zero (the landscape). Encoding is H.264 High level 4.2, native 1920 × 1080, yuv420p, CRF17, medium preset, faststart and no audio. The file is 3,929,735 bytes, SHA-256 `e0e4c33da37a01107babd3aa718441a45e0a62329332e03b0006046f425c74f5`.

The same extraction script creates the clip, its adjacent `return.mp4.json` provenance sidecar and `manifest.returnVideo` metadata. Run `node scripts/extract-menara-video.mjs --return-only` to regenerate only this clip when the current frame exports match the retained source and encoding settings. The filter is `reverse,setpts=(PTS-STARTPTS)/2.5,fps=60`, followed by passthrough output timestamps. This sets the filter's frame rate before encoding; adding an output-rate conversion previously duplicated initial white frames, so the final pipeline is explicitly checked for correct source-frame mapping. No generated or interpolated frames are introduced.

FFprobe confirms 144 frames, exactly 2.4 seconds, 60fps and one video stream. The moov box precedes mdat for streaming startup. Decoded comparisons verify reverse frame 47 corresponds to source 96 and reverse frame 143 corresponds to source zero; the final frame's mean absolute RGB difference from the original decode is 1.61/255 (38.35dB PSNR), due to H.264 re-encoding. The runtime keeps the final video image visible until the matching native canvas frame is ready, preserving geometry at the landing handoff.

## Transition and framing observations

- First image: `/images/menara-video/desktop/frame-000.webp`.
- Door opening close-up example: `/images/menara-video/desktop/frame-096.webp`.
- Final image: `/images/menara-video/desktop/frame-143.webp`.
- The first frame has more water/reflection and less sky than the original supplied landing-page artwork. It must not be treated as pixel-identical to that artwork when joining the idle scene to the film.
- A 160 × 90 RGB inspection of every source frame found the first near-white image at native frame 128 (5.333 seconds in the source). Its sampled pixels are all at least RGB 250. The final source image is approximately RGB 252–253, rather than exact white. A small final website fade to `#FFFFFF` can make the content handoff exact without modifying the video frames.
- The complete final white plateau is retained, preserving all source frames and a smooth endpoint.

## Verification

All 288 upgraded WebP files were decoded at 1920 × 1080 and their SHA-256 hashes verified against their individual sidecars on 28 October 2026. Both 144-frame totals match the manifest; the retained source hash remains unchanged. Native pavilion detail and the skyline were visually inspected. Diagnostic crops are outside the repository at `C:/Users/hatim/AppData/Local/Temp/smartt-native-quality/`.

The native-pixel live-title mask was regenerated by `scripts/extract-video-sky-mask.py` at 1920 × 1080. The same physical sky sample/search region is measured at native resolution; the measured ridge lies between rows 260 and 315. Its 21,466-byte PNG and adjacent sidecar reference the upgraded desktop frame-zero hash. The mask clips live lettering and never introduces a second visible mountain layer. Original/native ridge and extracted alpha-edge crops were compared visually, and the mask source/output hashes were verified.
