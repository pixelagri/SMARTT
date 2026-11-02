"""Measure the native night first-frame skyline; no generated image content."""
from pathlib import Path
from hashlib import sha256
import json
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public/images/menara-night/desktop/frame-000.webp"
OUTPUT = ROOT / "public/images/menara-night/sky-mask.png"
pixels = np.asarray(Image.open(SOURCE).convert("RGB"), dtype=np.float64)
height, width = pixels.shape[:2]
scale = height / 1080
start, end = round(250 * scale), round(350 * scale)
# This strip remains clear of the ridge through row 300 and follows the sky's
# nonlinear gradient. A short extrapolation covers the few deeper valleys.
# Consecutive vertical pixels and an 11px horizontal median reject isolated
# star flares, preserving the continuous measured mountain silhouette.
fit_first, fit_last = round(255 * scale), round(301 * scale)
x_start, x_end = round(1450 * width / 1920), round(1700 * width / 1920)
sky = np.median(pixels[:fit_last, x_start:x_end], axis=1)
slope, intercept = np.polyfit(np.arange(fit_first, fit_last), sky[fit_first:fit_last], 1)
predicted = np.vstack([sky, [slope * row + intercept for row in range(fit_last, end)]])
distance = np.linalg.norm(pixels[start:end] - predicted[start:end, None, :], axis=2)
changed = distance > 12
consecutive = max(5, round(8 * scale))
count = changed.shape[0] - consecutive + 1
continuous = np.logical_and.reduce([changed[offset:offset + count] for offset in range(consecutive)])
if not continuous.any(axis=0).all():
    raise ValueError("Unresolved skyline; inspect the source before changing segmentation")
skyline = start + np.argmax(continuous, axis=0)
radius = max(3, round(5 * width / 1920))
padded = np.pad(skyline, (radius, radius), mode="edge")
skyline = np.median(np.stack([padded[offset:offset + width] for offset in range(radius * 2 + 1)]), axis=0).astype(int)

alpha = np.zeros((height, width), dtype=np.uint8)
for x, edge in enumerate(skyline):
    first = max(0, edge - 2)
    alpha[:first, x] = 255
    foreground = np.median(pixels[edge + 2:edge + 6, x], axis=0)
    coverage = 0
    for row in range(first, edge + 3):
        direction = foreground - predicted[row]
        measured = float((pixels[row, x] - predicted[row]) @ direction) / max(1.0, float(direction @ direction))
        coverage = max(coverage, float(np.clip(measured, 0, 1)))
        alpha[row, x] = round(255 * (1 - coverage))
mask = np.dstack([np.full((height, width, 3), 255, dtype=np.uint8), alpha])
Image.fromarray(mask).save(OUTPUT, optimize=True)
metadata = {
    "source": "/images/menara-night/desktop/frame-000.webp",
    "sourceSha256": sha256(SOURCE.read_bytes()).hexdigest(),
    "sourceVideoSha256": json.loads((SOURCE.parent.parent / "manifest.json").read_text())["sourceSha256"],
    "operation": "Measured native night-skyline alpha; no new imagery",
    "dimensions": {"width": width, "height": height},
    "skylineRows": {"min": int(skyline.min()), "max": int(skyline.max())},
    "searchRows": [start, end],
    "colorDistanceThreshold": 12,
    "consecutivePixels": consecutive,
    "horizontalMedianPixels": radius * 2 + 1,
    "skyReference": {"xStart": x_start, "xEndExclusive": x_end, "lastMeasuredRow": fit_last - 1},
    "bytes": OUTPUT.stat().st_size,
}
OUTPUT.with_suffix(".png.json").write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
print(json.dumps(metadata, indent=2))
