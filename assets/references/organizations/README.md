# L3G organisation marks

The user supplied these authentic light/dark L3G logos on 30 October 2026.
The PNG originals in this directory are byte-for-byte copies of the files in
`C:\Users\hatim\Downloads`; the source files remain untouched.

| Original | Native dimensions | Bytes | SHA-256 |
| --- | --- | --- | --- |
| `l3g.png` | 1280 × 937 | 668210 | `dff4b6b9956bdf6ff0180395421beb5496b495e3aaf16baf35fc47a754ef2415` |
| `l3g-white.png` | 10000 × 7467 | 1866414 | `1b686286fe00aefd3c89f5fbe4ae2f27997bacfc8e149b91321563f975455fed` |

## Web delivery

The public WebP derivatives are proportionally resized to 800 pixels wide using
FFmpeg 8.1 Lanczos resampling, then encoded with lossless WebP compression.
There is no redrawing, recolouring, background plate, crop, or AI generation.
Both versions retain their supplied transparency. Their slightly different
aspect ratios are inherited from the originals and should be respected with
`object-fit: contain`.

| Public derivative | Dimensions | Bytes | SHA-256 |
| --- | --- | --- | --- |
| `public/images/organizations/l3g.webp` | 800 × 586 | 279206 | `c7a286890db66bcd930e49cb342956d74e59f89a93e9e141ff8f21f70761c700` |
| `public/images/organizations/l3g-white.webp` | 800 × 597 | 93924 | `9d2307142d7c58c755b1386849fa4a0b8d6124fefbe3a4c0b6f6ac274bbfce3e` |

Decoded RGBA bytes were compared against the intermediate PNG derivatives and
match exactly, including fully transparent pixel colour channels. Lossless WebP
saves 31.8% and 41.2% respectively compared with the 409240-byte and 159809-byte
PNG delivery alternatives. Only the WebP versions are shipped.

The white original requires approximately 299 MB of decoded RGBA pixels;
its public derivative requires approximately 1.91 MB. The original remains
available here for future high-resolution exports but is not shipped to browsers.

Reproduce each derivative from the repository root (Python 3.14 with Pillow and
WebP support, plus FFmpeg 8.1):

```powershell
@'
from io import BytesIO
from pathlib import Path
from PIL import Image
import subprocess

for stem in ['l3g', 'l3g-white']:
    png = subprocess.check_output([
        'ffmpeg', '-hide_banner', '-loglevel', 'error',
        '-i', f'assets/references/organizations/{stem}.png',
        '-vf', 'scale=800:-1:flags=lanczos', '-pix_fmt', 'rgba',
        '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'
    ])
    source = Image.open(BytesIO(png)).convert('RGBA')
    output = Path(f'public/images/organizations/{stem}.webp')
    source.save(output, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    assert Image.open(output).convert('RGBA').tobytes() == source.tobytes()
'@ | py -3.14 -
```

## Official destination

The existing official UCA research directory page was checked on 30 October 2026:
<https://ucarech.uca.ma/open-research/laboratoire.php?id=162>.
It identifies the Laboratoire de Géoressources, Géoenvironnement et Génie civil
at the Faculté des Sciences et Techniques Guéliz. This is the lab's existing
official website destination; do not invent a separate L3G domain.
