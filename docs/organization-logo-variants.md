# Supplied dark-mode organisation marks

On 30 October 2026, the user supplied five `*-white.png` logo variants in
`dist/images/organizations/` and requested these in dark mode without light plates.
The files were copied byte-for-byte into `public/images/organizations/` before any
build could replace `dist`. The user-created originals were not changed.

| File                      | Native size | SHA-256                                                            |
| ------------------------- | ----------- | ------------------------------------------------------------------ |
| `cnes-white.png`          | 365 × 118   | `a22496df63aade7f6b0d8266592bd218032dc01c345c3f6fba6fd79cfb3e3be1` |
| `cnrs-white.png`          | 875 × 863   | `654a5327967365ed2bdb1b3a76d76b2c3c26c31131768dc93844d8f325b473d1` |
| `fst-marrakech-white.png` | 463 × 174   | `e1ef3dba25343919cf851d35f6b9ad37b05c2cb3dedd5cc36f6bea68b5bd9d6a` |
| `meteo-france-white.png`  | 379 × 110   | `43b56bdeca452591a561af67de01653e1ce5e7fe2dda5a43fd333cbee2f65fc8` |
| `uca-white.png`           | 174 × 217   | `96f3ed79d53e2702d29fecfb9b5137be401dd046dc4c73a2a503587e06cc3e5b` |

All files are RGBA PNGs with transparent pixels. They are rendered directly,
proportionally, without CSS inversion or generated recolouring. Original colour
assets continue to be used in light mode. `organizationLogo(name, theme)` selects
the appropriate asset for opening and footer groups.

## Official destinations — verified 30 October 2026

All ten institutional logo placements (four in the opening, six above the
footer) are native links. They open a new tab so the visitor retains the current
SMARTT scene. Links have an accessible French/English new-tab notice and
`rel="noopener noreferrer"`; no click handler or third-party script is needed.

| Organisation          | Official website                                            |
| --------------------- | ----------------------------------------------------------- |
| FST Marrakech         | https://www.fstg-marrakech.ac.ma/                           |
| Université Cadi Ayyad | https://www.uca.ma/                                         |
| CNRS                  | https://www.cnrs.fr/                                        |
| Météo-France          | https://meteofrance.fr/                                     |
| CNES                  | https://cnes.fr/                                            |
| L3G                   | https://ucarech.uca.ma/open-research/laboratoire.php?id=162 |

These homepages were checked directly. Météo-France uses its institutional site,
appropriate to the event collaboration. L3G links to its official UCA research
directory entry.

Desktop (1440px) and phone (390px) before/after checks found identical logo
positions and dimensions in the initial performance update. The link regression checks now cover all ten placements
in light/French and dark/English, including native new-tab navigation and keeping
the opening sequence at frame zero when a logo is activated.

## Supplied L3G marks — 30 October 2026

The authentic colour and white L3G logos now join FST in the opening glass capsule
and replace the text-only lab affiliation in the institutional footer. Unmodified
source PNGs are archived in `assets/references/organizations/`, with hashes and
reproduction instructions in its README. Delivery uses proportionally resized
800px-wide lossless WebP assets (279,206 and 93,924 bytes), with exact decoded
RGBA equality to the resized PNG exports. Transparency is preserved; no
recolouring, white plate or generated artwork is used. The theme preloader now
uses the shared asset helper so both PNG and WebP variants decode before the swap.

## L3G Laboratory wordmark — 1 January 2027

The user supplied `Texte_L3G_EN_couleur.png` to replace the pictorial L3G mark (kept
unchanged as `assets/references/organizations/l3g-laboratory-en-supplied.png`).
`l3g-laboratory.png` is trimmed and resized; `l3g-laboratory-white.png` is the same
shape in white for dark mode. On phones it sits under the faculty mark in the opening.

## AMUSS — 27 December 2026

The user supplied `AMUSS_Logo_Fond-Blanc.png` (kept unchanged as
`assets/references/organizations/amuss-supplied.png`). `amuss.png` removes its white
background. `amuss-white.png` is derived for dark mode: navy becomes white and the
globe and leaves keep their colours. Replace it if an official dark-background mark
is supplied. No official website was found, so the mark is not a link.
