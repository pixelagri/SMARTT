# SMARTT artwork provenance

## CNRS addition — 28 October 2026

`public/images/organizations/cnrs.png` is an unchanged official CNRS blue logo downloaded from https://www.pouchet.cnrs.fr/wp-content/uploads/2023/12/LOGO_CNRS_BLEU.png, linked as “Logo CNRS” on https://www.pouchet.cnrs.fr/ressources/. Dimensions: 875 × 863; 19,008 bytes. SHA256 `7FFFE67816724B3871176D7B6CBA580809745D51808D452F0559C6A288E4D0C7`. Visually inspected; preserve aspect ratio, original colour and clear space on white. Added at the user's request following the organiser's email, alongside the four existing poster extracts. This does not imply CNRS funding. The mark remains the institution's trademark; it is not a generated or redrawn asset.

Prepared 27 October 2026 from the user's original, layered PSD documents using PhotoCraft's native headless renderer. Original PSDs were read only and were not overwritten.

## Sources

- `C:/Users/hatim/Desktop/landingpage smartt.psd`: 2752 × 1536, 72ppi. SHA256 `68d3c748928eaa32f4b8bc998f758e09df4c3be9df5dbb56a19c641d6aaf2446`.
- `C:/Users/hatim/Desktop/poster smartt v4.psd`: 2480 × 3508. SHA256 `93da93c00e5a3a37e8b28d60738cd3e8e80f08125574b73a8ef9930866f59ed6`.

## Production exports

Paths below describe the original exports relative to `public/images/`. Retired
exports are now archived as detailed below and are not requested by the site.

| File | Dimensions | Evidence and intended use |
| --- | --- | --- |
| `layers/sky-mountains.webp` | 2752 × 1536 | Full clean composite with landing layers 4 (MARRAKESH), 5 (ridge foreground), and 6 (satellite) hidden. Still includes Menara, vegetation and reflection because the original base raster contains the whole landscape. PhotoCraft WebP quality 88. This is the no-lettering, no-satellite reference plate. |
| `layers/mountain-foreground.webp` | 2752 × 894 | Native landing layer 5, cropped to its visible canvas extent; exact original origin is x=0,y=642. Transparent above the mountain ridge. Includes the mountains and everything below. Exported losslessly to PNG through PhotoCraft, then encoded with FFmpeg/libwebp quality 88, compression 6. Use this file, rather than the larger intermediate, for the ridge overlay. |
| `layers/satellite-optimized.webp` | 318 × 216 | Native poster layer 12. Higher resolution than the 122 × 82 satellite in the landing PSD. Transparent background. Lossless WebP through FFmpeg. Position separately in code, below/clear of the navigation. |
| `organizations/fst-marrakech.png` | 463 × 174 | Exact native poster pixel layer 26, including original Arabic/French lettering. |
| `organizations/uca.png` | 174 × 217 | Exact native poster pixel layer 23. |
| `organizations/meteo-france.png` | 379 × 110 | Exact native poster pixel layer 24. |
| `organizations/cnes.png` | 365 × 118 | Exact native poster pixel layer 25. |
| `layers/menara-detail.png` | 300 × 400 | Crop from the clean plate: source x=1250,y=1000. Architectural inspection/animation reference, not a separate transparent pavilion. |
| `layers/central-door.png` | 33 × 60 | Crop from the clean plate: source x=1372,y=1285. The lower central ground-floor door, including a small edge of surrounding arch/threshold. |

The large `base.png`, `foreground.png`, `foreground.webp`, `satellite.png`, `satellite.webp` and `menara-detail.png` are retained in the non-served `assets/extraction/` directory. They are not copied into the public build. Use the production filenames above for website requests. They contain no generated imagery.

### Deployment cleanup — 30 October 2026

The unused `layers/central-door.png` and `layers/mountain-foreground.webp`
(including its metadata) are preserved in `assets/extraction/` under their same
basenames. They belonged to the retired authored doorway animation; the current
native video sequence does not use them. The unused night `artwork.webp` is
preserved as `assets/extraction/night-artwork.webp`, with its provenance. The
night sky now uses solid `#020927`, as approved by the user. The duplicate night
mask is retained as `assets/extraction/night-skyline-alpha.png`; only the identical
`public/images/menara-night/sky-mask.png` is served. No live artwork, frame,
resolution or encoding changed. The extraction scripts reproduce the active
mask and archive the reference artwork rather than republishing retired assets.

## Original composition coordinates

Coordinates are in the 2752 × 1536 landing artwork.

- Original MARRAKESH type layer: x=813,y=276,width=1126,height=468. Font is Six Caps; reproduce as live HTML text for independent animation.
- Original landing satellite: x=1315,y=102,width=122,height=82. New placement is a code decision, because the user requires it clear of the header.
- Native transparent ridge foreground: x=0,y=642,width=2752,height=894 after canvas clipping.
- Menara pavilion approximately spans x=1268..1505,y=1037..1345.
- Lower central dark door approximately spans x=1373..1403,y=1287..1343; center approximately x=1388,y=1315. The upper door must stay closed.

## Limitations and checks

The source PSD does not contain isolated door leaves or a fully separated pavilion/vegetation/reflection layer. Do not describe the whole clean plate as an isolated sky layer. Avoid moving the complete background plate and ridge overlay by unrelated large offsets: both include the same lower architecture. A camera approach can transform them together while letting the live title and independent satellite move differently.

The four institutional logos were visually inspected at native proportions. They are faithful raster extracts from user-provided material, not redrawn logos or AI-generated brand marks. Keep them proportional, on a light background, and do not stretch them or recolor the originals. Their presence in the source records intended institutional identities; organizers should confirm the final relationship wording before launch.

The clean composite, ridge overlay, satellite and logo exports were visually inspected. The black outside displayed on transparent previews represents transparency, not a baked black background. Source files remain unchanged; their hashes above match the inspected originals.
