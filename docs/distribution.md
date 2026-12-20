# Distribution and release gates

**Branch preview.** [D86](decisions.md) covers distribution from the default branch. A versioned release remains a separate step.

## One Marketplace plugin

[D50](decisions.md) sets the display name to **Taplin** and aligns the repository and module names. The README title and package display name must agree. The module filename uses the lowercase product name followed by `.js`. See [development](development.md) for updating local previews.

The [built-in Marketplace](https://www.home-assistant.io/integrations/marketplace/) replaces HACS on newer Home Assistant systems. Both read the [same catalogue](https://contributors.home-assistant.io/marketplace/guides/catalog/), maintained in [hacs/default](https://github.com/hacs/default). Keep a single repository. The user-visible type is **Dashboard** and the repository category is **plugin**. An entry in the catalogue and installation as a custom repository are distinct outcomes.

| Component | Working contract |
| --- | --- |
| Repository | `senyo888/taplin`, default branch `main`. Check name collisions and rights again before public use. |
| Manifest | Root [hacs.json](../hacs.json) names Taplin and `taplin.js`. The minimum is Core 2026.12.2. The [Linux trial](installer-trial.md) covers acceptance on that version and refusal by an older installer. Keep integration-only metadata out. |
| Artifact | The private candidate is one [verified taplin.zip](marketplace-zip.md) containing a managed launcher, 11 sheets and seven previews. Record the toolchain, source revision, manifest, archive digest and member hashes. The manual loader alone cannot reproduce this install. |
| Discovery | [D86](decisions.md) enables a complete branch installation from `dist/`. Verify the public files against the approved RC package. |
| Install | Expect Marketplace to serve `/local/community/taplin/taplin.js` with versioning. Verify the actual installed path. Check YAML-managed resources separately. Avoid duplicate entries. Test existing HACS resources for migration only. |
| Multi-file builds | The split ZIP installed on Core 2026.12.2 without a standalone asset. Verify the full contents before distribution. Keep the embedded module as a comparison fixture pending a format decision. |

## Custom repository candidate

[D55](decisions.md) makes the custom Dashboard repository the initial target. The [installation plan](installation.md#custom-marketplace-repository) separates that route from the private ZIP and a later default catalogue listing. The [release draft](release.md) is for review.

The earlier [local rehearsal](development.md#custom-repository-rehearsal) projects a root `hacs.json` and one `dist/taplin.js`. The builder checks the private kit, exact manifest, file pins and [packaged loader](../scripts/packaged-art.js). It replaces only the reviewed artwork loader and its recovery message. The resulting module carries 11 original WebP sheets and seven PNG previews in Base64. The browser checks decoded bytes with SHA-256 or verifies bounded blocks of the encoded data where Web Crypto is unavailable. These checks detect corruption. Authenticate the complete module separately.

The [earlier comparison](packaging.md) measured a 40.5 MB uncompressed module with the previous catalogue. Rebuild to measure the current selection. The [isolated trial](validation.md#single-file-lab-trial) of the earlier three-pet module measured about 6.2 MiB of additional JavaScript heap in Chromium. Measure load, memory, responsiveness, caching and return on physical clients before choosing the release format. See [D84’s artwork scope](brand.md#distribution-scope) for the reviewed package. Public distribution needs separate approval. The manual kit and preview are independent.

The [5.2e offline comparison](packaging.md) measured the current full catalogue, a three-pet module with separate visitors, one-button browser setup and separately installed artwork. The [5.2f installer investigation](marketplace.md) tests the split package and standalone fallback together. Both inspected installers replace the module URL, which can erase floating assignments. The [5.2h disposable Core trial](settings-recovery.md#disposable-core-trial) preserved assignments outside that URL.

The [5.2i delivery comparison](delivery.md) and [5.2j Linux trial](installer-trial.md) favour a single ZIP for Marketplace. Give changed bytes a new version. Verify every file and compressed copy on disk and over HTTP. Check the actual registration separately. A valid archive with missing artwork can install successfully and a warm browser can hide the omission. Include a fresh profile and a returning profile after upgrades and repairs. Verify release-backed discovery after publication and before announcing availability.

## Branch installation

The branch package ships the version pinned in [check_dist.py](../scripts/check_dist.py), 11 sheets and seven thumbnails together. Check the [installation evidence](validation.md#public-marketplace-installation) for the exact version tested from GitHub. The single-file experiment above remains outside Git. Do not add the manual build, preview, test data or ZIP to `dist/`. Branch files can reach users before a release is published. A branch update can change the installed files even when no tag exists.

Core 2026.12.2 uses the seven-character commit abbreviation as its cache key on the default branch. Taplin recognises that format only on the normal local resource URL. It checks the current registration and compares the freshly served launcher to the running module before setup and saving. The short ID alone cannot prove which bytes are running. Release URLs still require the exact embedded version.

For a new build, review the inputs, advance the candidate version and verify the [release set](marketplace-zip.md#versioned-rehearsal) privately. Populate a clean `dist/` with the exact verified ZIP members. Update the version and reviewed launcher SHA-256 in [check_dist.py](../scripts/check_dist.py). Run the [local checks](development.md#build-and-inspect) and the hosted compatibility checks. Compare the installed and served files again after promotion. Retain the complete previous package for recovery.

## Offline package check

Follow [the build instructions](development.md#build-and-inspect) on trusted source. The [verifier](../scripts/check_package.py) checks the root manifest, reconstructs the expected runtime from the ordered source modules and requires exactly one copy in the preview. A second build from declared inputs must reproduce both files byte for byte. This verifies the manual base module. Use [the Marketplace builder](marketplace-zip.md#build-and-verify) to verify the complete trial ZIP separately. Keep the preview, test artwork and other local outputs out of the package.

Before packaging, check the [header](brand.md) at phone and desktop widths. Confirm that the artwork and text alternatives say “Taplin” and “Home Assistant AI companion”. The verifier checks the reviewed PNG files and the header references in all three pages. These checks add no documentation images to the module or trial kit.

Save the JSON result alongside private test evidence. It includes `filename`, `bytes`, module `sha256`, `preview_sha256` and `inputs_sha256`. The input digest covers the runtime modules, master logo SVG, rendered logo and header, root README, documentation index, artwork guide, software licence, pet notices, builder, dashboard template, two fixture scripts, Ember JSON and WebP, and root manifest. In sorted path order, hash each UTF-8 relative path followed by a NUL byte and its file’s raw 32-byte SHA-256 digest into one SHA-256 stream. Record the source revision and tool versions separately. The [package tests](../tests/test_package.py) exercise damaged candidates and recovery. Installer discovery, served bytes and catalogue status require separate evidence.

The [optional local catalogue](lab.md#local-pet-catalogue) requires 11 independently verified sheets and seven previews. The module check covers the pinned metadata. It does not package the sheets or prove that they are installed. Publishing any artwork is a separate decision.

## Private trial kit

For the [manual trial](manual-trial.md), the [builder](../scripts/private_candidate.py) verifies the clean build, the embedded profiles, the 11 pinned manifests including the [updated name for pet 010](pets.md#launch-companions) and the 18 independently pinned images. It writes a deterministic ZIP and a separate SHA-256 file under ignored `local/`. Check the external digest against the handoff and then check every member against `SHA256SUMS`. The checksums verify byte identity. Keep the trusted digest separately.

The archive includes [START-HERE.html](../scripts/start-here.html), rendered with the exact module folder, dashboard example, brand and 19 file digests. The page has its own script hash and denies network access. The [offline test](../tests/install-guide.cjs) opens the archived page, checks incomplete and damaged file sets, then verifies the correct assets, both layouts and copy fallback. Compare the ZIP digest separately even when the runtime digest is unchanged.

Only the module and 18 images belong in a versioned static directory. Home Assistant serves these files without authentication. Keep the installation guide, software licence, profile and artwork credits, checksums and dashboard example outside that directory. The example uses a separate empty dashboard, Floating and Card, built-in text only, and no native overlay query. Restrict dashboard access separately in the host. The archive performs no registration or migration. It changes neither the plugin manifest nor the proposed public distribution format.

The [kit tests](../tests/test_private_candidate.py) check exact membership, input drift, output collisions, interrupted writes and retry. A manual test on an approved target still needs a preflight, recovery route and verification of the actual served files. Compare previous settings and avoid duplicate registrations.

## Private readiness

Use the [public repository checklist](publication.md) to review the selected source, artwork, history and reporting channels.

The [owner decisions](decisions.md) cover the MIT licence for the original software and [At Home artwork](brand.md) for the project identity. The standalone module includes the full [licence](../LICENSE) and [third-party notices](../THIRD_PARTY_NOTICES.md). The private kit includes identical copies as `LICENSE` and `CREDITS.md`. The verifier pins both notices. Review changes to the source text and any affected rights before updating those digests. The documentation header stays outside the module. The embedded comparison carries all 18 images inside the module. The ZIP keeps them beside the launcher.

| 5.2 check | Current scope |
| --- | --- |
| Custom installation and support | [Install](installation.md), [use](usage.md), [update and roll back](migration.md), [troubleshoot](troubleshooting.md). Keep the [compatibility matrix](compatibility.md) limited to observed combinations. |
| Build and provenance | Rebuild from declared inputs, compare the module and preview, verify every kit member, retain exact hashes and distinguish installed bytes. No third-party runtime libraries. |
| Documentation assets | Check the header and logo on narrow and wide screens. Keep trial screenshots private. Review synthetic UI screenshots and attribution before public use. |
| Disclosure and support | Use [ordinary support](../SUPPORT.md) for general questions. Keep [security and privacy reports](../SECURITY.md) private. Before launch, confirm that a new user can reach the private route, who monitors it and which versions receive support. |
| Publication | Audit all history and the final selected files again before any visibility change. Local history alone cannot establish remote coverage. Confirm brand rights, store rules, discovery path, unfiltered validation and real installs separately. |

## Discovery and update checks

**Before publication.** Start with the [offline versioned build](marketplace-zip.md#versioned-rehearsal). Keep the receipt and checksums outside the installer ZIP. Record the actual tested revision and any approved prior version separately. Test local installation, interruption, update, removal and recovery on an isolated client. For a first release, label the synthetic predecessor explicitly.

**After an approved release is available.** Use the [same tag and launcher version](marketplace-zip.md#version-selection-rehearsal). On a clean supported client, find the custom repository as a Dashboard. Confirm the offered version and selected asset. Verify that the single registered module, launcher stamp, file digests and installation checks agree. Check a new card, a saved floating rule and an excluded resident.

**When a published predecessor exists.** Check the update offer on a second client running that version. Test any opt-in prerelease separately. Record missing combinations as unverified. An older release must never be presented as a newer one. Check both clients after an explicit rollback, an upgrade and removal. Retain the prior verified archive, registration and settings backup. An in-memory feed cannot establish publication visibility, discovery, download permissions or update timing.

## Promotion sequence

Under [D83](decisions.md), beta work on `senyo888-patch-1` may advance only as far as `develop`. Prepare and verify RC1 or a later release candidate on `develop` and follow the [promotion checks](publication.md#promotion-checks) before requesting promotion to `main`. For a full release, verify the approved commit on `main` and build and tag that commit. Promotion, repository visibility and release each require separate approval.

1. **Private engineering.** Run the foundation checks. Add a reproducible locked build, behavioural and accessibility suites, artifact inspection, dependency notices and failure testing. Use synthetic fixtures. Conduct authorised manual test installations in isolation before claiming runtime support.
2. **Prepare public materials.** Resolve licence, artwork provenance, disclosure route, supported range, screenshots of the actual build, installation and removal, upgrade notes, docs and support capacity. Audit *all history* and release assets for personal data and secrets. Stop on any exposure. A private Git history can become public later.
3. **Visibility decision.** Obtain explicit permission before changing visibility. Recheck owner, name, description, public topics, issues, default branch, archive state, real README images and support links. Both clients require publicly readable sources. Avoid advertising install links before a functioning package exists.
4. **Unfiltered validation.** The [compatibility workflow](../.github/workflows/marketplace.yml) runs the [HACS action](https://github.com/hacs/action) for a dashboard plugin on pushes and pull requests. It uses a read-only token, disables comments and skips no checks. The wrapper is pinned. Its container follows the upstream image, so record the actual image digest with each result. A source-only branch can fail this check until it contains a complete dashboard build or the installer recognises a matching release asset. Verify the current Home Assistant Marketplace separately with the exact package. Keep [Foundation](../.github/workflows/foundation.yml) and installer results separate.
5. **Release decision.** After review and explicit release authority, use a versioned tag and full non-prerelease GitHub release with the verified artifact, checksums, compatibility, tested installation and any applicable upgrade path, known limitations and reversal instructions. A tag alone is insufficient. Verify the downloadable asset against the tested hash. Keep later releases tied to one source version.
6. **Custom installation.** Test discovery by URL, fresh install, update when a prior build exists, removal and recovery on the targeted Marketplace client. Verify resource registration, browser reload, YAML instructions and served bytes. Document missing upgrade evidence honestly on the first release. Use a category-qualified My Home Assistant link only after testing.
7. **Catalogue submission.** On separate approval, the repository owner or a major contributor should follow the current personal-fork procedure. Add `senyo888/taplin` in alphabetical order in the `plugin` list on a new branch from upstream `master`, subject to recheck. Complete the template with release and passing unfiltered action links. Do not request reviewers. Track submission, acceptance, subsequent scan and observed availability independently.

Never equate a passing build with acceptance or a merged listing with an observed install. Recheck requirements and supported client versions at every proposed release.

## Primary references

- [Marketplace dashboard packaging](https://contributors.home-assistant.io/marketplace/guides/dashboard/) and [manifest keys](https://contributors.home-assistant.io/marketplace/reference/hacs-json/)
- [Marketplace validation checks](https://contributors.home-assistant.io/marketplace/reference/validation/) and [catalogue procedure](https://contributors.home-assistant.io/marketplace/guides/catalog/)
- [HACS general requirements](https://www.hacs.xyz/docs/publish/start/) and [plugin requirements](https://www.hacs.xyz/docs/publish/plugin/)
