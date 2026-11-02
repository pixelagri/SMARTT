# Selected navigation and current header

## Supplied Tahoe glass material — 28 October 2026

The user supplied the full `apple-tahoe-liquid-glass-button.tsx` reference in the attached `Pasted text.txt` and specifically selected its material for SMARTT controls and navigation. The source did not include an author, a registry permalink or a license notice; this private-project adaptation does not assert a new upstream license. Its comments identify optical/spring logic as ports of Lissé internals, including `@lisse/core 0.7.2`; those are source assertions, not independently verified attribution. Confirm the upstream license before any public redistribution of the component source.

The adaptation lives in `src/components/ui/apple-tahoe-liquid-glass-button.tsx` with adjacent CSS. It retains the supplied squircle geometry, displacement fields, capsule three-slice baking, directional rim highlights, tone/tint calibration and finite interaction springs. The unrelated demo, remote backgrounds and obsolete viewport wrapper are omitted. Typed class mappings use the project's existing `cn` helper instead of adding `class-variance-authority`; no package dependency is added.

`LiquidGlass` and `LiquidGlassButton` support native `asChild` composition. The original element remains the control or landmark, with its ref, handlers, accessible properties and direct content retained. Only absolute, noninteractive, aria-hidden optical layers are inserted. Press/drag elasticity affects those layers; the hit target, text and existing layout/transition transforms stay fixed. The default native button type is `button`.

Chromium uses the supplied SVG backdrop refraction; Firefox/WebKit receive the material's frosted fallback with the same generated rim. Browser markers describe the actual selected renderer, not just the requested mode. Reduced motion suppresses layer displacement, reduced transparency provides a solid surface, and forced colors uses system colors with visible outlines. These are web material approximations, not Apple's native rendering API.

Adaptation hardening bounds map raster work to at most 120,000 pixels per plane and 1.5× density, caps caches, includes bezel/density in cache identity, and avoids duplicate filter acquisition on unchanged resize observations. Document-level SVG definitions are reference counted and removed when unused. Interaction frames stop once springs settle; movement, release and keyboard events wake them as needed. Component unmount releases listeners, observers, animation callbacks and active filter definitions. Root-level visual and browser verification is recorded separately in `docs/qa.md`.

---

The user first selected the Tubelight Navbar, then provided `assets/references/header.png` as the exact arrangement for the full site. The current implementation follows that newer composition and preserves the active blue lamp, floating navigation and SMARTT material choices.

| Field | Record |
| --- | --- |
| Initial reference | User-supplied source, matched to [21st's Tubelight Navbar](https://mcp.21st.dev/@ayushmxxn/components/tubelight-navbar) |
| Author/source | Serenity UI, Ayushmaan Singh; [repository](https://github.com/ayushmxxn/serenity-ui) |
| License | Original MIT notice retained in `licenses/serenity-ui-MIT.txt` |
| Current composition | User's centered SMARTT header, refined into a smaller single capsule with seven equal desktop tracks on 27 October 2026 |
| Target | `src/components/ui/tubelight-navbar.tsx` and adjacent CSS |
| Runtime dependencies | React and lucide-react; glass, active state and switch animation use CSS |
| Preserved behavior | Top floating pill, blue active indicator, section navigation |
| Adaptation | Three links left; centered Six Caps SMARTT; practical information, tactile FR/EN switch and application right. One unified glass surface, no separate logo background; 64px shell and 60px wordmark on desktop. MiSans labels and native anchors. Hidden/inert throughout entry; 650ms downward entrance only after the final white frame. |
| Mobile | Below 1000px links become a dismissible menu; centered SMARTT and language remain. Application is available in the menu. Escape restores focus. |
| Preferences | Reduced motion, reduced transparency, unsupported backdrop-filter and forced colors have fallbacks. |
| Framework | React/TypeScript/Vite/Tailwind v4, shadcn-compatible paths. No Next.js requirement. |

The current header is a CSS/HTML web interpretation of [Apple's Liquid Glass material guidance](https://developer.apple.com/design/human-interface-guidelines/materials). It does not use a native iOS material API. The switch uses a recessed track and a raised sliding knob; its switch value consistently represents the English version.

Authenticated 21st search was unavailable because the CLI was not signed in. The supplied source and official component listing grounded the adaptation. No account setting was changed. Motion was removed from dependencies after the header was rewritten; GSAP owns the separate scene and text timelines.

This is now part of the full working site. Dates, precise venue and the application endpoint remain placeholders; there is no public deployment or backend. See `docs/qa.md` and `docs/motion-production.md` for verification and the complete scroll implementation.

## Reading navigation refinement — 28 October 2026

The mobile menu opens as a top drawer over 480ms with a decelerating curve and closes over 280ms. It stays mounted for exit continuity, becomes inert immediately on close, and restores menu-button focus on Escape. Closing also occurs on outside pointer input or switching to desktop width. Its optical surface is clipped separately from a scrollable inner list: normal phone/tablet layouts have no overflow or visible bars; short landscape screens retain touch/keyboard access to the last action. Reduced-motion browsers use a smaller 6px displacement while retaining the user-requested drawer reveal.

All same-page reading links share one interruptible 480–1050ms cubic eased scroll, including menu, editorial, application and footer routes. Links remain native anchors with normal modified-click behavior and history entries. Destination headings stop 32px below the stable header edge; L’école returns to the original school top. Wheel, touch, scroll keys, another pointer action, hiding the page or leaving reading mode cancels the journey without preventing native scrolling. Back/Forward resolves current content after any language remount. SMARTT/home links retain the separate cinematic return.

Active navigation is computed from ordered live heading positions at a line 48px below the header, in either scroll direction. The hidden landscape heading is excluded; application actions expose their active state too. A single animation-frame callback batches scroll observations and only changed sections update React state. The persistent content wrapper is observed for layout changes. Animated text wrappers inside links and summaries cannot intercept pointer hits, preserving clicks when focus restores the original text.

The explicitly requested drawer and section journeys remain animated under reduced-motion settings; ordinary hover/switch effects retain their existing fallbacks. No event copy, artwork, fonts, frame assets or application placeholders changed.

The drawer uses a readable pale backing beneath the optical layers (80% normally, 94% in the frosted fallback). Its arrival uses 28px downward travel and scaleY(0.94 to 1); reduced motion uses 6px without scaling. Avoid a clip-path on the drawer wrapper: it isolates the backdrop and makes the underlying heading bleed through the glass.

## Shared navigation feedback — 28 October 2026

The user's latest request replaces per-link highlight appearances with one persistent selection surface in each navigation: it follows the current section horizontally in the desktop bar and vertically in the mobile list, together with its blue lamp. A 440ms power3.out tween starts from the current painted position, including during rapid retargeting. Layout offsets avoid entrance-transform errors; resize snaps geometry into alignment without a sweeping animation. The surface remains behind text, ignores pointer input and preserves native aria-current links. Application actions retain their blue treatment and own lamp.

The shared FR/EN thumb slides 36px over 420ms with cubic-bezier(0.4,0,0.2,1), or 360ms under reduced motion. This explicitly requested control animation overrides the earlier rule that disabled switch motion; the OS preference itself remains unchanged. The same switch is used in the opening scene and reading navbar. No copy, routes, frame assets or cinematic timings change.
