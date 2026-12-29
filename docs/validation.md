# Verification and recovery

## Regressions to keep

Use the [address regression](#equivalent-view-addresses) for all overlay, card and dedicated view changes.

Reproduce a reported defect on the affected build when possible. Keep the failing case in the relevant automated suite and run it on the candidate alongside the original behaviour. Keep device evidence, build digests and recovery records private. Use the [offline development instructions](development.md) for prerequisites.

| Behaviour to preserve | Check before deployment | Browser tests |
| --- | --- | --- |
| Save a card and leave the editor | Reinsert the same native card without resending its session. Show one pet only with a current host binding. Reject a stale wrapper even with the same account and connection. Close any former assistant picker. | [Card lifecycle and permissions](../tests/card-assistants.cjs) |
| Manage Taplins | Open as administrator and resident. Check grouping, failed reads, hidden and missing views, same-audience copying, changed permissions at Apply, late responses and exact Undo. With companions, invite a guest and verify scoped search, administrator overrides, storage failure and account replacement before the local read. Copy must keep only the starting pet. | [Management](../tests/manage.cjs), [setup](../tests/setup.cjs) and [managed recovery](../tests/packaging/durable.cjs) |
| Marketplace ZIP | Verify exact archive bytes and reject missing or altered artwork. Change the launcher during a scan without updating the registration. Require a failed check, then a successful retry after repair. Check Back during settings and artwork reads, resident access and a new card with no floating assignments. | [Trial](marketplace-zip.md), [archive tests](../tests/test_marketplace_zip.py) and [browser tests](../tests/packaging/zip.cjs) |
| Marketplace installation | Exercise manifest refusal below the minimum, failed registration after successful file writes, forward repair, a missing image and native transfers. Check the pet and paw on both a one-card and two-card dashboard with retained and fresh browser data. | [Linux trials and limits](installer-trial.md) and [package controls](../tests/packaging/marketplace.py) |
| Managed resource update | Verify the saved card and floating controls independently. A clean card check can miss a lost assignment. Check resident access and exclusions, changed roles, assistant filters and rollback to a distinct earlier setup. | [5.2f replay](../tests/packaging/managed.cjs) currently **reproduces** the loss. The [5.2g tests](../tests/packaging/durable.cjs) exercise preservation and reviewed recovery on a separate private candidate. |
| First dashboard after app closure | Start a new document with the Companion sign-in flag. Check both controls before interaction. Repeat with the plain address. Reject unlisted accounts, link-only trials and mixed queries. | [Overlay](../tests/overlay.cjs) runs both address and bridge checks. Add `--companions` for saved pets and resident access. |
| Return from the background | Launch hidden and resume without an event or touch. Repeat after a redraw and an account change. | [Overlay](../tests/overlay.cjs) checks the retained controls before the next timer. |
| Revoked assistant access | Deny a refresh and a running turn. Remove and restore a restricted grant, then an entire assignment. The transcript and draft must stay cleared. Recheck an idle chat after changing only the app login. | [Access](../tests/access.cjs), [card](../tests/card-assistants.cjs), [managed session](../tests/managed-session.cjs), [chat return](../tests/chat-return.cjs) |
| Delayed completion | Delay Save and Forget in one preview tab while another tab saves and moves a replacement. Keep the newer position. Expire a hidden sidebar read and retry without releasing a pending write early. | [Preferences](../tests/preferences.cjs), [sidebar](../tests/sidebar.cjs) |
| Dashboard controls and travel | Check free movement across ordinary controls and scrolling on Sections, Masonry and Panel. Check [mid-trip changes](#panel-movement-during-resize) separately on a single-card Panel. | [Routes](../tests/routes.cjs), [Panel](../tests/panel.cjs) |
| Chat and assistant choice | Compare selector placement with the pet near an edge and mid-screen. Verify permission prompts, Back to chat, draft isolation, expiry, keyboard fit and one send per action. | [Providers](../tests/providers.cjs), [chat return](../tests/chat-return.cjs), [chat size](../tests/chat-size.cjs), [first frame](../tests/keyboard-entry.cjs), [conversation](../tests/conversation.cjs) |
| Pet choices and visitors | Verify the first artwork, preview without applying, replacement, end of visit, return to the regular pet and a single dialog on a knock. | [Picker](../tests/picker.cjs), [friends](../tests/friends.cjs), [season](../tests/season.cjs), [knock](../tests/knock.cjs) |

On an authorised iPhone or iPad trial, leave the configured dashboard open, swipe the Home Assistant app away in the app switcher, then relaunch it from its icon. Record the first view and whether both controls appear unaided. Check both devices separately. Keep background resume, reload, tab navigation and recovery after visiting Taplin as separate results. A browser simulation cannot certify a physical restart.

## Public Marketplace installation

### Live catalogue installation on 29 December 2026

We tested [Taplin 1.0.2](https://github.com/senyo888/taplin/releases/tag/1.0.2) with the live catalogue on disposable Home Assistant Core 2026.12.2 instances, frontend 20261125.5 and Chromium 160 on macOS. Each run started with a fresh browser profile, a test administrator, no GitHub connection and no dashboard resources. Both routes opened the same **Dashboard** listing for `senyo888/taplin` and offered 1.0.2.

| How we opened Taplin | `www` at startup | Launcher after the prompted reload | Result |
| --- | --- | --- | --- |
| Settings → Marketplace → Browse → search for Taplin | Absent | HTTP 404 | Passed after one Core restart |
| README → Open in Marketplace → My Home Assistant → Open link | Absent | HTTP 404 | Passed after one Core restart |
| Repeat search | Present and empty | HTTP 200 | Passed without restarting |

In the first two runs, all 19 files matched the published ZIP on disk before the restart. [Home Assistant registers `/local` at startup](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/frontend/__init__.py#L452-L454) if the folder exists. After the steps above, all three instances served the 19 matching files over HTTP. No reinstall or manual resource registration was needed.

Each installation left dashboards unchanged and registered one module and one enabled update entity. Both the installed and latest versions read 1.0.2. We added a card through the dashboard editor, ran **Quick start → Check installation** and saw five of five checks pass. Each saved card showed one pet and one settings light after another reload.

In a separate profile without the [My Home Assistant integration](https://www.home-assistant.io/integrations/my/), the button returned HTTP 404 before reaching the listing. Marketplace search worked without that integration. These tests covered fresh browser installs. We sent no Assist messages and did not test physical devices or an upgrade beyond 1.0.2.

### Catalogue recognition on 29 December 2026

After [catalogue inclusion](https://github.com/hacs/default/pull/17138), we checked two existing Taplin 1.0.2 installations originally added by link. On both Core 2026.12.2 and 2026.12.3, Marketplace reported a single installed Dashboard entry for `senyo888/taplin` with `custom=false`. The [catalogue refresh](https://github.com/home-assistant/core/blob/2026.12.3/homeassistant/components/marketplace/base.py#L1226-L1248) matched the existing repository.

- Each installation retained its original module registration. The versioned launcher and all 19 served files matched the published ZIP. The saved settings passed their integrity check.
- Each update entity was enabled and reported 1.0.2 as both installed and latest. No upgrade was pending. No reinstall or restart was needed.

**Clean installation in isolation.** We also started Core 2026.12.2 on Linux with an empty dashboard resource list, no GitHub connection and no external network access. We replayed the [Dashboard catalogue](https://data-v2.hacs.xyz/plugin/data.json) captured that day, the tagged manifest, release metadata and the six [published assets](https://github.com/senyo888/taplin/releases/tag/1.0.2). We verified all six assets against the release digests.

Marketplace listed Taplin as a default Dashboard item. The install request required the administrator to accept the community software warning. After acceptance, the Marketplace API installed 1.0.2, registered one module and served all 19 files byte for byte as packaged in the ZIP.

This replay excluded the browser search and direct link flows, live downloads and any later upgrade. For the earlier signed-in upgrades, see [compatibility](compatibility.md#taplin-102).

### Taplin 1.0.0 on 21 December 2026

On a clean, disposable macOS Core 2026.12.2 instance with frontend 20261125.5, an administrator connected GitHub and added the public repository through **Settings → Marketplace → Add from link**. Browse offered **Dashboard** version **1.0.0**. Marketplace installed [the tagged release](release.md#candidate-review) without creating a dashboard.

1. Verified one module at `/local/community/taplin/taplin.js` with the 1.0.0 version suffix. All 19 files matched the ZIP on disk. The web folder was absent when Core started. The module returned 404 after Reload with no Repairs prompt. After [one restart](troubleshooting.md#installation), all 19 HTTP responses matched too.
2. In WebKit and Chromium, created and reopened the sidebar manager, checked administrator access, verified one floating Ember and paw for an allowed resident and neither for an excluded resident. Saved a card, left editing, reloaded and passed all five installation checks. A simulated assistant and an unsent draft covered consent, rotation and clearing.
3. Uninstall removed the registration and files while preserving five dashboard configurations. Reinstall offered 1.0.0 again. Reload restored both layouts, the access boundaries and one registration. Rechecked all 19 files on disk and over HTTP. No further restart was needed.

The Marketplace listing read the older README at the tag. The browser test blocked external README images, so it did not establish their appearance in the listing. The [compatibility record](compatibility.md#taplin-100) separates release coverage from earlier device trials.

### Retired branch preview

**Preview withdrawal.** Under [D89](decisions.md), keep the installer off branches. In an offline Core 2026.12.2 rehearsal the resolver refused new installs with and without beta updates enabled. A simulated stable release selected the ZIP and extracted all 19 verified files.

**Existing previews.** The same rehearsal refreshed a copy of RC3. The new commit appeared as a pending update even though the launcher was absent. The attempted update failed the installed resource check and Core restored all 19 files. The module URL stayed unchanged. [Skip commit ID updates](migration.md#managed-updates-and-rollback). Check this behaviour again on newer installers.

### Earlier branch trial

The 20 December 2026 trial used a disposable macOS Core 2026.12.2 instance with storage-managed dashboards, synthetic accounts and a simulated assistant list. Home Assistant’s built-in Marketplace connected to GitHub through its device flow. The installer read the public repository. Browser requests for external illustrations were blocked. No Assist requests or device commands were sent.

1. **Install from the public link.** Start with no dashboard resources or web folder. The trial used **Add from link**. Marketplace detected Dashboard and offered `583c774`. Confirm that it adds one module and no dashboard. Compare all 19 files with the RC2 package, including the decoded gzip copy of the launcher.
2. **Check actual delivery.** On this first install, accepting Reload still left the module returning HTTP 404. No Marketplace repair appeared. After one disposable Core restart, all 19 HTTP responses matched the package. Check both disk and HTTP when repeating this trial.
3. **Start without a card.** Back out of sidebar confirmation, check for zero writes, then create the manager and cancel the unsaved card. Verify native sidebar navigation in WebKit and Chromium. Check the administrator can remove and recreate the entry. A resident had no manager entry or write access but could read dashboard configuration. Keep secrets out of dashboard storage.
4. **Assign one resident.** Verify the chosen pet is painted, the paw is usable, only the permitted assistant appears and the excluded account gets neither control. Check consent and unsent draft visibility in portrait, landscape and tablet sizes. Verify the original view remains unchanged.
5. **Save a separate Masonry card.** In both engines RC2 stayed paused after **Save → Done** when Home Assistant detached and reinserted the same card without a fresh session update. A reload restored it. Check all five installation results on a fresh client.
6. **Remove and recover.** On the disposable instance, uninstall the module while intentionally retaining the test dashboards. Confirm the files and registration disappear, the launcher returns 404 and the original dashboard, assignment settings, card and manager documents are unchanged. Reinstall from Marketplace and compare every file and the single registration again. Both engines recovered the resident pet, paw and saved card.

For the repair, load the locally verified RC3 ZIP contents with a versioned registration on that disposable instance. Repeat Save and Done without reload or simulated state updates. Both engines showed a single pet and settings light, passed all five checks and survived reload and another edit. Repeat the resident and exclusion checks, restore the RC2 files and registration, and compare the four documents. The [regression test](../tests/card-assistants.cjs) failed before the repair and passed afterwards. The signed-in repeat installed the promoted RC3 branch at [babd73b](https://github.com/senyo888/taplin/commit/babd73bced157c32a56d9d03566a7e26df8d98a4) from Marketplace on a fresh disposable instance. The same first-boot web folder issue required one restart. All 19 files matched. WebKit and Chromium each passed Save and Done without a reload and all five installation checks. Both saved cards and the assigned floating pet returned after uninstall and reinstall. Five dashboard documents were unchanged and the excluded resident still had no overlay. The [1.0.0 trial](#taplin-100-on-21-december-2026) subsequently verified tagged delivery. Real update offers require a published predecessor.

## Foundation

From the repository root with Git and Python 3.11 or later, run these on the intended index.

```sh
python3 -I -B scripts/check.py
python3 -I -B tests/test_check.py
git diff --check
git diff --cached --check
```

The checker reads staged blobs. It verifies routing, relative document links, package naming and selected private-path exclusions. It does not detect every secret, validate Home Assistant, exercise the feature or establish store acceptance. Review the actual diff, files and history separately.

Run `node --test tests/ci.test.mjs` for dependency-free behaviour checks with synthetic inputs. Run `actionlint -no-color .github/workflows/foundation.yml` when reviewing the workflow with an installed actionlint. Record skips and check the [CI and review boundaries](publication.md#ci-and-independent-review) before relying on a hosted result.

## Offline launcher coverage

Run the [browser suite](development.md) separately against the built fixture. It checks that gestures and non-activation events leave the recorded request count unchanged and that every activation passes only the preferred text options and a cancellation signal. It models a host that can return focus. Its start and end counts cover signal-bound listeners, resize observers, page timers and document animations. Thirty cycles exercise view deactivation, detach and fresh opt-in per case. Counts do not measure heap retention or browser internals.

Synthetic page transitions, resizes, RTL and enlarged text are limited probes. The suite exercises mouse double-click and consecutive simulated touches. WebKit touch dragging, real back navigation, soft keyboards, physical touch, screen readers, actual user or pipeline changes, device safe areas, host permissions, native history and interruption require separate evidence.

## Offline conversation coverage

The [conversation suite](../tests/conversation.cjs) opens the bubble and the mock host dialog, fills and sends a light question, asks about brightness and checks focus and scroll restoration. Both layouts exercise held Enter and sign-out while pending. The harness counts bubble text calls. For the mock host it checks the handoff options and visible results without inspecting the host’s private sends. The two routes share presentation code in the fixture. Their agreement provides no independent evidence about native Assist.

Bubble cases include missing pipelines, replacement of a user or assistant, pending sign-out, duplicate send, literal markup, oversized replies and a transport that resolves after cancellation. The 390-pixel case also covers two isolated browser contexts, long output, error, empty response, disconnect and timeout. The 736-pixel case includes enlarged text and RTL checks. Synthetic identity changes exercise teardown, not host authentication. Distribution and live-host evidence remain separate.

## Offline pet coverage

The [pet suite](../tests/pets.cjs) uses the file chooser with the synthetic Ember pair in reverse order, the embedded sample, preview before use, Escape, cancellation, a failed replacement, reset, view changes, identity changes, sign-out and reload. It checks the cropped strip size, six animation offsets, reduced motion, focus on keyboard dismissal and a text turn on an explicitly selected pipeline. The 736-pixel case also switches document direction during preview.

Boundary probes reject malformed, oversized, mismatched, duplicate and animated inputs before decode. Both engines substitute known bad decoded bitmaps to exercise post-decode size, missing artwork and transparency checks. Chromium also encodes an empty WebP locally. Held results exercise rapid replacement, cancellation, account change and detach. Simulated dialog and canvas failures exercise retry. Page visibility events model a file chooser returning before or after the page becomes visible and sign-out while a pair is waiting. Count simultaneous decodes and explicit bitmap closes across repeated imports with storage denied. These observations cannot establish a process memory limit or physical file picker behaviour. Test real packages, file provider transitions and assistive technology separately when authorised.

## Offline preference and download coverage

The [preference suite](../tests/preferences.cjs) saves the synthetic poses and compares idle pixels after reload. It checks opt-in, cancellation, movement, immediate reload, resizing, both reset controls, sign-out, separate profiles, account and dashboard changes, a second tab, and restoring with reduced motion. It holds a read across an identity change or an early movement and tests simultaneous Assist activation. Failure cases include a blocked write, forced transaction aborts, denied storage, invalid records, stale tabs and partial deletion. Forced aborts exercise the failure path without filling a real device.

The link checks intercept activation before any navigation. They verify all three catalogue destinations, the custom HTTPS address, opener and referrer isolation, rejected inputs, clearing the field, returning to the picker and selecting a custom pair. Inspect the two storage records after sending a synthetic question. Neither the link, extra manifest fields nor the question should be present. Recheck live availability, redirects, downloads and mobile tab switching separately when authorised.

## Dashboard adoption coverage

Delay the [saved pet read](../tests/adoption.cjs) and [dashboard default download](../tests/overlay.cjs) separately. During each delay check that neither the built-in drawing nor another pet appears. On a slow load, open Assist from the dots and close it. Focus should return to the visible launcher without a send. Verify that the expected artwork appears first, that an interrupted mount retries on return and that a failed read still leaves the built-in drawing usable. Repeat at phone and tablet widths in WebKit and Chromium.

The [package tests](../tests/test_prepare_pets.py) check the published Ember manifest against the shared sprite sheet. They reject the offline sample manifest and changes that alter both the package and the matching catalogue entry. Repeat the [full catalogue check](lab.md#local-pet-catalogue) against the pinned checkout to verify all three original pairs.

The [pet picker suite](../tests/picker.cjs) checks the initial picker, local pair, adoption, pace, downloads and optional catalogue preview at phone and tablet sizes, including 320 × 568 and 568 × 320. It measures both scroll axes and checks the centres of buttons, selectors, the download toggle, link field and installer links for obstruction. The host's explicit dark or light setting takes precedence over the device preference when available. The test changes that setting during preview. At enlarged text sizes or with a short keyboard viewport, scrolling is intentional. Confirm that **Cancel** remains reachable. Physical device and assistive technology checks are separate.

With the catalogue enabled, compare all three pets at a fixed viewport size. Hold a response while switching previews. The previous portrait should remain visible and the picker, pet buttons, movement controls and actions should stay in place throughout. Move focus to **Cancel** before the load finishes and check that focus stays there. Try holding Enter, failing a replacement, cancelling mid-load and returning to a saved pet after a temporary change. Rotate with the picker open, close it, rotate back and verify that the reopened picker fits.

With the companions prepared, exercise each [personality](pets.md#meet-your-pet) in both themes. Check compact and expanded sizes, the corresponding source and licence, a same-name custom pet with different artwork, Escape and Back, unchanged pace and saved record, and recovery after adoption and reload. Reopen the story several times in succession and hold Escape. Each return should preserve the preview. A separate Escape from the picker should dismiss it. Keep a scrolling fallback at enlarged text sizes.

The [adoption suite](../tests/adoption.cjs) checks a custom import, explicit adoption, cancellation, a competing browser tab, failed writes, account isolation, reload, removal and preservation of movement and assistant records. It rejects unrequested network access. With [the optional sheets](lab.md#local-pet-catalogue), check all three companions by touch and keyboard, a changed byte, a failed Ember decode with Sprout already saved, missing files, cancellation, no credential or referrer headers and restore without another request. The redirect fixture runs in Chromium because the offline WebKit harness cannot fulfil a redirect response.

For a host trial, record the served hashes of the module and all 18 optional images. Preview each pet and compare them without closing the picker. Cancel a preview and reload to verify the previous pet. Confirm with **Use pet**, reload and check independent choices across views. Test a denied movement write separately from a failed adoption. Remove a saved pet, reload again and verify the original drawing. Use only disposable artwork for custom imports. Preserve prior user choices.

## Offline motion coverage

The [interaction suite](../tests/interaction.cjs) mounts the dashboard against a synthetic host. Check reachable starts, fast releases, angled reflections, deliberate drops, catches, cancellation, tilt consent, passive resume after reload and visibility changes, delayed readings after chat, cross-tab opt-out, blocked storage, late permission after blur or account change, too little motion, invalid readings, orientation changes, reduced motion and listener teardown. The [route checks](../tests/travel.cjs) also exercise late reversals, release jitter, corners, tiny bounds and skipped frames. The browser tests intercept the sensor listener and use synthetic angles. Confirm the secure connection, permission sheet, physical axes, comfort and app background behaviour separately on real phones and tablets.

The [route tests](../tests/travel.cjs) compare 15 Wander shapes with fixed endpoints, shuffled cycles, landing regions, inclusive rest bounds and six surface geometries. Play must mix the same shapes with rebounds at all four edges. Sample the incoming and outgoing motion around impact, check the reflection and speed loss, and verify landing after skipped frames. The [reaction tests](../tests/reactions.cjs) check shuffled greetings on opening and closing taps, same-position second taps, keyboard dismissal, rejected holds, drags, cancellation, target relocation, reduced motion, error recovery, a modal within the view and zero sends. The assistant picker tests hold Enter during a delayed lookup. The conversation, card and host tests cover the header pet, clearing drafts, detaching a pending turn, ignoring stale replies and returning focus. The [motion suite](../tests/motion.cjs) exercises the next departure after a missing wave or rejected animation.

The [movement suite](../tests/movement.cjs) advances a controlled clock to compare first and repeat trips in all three modes. It holds a click on the exposed favourite button through the expected arrival, checks the Play bounce and wave, and interrupts travel with reduced motion. It covers keyboard focus, open dialogs, scrolling, placement changes, hiding and cleanup. Separate disposable storage checks cover temporary choices, reload, both types of artwork, edits from cards, account isolation, missing and invalid modes and reset.

The [movement default suite](../tests/movement-default.cjs) mounts the real custom view on a synthetic host. Check reload, hide and show, view, dashboard and account changes, reduced motion, card selection on the same view and return to Wander. Exercise a competing tab, failed save, pet replacement, explicit retry and blocked storage. Verify that the assistant record remains intact, no artwork persists and no Assist request runs.

The [Float suite](../tests/float.cjs) samples the moving button throughout a trip. It checks both axes, view bounds, a new landing spot, proportional resize, cancellation to the previous spot and unchanged local storage. It also covers catching the pet by touch, interruption, held Enter, delayed picker requests, recovery after preview failures, reduced motion, card isolation and zero submitted turns.

The [motion suite](../tests/motion.cjs) compares the 74 selected cells against a separately decoded synthetic sheet before and after saving. It samples the displayed animation offset near the start and end of each frame at Normal and Lively pace. It also exercises all 16 gaze sectors, directional movement, idle settling, bubble reactions, the native handoff boundary, dynamic reduced motion and hidden teardown. Reduced-motion cases check the absence of animation and inspect stills.

Fault cases include a preview-only drawing failure, a delayed decode while downloads are open, damaged rows, a missing thinking row and an earlier idle-only record. Reimport replaces that record only after an explicit choice. Browser tests cannot establish physical battery life, direction accuracy of every drawing, real Assist behaviour or device memory headroom.

## Offline card coverage

Check the grey speech-bubble paw in light and dark themes. Verify that the light sits clear of the tail on the floating view, the overlay has the same paw and the card shows just its light. The whole 48 × 48 pixel target should open settings. Check the full-colour house in settings, the picker and the profile, including at 320 pixels wide.

The [upgrade suite](../tests/upgrade.cjs) mounts an old dashboard, verifies the previously saved size and built-in assistant, then changes the pipeline identity, engine and name separately. A non-built-in provider with the previous label must never inherit consent. Exercise both link spellings and mixed-module startup in the overlay tests.

The [chat and size tests](../tests/chat-size.cjs) check the companion canvas and hit target in both layouts, small keyboard viewports, restored drafts, a larger tablet bubble, keypad-only Send after composition, Auto and size changes across reload and account switches. Test on a physical keyboard and device too. Simulated viewport changes do not reproduce every native keyboard transition.

Run the [landscape Panel regression](../tests/panel.cjs) with a scrolled dashboard. Alternate viewport reports by one pixel across the compact layout boundary and repeat keyboard pans. Check that the chat, field and layer underneath stay still, the draft stays focused and the dashboard retains its scroll position. Then shrink the available area, check Close and Send, dismiss the keyboard and verify no request was sent. Repeat with a long simulated reply and a status line. Switch accounts during a pending keyboard update and verify teardown without another request.

On a physical tablet in landscape, open chat partway down a Panel. Leave the keyboard open for 30 seconds, type several lines without sending, change the suggestion bar if available and wait again. Watch both the field and a fixed landmark on the dashboard. Turn to portrait and back, dismiss and reopen the keyboard, then close chat. Record any repeated movement, clipping, loss of focus or change in dashboard scroll separately from browser results.

The [dashboard suite](../tests/dashboard.cjs) uses the actual custom view with synthetic cards and badges. Check a bounded trip at normal speed, stillness with reduced motion, right-to-left layout, the bottom-left light and its separate 48-pixel target, hidden recovery, held Enter, keyboard dismissal, offscreen suspension, a host dialog opening mid-trip, ordinary controls, editing and teardown. The light opens settings without invoking Assist. The view header leaves supplied controls usable.

The [card suite](../tests/card.cjs) compares the same launcher beside the scroller and inside a clipped, transformed container. Check the change in layout height, nearby controls, scroll distance, focus after Find, keyboard and touch activation, offscreen playback, and focus and scroll restoration after a centred conversation. The phone case checks actual frame movement after the card scrolls back into view. A 360-pixel viewport height tests a constrained composer. It cannot reproduce a mobile keyboard.

A nested synthetic host checks a press interrupted by scrolling outside the card’s shadow root, duplicate instances, malformed placement, blocked, preview and edit states, repeated mounts, reconnection and a delayed reply. The storage test holds a read across activation and changes the pace while a second tab moves or resets the saved pet. Chromium exercises a vertical touch swipe starting on the card. WebKit exercises taps and pointer sequences. Physical scrolling, host-provided flags and real account boundaries still need separate verification.

## Keyboard opening and rotation

Run the [opening test](../tests/keyboard-entry.cjs) with the [accessibility](../tests/access.cjs) and [Panel](../tests/panel.cjs) suites. Measure from the first visible frame on a scrolled dashboard. Waiting for an enabled message field misses the initial picker flash.

- With the keyboard closed, delay the saved assistant check. Verify the bubble stays the same size and position for an empty chat, the tail points to the pet where space permits and the dashboard stays put. Verify the field and Send are disabled. Close during lookup, release a late result and check that chat stays closed. Check retry, a different agent and a paused draft.
- With the keyboard rising, check high and low pets, intermediate heights, tiny pans, the suggestion bar and rotation. A low bubble may need to rise. Check that it never drops towards the rising keyboard or moves farther than the viewport change. Test a shrunken window with a deep pan and check every control remains reachable.
- On a physical phone and tablet, repeat in portrait and landscape with a fixed dashboard landmark. Observe opening, then tap the field separately. Dismiss the keyboard and check the tail returns wherever it fit originally. Keep the draft unsent. Synthetic reports cannot establish native keyboard behaviour.

## Offline handoff coverage

The [native tests](../tests/native.cjs) inspect the exact action delivered to an injected callback. Try invalid identifiers, an attempted voice launch, an aborted signal, duplicate presses, rejection, uncertain completion, missing acknowledgement, late settlement and interruption after confirmation. An active mock conversation owns Escape. While opening, Escape also cancels with focus on a different control.

Check both placements with the header shortcut, a missing pipeline, sign-out, a cancelled picker read, two isolated clients and a detached launcher. The header must not inherit a draft or follow-up context. Opening the template directly should offer a link to the built preview. The separate dashboard button in the [host trial](#host-integration-coverage) exercises native Assist. Dispatch from the pet, supported dismissal events and app handoff remain unverified.

## Offline resource coverage

The [resource suite](../tests/resource.cjs) creates disposable local copies of the built page. It substitutes a missing registration, an older class, an incomplete interface, a failing configuration and a broken control. Exercise a room control and ask the reference dialog about the resulting state with no launcher. Verify configuration changes, a mismatched assistant, a wrapped shadow mount, and invalid or missing fields.

Simulated removal during an active turn in each layout must leave zero launcher listeners, observers and timers in the instrumented categories. Restore one instance without replay. Check that saved choices return and temporary artwork clears. These are synthetic interruptions. The [host trial](#host-integration-coverage) covers manual removal of temporary resources. Physical device transitions, installer removal and recovery from a broken dashboard still need separate verification.

## Host integration coverage

The [host suite](../tests/host.cjs) exercises both placements with synthetic dashboard objects. It checks a held subscription acknowledgement, explicit Send, reply ordering, a changed assistant across repeated attempts, wrong pipeline, a non-local engine, denied calls, disconnect, current role and account changes, late replies and the overlap between a departing and arriving view. Reconnect a cached view with fresh session state and its existing dashboard object. Test path changes with and without browser navigation events.

Full mode adds a three-turn synthetic exchange with a clarification and changing conversation IDs. Check an oversized paste, multiline draft, duplicate Send, the final reply above the composer, New chat with a changed preferred assistant, missing context, a rejected request and switching back to trial mode while pending. At phone width each engine waits through a real 20-second timeout, starts a fresh turn without the old ID and ignores the late result.

The [private trial procedure](lab.md) uses a separate built-in text action. On 13 December 2026 a trial on Core 2026.12.2 and frontend 20261125.5 exercised both placements, editing, Back and Forward, focus restoration and two read-only text turns per route. Two clients signed into one account kept their drafts and replies separate. A signed-out client reached authentication.

The 4.5 follow-up used separate standard and administrator profiles. The standard user could access both placements only while the disposable dashboard was shared. Restoring administrator-only access removed the open view and unsent draft. Direct navigation remained blocked. An unsent draft in either client stayed separate from the other client’s replies.

A test-only view interrupted the standard client at a real run-start. The connection reported offline without a disconnect event. The first build timed out. The corrected build closed the chat, showed a warning and left the administrator connected. After reload the test view counted zero requests until an explicit Send, followed by one successful turn. The offline suite also covers silent loss during lookup and after run-start, a stale host update, late events and a fresh request without the old conversation ID.

After removal the original resource list matched the baseline and the standard text action still opened. The disposable dashboard was removed. A live pipeline permission error, account replacement on the same physical tablet, automatic network recovery, direct native dispatch from the pet and physical device behaviour still need separate evidence. No supported version range follows from a single test host.

The 4.6 trial used a new administrator-only dashboard and the built-in Home Assistant agent. Both layouts answered “What is the date today?” and “What is the current time?” on 13 December 2026. The agent did not recognise “And the time?” after the date. Taplin offered a rephrase and the complete question worked in the same chat. A later [multi-agent trial](#live-text-pipeline-checks) demonstrated context on other pipelines.

In both placements, New chat cleared an unsent draft and the displayed exchange, disabled Send and focused the input. Closing returned focus to the launcher. The card also answered a question after reset and reopened empty. The original dashboard and resource lists matched after removal and reload. The independent Assist button still opened a blank text entry after removing the module. No device control, third-party agent or history deletion was tested.

## Assistant selection coverage

For [D46 and D47](decisions.md), exercise an administrator overlay, a plain resident entry, an exact pair and an unlisted account. The [overlay test](../tests/overlay.cjs) uses the installer’s rule and independent hashes, a non-ASCII display name, two lookalike entries and a changed engine. Confirm both permitted routes using synthetic replies. A changed or excluded entry must block restoration and Send without falling back to another assistant.

Open the selector with a floating pet at the bottom edge and again near the middle. Check that the same choices keep the same position and the companion stays in the header. Use a 14 px host font, a phone safe area, 320 × 568 portrait, short landscape and enlarged text. Check that the selector fits its contents, retains a usable touch target and allows scrolling to consent and return controls when space runs out. Return to the unsent draft without starting a run.

Check an empty full chat and New chat with no starter buttons. Verify the consent and saved-choice controls together on phone and tablet. On short screens focus each control and check that it scrolls into view. Exercise the [built-in response cases](../tests/host.cjs) for a completed no-match, progress, incomplete results and partial actions. The [other-agent tests](../tests/providers.cjs) keep the uncertainty warning even when the agent returns a similar code. Never replay a question to a second provider.

The [4.7 tests](../tests/providers.cjs) use the built module with a synthetic signed-in connection and a separate disconnected demo. Exercise both layouts, duplicate names, invalid or ambiguous pipeline IDs, a non-built-in preferred agent, explicit permission, a forced click without permission, a change of provider under the same pipeline ID, a renamed assistant and a mode restricted to the built-in agent.

Choose a default, reload the same view, open a new chat and check that only the assistant survives. Verify different accounts and views, pending account changes, late replies, cancellation of a change, default replacement and forgetting. Compare the saved record with the expected identifiers and name. Use a second tab to alter it during selection and after a denied write. Block reads, writes and deletion separately. Check that an unsaved assistant lasts until the dialog closes and that a failed deletion leaves a retry route.

On 13 December 2026 a separate desktop trial used the built-in picker in both placements. Each saved the built-in agent, opened an empty chat with Send disabled and answered one time question after explicit Send. Dismissing via the pet returned focus. After reload each retained its default and opened an empty chat. That trial covered only the built-in agent.

## Chat pause and return

Use the [offline chat tests](../tests/chat-return.cjs) to check timed return in Chromium and WebKit. Cover tapping the companion, switching dashboards, changing view bindings, clearing with ×, Escape and New chat, and resuming a saved follow-up. Verify that the original question is never replayed, even when the reply was pending. Keep replies plain text and hide content during the new lookup.

Test expiry during suspension and during an unresolved lookup. Check the five-second timeout against a host that never replies and ignore late completions. Exercise a draft before the first Send, a changed name, default or pipeline, a disconnected session, account and role replacement, two same-named tabs on different dashboards, a missed pageshow, and a previously confirmed external assistant. Use synthetic messages only. Check browser storage, final timers and connection listeners.

On 15 December 2026, module `0619015c3a2e` and single-file build `0a7f7484af6f` each passed ten synthetic return cases across Chromium and WebKit. A four-minute absence retained the exchange, a five-minute expiry cleared it, and no interrupted question replayed. The [resident test](../tests/resident-soak.cjs) ran 100 cycles with each package in Chromium. Each run recovered 34 drafts on explicit taps after visibility changes and navigation, then cleared them with ×. Neither run sent a prompt. The historical 5.2d results below describe the previous immediate-clear behaviour.

Device suspension and live Home Assistant return behaviour need separate tests for D57. On a shared device, also check that tapping × before leaving prevents the next person using that login from resuming the chat.

## Live text pipeline checks

On 13 December 2026 an isolated WebKit client at 390 × 844 used the verified module and the two installed view configurations. A restricted bridge sent explicit text turns to four real Home Assistant pipelines. The client used a temporary profile and a test host shell. This exercised live Assist with the production picker and chat UI. It did not exercise the phone app or a full dashboard session.

- All four choices survived a reload in their test view. Selecting, switching and reopening sent no prompt. Switching cleared the draft and displayed conversation. Each pipeline’s first turn after reload omitted the previous conversation ID. The built-in agent returned the date.
- Two AI pipelines sharing one conversation agent each solved a different arithmetic question. Each correctly doubled its previous answer when the follow-up omitted the number. The bridge checked that each follow-up used the ID returned by that pipeline’s first turn.
- A third AI pipeline requested a tool during arithmetic. The original bridge stopped before observing output. That turn’s outcome is unknown. An inspection of the installed integration confirmed a fresh-chat instruction to read a personal briefing when available.
- One separately authorised new chat on the installed build `f19b8054` produced one explicit briefing read, a nonempty result and the correct numeric answer. The response contained no device targets. The bridge kept only classifications for the tool result. This confirms four working choices across three conversation agents. It cannot establish what the provider stored. Taplin cannot block tools. See [assistant privacy](privacy.md#assistant-defaults).

The [provider suite](../tests/providers.cjs) also exercises tool progress, text returned in an `action_done` response without targets, incomplete streams, late results and fresh context after failure. The [access suite](../tests/access.cjs) tests explicit denials offline. A live pipeline-specific permission refusal has not been observed.

## Dashboard layout coverage

In that trial the floating pet travelled across the custom view and the card portrait moved within a stationary card. The header paw and bottom-left card light opened settings. Entering dashboard edit mode removed the launcher.

To check layout preservation, copy the same three Markdown cards into temporary Masonry and Sections views. Measure their positions and dimensions at a fixed viewport, reload after each change and count active launchers. Revert each change before the next trial.

| Change | Observed result on one desktop client |
| --- | --- |
| Add the `taplin` view option alone or add a launcher card | Original card rectangles stayed fixed in both layouts. Neither displayed a pet. |
| Add a launcher badge | No pet appeared. Cards moved down 8 CSS pixels in Masonry and 24 in Sections. |
| Switch the Masonry copy to `custom:taplin-view` | One pet appeared. The cards changed position and width. Moving the pet by keyboard left that new grid fixed. |

This initial trial used disposable copies. A later experiment kept the original renderer.

## Native overlay coverage

On phone and tablet layouts, simulate browser hits that stop at the shell, the native view or its slot. Require one tappable paw and pet with a single eligible renderer. Cover the view, add another slot assignment or change to an excluded account and verify that discovery fails closed. Repeat after a page hide followed by a visibility return without a page show. Confirm saved artwork returns without a default download or an Assist call. Check the [local status](troubleshooting.md#when-both-the-pet-and-paw-disappear) in dedicated administrator settings, including a blocked query. Verify that resident settings hide it and that the text contains no query value or account details. Verify real device visibility separately.

Start in another dashboard with the Navigation API unavailable. Replace the address silently, first with a temporary query and then the exact configured view. Check both targets, the saved pet before any default artwork request, and zero Assist calls. Exercise a partial cover, a throwing host property, revoked access, edit mode, query and fragment bypasses and a silent return after more than a minute away. Repeat with a closed and reopened browser profile. A physical Companion app restart is a separate check.

Start hidden for at least 20 seconds, then make the page visible silently. Before any touch or dashboard switch, verify that both the saved pet and the paw appear once. Repeat with an unlisted start address, a hidden change to the opted-in tab, and a user without permission. Check that a hidden resize or redraw cannot strand discovery and that no dashboard probes run while hidden. Repeat with only a touch. Repeat with focus, app resume and connection changes after page hide without page show. Hide the document, change routes silently, resize and return to the original address before bringing the app forward. Remove the layer during suspension and again after recovery to confirm the timer continues. Require exactly one usable pet and paw and no listener left on the previous account.

The [offline suite](../tests/overlay.cjs) exercises the built module in simulated native views. Delay the dashboard beyond 15 seconds, hide and resume the document, then refresh with a temporary layer covering the renderer. Remove only the overlay during a redraw. Check that exactly one pet and paw return without a tab switch, that a changed or unlisted account cannot inherit the binding, and that leaving during the delay cancels discovery. Check opt-in, administrator and connection gates, one launcher, pass-through clicks, paw relocation, edit mode, scrolling, resize, navigation and removal. Also test the [catalogue](../tests/adoption.cjs) with denied movement storage, failed writes, conflicting tabs, cancelled downloads and untrusted confirmation.

On one authorised desktop at 1200 × 657 CSS pixels the [overlay](lab.md#native-overlay-trial) travelled over two existing views. The 15 visible card rectangles in Sections and one in Masonry matched the original positions and sizes before, during and after travel. The pet stayed fixed while the underlying Sections cards scrolled together. Opening edit mode removed the controls. Leaving edit mode restored one launcher. An unlisted view and ordinary links had none. No dashboard configuration was changed.

This evidence covers a single frontend and administrator session. Repeat on other versions, touch devices, themes and sidebar widths before extending the trial. The host’s native view structure and edit signals are version-dependent.

A separate live trial on the same frontend version used two existing Sections views on another host. Fresh Chromium touch contexts measured 57 rendered card rectangles at 390 × 844 and 59 at 1180 × 820, including nested cards. Positions and sizes matched at half-pixel precision before, during travel and after restoration. An administrator saw one launcher on each opted-in link and zero on ordinary links. Hide, Show, adoption, opening an empty chat, closing and Wander passed. Each view was enabled alone, with the original resource restored between trials. No prompt, configuration edit to a dashboard or physical device test was involved.

### Configured floating views

On 13 December 2026 an authorised manual upgrade from `f19b8054` to `6579f120` enabled normal visits on the same two Sections views. The existing module kept its ID and order. The dedicated administrator dashboard received the speech-bubble paw in its sidebar entry. Neither dashboard layout changed. The previous module and sheets remained available for rollback.

Fresh Chromium touch profiles verified Ember at 390 × 844 and Sprout at 1180 × 820. Both wandered and returned after reload. Hide, Show, picker, empty chat, the sidebar shortcut and the dedicated Floating and Card settings worked. The bypass query removed the overlay. All 57 and 59 measured card rectangles matched the previous build. Checks sent no prompt or device action. They do not establish physical Companion app behaviour.

The offline suite checks rejection of a different dashboard with a matching view path, a retained renderer with a stale index, invalid and duplicate entries, interrupted artwork, preference precedence and removal on navigation. Recheck sidebar rendering with a delayed module. The icon depends on the host registry and a dashboard loading the module.

### Household accounts

On 13 December 2026, a local-only standard account and an administrator used the same temporary Sections dashboard on Core 2026.12.2 and frontend 20261125.5. Build `7448d001` showed Ember for the resident and Sprout for the administrator. The standard account could save pet 010 (now Bubble) and a built-in assistant, reload with both choices and return to an empty draft. A second accessible view showed a pet only for the administrator. The resident could not opt in through a page query. The grid was unchanged. No Assist prompt was sent. The trial ended with session revocation, account disablement, removal of the temporary rule and dashboard, and verification of the permanent configuration.

This dashboard omitted `current_view`. The overlay requires an exact path and index match against the rendered view and a single renderer in the matching root when that field is absent. [Browser tests](../tests/overlay.cjs) cover explicit disagreement, duplicate renderers, same-name users, different saved assistants, a retained tab after account switch, stale Send, opt-out and malformed rules. The second assistant in these tests was synthetic.

The live test included twelve simulated visibility cycles. In a separate [offline Chromium run](../tests/resident-soak.cjs), 100 simulated background, resume, navigation and remount cycles cleared 34 drafts without sending. The run alternated phone and tablet sizes. After forced garbage collection the mounted document had 316 nodes and 93 listeners at both cycles 10 and 100. Used JavaScript heap rose from 2,545 to 2,844 KiB. This two-minute test does not establish long-term memory behaviour, native app suspension or battery use.

### Native toolbar clearance

Repeat this matrix when the surrounding dashboard or navigation changes. On phone and tablet widths, test normal and kiosk views with visible, hidden, missing and zero-height toolbars. Include ordinary, tall and collapsing bars, nonzero safe areas, both orientations, a resize, both paw sides, closing a drawer, docked navigation, switching views and returning from editing. Check the inward light on both sides, stacked controls, the bottom inset on a short screen, draft survival during a keyboard resize and movement in a constrained card. Measure the upper and lower limits and check access to adjacent controls. Actually tap the pet and the paw before and after transitions. Each must open its own dialog once. Close without sending. Confirm a single pair on eligible views, unchanged account preferences and no pair on unlisted views, during editing or under unrelated query parameters or fragments.

Hold the floating paw for 1.2 seconds. Verify an early drag does nothing and the hold plus release cannot open settings or Assist. Save, move again, cancel, reload, rotate, check the inward light and use **Reset paw**. Repeat with keyboard arrows, Escape and held Enter. Cover short layouts with bottom insets, blocked writes, a changed record in another tab, a different account, an interrupted edit and return from background with the paw over the pet’s normal start. Both targets must remain usable. Verify **Reset position** places a floating pet 32 pixels inside the side and 48 above the bottom where space allows. The card light stays fixed.

Compare the rendered paw with the same dashboard area while the button is invisible. The [pixel check](../tests/overlay.cjs) covers a light phone layout and a dark tablet layout in Chromium and WebKit. Only the glyph and status light should change those pixels. Also check the keyboard focus outline, which should remain visible when tabbing to the control.

The [overlay test](../tests/overlay.cjs) measures the whole 48 × 48 px button and taps the native menu independently. Recheck with a phone inset, scrolling, a tall toolbar on first load, a changing header height, landscape rotation, switching sides and a replacement header beside an expanded sidebar. The menu should receive the tap and leave Taplin settings closed. The test covers simulated layouts. A device check still matters for each Companion version and theme.

On 13 December 2026 a Chromium touch client reproduced the conflict on the live frontend with a simulated 59 px top inset. The prior build reported a 56 px toolbar while the rendered header ended at 115 px. The paw began at 60 px. After the `7e43cbfe` upgrade the paw began at 119 px and moved back to 60 px when the inset was removed. The native three-dot menu and Taplin settings opened separately on both Sections views. The 57 and 59 card rectangles stayed in place. A follow-up on `c47867dd` confirmed transparent button backgrounds, no shadow, the 5 px light and the same clearance at both sizes. The owner subsequently confirmed a transparent paw on a physical iPad after refreshing build `49883eed`.

## Mobile and permission checks

The [viewport test](../tests/access.cjs) exercises a high floating pet and an embedded card. Check a 59 px top inset, a 300 px visible height, negative overscroll and a positive keyboard pan. Also simulate a 390 × 844 layout reporting a 452 px window with a simultaneous 343 px visual pan. Exercise a late suggestion row, keyboard dismissal before the pan clears and tablet width retention. Check the rectangles and hit targets for the pet, Close, draft and Send. Repeat after long replies and wrapped refusals. A dialog rectangle alone can miss a header scrolled out of view. Repeat with an unsent draft while opening and dismissing the actual phone keyboard. Browser projections cannot verify native keyboard behaviour.

The [keypad tests](../tests/chat-size.cjs) exercise Return after synthetic dictation, cancellable and non-cancellable line breaks, selection replacement and a mismatched follow-up edit. Accepting a suggestion, committing a candidate or pasting must leave the draft unsent. On a physical phone verify that the keyboard can open, close and reopen, including after a long reply. Check corrections, dictation and the Return action with an approved harmless message. Do not infer native behaviour from injected events.

On 13 December 2026 the following checks covered the 4.8–4.10 trial on Core 2026.12.2 with frontend 20261125.5. No minimum host version follows from one installation.

- **Tilt.** The owner confirmed manual tilt on an iPhone over 5G with the previous build. To check automatic resume on a physical device, enable **Follow tilt**, wait for **On** and close settings. Check resting gaze after backgrounding, changing views and reloading. No automatic permission request should appear. Check **Retry tilt** if readings stop, then switch off and confirm it stays off after reload. Repeat on a tablet. Simulated orientation events cannot prove app permission retention.
- **Mobile.** The owner confirmed a reflected flick and an unsent draft with Send visible through rotation on an iPhone using the preceding motion build. The owner also confirmed **Pick both files (local)** opens Files and returns to the picker in the iPhone app. Decoding and adopting a valid pair on that device remain unverified. On the revised desktop trial, a 390 × 844 viewport retained the draft through a change to 844 × 390. The picker, three previews and Ember profile fit at 320 × 568. Card chat fit at 768 × 1024. The [access suite](../tests/access.cjs) simulates a short visual viewport, 150% root type, keyboard navigation, saved-default refusal, retry, pending and post-reply focus on both browser engines. The [picker suite](../tests/picker.cjs) checks filename wrapping and file selection. These tests cannot establish real VoiceOver output, hardware keyboard behaviour, the device file provider, secure-context tilt or physical tablet support.
- **Permissions.** The administrator saw one overlay per opted-in link. All 15 Sections rectangles and the one Masonry rectangle matched the original after layout settled. Editing removed the pet, leaving edit mode restored it and the plain URL removed it again. On the same host a temporary local-only standard account was redirected to Overview for both native links and the restricted custom dashboard. The account was signed out and disabled. The last build change adjusted only picker column widths. The standard account did not reach either native renderer. The [offline overlay suite](../tests/overlay.cjs) tests that independent gate, nearer authority changes, moved and hidden layouts, replacement, navigation and editing.
- **Text Assist.** The only installed conversation agent on the first host was the built-in one. It answered the date, failed to match “And tomorrow?” and then answered the time in the same chat. This proves recovery. See the [live pipeline checks](#live-text-pipeline-checks) for subsequent tests on another host.

A private offline trial unpacked the [manual kit](distribution.md#private-trial-kit), parsed the two example views, loaded the included module and previewed all three pets. In both views an adopted Ember survived reload, substitution of the previous module and return to the candidate. A new document without the resource registered no custom view. These checks used disposable browser contexts.

## Manual installation coverage

A 5.1 private trial on 13 December 2026 used the verified module and three sheets on Core 2026.12.2 and frontend 20261125.5. The host served the exact bytes. A separate storage dashboard required administrator access at creation and in the registered panel. Both views worked after client reload. Existing resource, dashboard and pipeline registrations and the preferred assistant matched their original fingerprints. The module had no overlay parameters.

The trial used `assistant_picker: all` in both views, overriding the [kit example](distribution.md#private-trial-kit) without modifying the module. A separate built-in text assistant answered a date question. Three other configured choices required consent. No prompt went to those providers. [Assistant selection](lab.md#assistant-picker) is independent for each view and browser. The trial verified a clean installation and browser persistence. It did not exercise a live upgrade, removal, physical motion sensor or external model response.

## Isolated dashboard recovery

On 13 December 2026 a separate administrator-only dashboard on Core 2026.12.2 and frontend 20261125.5 exercised both placements and a native text shortcut. One isolated Chromium client selected the previous and current module URLs in its copy of the resource list. The real frontend loaded both versions from the host with caching enabled. The test checked response hashes, one launcher per view, saved pets, movement settings and assistant defaults across upgrade, rollback and restoration. Unsent drafts stayed cleared.

The dashboard API removed the two temporary custom views, retained the native recovery view and restored the original trial configuration. With the module omitted in the test client the native shortcut opened an empty text field. It also worked after restoration. The trial dashboard was then deleted. A fresh client loaded the permanent views. The original resource, dashboard and assistant registrations matched the baseline.

The shared resource registration and static files stayed in place during the isolated trial.

## Shared resource recovery

A separate 5.1 maintenance window on 13 December 2026 exercised the host-wide resource on Core 2026.12.2 and frontend 20261125.5. Both versions were already installed in separate static folders. The dashboard API switched the single module from `f19b8054` to `86e6f85b`, upgraded it, rolled it back and upgraded it again. The module type and overlay query stayed intact.

An existing Chromium profile and fresh browser contexts loaded both permanent views at each version. Each loaded one verified module and one launcher. The existing profile retained each view’s pet and movement choice and the built-in assistant default. Drafts cleared. During actual unregistration, a fresh client loaded a separate native recovery view without Taplin and opened an empty Assist text field. No prompt was sent.

Home Assistant assigned a new resource ID on restoration. The URL, module type and position matched the original. The other nine resources, dashboard registrations, permanent view configuration and assistant definitions matched the baseline after cleanup. Both versions and their artwork remained available. This covers manual resource recovery on one host. Static file deletion, package manager uninstallation and server restart were outside the trial.

## Private candidate upgrade

On 13 December 2026 the test host on Core 2026.12.2 and frontend 20261125.5 upgraded from `f19b8054` to `52d13779`. The single module retained its ID, position and overlay query. The four served files matched the new kit. The previous four files remained available for rollback. Dashboard and assistant configurations stayed unchanged.

A returning Chromium touch profile at 390 × 844 kept pet 010 (now Bubble) with Play on Floating and Ember with Stay on Card. Both views retained their built-in assistant, with empty chats after reload. A fresh 1180 × 820 profile also passed adoption and reload. On a 1200 × 780 viewport, 15 Sections rectangles and one Masonry rectangle matched the prior build. Only the opt-in links showed a launcher. Hide and Show worked.

The test host offered only a built-in agent. In an isolated fixture the served bytes showed the personal-notes warning before consent and again after reopening a simulated second agent. No live prompt or device command was sent. Physical Companion app behaviour on this build remains unverified.

### Movable paw

The private trial of `c1a6d434` verified touch hold, drag, save, cancel, reset and the new 32/48 pet margins at 390 and 1180 CSS pixels. A first probe sent a touch before the new dashboard was actionable and triggered verified rollback. The retry waited for the paw to receive input before starting the hold. The same bytes passed on returning and fresh clients. Both opt-in overlay views retained the original 16 card rectangles. No Assist question was sent. A physical hold in Companion still needs a device check.

### Speech-bubble paw

On 13 December 2026 the same test host upgraded from `52d13779` to `4c6300c6`. Chromium touch profiles at 390 × 844 and 1180 × 820 verified the 27 px grey speech-bubble paw on Floating and the light alone on Card. Both controls retained a 5 px light and a 48 px touch target. Settings, the picker and the profile showed the full logo. Choices survived reload and chat opened empty. The two opt-in overlays showed the paw and kept all 16 underlying card positions and dimensions. Both ordinary links stayed free of Taplin.

The new and previous files matched their respective kits. Configuration validation passed and the other resources, dashboards and pipelines remained unchanged. No live prompt was sent. Visual checks in WebKit and Chromium used synthetic fixtures. Physical devices remain unverified for this change.

## Offline package coverage

Run the [package check](distribution.md#offline-package-check) after building. The verifier checks reviewed SHA-256 pins for both notices, the inline logo and the two documentation images. Substitute a previous header under the current filename and break the README image link separately. Both must block packaging. Inspect the rendered words and artwork at narrow and wide widths before changing a pin. Check rejection of altered artwork and of an incompatible paw even after updating the build pin. Both failures must leave existing outputs intact. Tests rebuild without author, permission or creator text to confirm rejection even when the module matches its changed sources. The [tests](../tests/test_package.py) cover incorrect and duplicate manifest fields, malformed flags, linked or missing files, an altered module embedded in both outputs, a duplicated module and a stale fixture. Changes to the builder or manifest must change the input digest even when the module stays identical. A failed rebuild must clean up its temporary files and preserve the original outputs.

The 4.1 to 4.2 rehearsal used disposable previews at one local file path in Chromium and WebKit at 390 and 736 pixels. Save Ember with Lively pace, move the pet, leave a draft and reload the newer preview. Check the pet, position, pace and empty composer. Restore the older preview and check the saved choices again. Load the newer page with the older module, then with no module. Both times, try the separate dashboard Assist button. Restore the matching pair, forget the pet and check that the older preview starts with the default drawing. This tests only synthetic browser state.

Before a host trial, confirm the documented interfaces for the targeted version and a recovery route independent of dashboard rendering. Compare the same typed question and follow-up through the ordinary Assist shortcut and both placements, including unavailable and interrupted cases. Keep account details and host addresses out of evidence.

## Test by risk

| Area | Minimum observation before claiming support |
| --- | --- |
| Host lifecycle | One active launcher in one configured view, absent elsewhere. Instrument listener, timer and subscription counts across repeated mounts, hidden views, editor previews, reconnects and back navigation. |
| Interaction | Distinguish tap, long press, drag, cancelled gesture, double tap and scroll. Verify adjacent controls and the previously covered control after moving or dismissing the pet. Restore it by touch and keyboard without editing configuration. Rotate, resize, open the soft keyboard, reset position and test near screen edges. |
| Text and accessibility | Tab, Enter, Space, Escape, non-pointer movement, readable focus, sensible announcements, reduced motion, zoomed text, light and dark mode, long translated labels and right-to-left text. |
| Assistant | Preferred and explicit selection, missing pipeline, no microphone on open, one send, multi-turn context, empty reply, error, uncertain timeout, close during run and delayed prior reply. Verify no silent fallback or replay. |
| Account isolation | Synthetic standard and admin identities, two clients and one shared tablet after account switch. Check native host history separately. Keep commands read-only or simulated unless otherwise authorised. |
| Pets | Original compatible fixture, bad JSON, wrong pair, unsupported layout, invalid dimensions, excessive size, disabled storage and rapid replacement. Previous valid pet survives rejection. |
| Optional adapter | Browser Mod absent, present, unavailable and reconnected. No popup on a second client, no registration dependency, no disabled core path. |
| Reliability | Establish baseline resource use. Repeat view churn and import replacement. Check memory, animation when hidden, browser console, resource cache and unrelated UI controls. Report actual measurement limits. |
| Distribution | Build from a clean checkout. Compare bytes and SHA-256 at build, artifact, installed and served locations. Test update, previous compatible build, removal and a stale browser. |

Begin with synthetic browser fixtures at 320, 390, 736 and wider desktop widths. Test touch and mouse, Chromium and WebKit. Only add real Home Assistant, Companion, kiosk, wall-display and physical-device claims after version-specific observations in an authorised environment. Browser emulation is not device proof.

## Evidence record

For each claim record timestamp, revision and build hash, input fixture or anonymised environment, client and host versions, procedure, expected result, observation, pass/fail/blocked, open limitations and recovery result. Keep owner-local raw evidence separate. Publish only sanitised summaries tied to a release. Re-run after material changes to the host, dialog, packaging or dependency.

## Recovery sequence for an authorised trial

1. Capture the specific resource, view configuration, existing version, files, settings and checksums needed to undo the experiment. Confirm the ordinary Assist path works beforehand. Prove an authorised recovery route independent of dashboard rendering, such as the supported resource management API or a YAML configuration restore. A globally loaded module can break every view.
2. Prefer disabling the opt-in card. If the dashboard breaks, use a separate known-working view or client to edit the affected configuration. Remove only Taplin's reference or restore the previous verified compatible bundle and resource version. Respect YAML versus UI ownership.
3. Compare the latest state with the pre-trial capture before reverting. Preserve unrelated edits. If a resource was recreated, read its current ID and verify its type and complete URL before any further update. Avoid global cache or browser storage clearing. Confirm whether import data or preferences require migration before downgrading.
4. Reload the affected client, verify the served resource, native Assist, normal controls, console and absence of abandoned subscriptions or duplicate resources. Record any gap. A rollback plan is not a tested rollback.

## Visual configuration

For the [welcome and account suite](../tests/welcome.cjs), run `node tests/welcome.cjs --companions` after preparing artwork. Exercise both engines, two phone sizes, tablet layouts, keyboard activation, reduced motion, no automatic requests for accounts, dismissal and saved paw separation. Check unavailable reasons, a stale role before Apply, personal enrollment with and without a group, removal for the same administrator and identity changes with separate assistant policies. The suite uses isolated browser sessions and a synthetic registry. Physical-device checks remain separate.

Run [the setup matrix](../tests/setup.cjs) in Chromium and WebKit. Check selection, exact audience, preview, confirmation, single-change preservation, undo, account change, interrupted write, reload, assistant filtering, sizing, editing and teardown. Include unusual unrelated parameters, hidden cards, nested configurations and reused routes. Ensure no live calls in these fixtures. Check real storage registration and host rendering separately. Keep actual device and browser evidence distinct.

The 14 December 2026 private trial of module `27a76c49537a` passed the 27 offline groups and 29 Python tests. A fresh client on the isolated host saw one Ember with Play and 120% after a real administrator Apply on one restricted Sections view. The companion was absent on the other normal visit. Undo restored the exact registration. The original dashboard configurations, other resources and pipelines matched the baseline. No real prompt was sent.

The host rendered the installed card using browser-only test layouts. A 12-column, 3-row card was 500 × 184 CSS pixels in that test grid. An 8-column, 4-row card was 331 × 248. The native Layout tab opened for each. The paused cards stayed within their grid slots. A Masonry card followed a 217-pixel height and its editor exposed the height slider. Neither layout was saved on the server. Grid dimensions depend on the host, theme and available width.

The resident wizard, sensitive role changes, duplicate assistants, prior choices, stale and interrupted writes, and account removal used synthetic data. A new live resident enrollment, physical Companion app operation and sustained household use were outside this trial.

## Installation and first use

Test [the archived walkthrough](../tests/install-guide.cjs) on a local file origin. Verify names, byte counts, hashes, missing and duplicate inputs, corrupt files, manual clipboard fallback and the exact dashboard example. Verify that no other request leaves the page. Run [first use](../tests/first-use.cjs) with and without the catalogue sheets. Include new and returning sessions, standard and administrator roles, missing and replaced resources, absent assistants, timeouts, retry, keyboard access and role loss. Require zero prompts or preference changes from the guide. On a host compare served bytes and the preserved resource, view and assistant configuration separately.

On 14 December 2026, private kit `099f6575ff66` and module `9708822cfdad` passed 31 Python tests, 28 offline groups and additional archived-guide and local-catalogue tests in Chromium and WebKit. The installer caught missing, duplicate and altered files. The running checks covered a moved registration, blocked calls, a missing catalogue, interrupted checks, late responses, role changes and keyboard scrolling at landscape height.

On the isolated host, the module replaced one resource in place. A new administrator-only test dashboard used the kit’s exact dashboard example. Both that dashboard and the permanent one passed all five installation checks on Floating and Card at 390 × 844 and 1180 × 820. Each test client cancelled a preview, chose a pet, reloaded and recovered the choice. The temporary dashboard was removed. The original dashboards, other resources, access settings, assistant configurations and module options matched the baseline. A delayed launch and foreground return recovered the overlay. Both sets of four served files matched their respective kits.

Standalone cards on Sections and Masonry used browser-only layout changes against the installed module. The upgrade used an existing installation and its folder naming convention. This trial did not start with an empty server, install through a store, send live prompts or test a physical device. The separate long-running assessment was outside scope.

## Custom repository rehearsal

On 14 December 2026 the [one-file builder](development.md#custom-repository-rehearsal) produced private candidate `dde6eb83ed01` (7,282,873 bytes) from the verified manual base `9708822cfdad`. These are different files. The root manifest still names `taplin.js`. The [packaging tests](../tests/test_custom_candidate.py) independently decoded all three sheets, compared them with the pinned inputs, verified the notices and rejected altered inputs and output collisions.

The [browser rehearsal](../tests/custom-install.cjs) fulfilled only local fixture pages and the single module. Chromium and WebKit passed at 320, 390, 736 and 1180 CSS pixels. Tests covered card discovery, exit from edit mode, all three previews, adoption after reload, five installation checks, a simulated floating rule change with Undo, a version parameter change, removal and restoration. Both browsers rejected a deliberately corrupted sheet, retained the existing pet and passed a clean retry. The 390 and 736 profiles disabled Web Crypto’s digest interface and the native Base64 decoder.

A separate local Chromium stress check simulated a fourfold CPU slowdown with the fallback decoder. Over four runs, the longest gap observed with an 8 ms timer during the five checks fell from 367 ms to 46 ms after yielding between encoded blocks. The total check took 404–446 ms instead of 337–367 ms. This measures one simulated workload. Physical device responsiveness, download time, memory use and caching remain unverified.

The offline rehearsal used no Marketplace service, GitHub release, live host, actual installer update, HACS client or physical device. The browser supplied the versioned paths and preserved the options. Store discovery, registration and upgrade behaviour still require a separate trial. The [manual trial](#installation-and-first-use) covers a different installation method.

## Single-file Lab trial

On 14 December 2026, the isolated test host served single-file build `dde6eb83ed01` (7,282,873 bytes). The browser verified the module digest. One manual resource temporarily pointed to that file. Its ID, position and floating rules stayed the same. The test then restored the original resource for private kit `9708822cfdad` and verified the served files, other resources, dashboard configuration and pipeline list.

- **First use.** New Chromium sessions at 390 × 844 and 1180 × 820 passed all five checks on the dedicated Floating and Card views. Both sessions could cancel a preview, save another pet and reload. Sections and Masonry cards projected into each browser also passed all five checks. Following **Back → Back → ×**, the pet opened an empty chat with the chosen built-in assistant. No prompt was sent. The standalone cards were never saved to a dashboard.
- **Returning users.** The same isolated browsers kept Bubble with Play on Floating, Ember with Stay on Card and their assistant defaults across both changes. A separate opted-in view kept Sprout. The paw and pet worked on both eligible views, ordinary visits stayed clear and card positions matched the baseline. Simulated foreground recovery passed at both widths.
- **Scope.** An administrator tested an existing private host using a local module. The checks cover the product after registration. Fresh discovery, managed installation, updates and removal in Marketplace still need an installer trial. No live resident signed in for this check.

### Startup and memory

Desktop Chromium measured navigation to the first visible pet canvas for a saved Bubble in the floating view. Each cell shows the median of three visits at that width. The first group disabled the HTTP cache. The second group followed one uncounted visit with caching enabled. Resource timing reported zero module transfer bytes on every measured cached visit.

| Browser size | Private kit, cache off | Single file, cache off | Private kit, cached | Single file, cached |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 214 ms | 309 ms | 124 ms | 225 ms |
| 1180 × 820 | 241 ms | 290 ms | 142 ms | 226 ms |

With caching enabled, the median JavaScript heap after forced collection rose from 19.0 to 25.2 MiB and from 19.1 to 25.4 MiB respectively. This measures the whole page shortly after startup. It excludes a full accounting of image, GPU and process memory. Local network conditions, the test proxy, browser instrumentation and the small samples limit comparisons. Check physical device load and background recovery separately.

### Resident endurance

The [offline test](../tests/resident-soak.cjs) ran with `--custom` and `--companions`. Each Chromium session used one synthetic resident and Ember for 100 simulated visibility and navigation cycles with 20 viewport changes. On each of 34 drafts, returning from the background reopened a blank chat when tapped, before the navigation step. No prompt was sent. The paw passed a touch actionability check after return and remount. The single-file build requested no separate sheets.

After garbage collection at cycles 20 and 100, the single-file run had 393 nodes, 118 listeners and two documents in both samples. JavaScript heap increased by 254 KiB, compared with 253 KiB for the private kit. On detaching the view, both fell to 87 nodes and 34 listeners. This short run cannot establish longer-term memory behaviour or recovery from operating system suspension.

## Panel movement during resize

D68 and D69 now ship in the shared source. The compatibility entry point verifies the ordinary build and no longer patches the launcher. The [phone and tablet tests](../tests/panel-free.cjs) exercise a deliberate drop on a button through the delayed click check. Assert that the pet stays at the drop, receives the next tap and opens chat without activating the button. Move it aside and check that the button then works. Flick across a full row of controls and require travel through the row, a rebound at the viewport edge and a smooth landing. Include a marked button.

Compare seeded Wander and Play with the same route in Sections. Verify that moving a control under a resting pet leaves it visible, at the same size and position. Measure the settled position separately after focus, blur, Escape and a cancelled drag. A paw moving onto the vacated starting point must leave the original trip intact. Repeat with small visual viewport changes, a real resize, a control tap, a modal, scrolling, edit mode, a different account and an ambiguous host.

```sh
node tests/panel-free.cjs --companions
node tests/panel-resize.cjs --companions
node tests/panel-candidate.cjs panel --companions
node tests/panel-candidate.cjs routes --companions
node tests/panel-candidate.cjs routes --panel --companions
```

The [comparison](../tests/panel-resize.cjs) runs directly on the build. Add `--baseline PATH` for a negative control with the earlier SHA-256 pinned module. Optional `TAPLIN_HISTORY=1` also checks an independently pinned earlier fixture when available privately. In this offline trial both earlier builds rewound a moving pet on resize and on ordinary taps. A steady viewport with no input did not reproduce the rewind. Synthetic triggers provide a reproducible case. Confirm the trigger separately on a physical tablet.

## Managed recovery trial

Run the [delivery checks](delivery.md#repeat-offline) with the HTTP cache enabled. Check the assigned pet's identity and both controls on first use, after a failed download and after repair. A usable fallback alone cannot prove that the selected artwork arrived. Include corrupt bytes of the expected length, cancellation during either read and an unchanged image on a version change.

Repeat the [5.2h disposable host checks](settings-recovery.md#repeat-on-an-isolated-host) with a new configuration directory and synthetic accounts. Check the pet and paw on a one-card view before interaction and after an update. Require matching file hashes on disk and over HTTP. A correct registration alone cannot establish a successful transfer.

Run [the 5.2g rehearsal](settings-recovery.md#reproduce-offline) in both engines. Verify split and embedded delivery, fresh-device defaults, same-device choices after recovery, an excluded account and exact assistant filtering. Remove an assignment, undo, remove again and change the module version. The saved empty policy must remain empty. A missing module must leave settings untouched. An interrupted first write must require fresh review. Also check denial, disabled accounts, changed assistant lists, duplicate or damaged backup fields, changed revisions, renewed and expired requests, and a native file picker leaving the app. Never send a prompt.

## Visiting friends

After [preparing the catalogue](lab.md#local-pet-catalogue), run `node tests/friends.cjs` and `node tests/friends.cjs --custom`. Both use isolated browser contexts. Verify a first invitation, replacement, account separation, switching between card and floating views, recovery of the underlying pet, cancelled previews, stale writes, local files and the manual link option. The manual kit also exercises damaged, missing and interrupted downloads. Check the served files separately in an authorised trial. Browser simulations do not verify native file handling or physical devices.

Run `node tests/collection.cjs` against the manual kit. The synthetic index adds 80 display entries ahead of the seven published friends. Verify bounded thumbnail delivery with and without Intersection Observer, enlarged type, independent scrolling to the last friend, accent-insensitive search, an empty result, Back with focus and scroll restored, a resident preview with another friend staying, cancellation and ending a visit without a replacement. The extra entries are present only in the offline fixture.

## Seasonal invitation

Run `node tests/season.cjs` and `node tests/season.cjs --custom` using the same prepared catalogue as the [friend tests](#visiting-friends). Check the date boundaries, separate accounts, direct **Special guest** access with no gallery requests, keyboard entry, dismissal and manual return, reduced motion, failed delivery, replacement and recovery. Verify the published gift pose and all 74 decoded poses. On an authorised test host, use disposable clients and check the served digests and existing registrations before and after. Keep physical-device observations separate.

Run `node tests/knock.cjs` and `node tests/notification.cjs`, then repeat with `--custom`. Check that an ordinary user can answer a knock and only administrators can replay it on a dedicated view or card. Cover a dismissed invitation, a current guest, blocked space, role loss and the end of the season. Check the touch, Enter and Space paths, cancellation, expiry, focus and small-screen fit. On an untouched card and floating view check visibility just before one minute, expiry at one minute, no repeat on resume or after six hours, and no further automatic knock after opening the door and choosing **Maybe later**. The [overlay suite](../tests/overlay.cjs) checks ordinary and seasonal Companion launches separately, including a return from another dashboard. Opening the clue and settings must leave the paused draft private and make no Assist or guest artwork request. Confirm a later pet tap can still resume the draft.

## Equivalent view addresses

Run the [address checks](../tests/view-address.cjs) using the installed browsers and prepared launch sheets. The manual build includes the resolver directly. The [Panel compatibility wrapper](../scripts/panel_candidate.py) verifies the regular output. Also check the managed setup path.

```sh
node tests/view-address.cjs --companions
node tests/panel-candidate.cjs overlay --companions
node tests/panel-candidate.cjs setup --companions
node tests/packaging/durable.cjs
```

Start on a numbered address before opening the named tab. Check the dashboard root at index zero, a later tab, a single trailing slash and the supported Companion entry. Verify one pet and paw, a real saved choice and the same unsent draft in both directions. Check a retained card on a reordered dashboard and a dedicated view with a missing active index. Keep the explicit named assignment as the storage key.

Reject a different dashboard with the same title, an unassigned tab, ambiguous or conflicting metadata, an excluded user, trial links expanded to aliases, extra options and fragments. Exercise edit mode, root account changes, missing sessions and stale Send before the next timer. No real prompts. On a host distinguish the actual address from an automatic redirect and record browser and physical results separately.

## Shortcut and stability review

Exercise the same reviewed build in Chromium and WebKit before an installed-host trial. Run the address checks above and `node tests/visitor-origin.cjs --companions`. Test a shortcut with the old cached tab index, Back, Forward, a fresh reload and a direct launch. Check the actual pet, paw and one live overlay. Repeat in Panel, Sections and Masonry. A hidden renderer with `display:none` can remain alongside its replacement. Two possible active renderers must prevent a binding. Test a slotted layout as well as a direct renderer.

Change the root route and index immediately before a synthetic Send. Verify zero submissions, including when the cached index has caught up or vanished. Test a duplicate card path and the collision between an implicit first tab and a tab named `0`. Remove the recognized Companion entry flag with a draft open. Exercise a dedicated view with a missing wake event. Check that a saved visitor survives a reload and a return from another origin, remains selectable on another tab and never leaks to a different account.

Include the overlay, Panel, movement, keyboard, chat return, adoption, visitor, setup, restore and resident endurance tests. Check both the working files and the actual artifact digest. Keep the original registration and matching recovery files until the replacement has been verified. Never count an interrupted observation as a completed stability assessment.

## Guest return after a browser restart

Run `node tests/visitor-origin.cjs --companions` with the prepared sheets and installed browsers. The test uses two intercepted loopback addresses and a fresh temporary profile for each engine. Invite a guest on the first address. Visit the second, confirm the regular pet appears, invite a different friend there and close the browser. Relaunch with the same profile. Check that each address restores its own guest without another invitation or artwork request. End the first visit and confirm that returning again restores the regular pet and leaves the other visit intact.

For a physical Companion check, open the original hosting tab after the app reconnects to its home address. Preserve app data and report whether the guest returned before opening the picker. A browser restart does not simulate the phone's network selection or an operating system clearing site data.

## Visitor recovery and memory

Use the [offline browser setup](development.md) with the prepared local catalogue. Check the served candidate digest on each run. Use only disposable profiles and intercepted fixture requests.

| Check | Required result |
| --- | --- |
| [Visitor reliability](../tests/visitor-reliability.cjs) with `--companions` | Start with Sprout adopted and Bella visiting. A clean restore reads one guest image and no adoption image. A stalled cold or background database list must release the queue. End or leave in the same tab and verify automatic recovery even when its first read stalls. |
| Same suite with interrupted storage | Abort an image write, fail a generation read, cancel a picker opening and try a stale adoption. Reject stale replacements. Retry a one-time guest transaction abort. If the artwork stays unreadable, show Sprout and allow **End visit**. |
| Same suite with delayed completion | Hold completion beyond the cancellation timer. Hide a committed invitation or cancel an already committed adoption. On return, match the stored choice without repeating a write. Include a view with the catalogue off. |
| [Guest return](../tests/visitor-origin.cjs) with `--companions` | After a browser restart, complete six round trips across two origins. Check the guest, paw, tap targets and resize warnings at phone and tablet dimensions. Preserve the other account and the other address. Require zero additional artwork requests on return. |
| [Endurance](../tests/resident-soak.cjs) with `--companions --visitor` | Complete 100 hide, resume and navigation cycles with Pocket Santa, 20 viewport changes, 34 unsent drafts, one overlay and zero submissions. Compare like-sized samples after garbage collection and verify release on detach. |
| [Other visitor cases](../tests/friends.cjs) with `--companions` | Include missing, corrupt and delayed downloads, damaged records, stale previews, local imports, account isolation and return to the saved adoption. |

Count the byte lengths of the idle and motion pixel arrays returned by IndexedDB. Treat this as a per-restore payload measurement. The picker can still read the underlying record later. Browser heap and backing storage counters exclude other process and graphics costs. A simulated viewport change cannot establish the cause of an installed host's resize warning.

For recovery, restore the previous verified module with its matching assets and reload. No schema rollback, re-invitation or preference clearing is required. A visit explicitly ended or replaced stays ended or replaced.

## Combined candidate

On 18 December the manual launcher `3e26329f8a3c` and the private Marketplace archive `04d9dd3282d0` shared the same routing, visitor and motion code. The packaged launcher was `eba3730ed8d2`. These are SHA-256 prefixes for trial files, not versions.

- Run the [regression suites](development.md#combined-regression-run). Change assistant policy while a dedicated view is open, including a renderer that only supplies editing state. Check the current root on Send and require zero runs. Interrupt the managed picker with a system file chooser. Delay the new policy read, switch accounts and require zero file reads. On a successful return, require one read per selected file.
- On disposable macOS ARM64 Core 2026.12.2 with frontend 20261125.5, use synthetic administrator and resident accounts, a sample dashboard and an unrelated resource. Run the actual Marketplace handlers with loopback fixtures. Check access refusal and warning acknowledgement. Compare all 19 files on disk and over HTTP and verify the exact registration after each successful install.
- Rehearse upgrade, rollback and a failed registration write. The old address can serve new bytes. Reinstall the intended archive, restart the disposable process and verify the settings and unrelated resource. Remove and reinstall. Repeat the on-screen installation check.
- The installed build passed the above recovery trial and 28 browser checks in WebKit at 390 × 844 and Chromium at 1180 × 820. Coverage included the visitor overview, resident separation, Panel, Sections, a card and unassigned views. Screens in the [tour](tour.md) use this temporary household.
- The isolated host used buffered delivery and local Marketplace metadata. Service listings, Recorder information and the pipeline list were simulated in the browser. No Assist requests or device commands were sent. This evidence does not cover a real release feed, live assistants, a physical keyboard or sensor, or long-term stability. The [earlier Linux rehearsal](installer-trial.md) used different bytes.

## 1.0.1 pre-release Lab check

Repeat these checks for each candidate. Record the Core version, current Marketplace version, resource count and hashes of installed files, dashboard configurations and assignments. Preserve the preceding package and registration for recovery. See [1.0.1 results](compatibility.md#taplin-101).

1. Try the [ZIP and standalone fallback](marketplace-zip.md#dual-format-trial) separately in isolated browsers against the same Lab dashboards. Confirm the files match the candidate receipt and exactly one launcher runs. Check the sidebar, settings, card, floating pet and paw, including a cold start and return from another tab. Verify existing assignments and access limits.
2. Record whether the test used browser substitution or a temporary Lab installation. If a live switch is authorised, test fresh and returning clients and confirm recovery against the original baseline. Do not overwrite Marketplace-managed files or advertise a private build as an available update.
3. Record any failures, missing device coverage and untested paths before the release decision. Repeat affected checks if installer bytes change. The signed-in Marketplace upgrade of the actual tagged release requires a separate check after publication.

## Release rehearsal

For [dual-format releases](marketplace-zip.md#dual-format-trial), compare custom and catalogue downloads. Check the installed files, registration count and saved assignments after each repair. Test an unusable ZIP, both downloads failing, a readable ZIP missing artwork, restart, rollback and removal. Hold a sidebar read open while switching formats in both directions. A stale editor must stop before writing. Test the previous release and the final RC as predecessors.

On 24 December 2026 isolated Linux and macOS instances of Core 2026.12.2 used local release responses for 1.0.1. The custom installer chose the ZIP first. An unusable ZIP selected the standalone script. Failure of both downloads preserved the installed 1.0.0. Linux rollback and restore passed. In Chromium and WebKit both formats retained settings, recovered the sidebar and restored one registration after reinstall. The [catalogue results](marketplace-zip.md#catalogue-validation) are separate from the signed-in public release test.

Use the [5.9 commands](marketplace-zip.md#versioned-rehearsal) and the [combined suites](development.md#combined-regression-run). Run the [release tests](../tests/test_release.py) with the catalogue to include the real package checks. Exercise a second source copy without artwork. A source-only check should work after building, while packaging must fail before creating an output set. Restore the verified inputs and compare the entire output set. Reject changed or unexpected files, tag drift, invalid version order, altered links and incomplete sets.

On 18 December the private examples `1.0.0-rc.1` and `1.0.0` used the same source. In WebKit and Chromium, a synthetic resident kept the assigned Ember and Stay setting, a personal 150% override, a Sprout adoption and a Bella visit through their respective update cycles. Ending the visit restored Sprout. A clean browser used the assigned 110% size. A stale launcher originally passed the setup address check even though the installation check flagged the mismatch. Both browsers now pause setup before a write when the executing version differs from the address. A matching version allowed a synthetic save and Undo. Bypassing the HTTP cache in the original profile recovered the earlier version and retained the 150% setting. The fixture bypass simulates a cache refresh. Physical app recovery remains unverified. The [ZIP fixture](../tests/packaging/zip.cjs) verifies the version shown after all five checks pass and refuses a false pass on mixed files. The earlier disposable installer trial above remains separate evidence.

## Public repository checks

Run these from the Git root with Python 3.11+ and Git. Use [development](development.md) for the manual build and browser prerequisites.

```sh
python3 -IB scripts/check.py
python3 -IB scripts/check_public.py
python3 -IB scripts/build.py
python3 -IB scripts/check_package.py
python3 -IB -m unittest discover -s tests
git diff --check
git diff --cached --check
```

The first check reads the Git index. The [working check](../scripts/check_public.py) also covers unstaged edits and non-ignored new files. It applies the same contracts, checks simple inline Markdown links against local headings, flags remote or unlabelled images and looks for accidental private values, recordings and image metadata. It checks filenames too. It permits the exact WebKit colour-space and matching dimensions in captures and the profile in the pinned Ember sheet. Diagnostics use entry numbers in sorted path order to avoid repeating private values.

The check has a limited pattern set. It cannot determine who appears in an image, verify the rights of an asset, parse every Markdown extension, scan historical objects or confirm an external destination. Follow the [manual review](publication.md#review-the-candidate-offline) as well.

The [packaged walkthrough](../tests/packaging/zip.cjs) starts with Sprout on a fresh card, checks the empty floating setup, saves Bubble, reloads, opens the built-in selector and checks that typing alone sends nothing. It sends one synthetic question, pauses a draft, resumes with the conversation ID and sends a follow-up using Enter. Closing the chat clears the draft and visible history. Test both browser engines. Invite a visitor, reload, return to the adopted pet, host the visitor again and end the visit without a replacement. Check the saved pet after reload. Verify [Pocket Santa’s off-season departure](../tests/season.cjs), [16 nearby pointer directions](../tests/motion.cjs), [flick, bounce and simulated tilt](../tests/interaction.cjs) separately. For a guest storage failure, ensure the simulated database method lasts until the document changes. Verify the failure notice and that the assignment list remains usable.

## Card and floating assistants

After the local build, run `node tests/card-assistants.cjs` with the installed offline browser tools. Use `node tests/setup.cjs --companions`, `node tests/providers.cjs` and `node tests/manage.cjs --companions` for the setup, provider and manager boundaries. The card suite covers both manual and managed launchers, Masonry and Sections, and compares manual floating menus with card menus. Require administrator AI choices, built-in resident defaults, exact resident selection and explicit provider consent. Check a delayed lookup across role loss, a root-only session change and reconnect, a malformed editor replacement, draft cancellation, removal of unreachable rules during lookup failure, a changed pipeline before Send, restored preferences, rule removal, a copied card on another tab and a second account. No actual prompt or service call is required.

The 5.11 sidebar experiment used a separate creation driver. Repeat the checks below through the Marketplace editor for 5.12.

## Sidebar manager

Check [dashboard icons](sidebar.md#dashboard-icons) before creating a manager or saving a card. Search for **Taplin** in a fresh Home Assistant icon picker. Select each named result and confirm that it renders at sidebar size in light and dark themes. Expect one house and one paw. A custom text option can also appear. Test an unresolved sidebar on cold start, a registry owned by another provider and an existing settings dashboard without an icon. Loading and searching must leave the dashboard records unchanged.

Run `node tests/sidebar.cjs` in the [offline browser environment](development.md). The suite loads the actual managed launcher and local Sprout artwork in WebKit and Chromium. It checks an unsaved editor, resident and manual-build exclusions, an explicit add, repeat inspection, cancellation, interrupted saves, lost replies, withheld reads and writes, title collisions, retained renderers, a detached session, an edited document, resource changes, host recovery, focus retention and confirmed deletion.

For the native trial use a fresh, disposable Core 2026.12.2 with frontend 20261125.5, synthetic accounts and assistants, and loopback only. Block external requests, including native picker demo images. Use a local [Marketplace ZIP](marketplace-zip.md) and synthetic release metadata.

1. Install through the local Marketplace handler. Check 19 files and a single registration. Expect no new dashboard. Start on a normal storage view without a Taplin card.
2. [Add the manager](sidebar.md) through the native card chooser. Interrupt the first attempt after hidden creation. Reload and finish through the editor. Cancel the unused card and compare the original view with its initial contents.
3. Open the speech paw in the native sidebar in WebKit and Chromium. As a resident verify the entry and direct manager UI are absent and create and save are denied. Dashboard configuration can still be readable. Project a lost administrator session with the manager open and check it closes.
4. Use **Start setup** to assign one floating pet and one AI assistant to a resident. Verify the pet, paw and exact choice in a fresh browser and exclusion for a second resident. Exercise a separate card with a different rule. Send no messages.
5. Restart the disposable host and verify the manager and original content. Cancel removal, then confirm it, add again and remove again. Reload. Compare registration, saved settings, assignments and card configuration. Check the assigned pet and paw remain.

This trial verifies the local installation and browser path. The [later signed-in trial](#public-marketplace-installation) covered public discovery. This local trial did not cover physical Companion apps or simultaneous dashboard edits.

## Managed session and recovery

The [combined runner](development.md#combined-regression-run) checks the Marketplace launcher and its settings.

- [Retain a dedicated view](../tests/host.cjs) at the same address while the host replaces its type. Check explicit configuration, a refreshed dashboard and an in-place edit. The old chat must close without sending. Keep the previous Taplin spelling working.
- During settings retrieval, remove, duplicate or replace the module. Verify that the old session loses its pet and paw. Repeat with an empty dashboard list, a missing document and an unavailable final lookup. Setup must stop without writing. Adding an unrelated module must preserve the current chat.
- [Test delivery](../tests/packaging/delivery.cjs) with the browser cache enabled. The fixture checks the launcher bytes against each build’s digest, including rollback. Serve the older module at the new address and require rejection. These integrity checks belong to the fixture. They do not establish installer enforcement.

- [Two clients](../tests/managed-session.cjs) share a synthetic settings document. An edit for another resident must keep the pet mounted and preserve the open draft on the named tab and its numbered shortcut. Removing a group opt-in must disable both spellings of its trial link even when the administrator has a personal pet. Changing the current resident’s assistant grant closes the old chat. Revocation removes the paw and pet. Granting access again must never reveal the discarded draft.
- On a view starting in Stay, select Wander, reload and return to Stay. Verify removal of the override. With storage unavailable, dismiss a temporary chat with an unsent draft. The next choice must open an empty conversation.
- On a numbered shortcut, edit a different tab for the same resident and retain the draft. Reorder tabs at the same URL and trigger an immediate session check. The old editor must detach before the next timer and the new tab must get its own pet and an empty chat.
- Keep two settings reads unanswered through repeated wakes. Check that requests stay bounded and verify recovery without a late grant. Repeat with a system file picker open and rapid wakes. Confirm that the hidden dialog releases the dashboard and an underlying button responds.
- [Resident cycles](../tests/resident-soak.cjs) exercise a visiting pet, focus, visibility, navigation and draft recovery in Chromium. Check that the managed module matches the package, that policy reads continue and that no message is sent. Compare retained heap, artwork buffers, nodes, documents and listeners after warm-up and teardown. These limits catch growth in a controlled fixture. They do not measure long-term device memory.

The [recovery suite](../tests/packaging/durable.cjs) exercises both managed delivery formats. Restore a same-name assistant by pipeline ID. Reject a duplicate ID, a changed review or a displayed label that matches another assistant after adding its ID.

The following checks use the shared launcher source in the offline preview or a simulated host.

- In [retained views](../tests/chat-return.cjs), switch only the enclosing account while idle, with a draft open, in settings, with a preview open and on return from the system file picker. Check that the old controls close and that no returned file is read for the old account. During a slow import, reopen the chooser, let the first read finish in the background, cancel and try again.
- In the [host tests](../tests/host.cjs), interrupt a turn through the transport or the enclosing app alone. Test a visibility wake and the silent session check. Preserve the warning to check the result before retrying.
- Delay the final position read after Save and Forget in [browser preferences](../tests/preferences.cjs). Close the picker and check the visible pet and the next saved pace against the committed choice. Forget must also reset a moved pet in Stay to the original position and Wander, even if the position store becomes unreadable.

The private rehearsal used Core 2026.12.2. A disposable Linux installation exercised the Marketplace installer with local release metadata, interrupted archives, a 21-file upgrade, restart, rollback, removal and restore. It covered file delivery and registration only. A separate disposable instance exercised the [sidebar manager](#sidebar-manager) and access controls.

In an isolated WebKit projection on an existing host, serve only verified package bytes in the test browser and derive its temporary settings from the existing rules. Block writes, service calls, external requests and prompts. Confirm a single launcher, pet and settings controls, an excluded view, assistant selection, unsent draft through rotation, reload, visitor display and manager inventory. Compare the host resource, dashboards, assignments and assistant configuration before and after. Record only aggregate outcomes privately. This is separate from the installed build’s observation.
