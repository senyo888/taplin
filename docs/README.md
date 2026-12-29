# Documentation and source map

![Taplin — Home Assistant AI companion, with Sprout, Bubble and Ember](assets/taplin-hero.png)

[Installation guide](installation.md) · [Feature tour](tour.md) · [Visual setup and card editor](setup.md) · [First visit](usage.md#first-visit) · [Use your pet](usage.md) · [Check compatibility](compatibility.md) · [Fix a problem](troubleshooting.md)

**[Latest Taplin release](https://github.com/senyo888/taplin/releases/latest)** · [Install from Marketplace](installation.md#install-from-marketplace) · [Update an existing installation](migration.md#managed-updates-and-rollback)

[Try Taplin offline](development.md#build-and-inspect) or check [which builds were tested](compatibility.md). [Get help](../SUPPORT.md) or [report a concern privately](../SECURITY.md).

[Add Taplin to the sidebar](installation.md#add-taplin-to-the-sidebar) to [set up a floating pet](setup.md#float-over-your-existing-cards) without saving a card. For a pet inside a scene, [add a standalone card](installation.md#add-your-first-card).

## Play and explore

[Push, pull and bounce](tour.md#give-your-taplin-a-push) · [Mouse and tilt](usage.md#look-this-way) · [Invite a friend](tour.md#invite-a-friend) · [Special guests](tour.md#answer-a-knock) · [End a visit](usage.md#invite-a-friend)

## Project references

For engineering work read the [original handoff](handoff.md) alongside the [current roadmap](roadmap.md). The [manual test kit](manual-trial.md) is a separate procedure for private trials.

| Question | Owning source |
| --- | --- |
| Who can decide and what work is allowed? | Current human instruction and [working agreements](../AGENTS.md) |
| Which decisions have been made? | [Decision record](decisions.md) |
| Who is this for, and how should it feel? | [Product and interaction](product.md) |
| Where can an administrator see the floating assignments? | [Manage Taplins](setup.md#manage-taplins), [overview](../src/manage.js) and [browser tests](../tests/manage.cjs) |
| How does the launcher reach Assist? | [Architecture and Assist contract](architecture.md) |
| How do I run and inspect the offline build? | [Development](development.md), [build script](../scripts/build.py), [launcher tests](../tests/launcher.cjs) and [conversation tests](../tests/conversation.cjs) |
| How does the offline view opt in? | [Fixture configuration](configuration.md), [launcher](../src/taplin.js), [dashboard](../fixtures/dashboard.html) and [fake host](../fixtures/host.js) |
| Can the pet stay inside a dashboard card? | [Add your first card](installation.md#add-your-first-card), [host assumptions](architecture.md#slice-40--offline-card-placement) and [card tests](../tests/card.cjs) |
| How can a dashboard recover without the launcher? | [Update and recovery](migration.md), [host setup](architecture.md#slice-42--dashboard-setup-and-recovery) and [resource tests](../tests/resource.cjs) |
| How does the test dashboard connect to Home Assistant? | [Integration trial](lab.md), [custom view](../src/view.js), [text adapter](../src/assist.js) and [host tests](../tests/host.cjs) |
| Can a pet float over a native view? | [Assign a floating pet](setup.md#float-over-your-existing-cards), [overlay adapter](../src/overlay.js) and [tests](../tests/overlay.cjs) |
| How does a native text handoff recover? | [Handoff controls](configuration.md#native-handoff), [adapter](../src/native.js) and [tests](../tests/native.cjs) |
| Who handles each turn? | [Text session](../src/conversation.js) and [synthetic assistant](../fixtures/assist.js) |
| How do I choose or change a default assistant? | [Choose a default](installation.md#connect-the-pet-to-your-assistant), [dashboard options](lab.md#assistant-picker), [privacy](privacy.md#assistant-defaults) and [selection tests](../tests/providers.cjs) |
| Where can I get Bubble, Sprout and Ember? | [Included companions](usage.md#choose-a-companion), [launch companions and downloads](../README.md#meet-the-launch-companions) and [how to import them](pets.md#launch-companions) |
| How are pets imported and played? | [Pet contract](pets.md), [file checks](../src/pet-files.js), [picker](../src/pet-picker.js) and [import tests](../tests/pets.cjs) |
| How do motion and pace work? | [Pose mapping and timing](pets.md#motion-and-pace), [player](../src/motion.js) and [motion checks](../tests/motion.cjs) |
| How do flicks and tilt work? | [Movement and tilt](usage.md#put-the-pet-where-you-want-it), [tilt](../src/tilt.js), [interaction tests](../tests/interaction.cjs) and [data boundaries](privacy.md) |
| When does a floating pet move? | [Movement settings](pets.md#floating-movement), [route planner](../src/travel.js), [tap reactions](pets.md#tap-reactions), [trip controls](configuration.md#try-the-preview), [movement tests](../tests/movement.cjs) and [saved defaults](privacy.md#movement-defaults) |
| How do I remember or remove a pet? | [Dashboard adoption](pets.md#dashboard-adoption), [offline picker controls](pets.md#remember-or-forget), [storage boundaries](privacy.md#remembered-pets), [implementation](../src/preferences.js) and [tests](../tests/preferences.cjs) |
| What stays private? | [Data boundaries](privacy.md) and [reporting policy](../SECURITY.md) |
| How do we prove behaviour? | [Validation and recovery](validation.md) |
| What survives a managed update? | [Settings and export](settings-recovery.md) and the [disposable Core trial](settings-recovery.md#disposable-core-trial) |
| How do we rehearse a version and an upgrade? | [Versioned packaging](marketplace-zip.md#versioned-rehearsal) |
| How do we verify the ZIP and detect an interrupted update? | [Marketplace ZIP checks](marketplace-zip.md) |
| What did the Linux installer and migration checks prove? | [Marketplace and HACS migration](installer-trial.md) |
| How do we check downloads and cached artwork? | [File delivery, repair and rollback](delivery.md) |
| How do I verify the local module? | [Offline package check](distribution.md#offline-package-check), [verifier](../scripts/check_package.py) and [package tests](../tests/test_package.py) |
| Which artwork should I use? | [Logo and header](brand.md), [pet credits](../THIRD_PARTY_NOTICES.md) and [software licence](../LICENSE) |
| What changed? | [Change log](../CHANGELOG.md) and [migration](migration.md) |
| What shipped in 1.0.0? | [Release notes](release.md), [installation results](validation.md#public-marketplace-installation) and [package verification](marketplace-zip.md) |
| How do we maintain the public repository? | [Public materials and checks](publication.md) |
| Which checks run on a pull request? | [Required checks](publication.md#promotion-checks), [Foundation](../.github/workflows/foundation.yml) and [advisory CodeRabbit reviews](publication.md#coderabbit) |
| What can we distribute? | [Distribution and releases](distribution.md) and [package metadata](../hacs.json) |
| What work comes next? | [Roadmap](roadmap.md) and [maintenance brief](handoff.md) |

## Precedence and evidence

A current instruction governs the authorised task. An explicit decision supersedes a conflicting proposal. The subject contract owns intended behaviour. Code at the identified revision determines implemented behaviour. A reproducible test or dated observation determines what was seen. A provider record establishes its own publication or catalogue state. Record discrepancies and resolve them at the owning source. Documentation or a passing mockup cannot establish an installation.

## Before each release

Verify the custom installer instructions on the intended client and attach versioned evidence. Review screenshots, rights, accessibility and the reporting channel before publication. Keep work notes, device evidence, review transcripts and access instructions outside tracked documentation.
