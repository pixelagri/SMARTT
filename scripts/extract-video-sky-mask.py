"""Extract the native first-frame skyline for live identity masking.

Run from the project root with Python, Pillow and NumPy. This derives alpha from
the supplied video's actual pixels; it does not redraw or generate the skyline.
The sampled sky strip and search band are specific to the recorded source clip.
"""

from hashlib import sha256
from pathlib import Path
import json

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public/images/menara-video/desktop/frame-000.webp"
OUTPUT = ROOT / "public/images/menara-video/sky-mask.png"
pixels = np.asarray(Image.open(SOURCE).convert("RGB"), dtype=np.float64)
height, width = pixels.shape[:2]
if (width, height) != (1920, 1080):
    raise ValueError("Reinspect the native skyline before using a different source size")

# Coordinates follow the same source strip/search band at native 1080p.
sky_x_start, sky_x_end = 1395, 1665
sky_last_row, fit_start = 300, 255
search_start, search_end = 225, 360
consecutive_pixels = 5

# This strip is unobstructed sky through row 300. Its row medians follow the
# source gradient; a short measured extrapolation covers the deepest valleys.
sky = np.median(pixels[: sky_last_row + 1, sky_x_start:sky_x_end], axis=1)
slope, intercept = np.polyfit(
    np.arange(fit_start, sky_last_row + 1), sky[fit_start : sky_last_row + 1], 1
)
sky = np.vstack([sky, [slope * row + intercept for row in range(sky_last_row + 1, search_end)]])
distance = np.linalg.norm(
    pixels[search_start:search_end] - sky[search_start:search_end, None, :], axis=2
)
changed = distance > 10
band_rows = changed.shape[0] - consecutive_pixels + 1
consistent = np.logical_and.reduce([
    changed[offset : offset + band_rows] for offset in range(consecutive_pixels)
])
if not consistent.any(axis=0).all():
    raise ValueError("Skyline was not detected in every column; inspect source before export")
skyline = search_start + np.argmax(consistent, axis=0)

alpha = np.zeros((height, width), dtype=np.uint8)
for column, boundary in enumerate(skyline):
    # Preserve the source's antialiased edge. Estimate coverage against the
    # neighbouring actual mountain color and require monotonic occlusion.
    first = int(boundary) - 2
    alpha[:first, column] = 255
    candidates = pixels[boundary + 1 : boundary + 5, column]
    background = sky[boundary]
    foreground = candidates[np.argmax(np.linalg.norm(candidates - background, axis=1))]
    coverage = 0.0
    for row in range(first, int(boundary) + 3):
        direction = foreground - sky[row]
        strength = float(direction @ direction)
        measured = float((pixels[row, column] - sky[row]) @ direction) / max(1.0, strength)
        coverage = max(coverage, float(np.clip(measured, 0, 1)))
        alpha[row, column] = round(255 * (1 - coverage))

# White RGB with sky=opaque / mountains+water=transparent works with CSS's
# default alpha mask mode. No image pixels are used as an extra visible layer.
mask = np.dstack([np.full((height, width, 3), 255, dtype=np.uint8), alpha])
Image.fromarray(mask).save(OUTPUT, optimize=True)
metadata = {
    "source": "/images/menara-video/desktop/frame-000.webp",
    "sourceSha256": sha256(SOURCE.read_bytes()).hexdigest(),
    "sourceVideoSha256": json.loads((ROOT / "public/images/menara-video/manifest.json").read_text())["sourceSha256"],
    "operation": "Native-pixel sky segmentation, per-column measured skyline, local antialiased coverage; no generated or redrawn imagery",
    "script": "scripts/extract-video-sky-mask.py",
    "dimensions": {"width": width, "height": height},
    "alpha": "255 above the native ridge; 0 below; local native edge coverage preserved",
    "skylineRows": {"min": int(skyline.min()), "max": int(skyline.max())},
    "skyReference": {"xStart": sky_x_start, "xEndExclusive": sky_x_end, "lastMeasuredRow": sky_last_row},
    "searchRows": [search_start, search_end - 1],
    "colorDistanceThreshold": 10,
    "consecutiveMountainPixels": consecutive_pixels,
    "outputSha256": sha256(OUTPUT.read_bytes()).hexdigest(),
    "bytes": OUTPUT.stat().st_size,
}
OUTPUT.with_suffix(OUTPUT.suffix + ".json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
print(json.dumps(metadata, indent=2))
