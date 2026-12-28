# SMARTT-27 website

Bilingual (French/English) thematic-school website built with React, TypeScript, Vite and Tailwind. The accepted version includes day/night Menara entry and return animations, liquid-glass navigation, the complete organising committee, authentic institutional logos and the detailed programme. Applications are closed.

## Deployment handoff

The final source is on `main` in [Hbechri/SMARTT-website](https://github.com/Hbechri/SMARTT-website). Haytam (`haytamelyo`) is invited with write access to perform the final deployment. See [handoff instructions](docs/handoff.md).

Use **Node.js 24** and the committed lockfile:

```sh
npm ci
npm run dev
```

For a production build and local preview:

```sh
npm run build
npm run preview
```

Deployment settings: Vite, repository root, `npm ci`, `npm run build`, output directory `dist`. No backend, database, secrets or application environment variables are required. All runtime assets are in `public/`.

## Verification

```sh
npm run typecheck
npm run format:check
npx playwright install chromium firefox webkit
npm run test:e2e
npm run test:platforms
```

The focused checks cover both languages/themes, desktop/phone/tablet and short-window layouts, entry/white handoff/return, official logo links and all 21 committee members. See [readability and left-aligned navigation QA](docs/archive/readability-qa-2026-11-04.md), [content revision QA](docs/archive/content-revision-qa-2026-11-03.md) and [matched entry pacing](docs/archive/menara-pacing-2026-10-30.md). Browser emulation does not certify every physical device. Historical QA documents describe the revision/date indicated in each file.

## Project structure

- `src/content/`: every text and list (copy, programme, speakers, committee, partners, links). Edit here first.
- `src/components/`: `intro/` (opening film), `sections/` (reading page), `shared/`, and `ui/` (generic primitives).
- `src/lib/`, `src/hooks/`, `src/styles/`: logic, navigation and global styles.
- `scripts/build-pages.mjs`: writes `/ecole/*.html`, `/programme/*.html`, calendars and `sitemap.xml` from `src/content/` before each build. Update `UPDATED` in `src/content/links.ts` when content changes.
- `docs/archive/`: dated QA notes and review captures, kept for history.
- `public/`: self-hosted fonts, authentic logos, HD frame sequences and videos.
- `assets/`: unmodified sources and historical extraction/reference material; not served to visitors.
- `tests/`: browser regression checks.
- `docs/`: handoff, content provenance, unresolved organiser questions and QA.

Preserve native 1080p media, MiSans Latin, Six Caps and the approved poster palette. Keep original assets, commit history and checkpoint tags. Do not commit credentials, dependencies or generated build output. The current Google Form is linked externally; the website collects no candidate data.

The optional photographic school-heading band remains available with `?banner=photo`; light mode is the fresh-visitor default and `?theme=dark` selects night mode. Indexing was enabled on 25 December 2026. After changing `src/content/programme.ts`, run `npm run programme:files`. Outstanding content items are recorded in [organiser follow-up](docs/content-follow-up.md).

Read `AGENTS.md`, `PRODUCT.md`, `DESIGN.md` and `WEBSITE-RULES.md` before further changes. The latest dated instruction supersedes older historical descriptions. See [third-party notices](THIRD-PARTY-NOTICES.md); supplied artwork and institutional marks are not covered by an open-source package licence.
