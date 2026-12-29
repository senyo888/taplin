# Maintaining the public repository

**Stable releases only.** Taplin is [listed in the default Marketplace catalogue](https://github.com/hacs/default/pull/17138). Keep the [installation guide](installation.md#install-from-marketplace) aligned with the [latest stable release](https://github.com/senyo888/taplin/releases/latest). Use the [distribution sequence](distribution.md#promotion-sequence) for subsequent versions.

## Public repository details

| Field | Verified on 21 December 2026 |
| --- | --- |
| Name | `senyo888/taplin` |
| About | An animated dashboard pet for Home Assistant. Tap to chat with Assist or flick your floating Taplin to bounce it off the edge. |
| Topics | `home-assistant`, `home-assistant-custom-card`, `lovelace`, `dashboard`, `assist`, `codex-pets` |
| Entry point | [README](../README.md), then [the sidebar or optional card](installation.md) and [the tour](tour.md) |
| Help | [Support](../SUPPORT.md), [troubleshooting](troubleshooting.md) and [private security reporting](../SECURITY.md) |
| Licence and illustrations | [MIT software licence](../LICENSE), [credits](../THIRD_PARTY_NOTICES.md) and [artwork inventory](brand.md#artwork-in-the-repository) |

Recheck the description, topics and support links when the installation route changes. Check the README at the release tag as well as on `main`. Marketplace can show the tagged copy. Leave untested store buttons and status badges out.

## Review the candidate offline

1. Identify the exact files using `git ls-files -co --exclude-standard`. Inspect the pending diff and new files. Check the intended public branch separately. Working edits on beta do not change the files someone would see on the default branch.
2. Run the [public-source checks](validation.md#public-repository-checks). Review the actual renders at phone and desktop sizes. Check text alternatives, contrast, both settings controls, first use, privacy wording and the way back from each step. Confirm the examples match the packaged build.
3. Review all reachable history intended for publication, including filenames, commit messages, author and committer details, branches and tags. Scan the selected source and the **unpacked** release separately with a trusted local secret scanner. Inspect image content and metadata. Keep reports private. On exposure, stop publication, contain the information and arrange remediation with the maintainer.
4. Check the licence and attribution of each redistributed asset against the exact source revision. Confirm rights for the name, logo and artwork. Reject private artwork, pet-generation inputs, screenshots of real homes, archives, developer notes, logs or device data.
5. Compare the [version rehearsal](marketplace-zip.md#versioned-rehearsal), receipts, ZIP contents, support notes and [compatibility table](compatibility.md). The example version in a screenshot is a test label. Exclude the receipts, rehearsal files and local evidence from the source tree.

## Check the hosted repository

- Compare all advertised branches and tags with the commits reviewed locally. For a draft pull request, verify the head and base. Compare the test merge tree with the reviewed files or audit any difference.
- Review issues, comments, attached files, releases, jobs, logs, artifacts and caches, including older runs. Check for skipped checks and unavailable or expired evidence. Keep any findings private.
- Confirm the default branch contains the intended customer README and artwork. Check repository access, workflow permissions, support contacts and private reporting. A denied request or missing endpoint leaves that check unresolved.
- After a repair, repeat the affected checks and identify the final source, launcher and ZIP separately. Verify discovery and installation against that same package before claiming support.

## CI and independent review

The [Foundation workflow](../.github/workflows/foundation.yml) checks the source on pushes, pull requests and manual runs. It has read-only contents permission, uses a pinned checkout without persisted credentials and needs no repository secrets. It neither installs on Home Assistant nor uploads a build. Follow [GitHub’s Actions security guidance](https://docs.github.com/en/actions/reference/security/secure-use) when changing the workflow.

| Check | Evidence to keep |
| --- | --- |
| Source | Clean checkout, project contracts, public-file checks and a reproducible standalone build |
| Behaviour | Python results including skips, browser test syntax and [Node tests](../tests/ci.test.mjs) for navigation, layout, accounts, pet input and movement |
| Marketplace launcher | Two identical builds for the selected label, valid JavaScript and the software licence and pet credits in the module |
| Separate package run | [Full offline matrix](development.md#combined-regression-run), exact ZIP, artwork, install and recovery results |

### Marketplace and HACS

The [Marketplace workflow](../.github/workflows/marketplace.yml) checks the branch and all public releases. **Marketplace channel** rejects branch installers, public prereleases and incomplete, duplicate or unexpected installer assets. It requires the ZIP and its checksum for 1.0.0 and adds a standalone script and its own checksum from 1.0.1. It checks that GitHub’s latest release matches the highest stable version and, on publication, the triggering tag. A fork without releases can run the source checks alone.

**Verify published installers** starts a separate job on the exact tag. It runs the tagged build and compares each installer and checksum with the published files byte for byte. This checks what users can download even when the PR changes the next version. Repeat the [signed-in test](validation.md#public-marketplace-installation) to verify the actual installer.

Run [HACS diagnostic](../.github/workflows/hacs.yml) manually in Actions to validate the release for the shared catalogue. Record the full result and validator image digest. The [ZIP-only 1.0.0 release failed](compatibility.md#installer-differences) and [1.0.1 passed](marketplace-zip.md#catalogue-validation). The [1.0.2 validation and catalogue checks](marketplace-zip.md#catalogue-validation) record the listing. Verify the version offered in Marketplace separately. Passing automated checks alone does not establish live legacy HACS compatibility.

### CodeRabbit

The [repository configuration](../.coderabbit.yaml) requests an advisory review when a pull request into `senyo888-patch-1`, `develop` or `main` is ready for review. It skips drafts and requests incremental reviews on further pushes. CodeRabbit can still require a manual request. Automatic approvals and repairs stay disabled. The [required checks](#promotion-checks) and the maintainer’s merge decision remain separate.

1. Keep each review small. Remove private data before pushing, including credentials, device captures and local evidence. Draft status and path filters do not restrict an installed app’s access. Repository context can include other pull requests, issues and prior review lessons.
2. Read the bot’s PR comment and check **Checks → CodeRabbit** when available. Compare the review with the files you changed. A passing CI run can coexist with a skipped review. Record any files the bot skipped.
3. Reproduce findings, record repairs and retest the same revision. Obtain an independent review of the final change.

For an authorised local review, use the committed diff against the recorded base, scope it with `--dir` and keep raw output private. Never give the reviewer local evidence, credentials, user files, device captures, logs or a working directory containing household data. Work offline with synthetic data by default.

**If a review is missing**, read the bot’s reason on the PR. When CodeRabbit requires a manual review, select **Trigger review** in its comment or post `@coderabbitai review` as a new comment on the ready PR. Check the reviewed commit after each push. Split oversized changes into smaller reviews.

Check configuration changes against the [public schema](https://www.coderabbit.ai/integrations/schema.v2.json). Before expanding access, confirm permission, repository scope, retention and organisation settings. To pause automatic reviews, set `reviews.auto_review.enabled` to `false`. To disconnect the service, revoke the app’s repository access. Keep the [private reporting route](../SECURITY.md) available regardless of review tooling.

## Promotion checks

Under [D83](decisions.md), work on beta in `senyo888-patch-1`. A beta may advance only as far as `develop`. Only a verified release candidate from this repository’s `develop` can advance to `main`. The [promotion workflow](../.github/workflows/promotion.yml) applies only to pull requests into `main`. It has read-only access. It cannot publish or change branch rules.

1. On a clean `develop` checkout, build and test the [versioned package](marketplace-zip.md#versioned-rehearsal). Keep the tested directory isolated and retain both installer digests through handoff. Verify the [candidate pins](../scripts/check_dist.py) against the reviewed files. Obtain the full current `main` commit ID from a trusted source. Run the following command with the actual RC label, base ID and directory.

   ```sh
   python3 -IB scripts/promotion.py prepare "$version" "$main_commit" "$tested_directory"
   ```

2. [The script](../scripts/promotion.py) rebuilds the package and compares the exact release set. It prints a proposed record containing the version, base commit, candidate commit and launcher SHA-256. Check those values and the full ZIP digest against the independent test evidence. After explicit approval, an authorised maintainer sets the non-secret repository Actions variable `TAPLIN_APPROVED_RC` to that one record. Never put credentials in it.
3. Run the checks on the current PR. The promotion job compares source repository, branch, commits, merge parents and resulting file tree, then rebuilds the RC launcher and checks its digest. It checks the tracked distribution against the approved version, launcher and artwork pins. Verify the separate ZIP independently. Recheck the stored approval and live base and head before merging. A changed base or candidate needs a fresh comparison. Clear the variable after promotion or withdrawal. Clearing it does not revoke an earlier green result.
4. **Confirm independently before merging.** A PR can edit its own workflow and checker. Run this check from a clean, independently trusted revision of the entire project, including the release builder and its dependencies. The candidate commit only needs to exist in the local Git object database. Keep the trusted revision checked out while inspecting that object. Use the approved record retained privately from step 2. Obtain fresh PR and test merge metadata directly from GitHub with authorised read access. Set `private` to the private evidence directory and `number` to the PR number. Save the approved record as `approved.txt` there.

   ```sh
   set -eu
   gh api "repos/senyo888/taplin/pulls/$number" > "$private/pr.json"
   merge=$(jq -er '.merge_commit_sha | select(test("^[0-9a-f]{40}$"))' "$private/pr.json")
   gh api "repos/senyo888/taplin/commits/$merge" > "$private/merge.json"
   python3 -IB scripts/promotion.py confirm "$private/approved.txt" "$private/pr.json" "$private/merge.json"
   ```

   This compares the proposed merge parents and tree to the approved source without running PR code. Check the live PR still has the same base, head and merge. Repeat if anything changes. The owner must still authorise the merge.
5. For an approved full release, compare the resulting `main` tree with the reviewed tree and verify that the tag resolves to the explicitly approved `main` commit. Rebuild and test the full-version package. Keep the [release decision](distribution.md#promotion-sequence) separate.

**Active branch protections.** On 20 December 2026, GitHub reported the following [rules](https://github.com/senyo888/taplin/rules) applied to the named branches. Check them again before promotion.

| Branch | Pull request | Required GitHub Actions checks |
| --- | --- | --- |
| `senyo888-patch-1` | Writable beta | Run Foundation and Marketplace validation before promotion |
| `develop` | Required, discussions resolved, up to date | `verify` |
| `main` | Required, discussions resolved, up to date | `verify` and `verify-promotion` |

Both protected branches block force pushes and deletion. Neither ruleset has a bypass actor. The sole maintainer can administer rulesets. Record independent review manually while there is only one eligible maintainer. Require a GitHub approval once another eligible reviewer is available. Continue to check the separate Marketplace workflow.

Use ordinary pull requests. These workflows do not cover a merge queue. Before advancing a new beta, incorporate the current `main` and `develop` ancestry through the approved branch workflow. Preserve the reviewed files, compare trees and repeat validation. Rebuild and verify the RC from the new `develop` commit. Refresh an approval if either branch moves.

**Recovery.** If a required check stops reporting, first inspect the PR event, job name, source app and head commit. Prefer restoring the check and rerunning it. If the rules themselves prevent recovery, an authorised administrator can inspect **Settings → Rules → Rulesets**, retain the previous configuration and seek approval for the smallest temporary change. Restore and verify the applied rules before resuming promotion. No destructive push test was performed.

**Enforcement checks.** On 20 December 2026, [PR 9](https://github.com/senyo888/taplin/pull/9) and [PR 10](https://github.com/senyo888/taplin/pull/10) passed the protected promotion path. Two negative tests used a single temporary documentation file. GitHub reported each PR as blocked after it left draft, with no merge conflict.

- [PR 11 into develop](https://github.com/senyo888/taplin/pull/11) failed Foundation’s required `verify` job on a deliberately broken relative link.
- [PR 12 into main](https://github.com/senyo888/taplin/pull/12) passed Foundation and HACS with the link repaired. The Release candidate workflow’s `verify-promotion` job rejected the source branch because it was outside `develop`.

Both test PRs closed without merging. The test branch was removed. When repeating the trial, record the exact head, required job and non-draft merge status together. A draft alone cannot establish enforcement.

## Tag protection

GitHub reported two active [repository rulesets](https://github.com/senyo888/taplin/rules) for **all tags** on 20 December 2026. Only the repository owner can create tags. A separate rule blocks updates and deletion with no bypass, including for the owner. The check read the saved rules without creating a test tag.

Before tagging, confirm release approval, the exact `main` commit and the matching package version. The creation rule checks who can create a tag. The maintainer must still verify the target commit. After tagging, resolve the tag to the approved commit. If anything differs, stop publication and preserve the evidence. Prefer a corrected release under a new approved version. Any ruleset change requires separate approval and a fresh check of both rules.

## Private reporting

Before each release, verify these settings under [D93](decisions.md).

- Confirm GitHub private vulnerability reporting is enabled for Taplin and the link in [SECURITY.md](../SECURITY.md) points to this repository’s private form.
- Confirm the maintainer can open the private advisory queue and has **Security alerts** or **All Activity** selected. Check the notification destination.
- Confirm who monitors the queue and acknowledges reports privately, and which versions receive fixes.

### Optional delivery test

An outside tester is optional for every release. Keep submission, alert delivery and reply receipt marked unverified until each has been observed. An empty queue alone says nothing about delivery.

1. Ask an authorised tester outside the repository team to open the private form. Use a harmless, unique test reference. Have the sender confirm GitHub accepted it for this repository.
2. Match that reference in the maintainer’s private advisory queue and separately in the notification inbox. A missing report leaves submission unresolved. If the report is present but the alert is missing, check the repository’s security alerts and the maintainer’s notification routing.
3. Acknowledge the test privately, confirm the sender received the reply and close the test without publishing it. Record only the outcome and time privately.

### Reports and fallback contacts

Handle genuine reports under the [security policy](../SECURITY.md), including private acknowledgement.

No fallback address has been verified. Before listing one, designate a monitor and, with authorisation, verify private receipt and reply from an external account. Keep personal addresses and test records private. [GitHub reporting setup](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository)

## What still needs verification

- **After promotion**, compare the exact public tree, support links, history, installer assets and validation results with the reviewed revision. Include artwork and attachment checks. Recheck the [reporting settings](#private-reporting) and retain the previous working package.
- **Before a release**, obtain the separate decisions in the [promotion sequence](distribution.md#promotion-sequence). Recheck the current installer requirements, published ZIP checks and separate HACS results and [recovery guide](migration.md). Keep the public branch trial separate from the tagged release test.
- **Before announcing installation**, repeat the [signed-in trial](validation.md#public-marketplace-installation) against the version users actually receive. Include first-run delivery, saved card activation, floating permissions, uninstall and recovery. Check real update offers once there is a published predecessor. Align the version and availability notices in the README, installation, contribution, support, security and release pages. Confirm the existing catalogue entry offers the new release.
