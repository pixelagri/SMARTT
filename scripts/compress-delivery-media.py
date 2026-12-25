"""Re-encode the entry frames for delivery, from a folder holding the original exports.

Usage: python scripts/compress-delivery-media.py <originals-folder>
Frame 000 stays untouched: it is the idle plate and must match the return film.
Dimensions, frame count, names and order are unchanged.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

originals = Path(sys.argv[1])
images = Path(__file__).resolve().parent.parent / "public" / "images"
QUALITY = {"desktop": 76, "mobile": 68}


def encode(job):
    source, target, quality = job
    with Image.open(source) as image:
        image.convert("RGB").save(target, "WEBP", quality=quality, method=6)
    if target.stat().st_size >= source.stat().st_size:
        target.write_bytes(source.read_bytes())


jobs = []
for scene in ("menara-video", "menara-night"):
    for variant, quality in QUALITY.items():
        for source in sorted((originals / scene / variant).glob("frame-*.webp")):
            if source.stem != "frame-000":
                jobs.append((source, images / scene / variant / source.name, quality))
with ThreadPoolExecutor(4) as pool:
    list(pool.map(encode, jobs))

for scene in ("menara-video", "menara-night"):
    path = images / scene / "manifest.json"
    manifest = json.loads((originals / scene / "manifest.json").read_text(encoding="utf-8"))
    size = lambda v: sum(f.stat().st_size for f in (images / scene / v).glob("frame-*.webp"))
    manifest["version"] = manifest["version"].split("-")[0] + "-1920-q76-q68"
    manifest["quality"], manifest["bytes"] = QUALITY["desktop"], size("desktop")
    mobile = manifest["variants"]["mobile"]
    mobile["quality"], mobile["bytes"] = QUALITY["mobile"], size("mobile")
    path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(scene, manifest["version"], manifest["bytes"], mobile["bytes"])
