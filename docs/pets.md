# Pet compatibility contract

Use [two matching local files](#choose-a-local-pair) for a custom pet, or choose a pet from the built-in catalogue. The [offline demo](configuration.md#change-the-pet) has its own sample picker. See [development](development.md) to reproduce the checks.

## Launch companions

[Bubble and Sprout](../README.md#meet-the-launch-companions) each have a ChatGPT adoption page and a Codex Pets package. The two versions use different sprite sheets. Taplin uses the Codex Pets files for both and for [Ember, the fireside fox](#ember).

On a dashboard, stay signed in and connected to Home Assistant while importing. With both files on your device, you need no Codex account or external download. The offline demo works without Home Assistant.

1. If you need files, open **Pet and movement → More pets → Use a link**. Choose **Bubble**, **Sprout** or **Ember**, or paste a trusted HTTPS address into **Custom download link**. Check the destination before choosing **Open link**.
2. Your browser opens the site in a separate tab. Save `pet.json` and `spritesheet.webp` for the same pet. On a Codex Pets page, use the two file links below the desktop installer. If a file opens in your browser, use **Save link as**. Give each pet its own folder to preserve the filenames. Extract any archive yourself.
3. Return to **Local files**. Select both files, check the name and artwork and choose **Use for now** or **Adopt pet on this browser**. In the [offline preview](development.md), choose **Pick both files (local)** and then **Use pet**. If you already have the files, start here.

All ten version 2 packages at [Codex Pets revision 380d744](https://github.com/senyo888/codex-pets/tree/380d744678c65ffbbe3df140bcd5302f205f9b94/pets) passed local checks for 74 cells before and after reload in Chromium and WebKit at phone and tablet widths. Matching pixels cannot establish the intended direction of a drawing. The [Áureo artwork exception](https://github.com/senyo888/codex-pets/blob/380d744678c65ffbbe3df140bcd5302f205f9b94/docs/VALIDATION_EXCEPTIONS.md) identifies some left-facing looks that face right. The installer pages can change. The [local catalogue](lab.md#local-pet-catalogue) pins the 12 sheets, eight previews and both accepted versions of the manifest for pet 010. Later revisions, other formats and physical devices need separate checks.

The sky-blue house spirit is now **Bubble**. Existing installs use the stable package ID `floaty`. A saved copy with the original artwork displays the new name on load. The rename leaves assistant choices, movement and pace alone. Recognition uses the old display name, the six idle silhouettes and the colours of fully opaque pixels. Different artwork or colour conversion can leave an older name visible. Re-select Bubble from the catalogue to replace it if needed.

## Meet your pet

The picker shows a short personality heading under a recognised pet. Select **Meet your pet** or the book icon on smaller screens to read both paragraphs. **Back to picker** or Escape returns to the same selection and pace. Reading a story never confirms adoption or changes Assist.

Profiles by [Codex Pets](https://github.com/senyo888/codex-pets) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Taplin uses the new name Bubble in the first profile. The following links point to the original text revision. The artwork and manifest pins are separate.

- [Bubble · The quiet companion](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/floaty/README.md#personality)
- [Sprout · The shy little explorer](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/sprout/README.md#personality)
- [Ember · The enthusiastic optimist](https://github.com/senyo888/codex-pets/blob/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets/ember/README.md#personality)

Older adoptions have no catalogue ID. For display, Taplin matches the published name and a checksum of the transparency in the neutral pose. This also works for a matching local pair. A missing or altered pose may leave the profile unavailable. Another drawing with the same name and silhouette can match. This hint has no role in package verification or access control. The built-in drawing and unrelated custom pets keep their regular controls.

## Dashboard adoption

An active visitor takes priority on participating views. Otherwise Taplin looks for your saved pet first. If you have no saved pet, it checks for a dashboard default. Three dots let you open Assist while a slow load finishes. If there’s no pet to show or loading fails, the built-in drawing stays available. A failed read leaves the saved choice intact.

Open **Pet and movement** on the view that should own the pet. Under **More pets**, choose **Codex Pets** for the included catalogue of visiting friends, **Local files** to open your device’s file picker or **Use a link** for downloads and credits. Without the catalogue, look under **Custom pet** for the file and link options. Collapse it to return to your preview. A Taplin is the dashboard companion in Home Assistant. For a Codex desktop pet, use **Open in Codex** on the installer page. People without Taplin can ignore the dashboard option.

- With the [local catalogue](lab.md#local-pet-catalogue) enabled, tap **Bubble**, **Sprout** or **Ember** to preview it. Check the animation, switch pets and adjust the pace or movement. **Cancel** keeps all previous choices. **Use pet** saves the displayed pet in this browser and replaces any previous adoption for the same account, dashboard and view.
- For a custom pet, select **Local files** (or **Pick both files (local)** without the catalogue), check the preview, then **Adopt pet on this browser**. **Use for now** tries a pet temporarily. Reopen **Pet and movement** to adopt a temporary choice. Select **Save pace** to keep a new playback speed for an adopted pet.
- **Use built-in for now** temporarily shows the original drawing. **Remove saved pet** clears this view’s adoption and returns to the built-in drawing. To remove the previous pet while comparing previews, cancel and reopen the picker. Both preserve movement and assistant defaults. Position stays temporary.
- A saved pet returns after reloads, navigation and layout changes for the same view. A temporary replacement leaves any saved pet intact. If a save fails, check browser storage, reload and retry. For manual imports, finish any pending movement edit before permanent adoption. For catalogue pets, the picker can save movement and artwork together. If movement storage fails after the pet is saved, the picker tells you which change succeeded. Reopen to check the current mode. See [what is saved](privacy.md#dashboard-adoption).

## Choose a local pair

Select exactly two files from one pet. The order is immaterial. The preview reads them locally after selection. It never follows URLs from the files, opens archives, searches directories or synchronises with desktop pets. The original files remain unchanged. [Opening a download link](privacy.md#external-links) is a separate action.

| File | Checks in this prototype |
| --- | --- |
| `pet.json` | Nonempty UTF-8 JSON object up to 64 KiB. No duplicate keys, including nested and escaped spellings. Numeric `spriteVersionNumber` must equal 2. The literal `spritesheetPath` must equal `spritesheet.webp`. |
| `spritesheet.webp` | Nonempty static WebP up to 12 MiB, exactly 1536 × 2288 pixels. Eight columns by eleven rows of 192 × 208 cells. |

Use a string `displayName` of 1–64 Unicode code points after trimming. Names composed only of whitespace, default ignorable code points or braille blanks are rejected. Control characters, bidi controls, line separators and lone surrogates are rejected. The picker displays names as text. Descriptions, instructions, IDs and other fields grant no capabilities and have no effect.

```json
{
  "displayName": "Ember",
  "spriteVersionNumber": 2,
  "spritesheetPath": "spritesheet.webp"
}
```

[Input checks](../src/pet-files.js) enforce the file limits before reading, inspect the RIFF length, chunk boundaries, static image type, optional extended canvas and inner dimensions before decoding, then verify the browser bitmap dimensions. The decoder accepts a narrow subset of WebP containers. Each of the first six cells must have at least 32 pixels with alpha of 32 or higher and at least one fully transparent pixel. This rejects blank and fully opaque frames. Inspect the preview for legibility, alignment and motion. These checks cannot authenticate a pair, guarantee visual quality or certify an untrusted file as safe.

## Floating movement

Open **Pet** in the offline preview or [**Pet and movement**](lab.md#view-controls) in the custom view, choose **Movement** and select **Use pet**. This works with the built-in drawing and imported pets. **Cancel** discards a pending change. Arrow keys switch between the three options when the group has focus.

| Mode | What happens | First idle wait | Rest after landing |
| --- | --- | --- | --- |
| Stay | Animate in place. | No automatic trips | Until you move the pet |
| Wander (default) | Glide to a new spot and wave. | 10 seconds | Random, 15–120 seconds |
| Play | Mix a Wander glide with a run to a wall and a rebound. | 4 seconds | Random, 15–120 seconds |

Wander shuffles 15 routes, including a figure eight, a slalom, a spiral and sweeping turns. It draws every route once before reshuffling and avoids repeating the previous route at the boundary. It also shuffles nine landing regions and chooses a spot within each. On a narrow surface or after a manual move, it can adjust a landing to avoid stopping on top of its previous spot.

Play draws a pair of trips in random order. One follows a Wander route. On the other, the pet aims at a point along a wall, jumps as it turns, then coasts to a new spot. The landing and the chosen wall determine the angle. A rebound keeps 68% of the incoming speed at contact, just like a flick. A narrow card limits available angles. If opposite corners leave no wall to rebound from, the pet glides to its landing instead. Every trip ends with its own rest. Neither movement opens Assist.

Floating pets move freely across Panel, Sections and Masonry. Buttons and changes to cards underneath the pet do not move it, interrupt a flick or alter its size. A tap on the pet belongs to the pet. [Move it aside](setup.md#keep-controls-accessible) to use a covered button. The paw keeps its own space.

The next trip starts where the last one ended. Landings are temporary. A resize keeps the resting spot proportional to the view. Only a deliberate drag, keyboard move or reset changes the position saved by the offline preview. A fresh floating mount starts from the manually saved position or the inset starting position. A card starts in the centre.

A quick push and release sends the floating pet gliding for about 1–1.65 seconds, even in Stay. It slows down and reflects off the safe edges. Pause before letting go for a precise drop. Touch the moving pet to catch it and drag again. A tap still opens Assist. Reduced motion and keyboard moves stop immediately. The offline preview can save the deliberate release point. The glide endpoint is temporary.

A rest is a continuous idle interval. Hovering over the pet, keyboard focus on it, scrolling, resizing and dialogs can interrupt travel or restart that interval. Reduced motion keeps the pet still. **Pace** controls sprite playback independently. On a card the portrait travels inside its own bounds. The card stays in place and remains available for scrolling.

In the offline preview, **Float** starts a trip immediately. **Stop** or Escape cancels the trip and returns to the previous spot. Choose **Stay** to stop automatic trips. In Stay a manual preview comes back to its starting spot.

### Tap reactions

Tap the pet to open text Assist. Tap the visible pet again to [pause full chat](usage.md#pause-and-return) for five minutes. On a card or compact screen the pet moves into the chat header. The × button clears the local draft and conversation and returns focus to the launcher. Neither tap sends a message.

Each accepted tap draws a jump, a wave or a tilt with a wave. The pet uses each greeting once per shuffle and avoids an immediate repeat. Tap speed has no effect on the selection. Missing animation rows use a small movement of the artwork. Keyboard activation keeps the wave. Reduced motion keeps the pet still.

Holding for 550 ms or more, dragging at least seven pixels or cancelling a press prevents activation. If the pet moves to a different spot during a closing press, the chat stays open.

**Home Assistant trial.** Each floating Taplin remembers its mode on this browser for the current account, dashboard and view. Changing the artwork keeps the mode. Choose the configured starting mode and **Use pet** to clear an override. This is often **Wander**. If storage fails, **Use for now** applies the mode temporarily. To retry after storage recovers, reopen **Pet**, select the mode again and apply. See [movement defaults](privacy.md#movement-defaults).

**Offline demo.** The [remember setting](#remember-or-forget) includes movement. A previous record without a recognised mode starts in Wander. It retains the artwork, pace and position. Older builds ignore the mode and may drop it when saving. **Forget and reset** restores Wander.

## Motion and pace

The launcher and picker show the pet on a transparent background. The [floating pet](configuration.md#compare-placements) has a 72 × 72 CSS pixel button at 100%. Larger touch layouts start at 115%. Change **Pet size** at the bottom of settings or select **Auto** to restore the device default. A card fits the portrait inside its existing button. Keyboard focus shows a short underline beneath a floating pet or chat companion and an outline around the full card. Hovering and tapping leave the pet background transparent. Check the artwork on light and dark surfaces. Any background painted into the source pixels remains visible.

Use **Preview motion** to inspect any available animation or gaze direction. **Pace** changes the timing of this pet. Choose **Use pet** in the offline preview. In the dashboard, choose **Save pace** for an adopted pet or **Use for now** for a temporary change. The files carry no timing instructions. Normal uses a [6.6-second idle cycle](https://github.com/senyo888/codex-pets/blob/380d744678c65ffbbe3df140bcd5302f205f9b94/docs/CATALOG_CONTRACT.md#preview-playback-and-accessibility). Other rows use the [frame timings](../src/pet-files.js) from the launch companion previews. Calm lengthens each hold by 35% and Lively shortens it by 20%.

| Row, starting at zero | Poses | When you see it |
| --- | --- | --- |
| 0 | 6 idle and 1 optional neutral | Idle for up to five cycles, then rest. |
| 1–2 | 8 right, 8 left | Horizontal drag, arrow keys or a [Float trip](configuration.md#try-the-preview). |
| 3 | 4 wave | Greet a tap, dismiss Assist or finish a trip. |
| 4 | 5 jump | Random greeting, wall contact in Play mode or a nonempty reply in the bubble. This says nothing about device state. |
| 5 | 8 failed | Error, timeout or missing reply. Stopping a request returns to rest. |
| 6 | 6 waiting | A bubble request is still pending after the first thinking cycle. |
| 7 | 6 running | Initial thinking cycle or mostly vertical movement. |
| 8 | 6 review | Typing a question or choosing a suggestion. |
| 9–10 | 16 looks | Nearby mouse, hovering pen or optional [tilt gaze](lab.md#view-controls). Start at up and move clockwise in 22.5° steps. |

The [player](../src/motion.js) keeps the six idle frames mandatory. For each optional animation, the whole row must have usable cells. Neutral and each look are checked independently. Missing poses fall back to waiting where available for a pending request, otherwise idle or still artwork. With reduced motion the launcher stays at idle frame zero. The picker can display the first still of a selected pose. No motion indicates a microphone is active.

## Preview and recovery

**Cancel** or Escape discards the preview. A failed replacement leaves the working pet available. Hiding the launcher closes the picker. While using a file chooser or visiting a download page, the picker can hide and resume on return. A file selection delivered while hidden waits for the page to become visible. Leaving the page or changing sessions discards pending files. A pet change never selects an assistant.

Only one pair is decoded at a time. While decoding, later choices replace the pending pair. Cancelling invalidates the result even when the browser is still working. The full decoded bitmap is closed after inspection. The six idle frames take 958,464 bytes. All 74 RGBA poses together take 11,821,056 bytes per complete pet. A preview can temporarily coexist with the active pet. These figures exclude input buffers, the full decode, drawing surfaces, storage copies, browser allocations and compositor copies.

## Remember or forget

In the offline demo, reloading, switching dashboards or changing sample users clears a temporary selection. To save the current pet or a new preview, tick **Remember pet and position** and choose **Use pet**. Later changes and moves update that choice automatically. Reopen the same dashboard with the same account in this browser to restore it. Avoid saving on shared screens. See [what stays on the device](privacy.md#remembered-pets).

**Upgrading from 3.1.** Your existing saved pet still plays its idle frames. The previous preview kept only those six frames. To add reactions, select the original file pair again and choose **Use pet**. The existing save setting applies to the new artwork and pace. Reopening a saved pet alone leaves the old record unchanged.

| Control | Effect |
| --- | --- |
| **Reset** or Home with the floating pet focused | Return to the starting position. Keep the pet. |
| **Pet → Restore sprout** | Remove the imported artwork and return to the built-in drawing. Keep the position and remember setting. |
| **Pet → Forget and reset** | Remove this dashboard’s saved pet and position for this account, switch off remembering and restore the drawing at its starting position. |

If saving fails, try again or uncheck **Remember** to use a new import temporarily. If deletion fails, allow browser storage, reload the same dashboard and retry. Other tabs may still show their previous pet until reloaded.

## Provenance

The [community package reference](https://github.com/senyo888/codex-pets/blob/main/pets/bella/README.md) illustrates the intended geometry. No external package is required to build or run this fixture. User-supplied artwork stays with its user. Compatibility grants no redistribution rights.

Ember’s transparent WebP contains 74 poses of the fox rendered with a 3D rig. The offline fixture pairs that sheet with a minimal local manifest. The built-in vector drawing remains available independently of any adoption.

[Ember by Senyo](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember) is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The published v2 package shares the original WebP with the offline fixture. Its 223-byte manifest adds the ID and description. The catalogue embeds that exact published manifest. Playback crops the 192 × 208 frames for display and local storage. The supplied sheet stays unchanged. The licence applies to the published package. See [catalogue credits](lab.md#local-pet-catalogue) for all three pets.

| File | SHA-256 of original bytes |
| --- | --- |
| [Ember catalogue manifest](https://github.com/senyo888/codex-pets/blob/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember/pet.json) | `26f213c5ee68f797866c8ddf650581a07c17afb1f7a27fc3bef2b7aaf0df6b4b` |
| [Ember offline fixture manifest](../fixtures/ember/pet.json) | `84076ab46cc97b246c0365dc34a5f9018154a21c78754d37cf3830a9c08879bb` |
| [Ember sheet shared by both versions](../fixtures/ember/spritesheet.webp) | `8ce0e3d81524b6e461d321319ba51d6bcfa24696439ecc9e669906dca4d52a1e` |

## Visiting catalogue

[Invite a friend](usage.md#invite-a-friend) from a snapshot of [Codex Pets](https://github.com/senyo888/codex-pets/tree/7ec8850648ff506ac433c1e3d33bbe8d8a10fdc6/pets). Bella, AetherWing, AetherCore, AetherMite, Aetherbite, Calian and Scarlet are by Senyo. Áureo by @0MartinSmith0 is **Reviewed with limitations**. Some leftward looks face right. See [credits and licence](../THIRD_PARTY_NOTICES.md). A character named Bella has no effect on the assistant you use.

The manual kit loads local thumbnails near the visible part of the gallery as you scroll. Only selecting a pet loads its animation sheet. The single-file trial includes both. Taplin’s package builder checks the manifest, sheet and thumbnail against separate hashes. After installing, use [Quick start → Check installation](installation.md#check-your-installation) to verify the served images. An installer can accept an incomplete ZIP. Runtime previews use the same image checks as a manual import. Third-party files never set host configuration or supply a download address.

## Pocket Santa

[Pocket Santa by Senyo](https://github.com/senyo888/codex-pets/tree/ce401e3dd447569191a588c76644cba5ecec8600/pets/pocket-santa) is pet 012 from Codex Pets, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Taplin uses the unmodified published v2 pair, crops frames for playback and plays the gift in the jump row once on invitation. See [The last parcel](https://github.com/senyo888/codex-pets/blob/ce401e3dd447569191a588c76644cba5ecec8600/pets/pocket-santa/README.md#personality). The [invitation](usage.md#someone-at-the-door) uses the visitor slot and does not add another resident.

## Optional pet links

All three companions come with Taplin. These links open other sites. The ChatGPT shares and the Codex desktop installers are separate ways to enjoy these pets. For a dashboard, use the built-in picker. The historical package path for Bubble is `floaty`.

### Bubble

A sky-blue house spirit with a windswept crest and a tail shaped like a speech bubble.

[Adopt Bubble on ChatGPT](https://chatgpt.com/s/sharepet_6b1dc97960748191b95f21a1bb879ac5) · [Codex Pets #010](https://senyo888.github.io/codex-pets/install/floaty/) · [Bubble’s pet.json](https://raw.githubusercontent.com/senyo888/codex-pets/main/pets/floaty/pet.json) · [Bubble’s spritesheet.webp](https://raw.githubusercontent.com/senyo888/codex-pets/main/pets/floaty/spritesheet.webp)

### Sprout

A mint-green seedling who lifts one leaf at a time to say hello.

[Adopt Sprout on ChatGPT](https://chatgpt.com/s/sharepet_6b1dc9fbf8e48191a643be857851cfdc) · [Codex Pets #009](https://senyo888.github.io/codex-pets/install/sprout/) · [Sprout’s pet.json](https://raw.githubusercontent.com/senyo888/codex-pets/main/pets/sprout/pet.json) · [Sprout’s spritesheet.webp](https://raw.githubusercontent.com/senyo888/codex-pets/main/pets/sprout/spritesheet.webp)

### Ember

A little orange fox in a teal scarf keeps you company, with a fluffy tail curled close.

[Codex Pets #011 · Fireside fox](https://senyo888.github.io/codex-pets/install/ember/) · [Ember’s pet.json](https://raw.githubusercontent.com/senyo888/codex-pets/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember/pet.json) · [Ember’s spritesheet.webp](https://raw.githubusercontent.com/senyo888/codex-pets/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember/spritesheet.webp)

These links are for people browsing the catalogue. Taplin uses [pinned package revisions and credits](../THIRD_PARTY_NOTICES.md).
