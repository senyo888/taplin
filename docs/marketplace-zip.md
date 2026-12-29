# Verify a Marketplace ZIP

[Taplin 1.0.2](https://github.com/senyo888/taplin/releases/tag/1.0.2) offers two installers. Marketplace prefers `taplin.zip`, which contains the launcher and 18 images. The standalone `taplin.js` embeds the artwork. Install only one.

[Taplin 1.0.0](release.md#candidate-review) was ZIP-only. The [repository manifest](../hacs.json) stays at the repository root. The [manual kit](manual-trial.md) and the earlier embedded module have different contents and settings behaviour.

## Check the published installer

For 1.0.2, the [Marketplace release workflow](https://github.com/senyo888/taplin/actions/runs/51574943869) rebuilt both installers from the tag. Both installers and their checksum files matched the public downloads byte for byte. See the [dual-format trial](#dual-format-trial) for local verification and [compatibility guide](compatibility.md#taplin-102) for the signed-in upgrade.

To repeat the check, start at the root of a clean checkout of [tag `1.0.2`](https://github.com/senyo888/taplin/tree/1.0.2). Use the GitHub CLI and a fresh download directory. The comparison stops at the first difference. All four files must match.

```sh
(
  set -e
  python3 -IB scripts/build.py
  python3 -IB scripts/release.py build 1.0.2
  gh release download 1.0.2 --repo senyo888/taplin --dir local/download-1.0.2 \
    --pattern taplin.zip --pattern taplin.zip.sha256 \
    --pattern taplin.js --pattern taplin.js.sha256
  for file in taplin.zip taplin.zip.sha256 taplin.js taplin.js.sha256; do
    cmp "local/download-1.0.2/$file" "local/Taplin-rehearsal-1.0.2/$file"
  done
)
```

**Historical ZIP-only check.** Use a clean checkout of tag `1.0.0` and a fresh output directory. From the repository root, rebuild the package and compare both public downloads. These commands require the GitHub CLI and read public release assets.

```sh
python3 -IB scripts/build.py
python3 -IB scripts/release.py build 1.0.0
gh release download 1.0.0 --repo senyo888/taplin --pattern taplin.zip --pattern taplin.zip.sha256 --dir local/download
cmp local/download/taplin.zip local/Taplin-rehearsal-1.0.0/taplin.zip
cmp local/download/taplin.zip.sha256 local/Taplin-rehearsal-1.0.0/taplin.zip.sha256
```

The [1.0.0 installer](https://github.com/senyo888/taplin/releases/download/1.0.0/taplin.zip) is 27,337,318 bytes. Its SHA-256 is `4190e556d01e56d1e26be4ed8a49ef0902466bf65b44b415c8f766d50cad503b`. See [installation results](validation.md#public-marketplace-installation) for the separate signed-in test.

## Build and verify

These commands rehearse a preview with the current 19-file layout. For a published release, [check the matching tag](#check-the-published-installer).

Start with the [verified manual build and local artwork](development.md#custom-repository-rehearsal). Run from the repository root. The builder prints the private output path and the archive and member SHA-256 values. Set `ZIP_PATH` to the printed path for the second command.

```sh
python3 -IB scripts/marketplace_zip.py
python3 -IB scripts/marketplace_zip.py --verify "$ZIP_PATH"
python3 -IB tests/test_marketplace_zip.py
node tests/packaging/zip.cjs
```

The [builder](../scripts/marketplace_zip.py) checks the base module against a clean build, verifies the catalogue, credits and manifest, then composes the managed launcher. The ZIP has exactly 19 files at its root. These are `taplin.js`, 11 WebP sheets and seven PNG previews. The launcher includes the licence and credits. No desktop previews, dashboard exports, credentials or test data belong in the archive.

The ZIP uses a fixed file order, timestamps and permissions. It stores each member without further compression so identical inputs produce identical bytes across deflater versions. A verified local rebuild supplies the expected bytes. The verifier compares an input archive without unpacking it. A mismatch in contents or ZIP metadata fails the check. Retain the digest and trusted source together. Rebuilding on changed or untrusted source cannot authenticate a release.

The version in this trial is a private label derived from the manifest and launcher source. A published version needs its own exact tag and repeat verification. Never register a different build under an existing version.

## What the administrator can check

On a card or dedicated view, use **Quick start → Check installation**. The check reads about 28 MB from Home Assistant for the ZIP installation or 73 MB for the standalone script before transport compression. Opening the dashboard or guide alone does not start this scan.

- The check compares the sole module registration with the running module address, including Marketplace’s version after the numeric repository ID. It reads the launcher again without cache and compares its header and body digest. It checks both the served launcher and registration again after the artwork checks. This catches a file change even when the registered address stays the same. The installation check shows the verified label. Setup also compares the running label with the module address before offering edits and before each save, including Undo. A mismatch pauses setup without changing assignments.
- Two groups check sheets and previews against the catalogue integrity pins, media types and lengths. The first failed pet in each group is identified. Back cancels outstanding fetches. No imported user files are inspected.
- The check reads floating setup and the eligible assistant list. A card-only installation can show **None saved**. If you expect a floating pet, verify the assignment before accepting that result.

These checks help diagnose mixed versions or missing files. A running module cannot independently prove its own authenticity. If it never starts, use the [installation recovery guide](troubleshooting.md#installation). A successful check cannot establish that a particular user has the right pet or that an assistant will answer.

## Evidence and limits

The private trial on 17 December 2026 used 21 files. The current 19-file package has [separate installation evidence](validation.md#public-marketplace-installation).

- **Installer.** A disposable macOS ARM64 Core 2026.12.2 process with frontend 20261125.5 used real Marketplace install handlers, local metadata and ZIPs, synthetic accounts and buffered file serving. A simulated resource write error left the previous registration pointing at new files. Reinstalling the new ZIP repaired the address. The 21 files matched on disk and over HTTP before the update, after repair and after a fresh Core start. The settings, dashboard and unrelated resource survived. The [Linux result](installer-trial.md) covers the earlier builds.
- **Browser.** The [separate loopback fixture](../tests/packaging/zip.cjs) ran WebKit at phone size and Chromium at tablet size. Both versions showed Ember, the paw, Stay and 110% on a short one-card view. An excluded resident saw neither control. Tests covered an old window, a fresh load under the stale address, a version switch during an artwork read with an unchanged registration, a mid-check registration change, repaired registration, missing resident and guest sheets, a corrupt preview and launcher, cancellation and a new card without floating settings. The preceding preview differs by a synthetic source comment before stamping. Version selection was explicit. See the separate selector check below for synthetic ordering. That trial did not test real update offers.
- **Scope.** The isolated Core environment had incomplete unrelated integrations, including voice and camera. The browser fixtures simulated Home Assistant. No live server, physical Companion device, provider, signed-in discovery or public release was involved.

## Version selection rehearsal

For each release, use the same numeric tag text in the published release, the launcher stamp and the Marketplace resource suffix after the numeric repository ID. For example, a hypothetical tag `X.Y.Z` would mean `?v=<repository-id>-X.Y.Z`. Keep beta and RC labels in offline rehearsals. Only stable versions may be tagged or published. The default preview builder generates private preview identifiers from content. They have no chronological ordering. Renaming a ZIP cannot turn a preview into a release.

The [offline selector test](../tests/packaging/version_order.py) ran 13 synthetic newest-first feeds through the installed Core 2026.12.2 Marketplace selector. It checked stable and prerelease visibility, opt-in, equality, upgrade and downgrade suppression. The test also compares seven adjacent upgrades with the local version rules, including beta 2 to beta 10 and release candidate to final. Build for an approved tag and recheck the stamp and digests before publication. After an authorised release, verify discovery and installation with a signed-in client. Check real offers and upgrades when a previous release exists. Follow the [discovery sequence](distribution.md#discovery-and-update-checks).

## Versioned rehearsal

Use the [release builder](../scripts/release.py) from the repository root after preparing the [manual build and local catalogue](development.md#custom-repository-rehearsal). These example labels exercise an upgrade on one source snapshot. Use the [tagged build](#check-the-published-installer) for release comparisons. The commands do not contact a server, create a tag or publish anything.

```sh
python3 -IB scripts/release.py check-source 1.0.0 --previous 1.0.0-rc.1
python3 -IB scripts/release.py build 1.0.0-rc.1 --previous 1.0.0-beta.10
python3 -IB scripts/release.py build 1.0.0 --previous 1.0.0-rc.1
python3 -IB scripts/release.py verify 1.0.0 --previous 1.0.0-rc.1
python3 -IB tests/regression.py --only packaging/zip --versions 1.0.0-rc.1 1.0.0
```

- **Version.** Use three decimal numbers with optional `-beta.N` or `-rc.N`. Number prereleases from 1. Keep the whole label within 32 ASCII characters. Omit leading zeroes, the `v` prefix and build metadata. The order for one version is beta, release candidate, final. Supply the last approved label with `--previous` to require an increase. That value comes from the release record. The builder cannot know which tags exist remotely. If `GITHUB_REF` identifies a tag it must match exactly.
- **Source check.** A clean build can verify the managed launcher without the external images. The [Foundation workflow](../.github/workflows/foundation.yml) checks the project, builds the module, runs the Python suite and parses both JavaScript modules on push, pull request or manual dispatch. Tag runs derive their label from the ref. Catalogue-dependent tests skip on a checkout without those inputs. Complete packaging and browser checks must still run with the pinned files. Hosted execution and unfiltered Marketplace validation remain separate.
- **Build.** Keep `release.json` private in `local/Taplin-rehearsal-<version>/`. The 1.0.0 kit holds the receipt, `taplin.zip` and `taplin.zip.sha256`. The 1.0.1 kit adds `taplin.js` and `taplin.js.sha256`. The browser logs start with the manual base module digest. Use the separately labelled packaged launcher digest for comparisons with the installed file. The JSON records the version, prerelease flag, manifest digest, ZIP name, length and digest, and every member digest. Keep an independent record of the trusted source, toolchain and archive digest. A matching checksum beside an untrusted ZIP cannot establish its origin.
- **Verify.** Rebuild from the same trusted inputs. Use `verify VERSION --directory PATH` to compare a separate copy of the full set without extracting the supplied archive. A repeat build accepts only an identical set. If a folder is partial, linked or changed, preserve it for investigation. Never replace a distributed version with new bytes. Use a higher version for corrections.
- **Recovery.** The browser test exercises preview and numeric pairs, a deliberate interruption, clean rollback and re-upgrade. A rollback reinstalls an existing verified version and its matching registration. It never advertises an older version as a newer release. Recheck the [installation](installation.md#check-your-installation) on both a returning browser and a fresh client. Keep user data intact. A stale cached address can survive a server repair. See [troubleshooting](troubleshooting.md#installation).

## Dual-format trial

The [5.32 trial](decisions.md) tested two release attachments for one Dashboard resource. Starting with **1.0.1**, Taplin uses the same release builder for both formats. The standalone script contains the artwork, sidebar manager and settings. A normal installation loads just one module. The root and `dist/` stay free of installers. **The published 1.0.0 remains ZIP-only.**

Prepare the [verified artwork](development.md#custom-repository-rehearsal), then run these commands from the repository root.

```sh
python3 -IB scripts/build.py
python3 -IB scripts/release.py build 1.0.2-rc.1 --previous 1.0.1
python3 -IB scripts/check_dist.py --expect-version 1.0.2-rc.1
python3 -IB scripts/release.py build 1.0.2 --previous 1.0.2-rc.1
python3 -IB scripts/release.py verify 1.0.2 --previous 1.0.1
python3 -IB -m unittest discover -s tests -p test_dual_candidate.py
python3 -IB tests/regression.py --only packaging/zip --only packaging/dual --versions 1.0.1 1.0.2
node tests/packaging/zip.cjs --versions 1.0.2-rc.1 1.0.2
```

The [builder](../scripts/release.py) writes both installers, two checksums and a receipt under `local/Taplin-rehearsal-1.0.2/`. The ZIP's launcher relies on its neighbouring images. **Never attach that extracted file as the standalone installer.** Verification rejects changed, incomplete or mixed sets. The [tests](../tests/test_dual_candidate.py) compare all 11 sheets and seven previews byte for byte. The ZIP launcher has a 1 MiB limit and the standalone script a 48 MiB limit. Each script checks its served bytes before setup. These checks can detect mismatches but cannot prove the origin of a running script.

### Installer results

The [optional resolver test](../tests/packaging/dual_host.py) requires an isolated Python environment with Home Assistant Core 2026.12.2 already installed. Run `python3 -IB tests/packaging/dual_host.py` in that environment. It supplies local release responses to the installed Marketplace code. It never connects to a repository or a running instance. The table counts installer payloads and excludes metadata and transport compression.

| Route with both installers and checksums | Payload fetched | Installed content |
| --- | ---: | --- |
| Custom repository, healthy ZIP | ZIP, 27.3 MB | Launcher and 18 images |
| Custom repository, unreadable ZIP | Failed ZIP attempt, then 36.3 MB script | Self-contained launcher, both checksums and any other downloaded attachments |
| Catalogue resolver, healthy ZIP | Script then ZIP, 63.6 MB total | Launcher and 18 images |
| Catalogue resolver, unreadable ZIP | Script and failed ZIP attempt | Self-contained launcher, both checksums and any other downloaded attachments |

The catalogue resolver needed the release asset list after finding the script. Without that list, Core stopped before fetching the healthy ZIP. The ZIP-only control fetched 27.3 MB after the script probe missed. If the list is unavailable, keep the existing installation and retry when the list is available. The custom repository route was tested separately. Its use as a repair for an existing catalogue installation is unverified.

Core accepted a readable archive missing Ember. Taplin's package verifier and **Check installation** both detect missing artwork. Reinstall the complete package and reload. If both downloads fail during an update, verify the prior registration, settings and files before retrying.

Disposable Linux and macOS trials used Core 2026.12.2 and local release responses. Linux exercised the installer, restart, rollback to the published 1.0.0 ZIP, second upgrade, removal and restore. WebKit and Chromium on the second host exercised both formats, including setup, a resident's assignment and reinstall. The [loopback tests](../tests/packaging/zip.cjs) also switch formats at one version, interrupt verification and reject stale writes on the simulated HACS route.

Both launchers check for an in-place format change before setup and again before writes. Sidebar setup compares dashboard snapshots taken before and after verifying the file, then checks the registration again. The settings writer checks the selected dashboard, view, account and applicable assistant choices again after the file check, then compares the reviewed settings document. A second administrator can still race the eventual write because Home Assistant provides no atomic compare-and-set. Use one administrator at a time.

A same-version repair can change the file after verification while the last dashboard read is pending. Home Assistant may then accept a sidebar step. Taplin stops on the next mismatch and shows **Check the sidebar**. While the warning is open, choose **Check again** to inspect the result. After a reload, reopen the card editor and choose **Manage sidebar entry** or **Add Taplin to sidebar**. Review the current state before deciding whether to finish interrupted setup.

Standalone setup allows up to two minutes per step that verifies the 36 MB file, including opening settings, applying or undoing changes and restoring a backup. Other settings reads retain the 15-second limit. Closing setup cancels a pending verification before a write.

For sidebar setup the server can confirm a previously verified launcher using a strong HTTP ETag. The disposable host returned 304 during confirmation and recovery, avoiding repeated transfers. Without this support, sidebar creation can still read the full script four times during confirmation (about 145 MB decoded), plus once during initial review. The explicit standalone **Check installation** always reads about 73 MB before transport compression. Those costs matter on slower connections.

### Catalogue validation

The [pre-publication HACS run](https://github.com/senyo888/taplin/actions/runs/51569940037) passed against 1.0.1, the latest public release at the time. After 1.0.2 was published, the [rerun](https://github.com/senyo888/taplin/actions/runs/51575084859) passed all eight checks against 1.0.2.

[hacs/default#17138](https://github.com/hacs/default/pull/17138) merged on 29 December 2026, adding `senyo888/taplin` to the [default plugin list](https://github.com/hacs/default/blob/b45d5f8dc462772468f485ad100e892372f35d08/plugin). Both [existing installations](validation.md#catalogue-recognition-on-29-december-2026) were recognised by Marketplace. [Install from the catalogue](installation.md#install-from-marketplace).

[Taplin 1.0.1](https://github.com/senyo888/taplin/releases/tag/1.0.1) passed [all eight HACS checks](https://github.com/senyo888/taplin/actions/runs/51553995683) after publication. The [catalogue process](https://hacs.xyz/docs/publish/include/) requires a release after a passing check.

On 24 December 2026 the [hosted diagnostic](https://github.com/senyo888/taplin/actions/runs/51536868054) rejected the ZIP-only public repository. Locally, the [HACS plugin resolver](https://github.com/hacs/integration/blob/79c9f2a436a03dc38e5ed91defa1b8421bacd396/custom_components/hacs/repositories/plugin.py) rejected that release, a missing script and a misnamed script. The 1.0.1 candidate passed with the assets in either order. All eight applicable HACS validators passed against local files and saved public metadata. The 1.0.1 trial used local catalogue snapshots and simulated the submission without sending it upstream.

The signed-in Marketplace upgrades to [1.0.1](compatibility.md#taplin-101) and [1.0.2](compatibility.md#taplin-102) passed on Core 2026.12.2. Installation and upgrade with a live legacy HACS client remain unverified.
