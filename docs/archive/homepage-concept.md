> Historical planning record from before the full-site build. For the current implementation, read README.md, PRODUCT.md, DESIGN.md and docs/motion-production.md.

# Homepage concept: entering through light

Status: visual concept for review before website coding. The user's narrative, palette identity, and fonts are fixed; composition details and timing below are proposals.

## The experience

Arrive in the supplied landscape: MARRAKESH stands behind the Atlas, Menara is centered across the water, and the satellite remains a small part of the scene. The header identifies SMARTT 2027 and offers clear navigation, language access, and Candidater. Supporting MiSans text immediately explains « Observer l’eau depuis l’espace ».

Scroll toward the lower central doorway. MARRAKESH and the landscape move as one authored scene with appropriate depth; the readable navigation remains available. The exact camera trajectory should be defined from actual image anchors, not arbitrary wheel-event increments.

Near the pavilion, the middle ground-floor door opens on two leaves. White light emerges through the existing arched opening and expands to cover the viewport. That white becomes the real content page background; the content then appears without a second unrelated scene or loading interruption.

## Proposed beats

| Beat | Visual state | Key rule |
| --- | --- | --- |
| Arrival | Original landscape, complete MARRAKESH, SMARTT identity and event purpose | The visitor understands the event before interacting |
| Approach | Camera closes in on Menara and the lower middle door | Keep the original building, silhouette, and perspective coherent |
| Opening | Only the lower middle door opens inward; upper door and side arches stay unchanged | Prepare door leaves, opening matte, and inside light separately |
| White handoff | Light expands smoothly to `#FFFFFF` | Avoid a repeated strobe or a hard flash; scroll reversal must be controlled |
| Reading | White content with MiSans hierarchy and the same header/action system | Keep content in semantic page flow and application links real |

No fixed scroll length, duration, video codec, or frame count is approved yet. Test pacing with the actual assets before selecting those values.

## Recommended production approach

Control the camera move, heading behavior, and white handoff in the website timeline, so the scene can follow scrolling accurately and reverse predictably. Use high-resolution original artwork/layers for that move. Use Higgsfield for the specific door-motion/light material that needs synthesis, composited against the original facade where necessary.

An all-in-one generated zoom clip is an option to test, not an assumed implementation. The very large zoom from a tiny pavilion risks regenerated architecture and text drift. The current Higgsfield still is a concept test: it demonstrates the intended door/light beat, but its surroundings and fine facade details were regenerated, so it is not a geometry-locked production plate.

The landing PSD has separate title, satellite-sized layer, foreground/base artwork, fill, and atmosphere. It has no separately named door layer. Production preparation should isolate the actual pavilion/door and hidden reveal areas, using the source at sufficient resolution, and align a closed-door plate with any generated opening material.

## Mobile and accessibility

The portrait concept keeps the complete Six Caps MARRAKESH lettering, event purpose, application access, and pavilion. Camera framing and any media encoding should be designed separately for it. A source-layer sky seam was repaired in the concept copy; account for that boundary when preparing final layered exports rather than assuming a desktop crop will work.

Keep a visible skip-introduction route. Reduced-motion visitors should receive the useful landscape and immediate access to the white content without the zoom/full-frame light movement. Fast scrolling, anchor links, restored scroll positions, reverse scrolling, and orientation changes need explicit behavior in the eventual implementation.

## Concept files

- `../concepts/homepage-v1/homepage-desktop.png`: original landscape with real-font header and purpose text.
- `../concepts/homepage-v1/content-after-light.png`: proposed first white-content viewport.
- `../concepts/homepage-v1/mobile/smartt-home-mobile-concept-v1.png`: portrait composition with actual fonts.
- `../concepts/homepage-v1/scroll-storyboard.png`: arrival, approach, door test, and content handoff.
- Editable PhotoCraft files and provenance records are alongside the previews.

## Higgsfield test

One GPT Image 2.5 image was generated with the two supplied image references, high quality, 2k, 16:9. Its quoted preflight cost was 2.75 credits. Job `13087b10-7286-4337-b4e0-d4f0400e241a` completed. No full video was submitted. The prompt asks to remove the orange annotation, retain the upper door/side arches, and open only the lower middle door with white light. The original reference images and PSDs were not changed.
