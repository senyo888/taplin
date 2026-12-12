# Frontend and Assist contract

**Proposed architecture.** No runtime API or configuration schema is stable yet.

## One module, explicit activation

A resource can be loaded on every dashboard. Loading it should register the custom element and picker metadata once, with no visible UI, service call, pet fetch or account access. Start with a configured custom card on each enabled view. Define clear editor, preview and hidden-view behaviour. Reject conflicting instances or select one deterministically and explain the conflict.

First test whether a positioned surface inside a supported card remains usable under dashboard transforms, clipping, scrolling and keyboard overlays. Measure the card's layout footprint. If it fails, document the failure before considering an alternative mount. Avoid patching the host header, scanning private shadow roots or patching history. Keep layout changes reversible.

| Proposed area | Responsibility |
| --- | --- |
| `src/floaty` | Registration, config validation, visible-instance ownership, mount and teardown |
| `src/launcher/` | Coordinates, safe areas, pointer and keyboard gestures, focus |
| `src/pets/` | File validation, decoded image lifetime, motion policy, sprite playback |
| `src/assist/` | Separate native and optional text adapters, run identity, errors and cancellation |
| `src/ui/` | Editor, translated labels and optional conversation view |
| `tests/` and `fixtures/` | Independent examples, fake host and transport, lifecycle regression cases |
| `dist/floaty.js` | Proposed generated, bundled module. A build is still required. |

These are planned paths. Choose the language and build tools at implementation time. Pin dependencies, commit the lockfile, document supported versions and provide one reproducible local build. Never load third-party scripts at runtime.

## A. Native Assist handoff

Use a standard dashboard action as the reference control in a test view. The following is **reference action configuration**, not a working Floaty card.

```yaml
tap_action:
  action: assist
  pipeline_id: preferred
  start_listening: false
```

The dashboard's [Assist action](https://www.home-assistant.io/dashboards/actions/) can ask for text entry. [Home Assistant's own instructions](https://www.home-assistant.io/voice_control/start_assist_from_dashboard/) cover assistant selection. Test a supported route for the custom element and compare the web dialog with the Companion app handoff. A native app can own the display. Give up local focus and do not inspect a native transcript. Do not silently switch a specifically requested assistant if unavailable.

## B. Anchored bubble

If Floaty owns text entry, use Home Assistant's signed-in connection and the [Assist pipeline contract](https://contributors.home-assistant.io/core/internals/assist-pipelines/). For a typed run the candidate is `assist_pipeline/run` with both stages set to `intent`, `input.text` supplied only after Send, and the selected pipeline or the deliberate preferred default. Never confuse an agent ID with a pipeline ID.

- Bind each run to a mount, a session, an assistant and a request generation. Subscribe once. Only the current generation may render output. Use a conversation ID for follow-ups only within that session.
- Freeze duplicate sends. Render response text safely, preserve intended line breaks and handle empty output, errors, disconnect, timeout and out-of-order completion. End progress on terminal events. Separate a reply from confirmed device state.
- Dismissal detaches the view and discards identifiers. Disconnection or dismissal may leave server work in flight. Never retry an uncertain action automatically. Clearly direct users to check state first.
- Require a clean session on identity or pipeline change. Avoid background replay after reconnection. No direct vendor keys or second authentication flow.

## Optional Browser Mod experiment

[Overlay icons](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/configuration-panel.md#overlay-icon) accept placement and an action. They do not establish animated sprite support. [Adaptive dialogs](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/popups.md#adaptive-dialog) can host a card. Test keyboard, stacking, closing, loss of the integration and native fallback.

Use a current-browser [browser call](https://github.com/thomasloven/hass-browser_mod/blob/v3.5.0/documentation/services.md#calling-services---server-call-vs-browser-call) only. A targetless server call can reach every registered browser. Run a two-client isolation test before claiming local-only behaviour. No code injection, registration requirement for core behaviour or global overrides.

[Official custom-card guidance](https://contributors.home-assistant.io/frontend/custom-ui/card/) is the reference for registration and the editor. Recheck upstream behaviour at the targeted version.
