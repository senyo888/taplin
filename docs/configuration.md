# Offline fixture configuration

For the isolated Home Assistant trial use [the custom view YAML](lab.md#placement-and-recovery). This page describes the lower-level interface exercised by [the fixture](../fixtures/host.js). Loading the module registers `taplin-launcher` and `taplin-view` once. It creates no UI by itself.

Place one element beside a scrolling region inside a positioned, clipped view. Supply an explicit state and a stable adapter object. The following illustrates the fixture call.

```js
launcher.configure({
  enabled: true, active: true,
  editing: false, preview: false, blocked: false
}, fakeAssist);
```

- All five flags are required booleans. `enabled` is the view opt-in. `active` identifies the foreground view. Use `editing` for layout editing, `preview` for a picker and `blocked` for a host lock or blocking surface. Missing or invalid flags or an invalid adapter leave the launcher inactive.
- The host must reconfigure on every relevant change and deactivate the old view before enabling its successor. First eligible connection wins. Additional instances stay inert until the host reconfigures them after the owner leaves. The trial view listens for that release and updates the next eligible instance automatically. Detach clears opt-in. Reconfigure after attaching again.
- The standalone floating target starts at 72 × 72 CSS pixels plus 12 pixels or the safe-area inset on each side. The dashboard [size control](usage.md#put-the-pet-where-you-want-it) adjusts the target and artwork together. An oversized target scales down to fit. If even the minimum space is unavailable, the launcher hides. The starting position is 32 pixels in from the right (left in RTL) and 48 pixels above the bottom of that safe area. Each offset is capped at half the space available for movement. Use `resetPosition()` to return it. Temporary placement resets on unmount.

## Dashboard setup

The fixture supports two steps for a dashboard binding. First, place the launcher in a connected HTML container supplied by the host. Inside a shadow root use a wrapper such as a `div`. Direct attachment to the root is unsupported. Then pass configuration and session state separately.

```js
launcher.placeIn(cardSlot);
launcher.setConfig({
  type: 'custom:taplin-launcher',
  placement: 'card',
  pipeline_id: 'preferred'
});
launcher.updateDashboard(state, fakeAssist);
```

Use `card` or `floating` explicitly. Omitting `pipeline_id` uses `preferred`. An explicit identifier must be nonblank, trimmed, at most 128 characters and free of control and formatting characters. Additional keys are rejected. The adapter must match the selected pipeline. Configuration alone is inert. Reapply configuration after moving the element and send fresh state on view or session changes. The lower-level `configure` method remains for hosts that already own validation.

## Resource recovery

On Home, open the footer menu and change **Simulate dashboard resource** to **Removed** or **Out of date**. Choose **Apply**. Room controls and the header **Assist** button remain available. Select **Restore Taplin** to create a fresh launcher or use **Setup → Simulate dashboard resource → Loaded → Apply**. The demo keeps the selected layout and assistant. Temporary imports clear. Remembered pets and floating positions return for the same scope. Opening a new chat never repeats the interrupted turn.

These options remove and recreate the element in a running preview. They cannot replace a registered browser class. If the actual resource is missing or incompatible, rebuild and reopen the preview. No dashboard installation is changed.

## Compare placements

In the footer, choose **Bubble** or **Native**, then **Placement → Dashboard card → Apply**. The entire card is one button. Tap it or use Enter or Space. Scroll down and select **Find** to bring the card into view and focus it without opening Assist. The card leaves other controls uncovered. To move the pet freely again, select **Floating pet** in the same menu.

The preview starts in floating mode on each reload. Switching placement keeps the current pet on the same sample account and dashboard. A saved floating position returns when switching back. An unsaved position resets to the starting corner. **Hide**, **Edit** and **Garden** remove the launcher in either placement.

In a synthetic host, use `placement: 'card'` inside an ordinary block in the scrolling content. Omit `placement` or use `'floating'` beside the scroller. An unknown placement leaves the launcher inactive. The following example uses an existing launcher, an eligible state and a container supplied by the fixture.

```js
launcher.placeIn(cardSlot);
launcher.configure({ ...state, placement: 'card' }, fakeAssist);
launcher.focusCard(); // Only after an explicit request to find the card.
```

Moving to another connected HTML container in the same document ends the previous session with Assist. Always configure the new location with current state and adapter. Sign-out still requires a null adapter. These controls belong to the offline demo. Use the separate [card setup guide](setup.md#put-a-pet-inside-a-card) for Home Assistant.

## Change the pet

On **Home**, select **Pet → Try sample**. Use **Preview motion** to see Ember’s reactions and **Pace** to adjust [playback speed](pets.md#motion-and-pace). Choose **Use pet** to apply both the pet and its pace. Alternatively choose **Pet → Custom pet → Pick both files (local)** and select `pet.json` and `spritesheet.webp` together in `fixtures/ember/`. Keep automated tests self-contained with this synthetic pair. To try [Bubble or Sprout](pets.md#launch-companions), select that companion’s local pair instead.

Cancel or press Escape to keep the working pet. [Remember or forget](pets.md#remember-or-forget) explains the optional save and reset controls. **Use a link** opens download options. Stay with local files or the sample when testing offline.

The fixture calls `launcher.choosePet(sample)` from a separate control. Omit the optional function returning two synthetic File objects to hide **Try sample**. The method requires a mounted launcher. The fixture passes an optional `petScope` object in the state above. Use a fresh object per signed-in session and keep it stable across changes of assistant or view within the session. When omitted, the adapter object itself scopes the selection. The host must signal identity transitions and pass a null adapter at sign-out.

## Preference scope

To offer remembering, include both a stable session object and three stable, opaque IDs in the host state. Each ID must contain 1–80 ASCII letters, digits, hyphens or underscores. Never derive them from a pet or a conversation. Omitting either field or supplying an invalid key disables persistence.

```js
const petScope = {}; // Create once per session.
const preferences = { instance: 'offline-demo', account: 'standard', dashboard: 'house' };
launcher.configure({ ...state, petScope, preferences }, fakeAssist);
```

In the demo, choose **Bubble → Sample dashboard → Studio → Apply** to try a separate dashboard with the same sample layout. Switch back to **House** to see its saved choice. **Sample user** changes the account independently. The fixture starts as Standard on House after every reload. The browser can remember the adopted pet, position, movement, pace and saved assistant. See [assistant defaults](privacy.md#assistant-defaults) for how to clear that choice.

## Adapter choices

Provide one method per adapter. Keep the object immutable. Supply a new object on user, pipeline, mode or session change, and pass `null` on sign-out. Omit `pipeline` for `preferred` or supply an explicit nonblank identifier up to 128 characters. No automatic fallback occurs on unavailability.

- `openText({pipeline, startListening: false, signal})` hands presentation to the host. Resolve on dismissal and honour the abort signal when the view leaves. A rejected handoff shows a generic error dialog. The existing launcher-only adapter remains valid.
- `runText({pipeline, startStage, endStage, input, signal, conversationId})` enables the anchored bubble. Include a nonblank `label` up to 80 characters on this adapter. Both stages are `intent`. A submitted turn supplies `input.text`. Return a promise for `{text, conversationId?}`. Only a successful reply with a nonblank identifier of at most 256 characters supplies the next turn with an identifier. Otherwise the next request omits it.

These are local JavaScript interfaces. The [comparison](architecture.md) explains what still needs a host.

## Native handoff

Choose **Bubble → Text view → Native (mock)**, then select **Native handoff** and choose **Apply**. These scenarios apply to either placement. The separate **Assist** button at the top uses the same selected sample assistant. It always starts a new chat.

| Setting | Expected behaviour |
| --- | --- |
| Available | The pet opens the simulated dashboard dialog with an empty input. Close returns focus to the pet. |
| Dashboard button only | Taplin explains where to find Assist. Close the message and choose **Assist** yourself. |
| No confirmation | Wait 2.5 seconds for a warning, or press Escape to cancel. Check whether Assist opened before trying the dashboard button. |

Use **Available** to restore the normal handoff or return to **Bubble**. The **Assist off** and missing-assistant cases affect both entry points. A signed-out sample user cannot open a conversation. The demo does not authenticate accounts.

An offline host can call `customElements.get('taplin-launcher').nativeAdapter({ pipeline, dispatch })` and pass the result to `configure`. Omit `pipeline` for the preferred choice. Implement `dispatch(action, { signal, opened })` only if the host can honour the [handoff contract](architecture.md#slice-41--offline-native-handoff). Call `opened()` after showing the dialog, resolve the returned promise on dismissal and stop presentation work on abort. Call `launcher.cancelPending()` before opening another host dialog to withdraw pending launch and picker requests. Use the existing configuration flags for navigation and session changes.

## Choose an assistant

In the offline preview choose **Bubble → Text view → Bubble with assistant picker → Apply**. Open the pet or card. The assistant menu offers a simulated Home Assistant and Evening AI. Choose Evening AI to see the agent identifier and the privacy notice. Tick **Allow this agent for this Taplin**, then **Use as default**. Ask which lights are on and press **Send**. The demo uses sample responses for both agents.

Close and reopen the launcher. Expect an empty chat with the same assistant. **New chat** also keeps the default. **Change** opens the picker. **Back to chat** keeps your draft. Choosing a replacement or using **Forget default** clears the previous conversation. The separate header shortcut retains its own configured assistant.

Demo settings reset on reload. Re-enable the picker to check the saved default. Local file storage varies by browser. The [Home Assistant view](lab.md#assistant-picker) takes its picker setting from dashboard configuration. See [storage and shared displays](privacy.md#assistant-defaults).

## Try the preview

On **Home**, select **Float** in the header to preview a new route. Travelling pets rest where they land. In Stay the preview returns to the starting spot. **Stop** or Escape returns the pet to its starting point. Scrolling or resizing interrupts the trip. Tap the moving pet to open Assist, or drag it to choose a new position. The trip itself never changes your saved position or opens Assist.

Choose **Pet → Movement** and select **Use pet** to change [automatic trips](pets.md#floating-movement). The default is **Wander**. Choose **Stay** to prevent automatic trips, or **Play** for a mix of glides and wall rebounds. The offline dashboard offers **Float** only for a floating pet with reduced motion off. The card portrait moves within the available space in Wander and Play. Select Stay for a fixed portrait.

Follow [development](development.md) to build it. Use sample questions only. Tap the pet or focus it and press Enter or Space. Choose **Which lights are on?** and press **Send**. Then type “How bright is it?” and send again. Suggestions only fill the draft. In full chat Enter sends the message and Shift+Enter adds a line break. After a reply, choose **New chat** to clear the conversation and return to an empty input. Tap the visible pet again, press Escape or choose Close to clear the local conversation and return focus to the launcher. On cards and in compact views, tap the pet in the header. Closing stops waiting for a reply. A request already sent may still finish on the server.

Use the **Bubble** menu in the footer, choose **Native (mock)** and press **Apply**. Repeat the same questions. **Cancel** discards unapplied changes. The menu also selects a synthetic standard or administrator account, sign-out, the preferred or Evening assistant, a missing assistant and simulated response scenarios. The header shortcut opens its own simulated text session. Turn **Assist on** to **Assist off** to simulate an unavailable handoff.

The demo accepts up to 500 characters per question and 4,096 per reply. The view keeps the last 24 messages in memory. **Stop waiting** interrupts a pending turn. The demo times out after five seconds. Interruptions drop follow-up context and never retry. A real command could still finish after a client stops waiting. Check the result before trying again. The fixture cannot operate real devices or contact a provider.

In floating mode, drag the pet or use arrows for 24-pixel steps and Shift with arrows for four. Home or **Reset** returns it to the inset starting position. Pause briefly before lifting to place it precisely. Flick and release to coast. The card keeps its normal scrolling behaviour. Movement or Escape cancels a held Space press. A seven-pixel movement in one pointer press starts dragging. A pointer hold of 550 ms or longer suppresses activation. Try [tapping the pet](pets.md#tap-reactions) to see a new greeting as Assist opens or closes. Try dragging the pet onto the star in the room illustration. Tap **Hide** to reach the star, then **Show** to restore Taplin. **Edit** simulates mode changes only. **Garden** has no launcher. Return to **Home** to try again. All controls affect only this page.
