# Deployment handoff — 30 October 2026

Update, 3 November 2026: `main` now includes the user’s further content/navigation/opening revisions. The `handoff-2026-10-30` tag continues to preserve the earlier accepted version exactly. Use current `main` for the latest content; deployment remains Haytam’s responsibility.

The original 30 October handoff followed removal of the redundant Coordination section. That snapshot's application source corresponds to commit `432a372ef97333d86714cf4110507364e4b5b027` and is preserved by the annotated `handoff-2026-10-30` tag. Current `main` includes the further 3 November revisions. Older checkpoint tags and the review branch remain available.

## For Haytam

1. Accept the GitHub collaboration invitation for `Hbechri/SMARTT-website` as `haytamelyo` (write access).
2. Clone the private repository, check out `main`, use Node 24 and run `npm ci`.
3. Run `npm run build`; deploy the generated `dist` directory or import the repository as a Vite project with those build settings. No application environment variables or backend services are needed.
4. Verify both languages/themes, scroll/button entry, full-white handoff, logo return, mobile menu, disclosures, all organisation links, the committee roster and the public application-form destination. Do not submit test candidate data.
5. Review `docs/content-follow-up.md` before public launch. Keep the current indexing exclusion until launch content is approved. The photographic heading band is an optional `?banner=photo` view, not the default.

## Hosting transition

The former Hatim Vercel project is `smartt-website` (`prj_fR5NEsHLDBGhhQXZIhqvIpMdxjcX`) in team `hatim17`. Its Git connection was disconnected so final Git pushes do not recreate deployments. All 12 existing SMARTT deployments were removed at the user's request; the deployment list was verified empty. Both former public addresses return HTTP 404. Project configuration and the `smartt27.vercel.app` / `smartt-website-bice.vercel.app` domain assignments are retained; the project itself is not deleted. Haytam can reconnect the project with the owner's access or deploy in his own workspace. This GitHub invitation does not grant access to Hatim's Vercel account.

Build output, local dependencies, test artifacts and credentials are excluded from Git. Original artwork, fonts, media sources, licences, production assets and historical checkpoints are retained for reproducibility. The local Windows `dist/media` file lock encountered during the previous build is not a source-code error: the same code built successfully in a fresh output directory, and Vercel built it successfully as well.

## Final verification

The accepted application source and assets are unchanged by this handoff. On 30 October 2026, `npm run build -- --outDir C:/Users/hatim/AppData/Local/Temp/smartt-final-handoff-build-20261030`, `npm run format:check` and `git diff --check` passed. Earlier browser checks are recorded in `docs/archive/l3g-committee-qa-2026-10-30.md`. The GitHub invitation for `haytamelyo` was created with write permission; acceptance is required before he can push.
