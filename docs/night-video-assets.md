# Night Menara media

The night source and artwork were supplied directly by the user on 29 October 2026. The originals remain unchanged in Downloads; owned byte-for-byte copies are retained at `assets/motion/menara-night-source.mp4` and `assets/motion/menara-night-artwork.jpg`.

- Video original: `Door_opens_with_white_light_92f558bc_1080p.mp4`.
- Artwork original: `Untitled-1.png_2K_20261027000555.jpg_e6137064_2K.jpg`.
- Video SHA-256: `50be28d004ba0924846cfe244c88e69bcfd49e56280787da3a26aca608ff0463`.
- Native video: 1920 × 1080, 143 frames, 24fps, 5.958333 seconds. Audio is omitted from web assets.
- Artwork: 2752 × 1536; WebP quality 96, original dimensions, 486,596 bytes.

## Delivery

`public/images/menara-night/manifest.json` describes all exports. Desktop retains every native frame at WebP quality 93 (15,899,408 bytes total), and mobile retains the same native resolution at quality 90 (12,242,080 bytes total). There is no enlargement, artificial sharpening or independently generated frame. Keeping the original 1080p height avoids losing portrait-crop detail.

The 2.4-second H.264 return is 1920 × 1080, 60fps, 144 frames, CRF 16, with fast-start metadata and no audio. It reverses all 143 source frames and duplicates one initial white endpoint. It ends on source frame zero. Explicit `fps=60` before passthrough encoding prevents an extra frame caused by the source's 24fps metadata; simply forcing an output frame limit previously discarded the final source frame. Decoded return frame 143 against native first frame: PSNR 40.59dB, mean absolute RGB difference 1.41/255. First desktop WebP against that native frame: PSNR 43.22dB, mean difference 1.37/255. Compression means these are visually corresponding images, not byte-identical pixels.

The native clip first exceeds 99% near-white pixels at frame 135; its last frame is 99.854% near-white (RGB channels ≥245, sampled at 160 × 90). The runtime must still paint its exact-white overlay before revealing the reading page.

## Composition and continuity

Use native video frame zero as the idle plate. The supplied JPG is similar but not geometrically identical and must not be crossfaded over the video. The approved upper sky is now solid `#020927`; the former JPG-derived filler is archived outside the served assets. Reflection movement samples native first-frame pixels below y=780/1080 (0.72222), never a separate artwork layer.

`sky-mask.png` is a native-size alpha mask measured from the first frame. The skyline spans rows 260–314. The script samples clear sky in x=1450–1699 through row 300, extrapolates the short remaining gradient, rejects isolated star flares, and estimates local antialiasing. It changes only the live title's alpha; it does not redraw mountain pixels. Reinspect the mask if the video source changes. The former duplicate `skyline-alpha.png` is archived as `assets/extraction/night-skyline-alpha.png`; the generator now writes only the runtime mask and its provenance sidecar.

## Reproduce

With Node, FFmpeg/FFprobe on PATH:

```
node scripts/extract-menara-night.mjs "path/to/video.mp4" "path/to/artwork.jpg"
```

Then use Python with Pillow and NumPy:

```
python scripts/extract-night-sky-mask.py
```

`--return-only` rebuilds the return clip while preserving matching exported frames. Frame SHA-256 lists and source hashes are saved alongside the manifest.

## Higgsfield enhancement status

The requested night video was uploaded to the connected Higgsfield account as media `a0b8b42b-3fff-4559-8434-ad5e049c298b`. The available connector catalog did not expose an executable video-upscale/enhancement tool for this request. No AI enhancement job or enhanced output was produced. These web assets therefore preserve the supplied native detail; they must not be described as AI-enhanced, 2K or 4K video. A genuine temporally consistent enhanced master can replace the extraction input later, with new provenance and visual verification.

The user explicitly approved continuing with native1080p for now after this limitation was explained. The signed-out web fallback was also inspected; no enhancement job was submitted.
