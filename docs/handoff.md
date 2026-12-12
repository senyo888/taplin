# Floaty project handoff

**Starting point · 12 December 2026 · Foundation only**

The first engineering question is simple. Can a person tap a small, movable companion on a Home Assistant dashboard, type a question to their chosen Assist assistant and return to exactly where they were?

There is no deployed implementation in this baseline. Prior design exploration used local sample replies and pet previews. It demonstrated a possible interaction. It did not establish that Home Assistant, the Companion apps or either store will support a particular build.

## What to carry forward

- The name is **Floaty**. The pet opens Assist. Its appearance is independent of the assistant, account and permissions.
- Design for a wall tablet, phone and desktop. A tablet can be shared by several people under one signed-in account. Never infer who is present.
- Importing a compatible two-file Codex pet is a product goal. No account linking, desktop synchronisation or bundled third-party artwork is assumed.
- Compare the built-in Assist dialog and a small anchored bubble. Browser Mod is an optional experiment. See [open decisions](decisions.md) before committing to any of these.
- Keep the GitHub repository private. A single frontend plugin is the proposed route to [both distribution clients](distribution.md).

## First work order

Begin here when local engineering is authorised. Work only in Floaty. Assign one implementation owner and identify the base revision. Read [the source map](README.md) and the local supplement if present.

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
