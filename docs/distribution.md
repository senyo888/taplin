# Distribution and release gates

**Planning reference checked 12 December 2026.** Keep the repository private until explicitly cleared. Private development cannot prove installation through either public store path.

## One plugin, two client generations

The [built-in Marketplace](https://www.home-assistant.io/integrations/marketplace/) replaces HACS on newer Home Assistant systems. Both read the [same catalogue](https://contributors.home-assistant.io/marketplace/guides/catalog/), maintained in [hacs/default](https://github.com/hacs/default). Keep a single repository. The user-visible type is **Dashboard** and the repository category is **plugin**. An entry in the catalogue and installation as a custom repository are distinct outcomes.

| Component | Working contract |
| --- | --- |
| Repository | `senyo888/floaty`, default branch `main`. Check name collisions and rights again before public use. |
| Manifest | Root [hacs.json](../hacs.json) names Floaty and `floaty.js`. Declare a minimum Home Assistant version only after testing. Keep integration-only metadata out. |
| Artifact | Produce one bundled ES module, `dist/floaty.js`. Pin dependencies and record the build toolchain, source SHA and asset digest. Attach identical `floaty.js` bytes to a full GitHub release. No package is present yet. |
| Discovery | Before release-based discovery, verify the supported branch or distribution-folder route with real built bytes. Resolve the current ignored `dist/` policy explicitly if a branch artifact is needed. Never add an empty module to satisfy validation. |
| Install | Expect Marketplace to serve `/local/community/floaty/floaty.js` with versioning. Verify the actual installed path. Check YAML-managed resources separately. Avoid duplicate entries. Verify the older HACS resource path separately on a supported older client. |
| Multi-file builds | Avoid for the first version. Marketplace ZIP support starts in Home Assistant 2026.12. A ZIP-only build would exclude older clients. Do not set an integration ZIP flag for a plugin. |

## Promotion sequence

1. **Private engineering.** Run the foundation checks. Add a reproducible locked build, behavioural and accessibility suites, artifact inspection, dependency notices and failure testing. Use synthetic fixtures. Conduct authorised manual test installations in isolation before claiming runtime support.
2. **Prepare public materials.** Resolve licence, artwork provenance, disclosure route, supported range, screenshots of the actual build, installation and removal, upgrade notes, docs and support capacity. Audit *all history* and release assets for personal data and secrets. Stop on any exposure. A private Git history can become public later.
3. **Visibility decision.** Obtain explicit permission before changing visibility. Recheck owner, name, description, public topics, issues, default branch, archive state, real README images and support links. Both clients require publicly readable sources. Avoid advertising install links before a functioning package exists.
4. **Unfiltered validation.** Add the current [HACS action](https://github.com/hacs/action) to push and pull request CI with `category: plugin`, no ignored checks and least privilege. Verify the action revision, triggers and actual run against the candidate. The existing Foundation workflow does not provide this check. Resolve any branch artifact requirement before the first release. Integration-only hassfest and brands checks do not apply to this frontend-only plan.
5. **Release decision.** After review and explicit release authority, use a versioned tag and full non-prerelease GitHub release with the exact module, checksums, compatibility, tested upgrade path, known limitations and reversal instructions. A tag alone is insufficient. Verify the downloadable asset against the tested hash. Keep later releases tied to one source version.
6. **Custom installation.** Test discovery by URL, fresh install, update when a prior build exists, removal and recovery on each targeted generation. Verify resource registration, browser reload, YAML instructions and served bytes. Document missing upgrade evidence honestly on the first release. Use a category-qualified My Home Assistant link only after testing.
7. **Catalogue submission.** On separate approval, the repository owner or a major contributor should follow the current personal-fork procedure. Add `senyo888/floaty` in alphabetical order in the `plugin` list on a new branch from upstream `master`, subject to recheck. Complete the template with release and passing unfiltered action links. Do not request reviewers. Track submission, acceptance, subsequent scan and observed availability independently.

Never equate a passing build with acceptance or a merged listing with an observed install. Recheck requirements and supported client versions at every proposed release.

## Primary references

- [Marketplace dashboard packaging](https://contributors.home-assistant.io/marketplace/guides/dashboard/) and [manifest keys](https://contributors.home-assistant.io/marketplace/reference/hacs-json/)
- [Marketplace validation checks](https://contributors.home-assistant.io/marketplace/reference/validation/) and [catalogue procedure](https://contributors.home-assistant.io/marketplace/guides/catalog/)
- [HACS general requirements](https://www.hacs.xyz/docs/publish/start/) and [plugin requirements](https://www.hacs.xyz/docs/publish/plugin/)
