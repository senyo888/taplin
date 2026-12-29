# Compatibility

Evidence through 29 December 2026. The [installer manifest](../hacs.json) requires Core **2026.12.2 or later** following the [critical security update](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/). This is the minimum for installation. We have not tested every later Core version.

## Taplin 1.0.2

**Marketplace catalogue.** On 29 December 2026, [Taplin joined the default catalogue](https://github.com/hacs/default/pull/17138). Core 2026.12.2 and 2026.12.3 both recognised existing 1.0.2 installations as catalogue entries without reinstalling. Each had an enabled update entity and one registered module.

**Fresh installations from the live catalogue.** [Marketplace search and the README button](validation.md#live-catalogue-installation-on-29-december-2026) both installed 1.0.2 without a GitHub connection on Core 2026.12.2, frontend 20261125.5 and Chromium 160. Both routes needed one Home Assistant restart when `www` was absent at startup. A repeat search with an empty `www` folder already present needed only a browser reload. All three installations passed Taplin’s five checks. The button requires [My Home Assistant](https://www.home-assistant.io/integrations/my/). Use [Marketplace search](installation.md#install-from-marketplace) if it is disabled.

**Clean installation with saved downloads.** In a separate offline test on Core 2026.12.2, the Marketplace API installed 1.0.2 from a [catalogue snapshot](validation.md#catalogue-recognition-on-29-december-2026) without a GitHub connection.

**Signed-in Marketplace upgrade.** On 24 December 2026, we used the existing custom repository entry on Core 2026.12.2 to upgrade Taplin from 1.0.1 to [1.0.2](https://github.com/senyo888/taplin/releases/tag/1.0.2). Marketplace kept one module registration and preserved the saved assignments. All 19 files served by Home Assistant matched the published ZIP.

**Automated checks.** The [Foundation workflow](https://github.com/senyo888/taplin/actions/runs/51574943569) and [Marketplace release verification](https://github.com/senyo888/taplin/actions/runs/51574943869) passed. The [HACS validator](https://github.com/senyo888/taplin/actions/runs/51575084859) passed all eight checks against published 1.0.2. Installation and upgrade with a live legacy HACS client remain unverified.

**Device coverage.** The live catalogue tests used desktop Chromium. Earlier 1.0.2 browser tests used phone and tablet screen sizes. The physical iPhone and iPad checks were for [1.0.1](#taplin-101).

## Taplin 1.0.1

A signed-in Marketplace upgrade from 1.0.0 to [1.0.1](https://github.com/senyo888/taplin/releases/tag/1.0.1) on Core 2026.12.2 retained one registration and the saved assignments. All 19 installed files matched. WebKit and Chromium passed the installation checks. After the upgrade, the owner confirmed the floating layout on iPhone and the card on iPad.

The [standalone installer](marketplace-zip.md#installer-results) was tested in isolated browsers. The [HACS validator](https://github.com/senyo888/taplin/actions/runs/51553995683) passed all eight checks. A live upgrade using an older HACS client remains unverified.

## Taplin 1.0.0

[Signed-in Marketplace installation and reinstall](validation.md#public-marketplace-installation) passed on disposable Core **2026.12.2** with frontend **20261125.5**. WebKit and Chromium both passed all five installation checks, card setup and floating access checks. A server starting without a web folder needed [one restart](troubleshooting.md#installation) on first install. Reload was enough on reinstall.

This was the first stable release. There is no earlier stable version to upgrade from. The test used simulated chat and browser viewports. It did not verify a preview upgrade, physical devices, live Assist or every later Core version.

## Installer differences

For a new installation, [search for Taplin in Marketplace](installation.md#install-from-marketplace). The [Core installer](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/plugin.py#L500-L532) recognises `taplin.zip` for the `taplin.js` named in [hacs.json](../hacs.json).

The [HACS plugin resolver](https://github.com/hacs/integration/blob/main/custom_components/hacs/repositories/plugin.py) looks for that exact script as a release asset or in the root or `dist/`. The [1.0.0 validation run](https://github.com/senyo888/taplin/actions/runs/50892249019) rejected the ZIP-only layout on both attempts. Since 1.0.1, releases also include a standalone `taplin.js` with embedded artwork. Publishing a loose script on a branch would reopen preview installation. See [earlier HACS migration tests](installer-trial.md#hacs-migration).

## Preview test coverage

The public branch preview has ended. These results describe earlier test installations.

The [signed-in Marketplace trials](validation.md#public-marketplace-installation) used disposable Core 2026.12.2 with frontend 20261125.5, WebKit and Chromium. We reproduced the card issue on RC2, tested a local repair, then installed RC3 from the public branch and verified the fix.

| Surface | Observed | Still open |
| --- | --- | --- |
| [Public RC3](validation.md#public-marketplace-installation) · `babd73b` | Signed-in custom installation, 19 files and five checks passed. WebKit and Chromium showed one pet immediately after Save and Done. Reinstall preserved two cards and the floating assignment. The [first web folder](troubleshooting.md#installation) needed one Core restart. | Physical devices, real assistants, sustained use on this build |
| Earlier RC2 · `583c774` | Public installation, sidebar and assignment passed. A newly saved card could stay paused until reload. The local RC3 trial restored the RC2 installation and settings. | RC3 and 1.0.0 include the card repair. Real update offers require a published predecessor. |
| [Sidebar manager](validation.md#sidebar-manager) | Disposable Core 2026.12.2, Marketplace preview, native card editor, interrupted setup, admin and resident checks, restart, removal and re-addition | Physical Companion, customised kiosk menus, other Core versions and concurrent edits |

## Previous installer and browser trials

| Surface | Observed | Still open |
| --- | --- | --- |
| [First-card walkthrough](validation.md#public-repository-checks) | Versioned private ZIP in WebKit and Chromium, simulated installation check, adoption, saved assistant, two turns and chat clearing | Signed-in discovery, real assistant replies and physical keyboards on this candidate |
| [Combined candidate](validation.md#combined-candidate) | Disposable Core 2026.12.2, local Marketplace metadata, WebKit and Chromium, administrator and resident, explicit upgrade, interrupted registration, repair, rollback, removal and reinstall | Physical Companion, real release feed, signed-in discovery, full Linux rerun |
| [Manage Taplins](setup.md#manage-taplins) | Synthetic WebKit and Chromium dashboards with the manual and Marketplace preview modules, separate administrator and resident roles | Live administrator sessions, physical touch keyboards and screen readers |
| [Verified ZIP](marketplace-zip.md) | Disposable macOS Core 2026.12.2 with buffered serving, installation and forward repair. Separate WebKit and Chromium fixtures verified both private previews on a short dashboard. | Linux on this exact ZIP, real feed ordering, signed-in discovery and physical clients |
| [Linux installer trial](installer-trial.md) | Core 2026.12.2, frontend 20261125.5. Marketplace installed the ZIP, preserved assignments and recovered from failed registration. In the [older client test](installer-trial.md), HACS 2.0.5 on isolated 2026.5.4 refused installation and update using the preloaded minimum-version manifest before fetching assets. Marketplace adopted a legacy fixture. | Signed-in discovery, additional Core versions, physical clients and default listing. Earlier Core versions are outside the installation target. |
| [Managed settings on disposable Core](settings-recovery.md#disposable-core-trial) | Core 2026.12.2 and frontend 20261125.5. Local Marketplace file and registration methods, administrator and resident sessions, rollback, uninstall, reinstall and Core configuration restore. | Other versions, physical clients and Supervisor recovery |
| [File delivery](delivery.md) | Split and standalone upgrades and rollback with buffered delivery. Native static transfers matched. WebKit and Chromium recovered after artwork repair. | Sandbox fallback corrupted responses under pressure. Native Linux transfers matched on the trial guest. Avoid replacing bytes under an existing version. |

## Earlier manual installations and device reports

| Surface | Observed | Still open |
| --- | --- | --- |
| [Single-file host trial](validation.md#single-file-lab-trial) | Manual registration on one isolated host. First use, saved preferences, load, JavaScript heap and restoration at two browser sizes. | Physical performance, live resident on this build and installer-managed registration |
| Core 2026.12.2, frontend 20261125.5 | Manual storage resource, two custom view layouts, adoption, text Assist and [recovery](validation.md#shared-resource-recovery) | Other frontend versions and YAML resources. See the separate managed installation trial above. |
| [Visual setup and standalone card](validation.md#visual-configuration) | Single local storage module on the trial host, live admin Apply and Undo, projected native Sections and Masonry editors | Other host versions, saving a standalone card to a live dashboard, live resident enrollment from the wizard, physical device checks |
| [Panel free movement](setup.md#keep-controls-accessible) | Native single-card Panel with an open vertical stack in synthetic browser tests | Closed roots, ambiguous hosts, custom handlers and small overlapping targets require manual checks |
| [Existing dashboards](validation.md#native-overlay-coverage) | Sections and Masonry on desktop. Two more Sections views at phone and tablet dimensions. Administrator links, configured visits and a [standard account](validation.md#household-accounts) on an accessible Sections dashboard. | Frontend changes, real device backgrounding and prolonged use |
| [Assistant picker](validation.md#live-text-pipeline-checks) | Four live pipelines across three conversation agents. Two pipelines answered contextual follow-ups. | Live pipeline-specific refusal, direct pet-to-native handoff, provider-specific tool behaviour beyond tested cases |
| iPad Companion app | Owner confirmed the floating pet and transparent paw after refresh on a prior administrator build | Long-term use, physical keyboard and account changes |
| iPhone Companion app | Owner checked picker, profile, card, bounce, draft and Send through rotation on earlier trial builds. The owner also opened Files from the local picker and returned, and confirmed manual tilt over a mobile connection. The owner later reported a clipped editor and a newline after dictation. | Recheck keyboard placement, suggestions and dictated Return on the new build, adoption of an actual file pair, automatic tilt resume, VoiceOver, hardware keyboard and physical paw drag |
| [Taplin upgrade](migration.md#upgrading-from-tapling) | Old view configuration, renamed built-in assistant, saved size and both link spellings in isolated browsers | Physical Companion app refresh and keyboard handling on the renamed build |
| Chromium 159 and WebKit 27.2 | Offline fixtures cover touch, keyboard, motion preferences, synthetic tilt, automatic resume, consent, failures and recovery | Real sensor access, operating system keyboards, other engines and sustained use |

The four-assistant trial used `f19b8054`. On a separate test host, [manual upgrades](validation.md#private-candidate-upgrade) to `52d13779` and then [`4c6300c6`](validation.md#speech-bubble-paw) verified both layouts and the existing overlays. That host has only a built-in agent. The personal-notes warning was checked with a simulated second agent using the served module. Browser dimensions are CSS pixels. The [offline preview](development.md) has synthetic controls and replies.
