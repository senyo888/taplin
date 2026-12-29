# Roadmap

[Taplin 1.0.0](release.md) shipped on 21 December 2026. Taplin is now in the [default Marketplace catalogue](https://github.com/hacs/default/pull/17138). Start with the [installation guide](installation.md). The development stages below record how we tested the product. Follow-up work has no committed dates.

| Stage | Question | Exit evidence |
| --- | --- | --- |
| 0 · Foundation | Can a new contributor find the decision, contract, validation and distribution routes? | Coherent documentation, verified private baseline and working foundation checks. |
| 1 · Launcher | Can a user reach text Assist without breaking ordinary dashboard use? | [First work order](handoff.md) exercised offline. Host adapter limitations recorded. |
| 2 · Assistant | Which experience preserves the signed-in user's pipeline and conversation? | Compare native dialog with custom bubble. Demonstrate explicit send, follow-ups, timeout, cancellation and isolation. Record what requires a host. |
| 3 · Character | Can people change a pet without uploading it or losing a working one? | Compatible and invalid fixtures, fallback, reduced motion, reset and bounded memory. Decide on persistence. |
| 4 · Integration | Does it survive real dashboards and device transitions? | Explicitly authorised isolated trials, multiple clients, real keyboard and resource recovery. Compare optional Browser Mod only against an observed need. |
| 5 · Distribution | Can users install, upgrade and remove the same tested bytes? | [Distribution gates](distribution.md), product evidence, maintained docs, permissions and independent review. |

The [4.0 placement comparison](configuration.md#compare-placements), [4.1 native handoff](architecture.md#slice-41--offline-native-handoff) and [4.2 dashboard recovery](configuration.md#resource-recovery) run offline. Keep both placements under [D12](decisions.md). The [Home Assistant trial](lab.md) covers the following slices.

| Slice | Evidence so far | Remaining work |
| --- | --- | --- |
| 4.3 · Mount and navigate | Both placements, editing, cached Back and Forward navigation on a disposable dashboard | Wider client matrix and integration with existing dashboard layouts |
| 4.4 · Text Assist | Native reference button and both bubble layouts answered the same two questions | Direct pet-to-native handoff |
| 4.5 · Permissions and recovery | [Passed the bounded trial](validation.md#host-integration-coverage) with separate roles, dashboard denial, access withdrawal, interrupted live text, recovery without replay and rollback | Wider device coverage and real pipeline-specific denials remain outside this trial |
| 4.6 · Full text conversations | Both layouts answered free-form date and time questions. Two live AI pipelines answered follow-ups using previous context. New chat cleared drafts and replies. | Live clarification and contextual answers with the built-in agent remain unverified. See [trial results](validation.md#live-text-pipeline-checks). |
| 4.7 · Assistant selection | The [four-pipeline trial](validation.md#live-text-pipeline-checks) covered explicit choice, reload and switching with a fresh conversation in an isolated client. | Check the behaviour of each configured agent, including any automatic tool use, before recommending it. |
| 4.8 · Accessibility and mobile | [Device and keyboard checks](validation.md#mobile-and-permission-checks) cover an owner-operated iPhone and simulated phones and tablets. Draft and Send survive rotation. The iPhone file picker opens Files and returns. The owner confirmed manual tilt on iPhone. | Physical tablet, paw hold, valid file-pair adoption, screen reader, hardware keyboard and physical tilt resume after returning to the app |
| 4.9 · Overlay and permissions | [Individual resident opt-in](lab.md#resident-access) passed on an accessible native test dashboard with a standard account and a separate administrator. [Isolation and repeated resume checks](validation.md#household-accounts) passed. | Long-term device use, native OS background behaviour and other frontend versions |
| 4.10 · Text Assist | Complete for the four configured pipelines. The [follow-up test](validation.md#live-text-pipeline-checks) confirmed a briefing read and correct answer. Offline refusal, partial response and timeout checks passed. | Live pipeline-specific refusal remains unverified. Keep the native shortcut separate while direct handoff is unproven. |

The [layout trial](validation.md#dashboard-layout-coverage) confirmed the revised controls, wandering in both placements and tap-to-close on one host. The 15 routes have offline coverage. The [overlay trial](lab.md#native-overlay-trial) preserved native Sections and Masonry geometry on one desktop. Keep administrator links separate from [resident rules](lab.md#resident-access).

[Slice 5.0](distribution.md#offline-package-check) checks the local module and reproducibility of the preview. The [private kit](distribution.md#private-trial-kit) passed a [5.1 clean installation trial](validation.md#manual-installation-coverage). The [isolated trial](validation.md#isolated-dashboard-recovery) exercised dashboard recovery. The [shared resource trial](validation.md#shared-resource-recovery) passed live upgrade, rollback, unregistration and restoration on one host. Both versions remain available for recovery.

[Slice 5.2](distribution.md#private-readiness) is in progress. MIT, pet credits, the official logo, installation and recovery guidance and checks on the private build are in place. Wider host support, approved support channels, public assets and installer-specific tests remain open.

[5.2a · Visual configuration and onboarding](setup.md) adds a guided administrator flow, exact-view rules, starting settings and a standalone card editor. Verify setup, recovery and isolation [against the candidate](validation.md#visual-configuration). Keep the separate long-running device assessment independent.

[5.2b · Installation and first use](manual-trial.md) adds a private offline walkthrough, verified file selection and [Quick start](usage.md#first-visit). Test new and returning clients, administrator checks, missing assets and recovery. Keep store installation and the independent device assessment separate.

[5.2c · Documentation and presentation](tour.md) introduced an illustrated guide, troubleshooting and the single-file rehearsal. The [installation guide](installation.md) covers the published ZIP.

[5.2d · First installation and single-file trial](validation.md#single-file-lab-trial) introduces Taplin as a new product. The isolated host trial covered the check-to-chat flow, initial load, memory, saved choices and recovery. The measured cost applies to desktop browsers at two viewport sizes. The [installation guide](installation.md) now covers the default Marketplace catalogue.

[5.2e · Offline packaging comparison](packaging.md) tested four delivery options, ZIP sizes and two first-use concepts. The [released ZIP](marketplace-zip.md) installs artwork on Home Assistant so browsers can load just the selected pet.

[5.2f · Managed installation and recovery](marketplace.md) compared official Marketplace and HACS behaviour and replayed two real builds in isolated browsers. Replacing the registered address removed floating rules even with five successful installation checks. Actual discovery, backup restoration, older clients, physical performance and a release format decision remain open.

[5.2g · Durable floating settings](settings-recovery.md) separates shared assignments from the installer address in an offline candidate. It adds administrator backup, reviewed recovery and an installation check. The manual build retains its original registration. See the separate [Panel movement regression](validation.md#panel-movement-during-resize).

[5.2h · Disposable Core trial](settings-recovery.md#disposable-core-trial) exercised native dashboard storage, administrator and resident permissions, a stale editor, two compatible builds, revocation, removal and recovery. The test used local archives with Marketplace's file and registration methods. A short single-card dashboard now keeps its pet and paw in the managed candidate.

[5.2i · Installation and file delivery](delivery.md) reproduced corrupted transfers in a sandbox, compared both formats on disposable Core and added recovery from cached artwork failures to the split candidate. An Ember dashboard transferred 93.7% fewer Taplin bytes on first use with split files. That comparison informed the later ZIP trial.

[5.2j · Linux installer trial](installer-trial.md) exercised Marketplace installation, version changes, interrupted updates and recovery. The minimum is Core 2026.12.2. HACS is a migration case only. The earlier test build lost the floating controls on a short view. The current candidate passed on the same view.

[5.2k · Verify the Marketplace ZIP](marketplace-zip.md) checked all 21 files, detected a stale registration and a launcher change during a scan, and verified recovery on a short view across two private previews.

**5.2l · Private readiness review after 5.8.** Audit the files and provenance intended for public use. Define how a release tag would map to the installed version and how to verify discovery and update ordering. Keep publication, signed-in testing and catalogue submission separate.

A first usable candidate combines an opt-in launcher, keyboard and touch support, a reliable text route, an accessible default character, safe preview and reset, and a documented recovery path. Character imports may remain experimental if their compatibility proof is incomplete.

Defer ambient monitoring, autonomous actions, shared cloud libraries, voice activation, perching and room-aware behaviours. Evaluate them only after the basic interaction is reliable.

### 5.3 · Visiting friends

One local visitor, seven additional published characters, animated preview, confirmation, manual import and return to a saved resident. See [D62](decisions.md) and [verification](validation.md#visiting-friends). The first [seasonal visitor](usage.md#someone-at-the-door) uses this same slot and replacement confirmation. Cross-device storage is deferred.

**5.3a · Visitor recovery and memory, offline.** The [recovery checks](validation.md#visitor-recovery-and-memory) cover slow storage, cancellation on either side of commit, guest artwork failure, device-local return and repeated view changes. The storage format and account boundaries stay the same. Physical Companion recovery and any installed trial remain separate checks.

### 5.4 · Manage Taplins

[Manage floating assignments](setup.md#manage-taplins) from the administrator welcome page or setup. The [offline checks](../tests/manage.cjs) cover search, unavailable rows, copy, one-at-a-time changes and recovery in both storage modes. The combined trial also exercises the installed manager. Physical devices remain a separate check.

### 5.5–5.8 · Private candidate

- **5.5 · Consolidation.** The regular launcher now includes the movement, short-view and equivalent-address fixes alongside visitor recovery and the manager. Marketplace changes storage and delivery only.
- **5.6 · Interaction.** Simplify the default adoption action, keep the picker steady, describe where visits are saved and make manager search results accessible.
- **5.7 · Customer guide.** Show the [card and installation check](installation.md), [picker, guest and manager](tour.md) with fictional examples. Prepare [launch copy](release.md).
- **5.8 · Rehearsal.** Exercise the private ZIP, account boundaries, update, rollback, interrupted registration, restart, removal and restoration on disposable Core. See the [validation record](validation.md#combined-candidate).
- **5.2l · Review.** The private review covered the selected files, local history, distribution contract, notices and independent findings. See [version selection](marketplace-zip.md#version-selection-rehearsal) and [open release checks](distribution.md#private-readiness). Public visibility, an actual version, release, signed-in discovery and catalogue submission remain separate decisions.

### 5.9 · Versioning and packaging

Rehearse the [versioned ZIP](marketplace-zip.md#versioned-rehearsal), verify exact labels and file digests, and check upgrade, rollback and recovery with one browser profile. Keep the source workflow separate from the complete offline run. See [validation](validation.md#release-rehearsal) and the [remaining release gates](distribution.md#promotion-sequence).

### 5.10 · Public repository preparation

Review the [first visit](installation.md), [screenshots](tour.md), [support](../SUPPORT.md), [private reporting](../SECURITY.md), artwork and working source together. Keep the [offline checklist and remaining decisions](publication.md) separate from release approval.

### 5.11 · Assistant choices and sidebar setup

Verify [assistant parity](validation.md#card-and-floating-assistants) and test a [floating-first setup](sidebar.md) on an isolated host. Keep the card picker available. The one-time editor action in 5.12 resolves the manager entry decision.

### 5.12 · Optional sidebar manager

Use the [Marketplace editor](sidebar.md) once to set up a floating pet without a saved card. Verify [recovery, resident exclusion and clean removal](validation.md#sidebar-manager) on an isolated host. Keep installation and live rollout separate.

### 5.13–5.20 · From a private build to a release decision

| Slice | Evidence needed |
| --- | --- |
| 5.13 · Combined regression | [Managed session checks](validation.md#managed-session-and-recovery), account isolation, visitor memory, recovery and the full offline matrix. |
| 5.14 · First use and documentation | Exercise the card and sidebar routes, review the customer guides together and check small screens and keyboard use. |
| 5.15 · Installer rehearsal | Verify the same package on disposable Core, including Linux delivery, interrupted update, rollback and restore. |
| 5.16 · Test installation | After the protected observations, verify the installation on a test instance. Check the saved setup and practise recovery before moving on. |
| 5.17 · Device checks | Confirm first launch, return, keyboard, rotation, movement, guests and permissions on iPhone, iPad and desktop. |
| 5.18 · Stable trial | After the preceding checks, verify recovery first, switch the approved build and start a fresh 72-hour assessment. |
| 5.19 · Public repository review | Check the exact candidate, history, privacy, security, licences, support routes and remaining remote evidence against the [publication checklist](publication.md). |
| 5.19a · Candidate consolidation | Verify the packaged files, session changes, visitor recovery and an actual local pet import across a browser restart. Keep physical Companion checks separate. |
| 5.19b · Private beta review | Match the reviewed source to the beta commit, run CI and independent reviews, and reproduce reported issues. Record which revision each check covers and any difference from the installed trial. |
| 5.19c · Final repository audit | Reconcile hosted refs, history, review comments, automated checks and repository settings with the [publication checklist](publication.md). Match the package and guide images to the reviewed source. Record unavailable evidence and retest repairs. |
| 5.20 · Release readiness | Reconcile installed and packaged bytes, reviews, observations, recovery evidence and open limits. Present a release decision under the [promotion sequence](distribution.md#promotion-sequence). |

A read-only browser projection helps test layout compatibility. It cannot establish persistent installation, physical behaviour or a completed observation. Publication is a separate decision.

## First public release

| Slice | Evidence and remaining decisions |
| --- | --- |
| 5.27 · Public preview | [Signed-in installation and recovery](validation.md#public-marketplace-installation) passed on disposable Core, including the promoted RC3 card repair. |
| 5.28 · Repository safeguards | [Accepted and blocked PRs](publication.md#promotion-checks) verified. [Tag protection](publication.md#tag-protection) active. |
| 5.28a · Private reporting | Complete. [Private reporting](publication.md#private-reporting) is enabled. The maintainer verified queue access and notification settings and supports the [latest stable release](../SECURITY.md#version-coverage-and-response) from 1.0.0. External delivery remains unverified. D93 makes that test optional. |
| 5.29 · Launch materials | [Guide](installation.md), [compatibility record](compatibility.md), [changelog](../CHANGELOG.md), [release notes](release.md) and [artwork credits](brand.md#release-artwork) published. |
| 5.29a · Launch wording | Shared the signed-in installation result with Codex Pets. Its site and wiki have their own publication process. |
| 5.30 · Release decision | Approved 1.0.0 from [the reviewed revision](release.md#candidate-review). See [compatibility](compatibility.md) for the scope of each trial. |
| 5.31 · Publish and verify | Published tag `1.0.0` and the complete ZIP. [Signed-in install, removal and reinstall](validation.md#public-marketplace-installation) passed on Core 2026.12.2. |

## After 1.0.0

- **5.32 · [Dual-format trial](marketplace-zip.md#dual-format-trial).** Disposable hosts installed both formats.
- **5.33–5.34 · Catalogue requirements.** The hosted check requires an accessible script. The [two formats](compatibility.md#installer-differences) address the earlier ZIP-only limitation.
- **5.35 · Marketplace shortcut and 1.0.1.** Published a direct Marketplace button and [two installer formats](marketplace-zip.md#catalogue-validation).
- **5.36 · [Lab verification](validation.md#101-pre-release-lab-check).** Verified both installers in isolated browsers. The owner checked the floating layout on iPhone and the card on iPad. The [published upgrade](compatibility.md#taplin-101) passed from 1.0.0 to 1.0.1.
- **1.0.2 · [Marketplace upgrade](compatibility.md#taplin-102).** The signed-in upgrade from 1.0.1 passed on Core 2026.12.2. [All eight HACS checks](marketplace-zip.md#catalogue-validation) passed against the published release.
- **29 December 2026 · [Catalogue inclusion](https://github.com/hacs/default/pull/17138).** Marketplace [recognised two existing installations](validation.md#catalogue-recognition-on-29-december-2026) without a reinstall.
- **29 December 2026 · [Live catalogue validation complete](validation.md#live-catalogue-installation-on-29-december-2026).** Fresh installs through Marketplace search and the README button passed on Core 2026.12.2. The [installation guide](installation.md#install-from-marketplace) explains when a first install needs a restart.

When the next stable version ships, check the update offer from 1.0.2, saved assignments and single resource registration.
