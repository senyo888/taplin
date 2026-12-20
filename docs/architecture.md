# Frontend and Assist contract

**Proposed architecture.** No runtime API or configuration schema is stable yet.

## Milestone 1 · offline feasibility

The [prototype](configuration.md) owns only a view-local surface. The [browser probe](../tests/launcher.cjs) puts a fixed button inside a transformed, clipped 82-pixel card and a second button beside the scroller. After 300 pixels of scrolling the first button's top moves from 16 to −284 pixels. The second stays at 534 pixels. Consequently the fixture uses an absolutely positioned sibling inside a clipped view, with zero additional grid rows and pointer input confined to the pet. The view supplies the space. A normal card cannot be assumed to have this access. If only a small card box is available, use an in-layout button as a reference. It costs a layout slot and scrolls away but needs no overlay outside its bounds.

No host version, supported custom dispatch route, editor signals, picker metadata or native return event is established here. The standard action below is a reference from the local contract. The preview header runs a separate simulated text action. Both are distinct from proof that a custom element can open text Assist. The offline preview makes no Home Assistant calls. The [integration trial](lab.md) adds a separate opt-in view.

### Design comparison · proposed

| Question | Native handoff | Anchored bubble |
| --- | --- | --- |
| Who sees text? | The host owns entry, history and provider handling. Taplin need not see a transcript. | Taplin handles drafts, replies and session identifiers within the [chat lifetime](privacy.md#paused-chats). |
| Who maintains the interaction? | Verify a supported dispatch path and exact assistant selection on each host. | Maintain a pipeline adapter, request lifecycle, rendering and cancellation. |
| Accessibility and place | Host controls keyboard, announcements, focus and possible app transitions. Verify return to the same view. | Can keep the dashboard visible. Must manage focus, zoom, safe areas, keyboard occlusion and announcement order. |
| Failure and recovery | Leave the ordinary Assist shortcut usable. Avoid inventing a return event. | Handle interrupted runs, unknown outcomes and stale replies without replay. Restore focus locally. |

Prefer evaluating native text handoff first. Browser Mod remains optional. The host's ability to signal dismissal is unknown.

## Milestone 2 · offline comparison

Two routes share a presentation helper and a read-only synthetic transport so wording and simulated answers remain comparable. **Bubble** mounts in the launcher shadow root. It sits above or below the pet when there is room, otherwise it centres inside the visible viewport. It is modal while open, keeping underlying switches inert. **Native (mock)** transfers control to a fixture-owned, centred dialog outside the launcher. Only the handoff and dismissal cross the launcher boundary. The mock does not model Home Assistant's actual design, permissions, history or mobile app transitions.

In this mock comparison the [conversation controller](../src/conversation.js) scopes each draft, displayed turn and opaque follow-up identifier to one open dialog and one immutable adapter. The host must replace that adapter when the account, assistant or connection session changes. Closing or unmounting clears the local view and aborts the current request. A per-request identity check rejects late results even if cancellation is ignored. The [fixture](../fixtures/assist.js) reads only synthetic controls and simulates the last topic with a token. Its canned replies and test scenarios are excluded from the built module.

The bubble gives precise control over placement and visible session lifetime. It also makes Taplin responsible for data handling, failure states and keyboard behaviour. Keep native handoff as the first supported route to investigate. Before choosing a product default, verify supported dispatch, caller and pipeline selection, keyboard visibility, return focus and history on an explicitly authorised host. The offline default simply makes the new bubble easy to try.

## Milestone 3 · local appearance

A [session-scoped picker](pets.md) accepts two explicitly selected files. The launcher gets the display name, pace and validated poses. Neither the text adapter nor its requests receive pet data. The synthetic host supplies a stable session object so a change of assistant can clear the conversation and preserve the pet. The host must rotate that object on account or session change. The original vector companion remains available if import fails.

### Slice 3.1 · optional preferences

The [storage controller](../src/preferences.js) reads a scoped record on the first eligible mount. Without an explicit scope the picker stays temporary. A mount cancellation invalidates pending reads. A change of session or storage key discards the in-memory selection. The [fixture](configuration.md) uses synthetic identifiers, with no assumption about how a real host supplies them.

The launcher stores movement as fractions of the space remaining after insets and button size. Resize recalculates the displayed coordinates. Pointer release, arrow keys and position reset commit moves. Cancellation restores the starting point. An early completed move takes priority over a delayed saved position. See [storage and recovery](privacy.md#remembered-pets).

### Slice 3.2 · motion

Each mount owns one [player](../src/motion.js). It shows one strip at a time through a cell-sized viewport. The browser holds each frame until its next offset. A new interaction cancels the previous animation and invalidates its completion handler. Idle and busy loops are finite. The picker pauses the launcher while it owns the preview. Closing the picker or removing the mount releases the respective animation and motion preference listener.

The anchored bubble calls the player with pose names at observed input and request transitions. While the modal is open the original launcher is inert. The same artwork sits in a dismiss button inside the modal, positioned over the launcher for an anchored bubble or in the header for a card or centred bubble. The button follows the same close, cancellation and focus path as Escape. The native route supplies only activation and dismissal signals. Conversation text, identity and pipeline IDs stay outside the player. Gaze uses a nearby pointer or the optional [tilt follower](../src/tilt.js) in the active view. It maps smoothed changes from a neutral pitch and roll to the same 16 directions, compensating for screen rotation. A wider neutral zone on tablet-sized screens reduces small unintended movements. See [pose mapping](pets.md#motion-and-pace).

### Dashboard adoption

The host supplies a stable session guard and a four-part view key to the [picker](../src/pet-picker.js). Adoption reuses the version 2 artwork store with separate keys. A manual pair uses the regular preview. A trusted tap on a [provisioned companion](lab.md#local-pet-catalogue) combines its exact manifest with a same-origin integrity-checked sheet. Both routes validate the pair before preview. A catalogue selection stages the decoded sheet in memory until a separate trusted **Use pet** action. Switching or cancelling releases the staged pet. Movement uses a separate store, so check for a competing change before saving and disclose any partial save. The existing drawing remains available until the scoped IndexedDB transaction commits. The picker rechecks the session and stored generation before modifying the record. The launcher never includes the companion in an Assist request.

### Floating movement

The [custom view](../src/view.js) supplies a [browser preference](privacy.md#movement-defaults) for either placement. It checks the active session before writes. The picker reads the saved mode on mount and when reopened. The offline fixture keeps its existing opt-in record instead.

The [launcher](../src/taplin.js) owns one pending departure or one trip per mount. It waits for any saved pet choice to load. The [route planner](../src/travel.js) draws a shuffled path and destination, reflects the path for the starting corner and rounds turns with quadratic curves. It samples by distance with eased departure and arrival. Each frame moves the floating button or the inset portrait on a card. The player selects a pose from the direction of travel. A landing clears the transform and stores a relative position in memory, separate from the manual anchor. The route and rest interval never enter the position store. A press on a temporarily exposed control freezes the flight until release. The launcher checks for native modal dialogs in the document and its own view root, and interrupts travel on visible dialog focus. Other host overlays need an explicit host signal. Explicit movement, focus, scrolling and layout changes interrupt travel. Removing the mount clears the timer and animation frame.

A floating drag keeps up to 90 ms of recent pointer samples. Releasing with enough speed and distance starts a single time-based glide on the same animation loop. The path reflects at each safe boundary, losing 32% of its remaining travel at each impact. A catch interrupts the glide where it is. Its landing remains separate from a deliberate drop. A hold, cancellation, card scroll, reduced motion or keyboard move cannot initiate a glide.

The demo supplies an abort signal while its settings or dashboard Assist dialog owns the screen. Its **Float** button reflects automatic trips and can end them. Neither trip notifications nor the [movement setting](pets.md#floating-movement) enter the assistant adapter.

### Slice 4.0 · offline card placement

The [fixture](configuration.md#compare-placements) supplies two possible containers to the same custom element. The floating pet sits beside the scroller. The card sits inside a transformed, clipped slot in the scroller. The transparent card has a one-pixel rounded border and fills its slot. The picker and chat keep their own backgrounds. The card defaults to 22% of dynamic viewport height, clamped to 144–210 CSS pixels plus 12 pixels of spacing. The host can set `--taplin-card-height` with a minimum of 96 pixels. This is a CSS override. The custom view has no user-facing size control. The portrait travels inside a clipped area with room for the separate settings button. It scrolls with the room controls. The whole button opens Assist and allows vertical panning. The bubble centres in the viewport with the pet in its header. Both placements use the same adapter and permission assumptions.

Changing containers closes any open dialog and cancels outstanding client work. A deliberate move within the same document can retain temporary artwork for the same session and dashboard. Ordinary detachment clears it. The destination requires fresh configuration. Card clipping and the picker can each pause playback independently when intersection observation is available.

This demonstrates a fallback when only an in-layout slot is available. The fixture explicitly supplies the container, current view flags, identity changes and assistant adapter. A real dashboard must establish which of these it can supply. The fixture performs no host discovery, route patching or live dispatch.

### Slice 4.1 · offline native handoff

The [native adapter](../src/native.js) maps activation in either layout to the reference action below. The host supplies a callback explicitly. The action contains just `action`, `pipeline_id` and `start_listening: false`. The host separately receives a cancellation signal and a callback to confirm opening. Its returned promise represents dismissal. The adapter ignores any returned content.

The demo allows 2.5 seconds to confirm opening. This test interval does not limit an open conversation. A missing callback prevents dispatch. A missing confirmation, rejection or invalid dismissal promise is an uncertain outcome. Losing contact after opening produces a separate warning. No failure opens another route, selects a different pipeline or retries automatically.

The header Assist button uses an independently constructed action for the same selection. It can run without a mounted launcher. The two simulated entry points still share the fixture's dialog and reply code. A real client must establish whether a supported callback exists, which signals it can provide and what happens when its app takes over. No private host API or real Assist call is involved.

### Slice 4.2 · dashboard setup and recovery

The launcher and mock host run as separate inline modules in the preview. The host includes its own copy of the conversation helper. The reference dialog works when Taplin is missing. Independently loaded modules still share a page and origin. This separation cannot contain arbitrary code or a script that blocks the main thread.

The fixture checks a local interface identifier and required methods before creating an element. Configuration identifies the layout and pipeline. The host separately supplies eligibility flags, current session and text route. Configure the resource only on opted-in views. An assistant mismatch disables the binding. Replacing the element discards its previous binding and temporary artwork. The mock host can restore known good settings and load an existing saved choice without opening Assist.

The [resource tests](validation.md#offline-resource-coverage) also cold-start the dashboard with missing, incompatible or failing code. The local interface identifier is independent of Home Assistant versions and cannot detect every stale resource. Real installation, version negotiation, editor support and rollback remain open.

### Slices 4.3–4.6 · Home Assistant trial

The [trial configuration](lab.md) uses a custom view for either placement. The host owns its cards and badges. Taplin puts badges in its own header and places cards in a scrollable area and mounts its launcher at the configured path. The card placement is a row within that view. Converting existing dashboard layouts or dispatching a native action from a custom element remains unproven.

Keep the view configuration and its live edit flag across a cached reattachment. Detach releases launcher ownership and the previous session. A new signed-in connection update is required to mount again. Changes to user, role, connection, view or pipeline invalidate the old dialog. The adapter sends only after explicit activation of Send. Check the current route before presenting a reply. Use browser navigation events and fall back to checking the current path every 250 ms on attached views without the Navigation API. A rapid round trip within one interval on those clients may go undetected if the host never detaches or updates the view.

The host can report an offline connection without firing a disconnect event. During pipeline lookup and the active turn, the adapter checks the connection flag every 250 ms and again on completion. Abort and completion stop that timer. A loss closes the conversation and shows a warning. A stale host update with an offline connection cannot remount the pet. A fresh online session starts empty. Normal connection events and host updates still apply while idle. A short outage between samples can go unnoticed if the host sends no signal.

Under [D14](decisions.md), use the bubble for the pet and the stock button as the native reference and fallback. The tested bubble controls its own cancellation and focus. The built-in dialog and host history remain outside Taplin. The [trial notes](lab.md#assistant-comparison) describe the allowed input and pipeline checks.

[D15](decisions.md) adds optional full text input. The first resolved pipeline ID belongs to the open dialog. New chat clears the messages, draft and follow-up ID while retaining that selection. Changing the configured conversation mode destroys the dialog. Each successful turn can supply a replacement conversation ID and an explicit request for clarification. A missing or invalid ID, no match, failure or interruption drops context. The client displays only completed plain text replies. It ignores progress text, late results and host error details.

### Slice 4.7 · assistant picker

Under [D16](decisions.md) the [picker](lab.md#assistant-picker) reads the pipeline list through the existing signed-in connection when opened. This lookup has a five-second deadline and contains no draft. Filter invalid names, duplicate or reserved IDs and missing or unsupported agent identifiers. The preferred pipeline is a suggestion only. Other agents require a positive choice. Never infer their hosting location from a name.

Open the empty bubble for a [saved default](privacy.md#assistant-defaults) while checking the fresh list. The stored engine can determine the space for a standard privacy notice. Keep the identity, any paused content and the message field unavailable until the list confirms the choice. Restore the draft before focusing the field. Show the selector for a first choice, an explicit change or a failed check.

Restore a default only from a fresh matching entry. Keep each chat on one pipeline. Change opens the picker without transferring the transcript or draft. Committing a new selection discards both and drops the follow-up ID. Before each Send, resolve the list again and compare the pipeline ID, name, engine, active account and current default. An unavailable selection blocks delivery. The native shortcut and pet preferences remain independent.

### Returning to full chat

[D57](decisions.md) separates putting away the bubble from ending the chat. The [controller](../src/conversation.js) hands bounded plain text to the [adapter](../src/assist.js) when the user taps the companion, the pathname changes or the tab becomes hidden. Close, Escape and New chat discard it. A pagehide event clears the in-memory records even if the browser caches the page. A visible, verified new opening can rearm pauses after a missed pageshow.

Only the current tab can hold these snapshots. Keep a disconnect guard and a five-minute timer for each paused view. Check both wall time and elapsed time after the fresh assistant lookup so a suspended timer cannot authorise stale content. Bind restoration to the account, role, connection object, surface, placement, policy and exact pipeline, engine and display name. Recheck the resident filter and saved default. Without a picker, resolve the built-in target on opening too, so even the first draft belongs to a known assistant. Do not transfer a temporary choice or reuse an old consent object. Abort the lookup after five seconds even if the host request never settles.

Recreate messages as plain text only on an explicit tap. A paused request loses its follow-up ID and subscription and returns with an uncertain outcome warning. A late callback cannot complete the new turn. Sending always requires a separate action and the usual fresh checks. See [retention limits](privacy.md#paused-chats).

### Slices 4.8–4.10 · interaction and permission boundaries

Use the visual viewport for the keyboard. Let a short dialog compact its spacing and keep its focused control visible within the picker, feed and panel without moving the dashboard. Preserve a draft when the same launcher resizes. An ordinary update inside a native layout keeps the preview. A replacement layout invalidates its input listeners. End that binding, discard unsaved state and discover the active renderer afresh. Recheck the nearest session and edit authority on the layout’s ancestor path before accepting a scoped operation.

Keep the pet on the text bubble under D14. Use the independent native shortcut for recovery. Direct handoff still lacks verified dismissal and focus restoration. Browser Mod remains optional. Recognise an explicit `unauthorized` code during assistant discovery, subscription and a failed run. Never infer a refusal from text. End the affected turn, drop its follow-up ID and require a new explicit Send. A refusal does not select a fallback or grant access to another agent.

## One module, explicit activation

On a configured route, the exact query `?external_auth=1` with a Companion sign-in bridge counts as a normal visit. Taplin checks for the interface without calling it, reading credentials or rewriting the address. The bridge cannot establish identity or grant a trial. Only an explicit trial flag can activate a link-only rule. Keep the live session, view, account and edit checks on every use. Any additional parameter, duplicate or fragment still blocks the overlay.

A resource can be loaded on every dashboard. Loading the trial module registers the view and launcher once under their current names and [legacy aliases](migration.md#upgrading-from-tapling). If the legacy view already exists, the new module leaves overlay ownership with it until reload. The plain manual registration creates no visible UI, sends no requests and reads no account data. The managed launcher checks the signed-in session, resources and dashboard metadata even on an unassigned tab. The [link trial](lab.md#native-overlay-trial) also requires a matching page link. [Configured floating views](lab.md#floating-on-normal-visits) can instead opt into normal visits. These check the dashboard URL path, view index and configured view path against the foreground renderer. Navigation replaces the binding and dismisses the bubble. Eligible full chats can [resume](#returning-to-full-chat). The optional sidebar icon uses the host’s custom icon registry. A one-time check can refresh Taplin’s own unresolved sidebar icon after a late module load. Each configured view supplies its own launcher. The first eligible launcher holds the active slot until it releases it. Hiding the pet in a custom view keeps that slot for its Show button so a cached duplicate cannot start travelling. Leaving the view releases the slot. Waiting views recheck eligibility on release. A standalone card and editor share the view lifecycle in [5.2a](setup.md).

The [overlay](../src/overlay.js) follows a browser hit through open shadow roots to a native layout and its view ancestors. If a tall toolbar obscures the first point, it tries one lower point. It relies on version-specific host elements and properties. On an opted-in page it checks the connection, account rule, route, edit state and surface every 200 ms and before sensitive operations. A fixed layer tracks the horizontal view bounds. It measures the active Lovelace header’s bottom edge in viewport coordinates because a phone inset can sit outside the reported toolbar height. A resize observer follows the header border box. The periodic check handles replacement, and detaching releases the observer. A hidden or absent toolbar contributes no extra height. The overlay takes the largest applicable inset from the visual viewport, view, measured toolbar and safe areas. The launcher shares the upper row with the paw and bends around its hit area. The paw checks a limited number of nearby points for small interactive controls in open shadow roots. It tries another position on the chosen side when there is room. Closed roots, inaccessible styling and custom non-semantic controls can prevent detection. A [saved paw](privacy.md#paw-location) overrides the automatic suggestion. Its relative position follows the usable area after resize. The pet can travel on all sides of an interior paw. A trip that reaches it ends at the approach edge. Opening a dialog has a separate lifecycle so a keyboard reducing the available height does not discard a draft. Outside move mode, only the paw, launcher and active dialogs receive pointer input. Move mode pauses trips and places a temporary touch shield over the view until Save, Cancel or interruption. The normal view keeps its own grid, scroll and controls. If the renderer is missing for 15 seconds, the visible opted-in page checks again every two seconds. Hiding the page suspends that timer. A matching renderer restores normal checks. If the dashboard keeps its renderer but removes the floating layer, discard the old binding and verify route, edit status and session again before recreating it. No history patch or card enumeration is needed.

If a mobile browser stops at a shadow host, use only the frontmost result at the same point. At a native view boundary, accept a single direct Sections, Masonry or Panel renderer or a single slot with one such assignment. The renderer must contain the sampled point. Reject multiple assignments even when the browser reports a card inside the slot directly. Never search behind a covering panel.

The [regular build](../scripts/build.py) uses the same launcher for native Panel, Sections and Masonry. The single-card Panel renderer and active tab must still agree on type, index and exact path. Reject embedded Taplin cards and check the active account before mounting. The overlay supplies no control footprint scanner to the launcher. Only the paw uses nearby control geometry for placement. Its own space and the viewport remain bounds for the pet.

A dashboard scroll parks the pet at its rendered position. Interrupted automatic Panel trips also park there on focus changes, Escape and catches. A deliberately cancelled drag returns to the catch point. The saved anchor only changes on deliberate movement or reset. The current launcher includes these changes. Build directly from source and [verify the package](distribution.md#offline-package-check).

For permanent opt-ins, the app can restore an address silently, even minutes after startup. While waiting for a match, compare only the address every 1.5 seconds on a configured dashboard and every three seconds elsewhere. Suspend retries while hidden. An active overlay uses its own single timer. Discard its controller immediately on route loss, including during a hidden resize.

On a visible return, focus, navigation, connection and resume events recheck the current view and restart its timer even when the URL is unchanged. The app can start hidden or omit a foreground event. When a permanent route controller, address check or visibility listener sees a hidden document, it waits for a rendering frame. If frames continue in the background, a single retry checks visibility again after a second. It does no dashboard discovery while hidden. A visible frame resumes discovery without a tap or dashboard visit. Keep a suspended layer out of sight until the session passes its checks. A page entering the back-forward cache releases the binding and checks again when rendering resumes. A page being discarded releases its binding. A foreground event or first touch can resume sooner and cancels the pending check. Revalidate the exact opt-in, live session and renderer before restoring either control. Keep the existing selection when the launcher is still attached. An intentionally hidden pet stays hidden. If a host read throws during discovery, drop the binding and retry after two seconds. Alternate hit-test columns after misses to allow for partial covers. A missing module or a persistent nonmatching address cannot recover this way.

For a [resident](lab.md#resident-access), the configured account and canonical route must match. The view, dashboard root and panel must agree on any populated session. Replacing the account or connection drops the old binding before creating another one. The helper and browser both compute SHA-256 over the ASCII string `tapling:v1:` followed by the exact path, a colon and the lowercase user ID. Local HTTP browsers can lack SubtleCrypto.

For permanent floating assignments, a shortcut can leave `lovelace.current_view` pointing to the previous tab. Accept that mismatch only with a valid previous index, one active native renderer under the same dashboard root, and confirmation from both the root's `_curView` and its `route.path`. These are version-sensitive host details. If either contradicts the current tab, suspend the overlay even when the cached index agrees. When the cached index is missing, require one native view and a matching dashboard, tab and path. Keep these checks synchronous during Send and preference changes. Trial links never override an index mismatch.

The [D46](decisions.md) filter applies to the same fresh list during opening, default restoration and each Send. An exact resident entry contains one to sixteen distinct SHA-256 digests separated by dots after `:only-`. Each digest covers the UTF-8 prefix `tapling:assistant:v1:` followed by compact JSON `[id,engine,name]` with literal Unicode. Use the same record as a saved default. A malformed list disables resident matching. Administrator overlays admit all eligible entries. The dedicated custom view still uses its own `assistant_picker`.

In full chat Enter and the mobile Send action submit once. Shift+Enter inserts a newline. When a phone keyboard reports an ambiguous Enter after dictation, wait for the line-break action. If the action cannot be cancelled, check that the exact announced edit happened before restoring and submitting the original draft. Ignore ordinary edits and replacements. A short guard after composition spans key release so accepting a candidate cannot submit a trailing paragraph. The keyboard and button use the same submission checks. The trial still requires the button.

A single dismissible portrait moves between the outer edge of the bubble and its header. Keep the outer portrait outside the scrolling content. Choose the pet-facing edge using the full layout. Keep that edge steady while the bubble fits. As the keyboard rises, constrain the bubble to the visible rectangle and reserve the portrait height in the touch header. This avoids a detour through the centre when the pet moves into the header. Use the visual viewport’s height and pan together, bounded by the layout height observed at this width. The window may already report the smaller height. Recheck when the keyboard animation settles and discard the previous height on width changes. On touch layouts with both dimensions at least 700 CSS pixels, allow a 520 by 580 pixel bubble and default to 115% pet size. The travel field, collision handling and paw placement use the fitted pet size.

On tablets, keep the chat within the space shared by successive keyboard reports. Keep touch spacing independent of intermediate keyboard heights. Shrink the shared area as needed, allow for the actual controls and recover space when the unpanned lower edge advances by more than four CSS pixels. Release the pan as the keyboard closes. Start fresh when the width changes. While chat owns the viewport, leave the floating layer behind it in place. Continue checking the dashboard, account and session on every refresh. Never scroll the host to position a draft.

A new full chat opens with an empty composer, expands on Send and contracts on New chat. A completed built-in `no_intent_match` or `no_valid_targets` without progress, successful actions or failed actions adds a local tip, clears context and never retries. Other errors retain the interruption path.

For [phone placement](decisions.md), intersect the visible area with the layout edges and use the larger of the operating system and Companion insets. A negative scroll offset must never raise the header above the safe top. Keep scrolling inside the dialog. Pin the header when the remaining height can still accommodate a focused control. At extreme zoom or very short heights the panel must still scroll to reach each control.

First test whether a positioned surface inside a supported card remains usable under dashboard transforms, clipping, scrolling and keyboard overlays. Measure the card's layout footprint. If it fails, document the failure before considering an alternative mount. Avoid patching the host header, scanning private shadow roots or patching history. Keep layout changes reversible.

| Proposed area | Responsibility |
| --- | --- |
| `src/taplin` | Registration, config validation, visible-instance ownership, mount and teardown |
| `src/launcher/` | Coordinates, safe areas, pointer and keyboard gestures, focus |
| `src/pets/` | File validation, decoded image lifetime, motion policy, sprite playback |
| `src/assist/` | Separate native and optional text adapters, run identity, errors and cancellation |
| `src/ui/` | Editor, translated labels and optional conversation view |
| `tests/` and `fixtures/` | Independent examples, fake host and transport, lifecycle regression cases |
| `build/taplin.js` | Standalone module built from the [runtime sources](development.md#build-and-inspect). |
| `dist/` | [Artwork inputs](distribution.md#branch-installation) for the release ZIP. The managed launcher ships only inside the ZIP. |

These are planned divisions of responsibility. The [offline build](development.md) uses no package dependencies. Pin future dependencies, commit the lockfile and document supported versions. Never load third-party scripts at runtime.

## A. Native Assist handoff

Use a standard dashboard action as the reference control in a test view. The following is **reference action configuration**, not a working Taplin card.

```yaml
tap_action:
  action: assist
  pipeline_id: preferred
  start_listening: false
```

The dashboard's [Assist action](https://www.home-assistant.io/dashboards/actions/) can ask for text entry. [Home Assistant's own instructions](https://www.home-assistant.io/voice_control/start_assist_from_dashboard/) cover assistant selection. Test a supported route for the custom element and compare the web dialog with the Companion app handoff. A native app can own the display. Give up local focus and do not inspect a native transcript. Do not silently switch a specifically requested assistant if unavailable.

## B. Anchored bubble

If Taplin owns text entry, use Home Assistant's signed-in connection and the [Assist pipeline contract](https://contributors.home-assistant.io/core/internals/assist-pipelines/). For a typed run the candidate is `assist_pipeline/run` with both stages set to `intent`, `input.text` supplied only after Send, and the selected pipeline or the deliberate preferred default. Never confuse an agent ID with a pipeline ID.

- Bind each run to a mount, a session, an assistant and a request generation. Subscribe once. Only the current generation may render output. Use a conversation ID for follow-ups only within that session.
- Freeze duplicate sends. Render response text safely, preserve intended line breaks and handle empty output, errors, disconnect, timeout and out-of-order completion. End progress on terminal events. Separate a reply from confirmed device state.
- Dismissal detaches the view and discards identifiers. Disconnection or dismissal may leave server work in flight. Never retry an uncertain action automatically. Clearly direct users to check state first.
- Require a clean session on identity or pipeline change. Avoid background replay after reconnection. No direct vendor keys or second authentication flow.

## Optional Browser Mod experiment

[Overlay icons](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/configuration-panel.md#overlay-icon) accept placement and an action. They do not establish animated sprite support. [Adaptive dialogs](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/popups.md#adaptive-dialog) can host a card. Test keyboard, stacking, closing, loss of the integration and native fallback.

Use a current-browser [browser call](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/services.md#calling-services---server-call-vs-browser-call) only. A targetless server call can reach every registered browser. Run a two-client isolation test before claiming local-only behaviour. No code injection, registration requirement for core behaviour or global overrides.

[Official custom-card guidance](https://contributors.home-assistant.io/frontend/custom-ui/card/) is the reference for registration and the editor. Recheck upstream behaviour at the targeted version.

## Visual configuration

The [wizard](../src/setup.js) is available to an administrator on a dedicated view or standalone card. A trusted click opens setup. Read metadata over the current Home Assistant session only. Read the selected dashboard to derive native tabs. On **Choose an account**, show non-system accounts and their roles. Disable ambiguous names, inconsistent roles, inactive logins and accounts outside the selected tab or dashboard. Read current pipelines for a standard account. The group rule uses `float`, personal administrator rules use `admin_pet` and standard accounts use `resident`. Match the current signed-in role first, then the view-specific account label. Only administrators fall back to the group rule. A personal rule alone cannot enable a trial link. Never carry a resident’s assistant filter into an administrator session or use administrator settings for a resident. The [rule builder](../src/setup-rules.js) preserves unrelated query fields, validates the complete resulting policy and checks that only the reviewed rule changed. The optional `look` list stores an exact route, administrator group or existing resident tag, movement and size. It cannot grant a view. Omitted settings keep the existing Wander and device defaults.

After confirmation, check the signed-in session, role, active view, selected metadata and exact single local module registration again. Update only its URL with the same ID and module type. Verify by reading it back. Do not retry uncertain writes. Undo checks the expected post-change state. Home Assistant offers separate reads and updates here, so another writer can still race the final check. Reload to start the new module. Keep a separate, independent recovery route.

The [standalone card](../src/card.js) registers `custom:taplin-card`, emits `config-changed` from its editor and exposes grid sizing to the host. Its live launcher requires a matching native parent view, account, edit state and path. The standalone card keeps its separate per-view preference scope. Both layouts use the same eligible pipeline list, exact assistant filter, consent and Send checks. Administrators get the full eligible list. Cards default to built-in Assist for residents. A card can store exact resident choices in `resident_assistants`, keyed by a digest of canonical dashboard, tab and user ID. The value is `only-` followed by one to sixteen distinct assistant fingerprints separated by dots. Invalid rules pause the card. The [card editor](../src/card.js) emits a draft only. Home Assistant owns saving it. A floating assignment is independent. Explicitly restricted custom views and trial pipelines keep their own policy. It pauses on detach and during editing. The dedicated Card view remains available.

## Custom repository packaging

The [private custom module](distribution.md#custom-repository-candidate) uses the same manifest data, registration, assistant policy, importer, view setup and browser keys as the manual kit. The builder substitutes an embedded artwork reader at packaging time. The page receives the 11 sheets and seven thumbnails with the module. Individual sheets decode on demand. The ordinary manual asset loader and static file checks remain available separately.

## Installation and first use

The [welcome page](../src/welcome.js) belongs to the active, empty dedicated Floating view. Cards, badges, native overlays and edit mode take precedence. Start setup uses the same trusted action and role checks as the settings dialog. Keep the real launcher and transparent paw interactive. Recalculate the saved paw exclusion rectangle when entering or leaving the guide. The cue moves twice or stays static under reduced motion. Dismissal belongs to this visit.

The [kit builder](../scripts/private_candidate.py) renders the offline guide from the verified static assets, the master logo and the exact dashboard example. It stays outside the module and public static directory. The running [guide](../src/quick-start.js) opens on demand and follows the current settings dialog’s lifetime. An administrator on a dedicated view or standalone card can request a read-only check. It recognises a changed resource location to suggest reloading. The setup editor still requires the current module path. An interrupted check cannot update a later one. This checks listing and asset integrity only. Assistant execution, opening a different view and adoption remain separate actions.

## One visitor per account

[VisitingFriend](../src/friends.js) reads the small visitor record in the adoption transaction. Only participating views read the animation record. The browser commits both records together. A new invitation replaces the visitor generation and starts on the current view. Joining or leaving a view preserves the other views in the same generation. A regular adoption and the end of that view's visit commit together. The visitor slot does not alter Assist policy, movement, placement or dashboard configuration. An origin-local signal carries only a change hint. Other mounted views read their own records on a change or return, deferring while a picker is open. Browsers without BroadcastChannel check again when the view returns.

### Restoring artwork

On entry, [preferences](../src/preferences.js) check for an existing store without creating one. Database enumeration has a 2.5 second limit. Each read transaction has a three second limit. The visitor header selects one full record in the same transaction. With a healthy guest, the regular pet stays on disk. The [picker](../src/pet-picker.js) reads the underlying record on first open for its generation token, without making another canvas. Replacement checks the previous adoption token, visitor token and view membership in the write transaction.

An aborted guest transaction gets one retry. A rejected decode goes straight to recovery. Recovery rereads the header and bypasses only the failed generation, so a concurrent replacement can still win. A readable header permits **End visit** even if the artwork cannot load. A failed read never deletes a record. Change notifications remain queued during a check. Recovery after an explicit return also runs on the writing tab.

A write can pass the point where IndexedDB accepts cancellation. Wait for its final event. If the picker closed, reread the current choice on the active view and prevent the delayed callback from overwriting newer state. A confirmed visitor change can still notify other tabs. This uses the existing database, keys, record versions and origin boundary.

## Seasonal visitor

[The invitation](../src/season.js) uses the browser’s local month and day when presenting the menu or opening the door. December and the first five days of January share the December year. The hint itself has no hit target. A press on the pet captures the visible hint before it disappears. Only a valid activation can open the explanation. The launcher discards the action on cancellation or movement. The view closes the explanation before handing focus to the door in settings. An administrator can replay the hint on a dedicated view or card. Replay belongs to the mounted invitation and does not reset the normal reminder. The settings entry and the **Special guest** shortcut both enter the visitor preview directly, without creating the catalogue. **Manage visit** remains independent of the season. Only the published seasonal catalogue entry gets this preview and gift sequence. A local file with the same name cannot select the seasonal package. Calendar changes do not remove saved visitors.

## Managed setup candidate

The [5.2g design](settings-recovery.md) uses a versioned settings document independent of either installer. The normal manual build remains unchanged. The candidate reuses the exact assignment and assistant parsers, converts settings to an in-memory editor address and saves only the dedicated document. A stored rule is a display choice on an already rendered view. Home Assistant remains responsible for authorisation. An old module address can supply a proposed migration only after explicit administrator review.

### Returning from a system file picker

A managed overlay can become hidden while the operating system is choosing files. Suspend the view, discard obsolete permission reads and wait for current settings on return. Process a deferred selection only on the same authorised view and account. A changed policy or account invalidates the pending action. Storage reads also recheck the active session between visitor metadata and artwork. Dedicated views compare the current assistant settings again before sending.

## Optional sidebar manager

The Marketplace build adds [sidebar controls](../src/managed/sidebar.js) to the administrator card editor. Opening the editor or downloading the package never creates a dashboard. The existing admin session, one verified module and a running host are required. A reviewed action creates a hidden storage dashboard at `taplin-manager`, writes one empty floating welcome view, then publishes its sidebar entry. It uses the speech paw and the existing setup wizard. The wizard saves assignments separately.

Each stage checks the connection, session, registration and host state. Subsequent writes require a matching dashboard and a full read-back of the preceding stage. A public random marker starts in the hidden title, then remains in the document with the dashboard ID. An uncertain response requires another inspection. The host offers no cross-request transaction. Avoid simultaneous setup and native edits. A separate confirmation can delete only a recognised manager. A resident opening the URL cannot use the manager. See [recovery](sidebar.md#resume-setup).
