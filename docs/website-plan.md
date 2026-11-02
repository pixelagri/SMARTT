> Historical planning record from before the full-site build. For the current implementation, read README.md, PRODUCT.md, DESIGN.md and docs/motion-production.md.

# SMARTT website working plan

27 October 2026. This is a planning record, not a selected page concept or a final scroll storyboard.

## Decisions already made

| Decision | Status |
| --- | --- |
| Preserve the selected Menara / snowy Atlas poster identity | User confirmed |
| French first, with an English version | User confirmed |
| React frontend and Vercel hosting | User's working choice |
| Start without a custom backend | Agreed scope; revisit only if needed |
| Visual concept before coding | User selected; saved in `.impeccable/config.json` |
| Approach Menara, open its lower central door, fill the screen with white light, then show white-page content | User-specified sequence; concept timing/production pending |
| Six Caps + MiSans Latin, with the poster/landing palette | User-fixed visual system; see `DESIGN.md` |
| Use 21st.dev frequently, adapted to the event | User requested |

## Source content ledger

The following is extracted from the two supplied images. It is evidence for copy development, not a claim that every detail is final or an instruction to publish it.

| Source-stated item | What it supports | Publication treatment |
| --- | --- | --- |
| SMARTT 2027, école thématique | Event name/type and year | Preserve spelling; do not invent the acronym's expansion |
| « Observer l’eau depuis l’espace » | French headline/tagline | Keep as the source wording; review any translation |
| Télédétection spatiale; cycle de l’eau; ressources en eau & environnement | Scientific scope | Use to explain the school clearly |
| FST Marrakech / Université Cadi Ayyad with Météo-France and CNES | Institutional context | Confirm wording, roles, and original logos |
| Application before 15 November 2026 | Deadline | Verify before launch; no exact cutoff time/zone supplied |
| Master 2/engineering students, doctoral students, researchers, managers | Intended audience | Explain eligibility without adding unsupported criteria |
| Expert presentations, spatial observations, methods, applications | Program structure | A thematic overview, not a dated agenda |
| SAR, optical, thermal, altimetry; Sentinel-1/2, Landsat, MTG, SWOT | Example scientific material | Verify final program and terminology |
| Data handling, processing chains, supervised use cases | Hands-on learning | Keep practical learning prominent |
| Short CV + motivation; laptop for practical sessions | Application/preparation details | Verify process and requirements |
| Several talks marked « À préciser » | Incomplete topics | Keep unpublished or clearly marked in drafts |
| Blank QR space | No usable application destination | Obtain the actual URL before wiring an application CTA |

Menara is the subject of the chosen artwork, not a confirmed event venue. No event-day dates, fees, accommodation arrangements, contact address, confirmed full schedule, or registration endpoint have been supplied. Do not infer an organizer's physical address as the venue.

## Reference assessment

[Spring I/O 2025](https://2025.springio.net/) combines an illustrated first screen, large event typography, compact floating navigation, a prominent action, and practical event sections. The useful lesson is that an expressive scene and clear information can coexist. SMARTT should develop its own composition, palette, application journey, and scientific story. Adding effects alone would not improve the result.

[21st.dev](https://21st.dev/) supplies many authors' React/TypeScript/Tailwind components through shadcn-compatible source. Use it as a curated supply of behaviors and structures. SMARTT's artwork and shared tokens must provide the consistency. Follow [official retrieval paths](https://21st.dev/mcp); check selected components rather than copying marketplace previews.

## Proposed information architecture

This sequence is a starting proposal to test in the concept phase, not a fixed stack of identical sections.

1. **Arrival:** SMARTT identity, what the school is, Marrakech context, key confirmed facts, and application access. The supplied landscape begins the Menara-door-light scene; see the visual concept.
2. **The school:** why satellite observation matters for water, what participants will learn, and the intended audience.
3. **Scientific program:** a clear thematic overview; add dates/times only when a real agenda exists.
4. **Hands-on workshops:** data, processing, and applications; explain the laptop/preparation requirement once confirmed.
5. **Experts and institutions:** source-backed people and organizations; publish biographies/photos/topics only when available and cleared.
6. **Practical information:** verified event dates, venue, travel, costs, accommodation, language, access, and contact.
7. **Applications:** eligibility, required material, verified deadline and destination, and a focused FAQ based on real questions.

Keep application access available without making the visitor complete the cinematic sequence. Use navigation and dedicated URLs when the information grows beyond a comfortable single-page structure.

## Delivery stages

| Stage | Concrete output | What resolves it |
| --- | --- | --- |
| Foundation | This rule set, product record, audited skills | Completed in setup |
| Content and motion brief | Verified essentials, application route, scene beats, available assets | Narrative supplied; organizer information and production decisions remain open |
| Visual concept | Desktop/mobile composition showing real poster identity and content | User-selected visual direction before implementation |
| Design specification | Tokens, responsive decisions, storyboard, asset inventory, component shortlist | Selected concept and feasible motion technique |
| Static build | Bilingual public content, navigation, real application link | Content and link verification |
| Motion integration | Signature scene, loading behavior, mobile/reduced-motion fallbacks | Approved scene and usable assets |
| Verification and preview | Browser evidence, accessibility checks, measured loading/interaction performance | Working complete local preview |
| Publication | Final content and deployment | Separate deployment task/decision after reviewable preview |

## Open decisions for the relevant phase

- Exact event dates and venue; application URL, cutoff time/zone, and whether the site collects applications itself.
- Final speaker list, talk topics, program, institutional roles, original logos, contact, practical arrangements, and costs.
- Exact pacing, camera/framing parameters, the door asset treatment, light transition, and desktop/mobile asset preparation for the specified narrative.
- Concept review of navigation, section layouts, mobile art direction, and the functional use of the sampled palette. Six Caps and MiSans Latin are fixed.
- React project packaging and public-content rendering approach; select once the actual implementation begins. Vercel does not require an Express backend for this scope.

## Completion standard for the future website

A new visitor can explain what SMARTT is and find how to apply; French and English journeys are complete; event facts are verified; the poster identity remains recognizable; the agreed signature scene works with a usable mobile/static alternative; application and navigation links work; the site has been checked visually and with keyboard, reduced motion, and measured performance. A screenshot alone does not establish those outcomes.
