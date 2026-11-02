# Website skill audit and installation record

Audited 27 October 2026 using local skill files, GitHub's connected repository tools, and first-party documentation. Skills guide the work; neither an installation nor a repository's reputation guarantees a good result. Exact sources are pinned in `skills-lock.json`.

## Existing coverage retained

| Existing skill | Role for SMARTT |
| --- | --- |
| Impeccable, updated to v4.8.0 | Main design direction, UX, typography, layout, motion, and bounded polish workflow |
| Design Taste Frontend | Contextual anti-template review; poster identity overrides generic palette/font preferences |
| Frontend App Builder | Available for appropriate concept/build work; coordinate with visual-concept-first and the user's Higgsfield asset plan |
| Frontend Testing Debugging | Rendered browser and interaction checks across desktop and mobile |
| React best practices, available through Build Web Apps and Vercel plugins | React implementation and performance patterns; no additional duplicate installed |
| shadcn, through Build Web Apps | Compatible primitives/registry handling for adapted 21st components |
| Higgsfield plugin and image-generation tools | Available asset workflows when the user requests assets; availability does not imply jobs have been run |

## Six new skills installed

| Skill | Publisher/source | Intended role |
| --- | --- | --- |
| `21st-cli-use` | 21st.dev | Supported CLI discovery/retrieval workflow |
| `21st-ui-explore` | 21st.dev | Explore relevant references and component possibilities |
| `21st-ui-build` | 21st.dev | Adapt UI into the actual project |
| `21st-ui-review` | 21st.dev | Scoped component/UI review |
| `accessibility` | Addy Osmani Web Quality Skills | Focused accessibility verification and repairs |
| `performance` | Addy Osmani Web Quality Skills | Measurement-first loading and interaction investigation |

The six additions were installed into `C:/Users/hatim/.codex/skills/` using the system Skill Installer and are now present in the active skill catalog. Installing them did not connect a 21st account, install its MCP/plugin, or install an application dependency. Higgsfield was used separately in the later concept phase.

## Provenance and review notes

- [Official 21st Codex plugin repository](https://github.com/21st-dev/codex-plugin), verified ref `c0505c7f1c2d9cea6db05e44892b61cb7ce35334`, release 0.5.0. The four selected directories contain skill instructions and agent configuration, not bundled executable programs. They refer to the 21st CLI when used later.
- 21st's repository `LICENSE` is Apache-2.0, while its plugin metadata says MIT. The actual Apache-2.0 license is preserved with the installed copies; the discrepancy is recorded rather than resolved by assumption.
- [Addy Osmani Web Quality Skills](https://github.com/addyosmani/web-quality-skills), verified ref `afa8da942115f2961fdbfa80807ea0b232ff6c00`, MIT. Accessibility and performance add focused verification to the design toolkit.
- An accessibility example in the third-party skill uses pixels where W3C defines large text in points. SMARTT's project rules explicitly use the W3C values: 18pt / 24 CSS px, or 14pt bold / about 18.67 CSS px. Keep upstream files intact and prefer normative primary guidance when an example conflicts.
- Vercel's official `web-design-guidelines` skill was considered. It overlaps current design/audit coverage, so it was not added. Existing React skills already cover implementation guidance.
- Additional umbrella quality/core-vitals skills were not necessary; some depend on the performance skill's measurement reference and should not be installed in isolation later.
- The selected accessibility/performance skills retain optional further-reading links to uninstalled `web-quality-audit` and `core-web-vitals` siblings. Their required local references are present; these optional links do not require installing the full suite.

## Impeccable update completed

The user authorized the update on the concept turn. The current updater did not recognize the legacy `.codex/skills/impeccable` location, so the supported Codex global installer was used: `npx impeccable install --global --providers=codex --yes --no-hooks`. It installed Impeccable **4.8.0** and engine **0.1.18** at `C:/Users/hatim/.agents/skills/impeccable/`. The installed `SKILL.md` version and context launcher were checked, and its updated instructions were loaded.

The previous 4.3.1 folder was moved intact outside skill discovery to `C:/Users/hatim/.codex/skill-backups/impeccable-4.3.1-20261027/`. This preserves rollback material without two active Impeccable copies. No hooks were added by the installer.

## Keep responsibilities distinct

The SMARTT brief and selected poster identity lead. Impeccable owns design process; 21st supplies component/reference workflows; React and shadcn guide implementation; browser/accessibility/performance checks validate the result. New aesthetic defaults from any one skill do not silently become project decisions.
