# Historical Vercel review deployment

**Current status, 30 October 2026:** all 12 SMARTT deployments have been removed at the user's request, and the Git connection is disconnected. The former public addresses are offline (HTTP 404); the project and its domain assignments remain available. The final source is preserved on `main` and at `handoff-2026-10-30` for Haytam's deployment. See [current handoff](handoff.md). The record below describes the earlier review setup, not the current hosting state.

Deployed on 28 October 2026 for colleagues to review the website and its content.

- Public review URL: https://smartt27.vercel.app/
- Dashboard: https://vercel.com/hatim17/smartt-website
- Owner: Hatim (`hatim17`), team `team_nNmPlzgEFOnWtZriBngi9gRC`.
- Project: `smartt-website`, ID `prj_fR5NEsHLDBGhhQXZIhqvIpMdxjcX`.
- Connected repository: `Hbechri/SMARTT-website`; production branch: `main`.
- Framework: Vite; Node 24; build: `npm run build`; output: `dist`.
- No backend or application environment variables are required.

The original address, https://smartt-website-bice.vercel.app/, remains available for existing links. The user requested a shorter name: `smartt.vercel.app` was already assigned to another team's project, so `smartt27.vercel.app` was added and verified as the primary sharing address on 28 October 2026. Both are project domains and follow future production deployments.

The first deployment, `dpl_EwBH1keN8MMbMc1BKTsk95B75nSG`, built commit `2dd8afbb95ed83cc2c57f2527bfabd4e4e98d38a`. Vercel assigned its first project deployment to the production target. The public address above opens anonymously; the generated deployment and branch aliases remain protected by the account's default settings. Share the public address with colleagues, not the protected aliases. No protection settings were changed.

Git integration automatically builds pushes to `main` and updates this public address. Other branches receive preview deployments. Keep `noindex, nofollow` during content review; it requests exclusion from search results and is not access control. Outstanding organiser questions remain in `docs/content-follow-up.md`.

Live verification covered anonymous access, local asset delivery, real entry and reverse playback, section navigation, a programme disclosure, French/English, satellite autoplay, footer and public application-link destination. Browser profiles were Chromium desktop 1440×1000, Chromium phone 390×844 and WebKit tablet 768×1024. No application errors or failed same-origin assets were observed. The Google Form was not submitted. Vercel reported READY with a successful build; its error-log query returned no matching entries. The previously documented desktop headless-WebKit language-motion timing limitation is not a physical-device guarantee.
