# Preparing the public repository

**Private preview.** This is the offline review checklist for the first custom Dashboard repository. No version is announced. Use the [distribution sequence](distribution.md#promotion-sequence) for decisions about visibility, releases and a later catalogue listing.

## Repository details for review

| Field | Proposed value |
| --- | --- |
| Name | `senyo888/taplin` |
| About | An animated dashboard pet for Home Assistant. Tap to chat with Assist or flick your floating Taplin to bounce it off the edge. |
| Topics | `home-assistant`, `home-assistant-custom-card`, `lovelace`, `dashboard`, `assist` |
| Entry point | [README](../README.md), then [the sidebar or optional card](installation.md) and [the tour](tour.md) |
| Help | [Support](../SUPPORT.md), [troubleshooting](troubleshooting.md) and [private security reporting](../SECURITY.md) |
| Licence and illustrations | [MIT software licence](../LICENSE), [credits](../THIRD_PARTY_NOTICES.md) and [artwork inventory](brand.md#artwork-in-the-repository) |

The proposed description and topics are copy for review. Confirm the actual repository settings separately. Keep the private-preview notice until people can install the advertised release. Leave untested store buttons and status badges out.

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

**Recommended branch policy.** Keep the beta branch for development. On pull requests to `develop` and `main`, require the verified Foundation job and independent human review. First observe the actual check name and source app on a private test pull request. Confirm the reviewer is available before enforcing the rule. A passing workflow with skipped catalogue tests still needs the separate package run.

### CodeRabbit

The [beta configuration](../.coderabbit.yaml) starts with automatic and incremental reviews, approvals and automated repairs disabled. Reviews are advisory. The [public schema](https://www.coderabbit.ai/integrations/schema.v2.json) describes the settings. A configuration file alone grants no access.

1. Before connecting a service, confirm permission to process private source, the app’s repository scope, retention and organisation settings. Restrict any pilot to this repository. Repository-local context can include other pull requests, issues and prior review lessons. File filters cannot limit the app’s access to the proposed diff.
2. If approved, use one small, sanitised pull request with a known base and head. Request one review explicitly. Verify the effective settings and the revision reviewed. When a service skips a large change, report that separately from successful directory reviews. For an authorised local review, use the committed diff against the recorded base, scope it with `--dir` and record the paths the reviewer actually examined. Keep raw output private. Never send local evidence, credentials, device captures or a working directory containing household data.
3. Record reproducible issues, repairs and retests against the same revision. Have an independent person review the final change. Keep automated suggestions separate from merge and release decisions.

If the service is unsuitable, stop requesting reviews and revoke its repository access. Removing the YAML alone does not disconnect the app. Keep the [private reporting route](../SECURITY.md) available regardless of review tooling.

## What still needs verification

- **Before visibility changes**, compare the selected files with the actual release branch. Verify remote history and refs, past attachments and release assets, issues, comments, automation logs, repository settings and access. Local refs alone cannot establish what will become visible. When visibility changes, correct repository status in the [README](../README.md), [documentation index](README.md), [installation guide](installation.md) and [troubleshooting](troubleshooting.md#installation). Keep installation availability conditional until verified. Confirm support ownership, a working private reporting route, brand permissions and the intended client range.
- **Before a release**, obtain the separate decisions in [the promotion sequence](distribution.md#promotion-sequence). Recheck current installer requirements, unfiltered hosted validation and the branch artifact policy. A green Foundation job covers only local source checks. Keep the current [migration and recovery guide](migration.md) with the verified package.
- **Before announcing installation**, test the public custom repository from a clean signed-in client after approved publication. Check discovery, installed bytes, registration, confirmed sidebar creation and removal, optional card, floating permissions, removal and recovery. Check any real update offer once there is a published predecessor. Then update the preview notices together in the README, installation, contribution, support, security and release pages. Default catalogue submission is a later decision.
