"""Repack the original fonts as WOFF2 without subsetting or altering tables.

Requires fonttools[woff] (validated with fontTools 4.68.0 / Brotli 1.2.1).
Original installed font files remain in assets/fonts for reproduction.
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.ttLib.woff2 import WOFF2FlavorData

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "assets/fonts"
OUTPUT = ROOT / "public/fonts"

for name in (
    "MiSansLatin-Regular.otf",
    "MiSansLatin-Medium.otf",
    "MiSansLatin-Semibold.otf",
    "SixCaps.ttf",
):
    source = SOURCES / name
    destination = OUTPUT / f"{source.stem}.woff2"
    with TTFont(source, recalcTimestamp=False) as font:
        font.flavor = "woff2"
        # Preserve every original table byte; compression alone is sufficient.
        font.flavorData = WOFF2FlavorData(transformedTables=set())
        font.save(destination)
    with TTFont(source) as original, TTFont(destination) as compressed:
        # WOFF2 drops the empty signature table and marks lossless compression.
        if "DSIG" in original:
            assert original["DSIG"].usNumSigs == 0
        assert set(original.reader.keys()) - {"DSIG"} == set(compressed.reader.keys())
        for tag in original.reader.keys():
            if tag == "DSIG":
                continue
            before, after = original.reader[tag], compressed.reader[tag]
            if tag == "head":
                # Container checksum and WOFF2's lossless-compression flag only.
                before = before[:8] + bytes(4) + before[12:]
                after = after[:8] + bytes(4) + after[12:]
                before = before[:16] + (int.from_bytes(before[16:18], "big") & ~0x800).to_bytes(2, "big") + before[18:]
                after = after[:16] + (int.from_bytes(after[16:18], "big") & ~0x800).to_bytes(2, "big") + after[18:]
            assert before == after, f"Font table changed: {name}/{tag}"
    print(f"{name}: {source.stat().st_size:,} -> {destination.stat().st_size:,} bytes; all rendering tables match")
