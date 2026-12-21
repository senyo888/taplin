# 5.2f · Custom installation and update rehearsal

**Historical investigation · 16 December 2026.** For 1.0.0 and the retired branch preview, see the [signed-in Marketplace tests](validation.md#public-marketplace-installation). This earlier comparison used private fixtures. The [5.2e split package](packaging.md) fits the documented Dashboard ZIP format. **An installer can remove floating rules stored in a manual module address, even when the card passes five checks.** The [5.2g candidate](settings-recovery.md) addresses this in synthetic browsers. The later [5.2h trial](settings-recovery.md#disposable-core-trial) tested the storage contract and Marketplace file operations on disposable Core with local archives.

**Current guidance.** The [5.2j Linux trial](installer-trial.md) establishes Core 2026.12.2 as the installation minimum. The older HACS instructions below document the historical comparison for migration. Follow [Install Taplin](installation.md) for new installations.

## What the installer owns

[Marketplace custom repositories](https://www.home-assistant.io/integrations/marketplace/#custom-repositories) require a public GitHub repository, a root manifest, valid content and a GitHub connection through Home Assistant. Use **Settings → Marketplace → Add from link** and pick **Dashboard** if prompted. A custom repository and a default catalogue listing are separate steps. The private checkout does not demonstrate discovery. No private repository or live server was queried.

For older [HACS custom repositories](https://www.hacs.xyz/docs/faq/custom_repositories/), use the menu in HACS and choose the dashboard type. Keep the [manifest](../hacs.json) naming the JavaScript entry point. Leave `content_in_root` and `zip_release` unset. Use a release with built assets. A source checkout without its ignored build directory cannot stand in for an installable branch. Branch discovery does not exercise the release ZIP.

| Question | Marketplace, Core 2026.12.2 | HACS 2.0.5 |
| --- | --- | --- |
| What loads? | One module under `/local/community/taplin/` with a `v` marker. | One module under `/hacsfiles/taplin/` with a numeric `hacstag`. |
| Who updates it? | The [Dashboard installer](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/plugin.py#L500-L619) writes a new URL for the first matching directory entry. YAML resources remain user-managed. A matching extra module can suppress automatic registration. | The [HACS plugin handler](https://github.com/hacs/integration/blob/2.0.5/custom_components/hacs/repositories/plugin.py#L136-L224) also replaces the URL. Its prefix match can include a similarly named directory. Check collisions and duplicate ownership before installation or removal. |
| Can an interrupted write recover? | The [write path](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/base.py#L1169-L1253) backs up content and handles failures during writing. Registration and subsequent browser behaviour need separate checks. | The [download error path](https://github.com/hacs/integration/blob/2.0.5/custom_components/hacs/repositories/base.py#L877-L918) skips directory restoration for a release marked single. Do not assume transactional recovery. |
| How is rollback handled? | Follow [Home Assistant backup guidance](https://www.home-assistant.io/integrations/marketplace/#installing-another-version). Installing a different version alone cannot restore URL rules. | A [version choice](https://www.hacs.xyz/docs/publish/plugin/) can change files. Keep a separate, verified recovery point for the files, registration and configuration. |

A [one-time migration from HACS](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/migration.py#L394-L436) recodes the existing query and changes the version key. This can retain an assignment that a subsequent ordinary plugin update drops. Also check what bytes the browser receives. HACS can [serve compressed JavaScript and request a fresh copy on reload](https://www.hacs.xyz/docs/use/repositories/type/dashboard/). The warm-cache results from 5.2e do not predict this behaviour.

## Package choice

**Historical comparison.** The [current release procedure](marketplace-zip.md) uses a single ZIP with 19 files. The two-asset experiment below predates that choice and the current catalogue. It explored whether an installer could choose between a ZIP and a standalone module built from the same inputs.

| Release asset | Measured bytes | Role |
| --- | ---: | --- |
| `taplin.zip` | 29,982,097 | Flat archive with the 445,659-byte loader, 12 WebP sheets and eight PNGs. A new client can load only the artwork it needs. |
| `taplin.js` | 40,508,876 | Self-contained fallback for older clients or an unusable ZIP. Includes all 20 assets. |

Both together total 70,490,973 bytes. Count every attachment against the [Core release budget](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/base.py#L1602-L1627) of [100 MiB](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/const.py#L26-L33). HACS 2.0.5 can [queue all assets](https://github.com/hacs/integration/blob/2.0.5/custom_components/hacs/repositories/base.py#L577-L610) from the [release](https://github.com/hacs/integration/blob/2.0.5/custom_components/hacs/repositories/base.py#L1135-L1185), including a ZIP it does not unpack. Budget for both downloads on that route. These counts describe files, not observed installer traffic.

A flat release with 21 loose assets totals 30,476,464 bytes. It avoids the large embedded module but requires every client to deliver 20 companion files consistently. Treat it as an alternative to test on a real older client. A ZIP alone excludes older HACS. A bare loader alone lacks the catalogue. Never distribute the private manual ZIP as a Dashboard release.

The [archive loader](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/plugin.py#L106-L217) can use the standalone module if the ZIP is invalid. A valid archive with a missing or mismatched picture can still contain a valid entry point. Verify the exact set, per-file digests, embedded fallback and matched release from a trusted source before distribution. Keep runtime files at the ZIP root. Exclude the preview, test guide, configuration and private evidence.

## What the offline rehearsal found

The [package fixture](../tests/packaging/marketplace.py) models release selection for the reviewed paths. It verifies the local modules and images, builds repeatable archives in memory and checks the split, standalone, paired and flat layouts. It covers truncated ZIPs, missing or ambiguous entry points, a single wrapper folder, missing images, changed bytes, unexpected files and a mixed module. The stronger content checks belong to Taplin's test, outside the installer.

The [browser fixture](../tests/packaging/managed.cjs) runs the real launcher with simulated Home Assistant data in offline Chromium and WebKit. It supplies the addresses the two installer implementations would generate. Test version labels are fictional. The historical pair used two different local builds with identical artwork.

| Local snapshot | Split module SHA-256 prefix | Standalone prefix | Test ZIP prefix |
| --- | --- | --- | --- |
| A | `7361a19fa5de` | `e981b32df489` | `d366a715bdbb` |
| B | `358cf357a210` | `dc1186d78f54` | `6e478d41da3c` |

1. Start on A. Verify a card and remember Bubble on a setup view. Reject a registration change during review. Enrol one synthetic resident with Ember at 110%, Stay and one permitted assistant. Check for an excluded account too.
2. Replace the URL as the installer would on B. The card passes all five checks and Bubble remains saved. The resident's floating pet and paw disappear. With the same B module and account, retaining the original rule brings both controls back. The HACS path conversion alone preserves the encoded rule in the separate migration case.
3. Recreate the assignment using the setup wizard on B with Sprout at 120%. Check the rule and assistant filter. Restore the complete A fixture. Require the original request address and digest, an integrity-pinned browser load, Ember at 110% and the same restrictions. Verify the excluded account stays excluded.
4. Remove the simulated registration and reload. Confirm the native control works. Check the alternate delivery format. A missing Ember file produces four passing checks and restoring the image returns all five.

The reproduction is specific to managed URL replacement. It does not explain earlier manual-install incidents. Neither installer ran. The tests cannot establish remote discovery, real file writes, browser cache invalidation, native backup restoration, real household permissions, physical app behaviour or a supported version range.

## Repeat locally

Use the [existing development tools](development.md#test-offline) and the 18 verified images alongside the base build. No network is needed. The browser command includes the package checks. Both commands use temporary directories.

```sh
python3 -IB tests/packaging/marketplace.py
node tests/packaging/managed.cjs
```

By default the previous version differs by a synthetic comment. The historical run uses `TAPLIN_HISTORY=1` only where the two pinned previous artifacts are already available privately. Results label the mode. Closing the fixtures discards synthetic browser data and temporary outputs.

## Before a managed trial

1. Move assignment recovery out of the installer-owned URL. Keep one authoritative set of view and account permissions. Verify changes and revocation before restoring any rule, including the permitted assistant list. Never grant access from cached preferences. Test personal and group rules, changed accounts, sidebar registration, an old tab, an excluded resident and first launch on a new device.
2. Under separate authority, test actual discovery, clean install, update, failed update, restart where required, removal and backup recovery on isolated supported clients. Compare every served file and resource with the intended build, including any compressed copy. Verify that no unrelated registrations changed and native controls remain usable. Check YAML and extra-module installations separately.
3. Keep the [recovery guide](migration.md#managed-updates-and-rollback) and [compatibility claims](compatibility.md) limited to proven paths. No publication, version change or live installation follows from this rehearsal.
