# 5.2j · Marketplace on disposable Linux

**17 December 2026 · Private installation trial.** The built-in Marketplace on Home Assistant Core 2026.12.2 installed the split ZIP on its own. Reinstalling the same verified version repaired an interrupted registration. **Keep the project private.** This trial starts after discovery. [Add from link](https://www.home-assistant.io/integrations/marketplace/#custom-repositories) requires a public repository and a GitHub connection.

## Compatibility boundary

The [manifest](../hacs.json) sets 2026.12.2 as the minimum following the [Home Assistant security update](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/). Only that version with frontend 20261125.5 was tested for new installs. Keep Home Assistant patched. [Marketplace replaces HACS](https://www.home-assistant.io/integrations/marketplace/#coming-from-hacs). Older HACS appears here only to check migration and refusal.

## Results

| Scenario | Observed |
| --- | --- |
| New installation | The resident could not install or remove a repository. An administrator had to acknowledge the first-use warning. One module registration and 21 files appeared after a successful ZIP install. |
| Failed download | A broken ZIP alone failed cleanly. A valid ZIP alone installed and upgraded successfully. The existing install survived a failed upgrade. With both release assets present, a malformed ZIP fell back to the standalone module. When that download failed too, the previous install survived. |
| Incomplete archive | Marketplace accepted a structurally valid ZIP without Ember. Its image returned 404. Reinstalling the complete version restored the file. Check every file against the build before distribution. |
| Interrupted registration | Injecting a failure in the resource update after writing the new files left the previous address registered. A clean request for that address returned the new launcher, so an existing browser could still be using different bytes. Reinstalling the same verified new version repaired the address and survived a Core restart. Browser cache behaviour during this specific interruption remains unverified. |
| Removal and recovery | Uninstall removed Taplin's files and resource. The settings dashboard, target dashboard and unrelated module survived. Reinstallation and separate restoration of a stopped Core configuration copy both recovered the current installation. |
| Browsers | WebKit and Chromium passed 18 checks on a two-card dashboard across installation, a failed download, upgrade, return to the earlier build and return to current. Each checked a visible, tappable pet and paw, rendered canvas, Ember, Stay, 110% size and a single expected module URL. Returning sessions reused cached modules. Fresh sessions fetched them. |
| Short dashboard | With one small card, the earlier launcher loaded but showed neither pet nor paw in six observations across both engines. The current launcher passed all eight returning and fresh checks on the same view. Exclude the earlier build as a recovery target. |

The main Linux run verified 275 successful HTTP response bodies by SHA-256, including delayed reads and gzip decoding. It also checked the expected missing image separately. Native Linux `sendfile` transferred bytes during all four Core processes. This gives a separate control for the [macOS sandbox result](delivery.md). It does not rule out transport or caching faults on other hosts.

## HACS migration

With the pre-minimum manifest, [HACS 2.0.5](https://github.com/hacs/integration/releases/tag/2.0.5) on isolated Core 2026.5.4 downloaded both assets. Interrupting either download could leave JavaScript and ZIP from different versions with the old registration. An error alone does not establish which files are active.

With the new manifest preloaded, HACS refused both a fresh install and an update before fetching Taplin assets. Stale metadata refresh was outside the trial. In the migration test, an earlier fixture installed under its original manifest. Starting Core 2026.12.2 with that configuration adopted the stored repository and converted the module address. Marketplace then installed the current version. The single registration, correct files, resident rule and unrelated resource survived another start.

## How to repeat the checks

1. Use a disposable, network-isolated Linux guest with synthetic accounts and storage-managed dashboards. The trial used ARM64 Linux 6.18.52-haos and Python 3.14.6, with no network adapter. Run `python3 -IB tests/packaging/marketplace.py --managed` for the local packaging checks. It uses a synthetic previous build by default. The host experiment used two distinct private builds.
2. Supply local release metadata and verified bytes to a non-default repository in the real installer. Disable external catalogue refreshes. Exercise the administrator and resident WebSocket handlers. Test ZIP alone, paired assets and JavaScript alone. Compare the stored and HTTP-served bytes, registration, unrelated module and dashboard documents after each step.
3. Keep a returning browser and start clean browsers at version changes. Verify the actual pet, paw and settings independently of the installer's result. Include a one-card view. Test failed downloads, a missing image and a failed registration separately. Reinstall the current version, restart Core and recheck. Restore a stopped copy in the disposable guest after removal.

The private evidence records the HACS release archive and both manifest hashes. The original manifest was checked against the retained input after the trial. For a repeat, explicitly pin each version’s manifest alongside its assets.

The guest ran a minimal Core environment. Some unrelated integrations including camera and voice failed setup. Browser checks used host WebKit and Chromium over an isolated loopback relay, with service calls blocked and recorder and service discovery stubbed. HACS used its download and removal handlers, storage and file server with local initialization. No physical device, live Assist, signed-in discovery, external downloads by the guest, end-to-end HACS onboarding, YAML resources or Supervisor backup restore were tested. Local fixtures and logs remain private.

**Next proposal:** build and verify a single Marketplace ZIP with an exact file list, expected hashes and a check that the registered version matches the served launcher. Repeat with two builds that both pass the short-dashboard test before considering publication.
