# Product and interaction

Taplin should be easy to reach on a busy dashboard and quiet when nobody needs it. An ordinary tap reaches a text entry point. A pet displaying a notification answers that first. A good second session needs no instructions.

Offer [both placements](configuration.md#compare-placements) under [D12](decisions.md). A finger or mouse pointer can push, pull or flick the floating pet. It can coast and bounce off the edges. While resting, a pet with gaze poses can follow a nearby pointer or [optional device tilt](usage.md#look-this-way). The card scrolls with the controls. Either opens the chosen text route.

The empty dedicated Floating page introduces the paw, the live pet and dashboard setup. **Hide guide** restores full travel for this visit. **Show guide** brings the instructions back. An administrator can set a starting pet for a specific login without changing every administrator’s default. A person’s saved choice remains their own.

## Three use cases

- **Phone.** Ask “Which windows are open?” while holding the phone in one hand. The input and close control stay above the keyboard. Closing restores access to the current view.
- **Wall tablet.** Move a pet away from a control, ask a question, dismiss the answer and leave no transcript visible. A different person walking up to the tablet still uses the tablet's signed-in account.
- **Desktop.** Reach the launcher by Tab and activate with Enter or Space. Move it with an equivalent keyboard command. Escape dismisses the Taplin bubble and returns focus.

## Interaction rules to prove

| Event | Expected behaviour |
| --- | --- |
| Initial mount | Render one quiet companion on an enabled view. Reserve no full-screen pointer layer. |
| Tap or keyboard activation during a visible knock | Give a playful clue, keeping the guest a surprise. **Open paw** closes the clue and opens settings at **Open the door**. Escape or **Close** returns to the pet. Keep paused chat private. |
| Ordinary tap or keyboard activation | Open text input once. While Taplin’s chat is open, tap its pet again to dismiss the bubble. With a saved assistant, full chat pauses for up to five minutes under [D21 and D57](decisions.md). **Use until close** discards the chat and draft when dismissed. Neither action sends a prompt or activates the microphone. |
| Movement | Separate drag from activation using measured movement and pointer cancellation. Clamp to safe edges after resize or rotation. Keep a reset option. |
| Native handoff | Yield presentation to the host. Do not claim listening, thinking or success without an observed event. |
| Custom chat | Identify the assistant, wait for explicit send, show progress while pending, handle long messages and multi-turn exchanges. |
| Returning to a chat | With a saved assistant on the same view, a pet tap within five minutes can recover the messages, draft and follow-up context. Keep content hidden until that tap and fresh account and assistant checks. × clears the chat. |
| Assistant selection | Show the agent and provider warning before confirmation. Keep the default for this Taplin across chats. Switching clears the draft and previous conversation. An unavailable default requires another choice. |
| Error or disconnect | Explain what failed without exposing diagnostics. Leave manual retry available only when safe. Uncertain command outcomes stay uncertain. |
| Close, navigation or sign-out | Clear transient content, stop animation and subscriptions as appropriate. Prevent stale callbacks from reopening the session. |
| Edit mode, screensaver, modal or hidden page | Avoid intercepting host controls or disclosing replies. Pause work when hidden. Document detection limits. |

Aim for a 48 CSS pixel activation area, visible focus, keyboard-equivalent movement, meaningful accessible names and polite status announcements. Honour reduced motion, text resizing, touch safe areas, dark and light themes, high contrast and right-to-left layouts. Never rely on motion or colour alone.

Under [D17](decisions.md), floating pets default to **Wander**. **Stay** keeps the pet animated in place. **Play** mixes Wander trips with automatic wall rebounds. Under [D20](decisions.md) both travelling modes explore the view and rest where they land. Each accepted tap gets a random greeting on opening or closing the chat. Timing only distinguishes a tap from a hold. Keep movement interruptible, respect keyboard focus and let the user stop future trips. Under [D22](decisions.md), the card stays in the layout and its portrait can travel within the card. Tap the light for settings. The floating layout uses a paw in the view header. See [floating movement](pets.md#floating-movement).

Optional character reactions may use idle, attentive, pending and response poses. A happy expression can acknowledge a reply. It cannot establish that a physical device actually changed state. Keep voice, proactive alerts and perching outside the initial experiment.
