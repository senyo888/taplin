# Taplin project handoff

## Current maintenance brief

Taplin is [listed in Marketplace](https://github.com/hacs/default/pull/17138). [Install the latest stable release](installation.md#install-from-marketplace) from the default catalogue. Start with [signed-in installation and recovery](validation.md#public-marketplace-installation) and [tested combinations](compatibility.md). Keep the 18 pinned images in `dist/` and generated modules outside Git. Under the [distribution contract](distribution.md), verify both installers and their checksums against the tag. Keep [legacy HACS validation](compatibility.md#installer-differences) separate.

For the next release, follow the [promotion sequence](publication.md#promotion-checks), recheck [tag protection](publication.md#tag-protection) and [private reporting](publication.md#private-reporting), and test the upgrade from the preceding stable version. After an approved release, check catalogue discovery and the update offer. The 1.0.2 checks covered [fresh installations through search and the README button](validation.md#live-catalogue-installation-on-29-december-2026) and [recognition of existing installations](validation.md#catalogue-recognition-on-29-december-2026).

### Earlier work by slice

For 5.24a, follow [D83 and D84](decisions.md), the [promotion checks](publication.md#promotion-checks), [reporting checks](publication.md#private-reporting) and [artwork register](brand.md). Verify the branch rules and reporting settings on GitHub. D93 makes an external delivery test optional.

For 5.19, review [CI and independent review](publication.md#ci-and-independent-review) alongside the [managed session and recovery checks](validation.md#managed-session-and-recovery). The original [D81 trial](decisions.md) preceded the public preview. Check both hosted events and record any skipped review separately. Separate offline preparation from hosted checks, external review, physical testing and the release decision.

For 5.12, check [sidebar setup](sidebar.md) and [recovery and removal](validation.md#sidebar-manager) with the current Marketplace build. A confirmed action in the card editor replaces the separate 5.11 experiment. The card remains optional. Rebuild from source. Prior package receipts only identify older files. The manual launcher stays at the 5.11 baseline. Retain the [assistant parity checks](validation.md#card-and-floating-assistants) in both layouts.

For 5.10, use the [publication checklist](publication.md) and [public-source checks](validation.md#public-repository-checks). Keep the feature set and packaged bytes stable while reviewing the guide.

For 5.9, follow the [release rehearsal](marketplace-zip.md#versioned-rehearsal). Keep a separate record of the source check, full archive, browser run and any later installed trial.

For 5.5–5.8, start with the [combined candidate](validation.md#combined-candidate). The manual launcher includes D68 and D69 directly. Never apply the old Panel transformations to a new build. Check the actual Marketplace ZIP separately, including the managed settings adapter and version stamp.

Run the [navigation and stability checks](validation.md#shortcut-and-stability-review) before testing a navigation fix on an installed host. Use the same candidate for the independent review, the shortcut test and recovery checks. Include the actual navigation path in the test. A fresh reload can hide a fault that only occurs when moving between tabs.

For floating dashboards, keep the [D69 address regression](validation.md#equivalent-view-addresses) alongside the movement tests. Reproduce a numbered first visit before navigating elsewhere. Check both the active tab and the saved pet. A similarly named tab on another dashboard is a separate opt-in.

Start with the [change log](../CHANGELOG.md), [regression checks](validation.md#regressions-to-keep) and [current roadmap](roadmap.md). Keep the test that reproduces each repaired failure. When changing a shared component, exercise the existing dashboard, dedicated view and card paths it serves. Record the tested build and distinguish browser results from physical Companion observations.

An enabled dashboard must work as the first page after a complete app close. Check the pet and paw **before touching the screen or visiting Taplin**. Opening the dedicated dashboard can change the address and conceal a startup regression. Test a fresh Companion sign-in and a silent return from the background separately. Never clear a resident's settings to make this test pass.

When changing chat layout or focus, check [keyboard opening and rotation](validation.md#keyboard-opening-and-rotation) on phones and tablets. Check the first visible frame while the saved assistant is still loading. Track the bubble, pet and a dashboard landmark before and during keyboard opening. A settled screenshot can miss both the picker flash and a reversal during resize.

For guest or storage changes, run the [visitor recovery suite](validation.md#visitor-recovery-and-memory). Verify the address, account and hosting view separately. Check the saved guest before opening settings. Include a late commit with the picker closed and a return to the original address after a browser restart.

## Original work order

**Historical starting point · 12 December 2026 · Foundation only**

For the source preview see the [first installation guide](installation.md), [manual test kit](manual-trial.md), [validation](validation.md#single-file-lab-trial) and [distribution](distribution.md). The first work order below records the original scope.

The first engineering question is simple. Can a person tap a small, movable companion on a Home Assistant dashboard, type a question to their chosen Assist assistant and return to exactly where they were?

There is no deployed implementation in this baseline. Prior design exploration used local sample replies and pet previews. It demonstrated a possible interaction. It did not establish that Home Assistant, the Companion apps or either store will support a particular build.

## What to carry forward

- The name is **Taplin**. The pet opens Assist. Its appearance is independent of the assistant, account and permissions.
- Design for a wall tablet, phone and desktop. A tablet can be shared by several people under one signed-in account. Never infer who is present.
- Importing a compatible two-file Codex pet is a product goal. No account linking, desktop synchronisation or bundled third-party artwork is assumed.
- Compare the built-in Assist dialog and a small anchored bubble. Browser Mod is an optional experiment. See [open decisions](decisions.md) before committing to any of these.
- The initial plan kept the repository private. See [distribution](distribution.md) for the subsequent public Marketplace route.

## First work order

Begin here when local engineering is authorised. Work only in Taplin. Assign one implementation owner and identify the base revision. Read [the source map](README.md) and the local supplement if present.

1. **Prove the starting state.** Check the root, branch, upstream, dirt and parallel work. Run the foundation check. Record drift and any existing work. Do not initialise a second repository.
2. **Check feasibility before polishing.** Inspect the supported extension and Assist action contracts first. Build a disconnected fixture with scrolling, a clickable control under the overlay area, clipping, view switches and an editable layout. Use a simple original placeholder with accessible text. If positioning fails, compare an in-layout launcher and document the trade-off before adding a dependency. No Home Assistant login or live network is needed.
3. **Isolate the launcher.** Add a single opt-in view instance. Test attach, detach, navigation, reconnection and duplicate configuration. Make the pet reachable by keyboard, movable without activation and dismissible. Verify the dashboard remains usable around it.
4. **Exercise the handoff.** Use a fake adapter for open, unavailable, cancel and return. A tap requests text mode once. Drag, scroll, resize, focus and mount send zero requests. Do not fake a response for a native dialog the adapter cannot observe.
5. **Investigate host support.** Compare a supported dashboard Assist action with the text pipeline option. Document the exact host version, public API surface and any gaps. A working standard card action does not prove a custom element can dispatch that action. Avoid private host DOM or method dependencies. Defer device verification until access is in scope.
6. **Deliver one reviewable result.** Include a reproducible fixture, source, behavioural tests, short recording or screenshots with synthetic data, a decision note, and a build that can be inspected offline. Record what is missing. Update the source map, tests and development instructions together.

### Acceptance for this slice

One visible pet on an opted-in view, zero on other views, one activation per tap or keyboard invocation, zero after drag, no blocked surrounding controls, no unexpected microphone or network activity, no conversation persistence, equivalent reduced-motion operation, clean teardown. Exercise the offline lifecycle, interaction, accessibility and fake handoff cases in the [matrix](validation.md). Include a negative case for every claimed boundary. Defer the remaining rows to their roadmap stages. A fake adapter passing earns an offline milestone only.

### What to report back

Name the candidate commit or tree and tested environment. Show tap, drag, keyboard, view change, unavailable Assist and teardown. Compare the native and anchored designs on privacy, maintenance, accessibility and failure recovery. Label this first comparison as design analysis. Defer a working bubble to stage 2. Recommend the smallest useful next step. Split independent findings from the author's response. Include the exact way to disable or revert the experiment.

### Keep outside the first slice

An AI backend, credentials, live device commands, always-on microphone, automatic room context, stock header removal, global dashboard injection, pet marketplace, remote pet downloads, public release and catalogue submission. These each carry separate decisions. Preserve the standard Assist route throughout.

## Continuation

[Roadmap](roadmap.md) defines subsequent work. The build, documentation and publication gates are separate. A fresh checkout must be understandable without access to the originating chat or any private household repositories.
