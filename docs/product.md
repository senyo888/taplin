# Product and interaction

Floaty should be easy to reach on a busy dashboard and quiet when nobody needs it. A good first session takes one tap to reach a text entry point. A good second session needs no instructions.

## Three use cases

- **Phone.** Ask “Which windows are open?” while holding the phone in one hand. The input and close control stay above the keyboard. Closing restores access to the current view.
- **Wall tablet.** Move a pet away from a control, ask a question, dismiss the answer and leave no transcript visible. A different person walking up to the tablet still uses the tablet's signed-in account.
- **Desktop.** Reach the launcher by Tab and activate with Enter or Space. Move it with an equivalent keyboard command. Escape dismisses the Floaty bubble and returns focus.

## Interaction rules to prove

| Event | Expected behaviour |
| --- | --- |
| Initial mount | Render one quiet companion on an enabled view. Reserve no full-screen pointer layer. |
| Tap or keyboard activation | Request text input once. Do not send a prompt or activate the microphone. |
| Movement | Separate drag from activation using measured movement and pointer cancellation. Clamp to safe edges after resize or rotation. Keep a reset option. |
| Native handoff | Yield presentation to the host. Do not claim listening, thinking or success without an observed event. |
| Custom chat | Identify the assistant, wait for explicit send, show progress while pending, handle long messages and multi-turn exchanges. |
| Error or disconnect | Explain what failed without exposing diagnostics. Leave manual retry available only when safe. Uncertain command outcomes stay uncertain. |
| Close, navigation or sign-out | Clear transient content, stop animation and subscriptions as appropriate. Prevent stale callbacks from reopening the session. |
| Edit mode, screensaver, modal or hidden page | Avoid intercepting host controls or disclosing replies. Pause work when hidden. Document detection limits. |

Aim for a 48 CSS pixel activation area, visible focus, keyboard-equivalent movement, meaningful accessible names and polite status announcements. Honour reduced motion, text resizing, touch safe areas, dark and light themes, high contrast and right-to-left layouts. Never rely on motion or colour alone.

Optional character reactions may use idle, attentive, pending and response poses. A happy expression can acknowledge a reply. It cannot establish that a physical device actually changed state. Keep voice, proactive alerts, roaming behaviours and perching outside the initial experiment.
