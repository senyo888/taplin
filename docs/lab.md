# Home Assistant integration trial

Use a dedicated, reversible test dashboard and a built-in local conversation agent. Keep real devices and cloud providers out of this trial. Leave the ordinary Assist shortcut in place. Use Core **2026.12.2 or later**. These manual trial instructions are separate from [Marketplace setup](installation.md).

## Placement and recovery

The [custom view](https://contributors.home-assistant.io/frontend/custom-ui/view/) receives cards, badges, the dashboard and the signed-in [hass object](https://contributors.home-assistant.io/frontend/reference/hass-object/). It supplies a clipped floating surface and a scrolling card slot. No code scans other views. The two placements use the same [view implementation](../src/view.js). This YAML example applies to a new test dashboard only.

```yaml
views:
  - title: Reference
    path: reference
    cards:
      - type: button
        name: Native text Assist
        icon: mdi:message-text-outline
        tap_action:
          action: assist
          pipeline_id: preferred
          start_listening: false
  - title: Floating
    path: floating
    type: custom:taplin-view
    taplin:
      placement: floating
      pipeline_id: preferred
      conversation: full
    cards:
      - type: markdown
        content: "Tap the pet to ask for today's date."
  - title: Card
    path: card
    type: custom:taplin-view
    taplin:
      placement: card
      pipeline_id: preferred
      conversation: full
    cards:
      - type: markdown
        content: "Select Text Assist to ask for today's date."
```

Check the native button and recovery route independently before testing Taplin. Record the current resources, dashboard ownership, version and configuration. For a trial on one computer prefer a temporary loopback server restricted to the test origin and the [verified module](distribution.md#offline-package-check). Clients on other machines cannot load that loopback resource. Use an isolated host and a short test window. Home Assistant’s static directory serves files without authentication. Compare the served hash before registering the [JavaScript module](https://contributors.home-assistant.io/frontend/custom-ui/resources/). Registration affects clients across the host. Keep the test dashboard isolated. Never upload the preview, a user file, a source directory or a credential. Refresh the test client.

Give each view an explicit path using ASCII letters, digits, underscores or hyphens. The nested `taplin` map requires `placement` and permits an optional `pipeline_id` that defaults to `preferred`. The trial refuses `last_used`. Switch between views, start editing and return. A pet belongs only to an opted-in active view outside editing. Missing connection, identity or dashboard edit state pauses it. [Dashboard adoption](pets.md#dashboard-adoption) is available in both layouts. For an independently placed card, see the [visual setup trial](setup.md).

## View controls

Tap the grey **speech-bubble paw** in the header for floating placement or the **light** at the bottom left of the card. Both open **Taplin settings** and have a touch area of at least 48 × 48 pixels. The paw and card share a 5 px light with a faint glow. It stays green at rest and turns blue during travel. When the pet is hidden, the header paw shows an amber ring. The button name and menu also give the state in words. This indicator describes the launcher only. It makes no claim about Assist availability or device state.

**Hide pet** releases dashboard controls. Use the paw to **Show pet** again in either layout. **Reset position** returns a floating pet to a spot 32 CSS pixels in from the side and 48 above the bottom of the safe area where space permits. Flick to glide and bounce. Hold briefly before release for a precise drop. **Focus card** focuses the card for keyboard use. Escape closes settings. In chat, use the two arrows for **Change assistant**, the pencil for **New chat** and the up arrow for **Send**. The pet and close button both dismiss the chat.

On a floating view or an opted-in overlay, hold the paw for **1.2 seconds**. Drag it, lift your finger and choose **Save new paw location**. You can drag again before saving. The bar moves above the paw when needed. **Cancel** or Escape restores the previous location. A short tap still opens settings. The card light stays at the lower left.

For a keyboard, open **Move paw** in settings. Use arrow keys, Shift with arrows for smaller steps, Home for the upper left or End for the upper right. Tab to Save and press Enter. **Reset paw** returns to automatic placement. This [browser preference](privacy.md#paw-location) is separate from **Reset position**, which moves the pet.

On a phone or tablet, open the paw or card light and switch on **Follow tilt**. Hold the device normally and allow motion access if prompted. Wait for **On**, close settings and tilt gently while the pet rests. The pet looks around without moving. Rotation sets a fresh centre.

After the first valid reading, Taplin [remembers the choice](privacy.md) across eligible views for this account in this app or browser. When the pet disappears, listening stops. When it returns, hold the device normally while Taplin recentres. It tries to resume without another prompt. Switch tilt off to forget the choice. If saving fails, the hint explains whether the change lasts only for this visit. Use **Retry saving Off** before reloading if needed.

Tilt needs a secure context (usually HTTPS), a pet with gaze poses and an app that supplies orientation readings. Reduced motion pauses it. A saved switch can be on while the sensor is unavailable. If readings do not resume after about 4.5 seconds, tap **Retry tilt** to check motion access. The [other movements](pets.md#floating-movement) work independently.

To keep the pet on its own page, create a separate Taplin view. To display it over existing cards, see the [native overlay trial](#native-overlay-trial). For a pet-only view, use an empty card list and omit badges. The paw belongs to Taplin’s view. The card placement is a row in that view.

To float over room controls, supply the cards to the custom view. It owns their grid and scroll area, so try copies first. In a [layout trial](validation.md#dashboard-layout-coverage), adding the launcher as a card or badge to native Sections and Masonry views produced no pet. Switching a Masonry copy to the custom view rearranged its cards.

Choose **Pet and movement → Movement → Use pet** in either layout. A first visit uses Wander. Select Stay or Play, reload and switch views to check that the choice returns for this account and view in this browser. Select Wander to clear the saved choice. [Movement defaults](privacy.md#movement-defaults) are independent of the assistant, artwork and position. The card stays anchored while its portrait travels inside it. No dashboard configuration change is needed. With the new module, check that the first trip lands at a new spot. Leave the dashboard idle for up to 120 seconds after landing and check the next departure from that spot. Keep trial instructions outside the pet-only view. Upgrading from the fixed portrait increases the card height. Rolling back restores the fixed portrait and old toolbar. Card movement uses the existing view preference, which older card builds ignore.

## Floating on normal visits

For a persistent overlay on the [tested frontend](compatibility.md), edit the **existing** JavaScript module URL. Keep a copy of its previous URL and the previous sidebar icon. With the 18 [local catalogue images](#local-pet-catalogue) installed, an example is

```text
/local/taplin-trial/taplin.js?float=/demo/home:ember,/demo/tablet:sprout&sidebar=1
```

- Use one `float` list with an exact dashboard path, view path and catalogue ID per entry. Use `ember`, `sprout` or `bubble`. The existing `floaty` ID still selects Bubble. Duplicate or malformed entries disable the list. Use non-sensitive paths.
- Open `/demo/home` or `/demo/tablet` normally as an administrator. The configured pet appears when there is no saved adoption. **Use pet** saves a different choice for this account, browser and view. Removing it brings the configured default back on the next load. The administrator picker offers all eligible text assistants. **Wander** remains the default movement.
- Companion may add `?external_auth=1` on launch. With the app’s sign-in interface present, this single flag keeps the ordinary dashboard and account rules. It never activates a link trial.
- Use **Hide pet** for temporary access to covered controls. Open `/demo/home?taplin=0` to bypass the whole overlay. A fragment, an unrelated query, editing, a missing view identity or an unlisted standard account also leaves the overlay off.
- The optional `sidebar=1` registers `taplin:speech-paw` with the frontend. Set that icon on the dedicated Taplin dashboard in its dashboard settings. The module alone does not change a sidebar setting. If a client loads a non-dashboard panel first, the icon may be absent until a dashboard loads the module.
- A slow dashboard or a drawer covering the view can delay the pet and paw. Taplin keeps checking while the opted-in page is visible. It can also recover after a redraw, a temporary dashboard read failure or an app startup that silently restores the view. The final address must still match the opt-in.
- Check both the normal and bypass addresses, switching tabs and reloading. Verify original card positions. To undo, restore the old dashboard icon and resource URL, then reload. Leave both native view configurations intact.

### A pet for one administrator

Use [Choose an account](setup.md#float-over-your-existing-cards) on the dedicated welcome page or through the card settings. The wizard writes an `admin_pet` entry using the same route and account label format as a resident entry, with no assistant suffix. Its optional `look` label starts with `admin-`. The active role determines which list applies. A personal administrator entry takes priority over `float` on that tab. Removing it restores the group setting when one exists. A resident never inherits either administrator rule.

## Resident access

An administrator can add one standard Home Assistant user to one existing Sections, Masonry or single-card Panel view. The account must already be allowed to open that view. Keep the separate Taplin administration dashboard restricted. Use the same module registration as the [floating views](#floating-on-normal-visits).

1. Record the current resource URL privately. Check the normal dashboard address while the resident is signed in. Use the exact dashboard and tab path.
2. Find the resident’s Home Assistant **user ID** in the administrator’s user settings. Use the 32 lowercase hexadecimal characters. A person entity, display name, login name and browser ID are different identifiers.
3. From the Taplin checkout, run the local [rule helper](../scripts/resident.py). At its hidden prompt enter only the user ID. The helper needs no network connection or Home Assistant token.

   ```sh
   python3 -I -B scripts/resident.py /demo/home ember
   ```

4. Append `&resident=` followed by the output to the existing module URL. Use `?resident=` when there is no query. For more residents or views, use a single comma-separated list. Generate a new entry for each pair. A duplicate pair, unknown pet or malformed entry disables the resident list. An administrator’s `float` list is independent.
5. Reload the dashboard under the standard login. Check the default pet, try **Use pet**, select an assistant with **Use as default**, then reload. Check an unlisted tab and the bypass address `/demo/home?taplin=0`. The administrator trial flag `?taplin=1` never enables resident access.
6. Remove the matching entry and reload to turn off this display rule. Restore the previous URL to undo the entire change. Already open clients need a reload. Use Home Assistant’s own account and dashboard controls for access changes.

A plain resident rule offers built-in text assistants. To limit the picker to two specific assistants, run

```sh
python3 -I -B scripts/resident.py /demo/home ember --assistant --assistant
```

At the hidden prompts enter the user ID, then each exact pipeline ID, conversation engine and display name from the current Home Assistant pipeline list. Repeat `--assistant` once per permitted entry, up to 16. The `:only-` suffix includes only their fingerprints. A renamed or reassigned entry drops out until you review it and regenerate the rule. Neither the preferred assistant nor a saved default can add a missing choice. An empty match leaves chat unavailable.

The optional `--all-assistants` flag adds `:all` to that one entry. Use it only after reviewing **every** configured provider for that resident. Some may read personal notes or control devices. Choosing another agent requires consent. No assistant is selected on the resident’s behalf.

The initial pet follows the account and view across devices. An explicitly saved pet, movement or assistant on a browser takes precedence there. Separate logins on a shared device have separate choices. Two people using the same login and browser share the choices. See [privacy](privacy.md#overlay-trial).

## Native overlay trial

For a private trial on the [tested frontend](compatibility.md) only. Use a dashboard where the current administrator can already open a native Sections, Masonry or single-card Panel view. This experimental option depends on Home Assistant frontend details that may change. It enables all eligible text assistants for administrators, full text and the local pet catalogue. Use a test account and approved questions. Check [privacy](privacy.md#overlay-trial) before registering paths.

1. Photograph or measure the original grid using synthetic content. Keep the existing resource URL for rollback. Place the module and all 18 [catalogue images](#local-pet-catalogue) in a fresh versioned folder. Verify their served hashes.
2. Edit the **one** JavaScript module resource, for example `/local/taplin-trial/taplin.js?overlay=/demo/rooms,/demo/about`. List exact dashboard and view paths separated by commas. Leave the dashboard configuration, cards, badges and theme alone.
3. Open a fresh page such as `/demo/rooms?taplin=1`. The address must have exactly that query and no fragment. An ordinary link or an unlisted route stays clear. After navigating away, load the opted-in link afresh to resume.
4. Check the paw in the upper right of the dashboard, below any visible Home Assistant toolbar. Check that it moves up when the toolbar disappears. The light faces inwards on either side. The pet can travel beside the paw without covering it. Tap the three-dot menu, dismiss it and open Taplin separately. Repeat after scrolling and rotating the device. **Move paw** and **Hide pet** release covered controls. Enter edit mode, check both controls disappear, then leave without making changes. Check the [layout measurements](validation.md#native-overlay-coverage).

For this tab, return to the ordinary address. To disable the trial for everyone, remove the overlay query from the resource or restore the previous module URL, then reload open dashboards. Retain the prior files until rollback is verified. Saved choices remain on each browser.

A card update within the same renderer preserves an open preview. Finish with **Use pet** before changing layout. A renderer replacement, loss of permission or edit transition discards unsaved changes. Once the new layout is eligible, reopen settings to verify the last saved pet.

## Local pet catalogue

Adopting a manually selected pair requires no additional configuration. For Bubble, Sprout, Ember and the visiting catalogue, an administrator can prepare the optional static artwork from a local Codex Pets checkout. Use revision `ce401e3dd447569191a588c76644cba5ecec8600` for all eleven packages, including Pocket Santa. Pet 010 also accepts the separately pinned Bubble manifest. Its original installer address and sheet are unchanged. Follow the [build instructions](development.md#build-and-inspect) first.

```sh
python3 -I -B scripts/prepare_pets.py "$CODEX_PETS"
python3 -I -B scripts/prepare_pets.py --check "$CODEX_PETS"
node tests/adoption.cjs --companions
```

Set `CODEX_PETS` to that checkout. The [preparation tool](../scripts/prepare_pets.py) checks each original manifest and image against independent SHA-256 pins and [the module](../src/catalogue.js). Use the published Ember manifest, keeping the offline sample separate. Copy only the 11 verified WebP sheets and seven PNG previews from `dist/` **beside** `taplin.js` in the same versioned directory on the Home Assistant origin. Verify each served digest and the corresponding `image/webp` or `image/png` type. Register only the module. Keep private imports out of the static directory. Add the following option inside each participating view, preserving the existing placement and other keys.

```yaml
taplin:
  placement: floating
  pet_catalogue: true
```

The custom view default is off. Under **Pet and movement**, choose a companion to preview it in the open picker. **Use pet** saves the current preview. **Cancel** leaves the previous choice in place. A missing image, integrity mismatch, redirect or unsupported browser leaves the current pet in place. Use the manual picker if necessary. A catalogue entry is a local installation option. The standalone public installer has no access to a private dashboard.

For an update, retain the earlier folder and switch to the complete new folder. Confirm all 19 file hashes. Quick start checks only the three resident sheets. Test a visitor separately. Restore the previous module URL and reload to roll back. For builds that predate catalogue support, remove `pet_catalogue` first. Remove any unwanted saved pet from each affected view and browser before reverting. Disabling the catalogue removes the shortcuts and leaves adoptions intact.

**Credit.** [Bubble](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/floaty), [Sprout](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/sprout) and [Ember](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets/ember) by Senyo, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The optional sheets are unchanged. Taplin crops frames in the browser for playback. See the [full credits](../THIRD_PARTY_NOTICES.md) for visiting friends, Pocket Santa and the resident profiles.

## Assistant comparison

Use the same local assistant for the [standard action](https://www.home-assistant.io/dashboards/actions/) and Taplin. The reference button uses Home Assistant’s own UI. The pet opens Taplin’s text bubble. There is no assumed custom dispatch or dismissal callback. The mock native adapter remains available in the [offline preview](configuration.md#native-handoff).

Choose the conversation mode separately for each view.

- Omit `conversation` or use `conversation: trial` to keep the two exact questions **What time is it?** and **What day is it?**. This preserves existing dashboards on upgrade.
- Use `conversation: full` as shown above to type any request the built-in agent understands. **Assist can control devices and may keep history.** Home Assistant decides access. Use only harmless questions in this trial. Try **What is the date today?** followed by **What is the current time?**

The two trial questions fill a draft. A new full chat opens with a blank message field. [Pause and return](usage.md#pause-and-return) keeps an eligible chat in memory for five minutes. In full chat, Enter or **Send** submits. After dictation, check the corrected wording before pressing Return. The [keyboard](usage.md) controls spelling and suggestions. Shift+Enter adds a line. In the two-question trial use **Send**. Shorten drafts over 500 characters before sending. Full mode waits up to 20 seconds for a reply. Trial mode waits five. **Stop waiting** or timeout drops the follow-up context. A request may still complete on the server. Check the outcome before trying again.

Answer a clarification in the same chat. If Assist supplies no context, send a complete request next. **New chat** clears the local conversation and draft and keeps the same assistant. With the picker omitted, choose **×** and reopen to pick up a changed preferred assistant. Neither action removes Home Assistant history.

The [adapter](../src/assist.js) uses the current signed-in connection. In the above configuration it resolves the preferred or explicit pipeline on opening full chat and again on Send, checks for a built-in agent and requests only the intent stage through the [Assist pipeline API](https://contributors.home-assistant.io/core/internals/assist-pipelines/). It waits for completion, uses [plain speech and a conversation ID](https://contributors.home-assistant.io/core/internals/conversation-api/) and releases its [subscription](https://contributors.home-assistant.io/frontend/architecture/data/). A missing or changed selection blocks sending. The lookup and run are separate operations. Keep pipeline settings unchanged during the trial.

To return to the two-question mode, remove both `assistant_picker` and `conversation` from each view. Do this before loading an older module. Older builds reject unknown keys. Changing modes closes the active chat.

## Assistant picker

Both placements passed a [built-in agent trial](validation.md#assistant-selection-coverage). To try the same picker, replace the nested map on either full text view with this example.

```yaml
taplin:
  placement: floating
  conversation: full
  assistant_picker: built_in
```

Use `placement: card` for the in-layout version. The picker requires full mode. Omit `pipeline_id` or use `preferred`. A fixed pipeline ID conflicts with a picker. Omit `assistant_picker` to keep the 4.6 behaviour.

- `built_in` offers only pipelines using Home Assistant's built-in agent.
- `all` also offers eligible conversation agents configured in Home Assistant, including AI assistants. A provider may receive messages and home context, retain them or charge fees. A simple question can trigger automatic tools, including a read of personal notes. Review the agent’s instructions, connected tools and provider settings in Home Assistant first. The agent identifier alone cannot establish where a provider runs. Use the [offline demo](configuration.md#choose-an-assistant) for a simulated provider.

Choose the assistant and check its agent identifier. For another agent, tick **Allow this agent for this Taplin**. Select **Use as default**. This opens an empty chat without sending anything. Each visit checks that the saved assistant is still available. Changing the Home Assistant preferred pipeline leaves this choice intact.

Use **Change** to choose a replacement or **Back to chat** to keep the current conversation. **Forget default** returns to the picker. Changing or forgetting the default clears the draft and chat. To remove saved choices before downgrading, forget them in the affected browser and account on each view, then remove the picker key. See [scope and storage limits](privacy.md#assistant-defaults).

If the assistant list reports **Access denied**, have an administrator check this account’s permissions before trying again. A refusal after Send ends the turn. Check the result independently before sending another message. The saved default remains selected. No automatic retry or fallback occurs.

## Isolation and removal

Use separate approved standard and administrator sessions in distinct browser profiles. Keep existing accounts and dashboards unchanged. Use only an empty disposable dashboard with synthetic cards.

1. Start with the dashboard restricted to administrators. Verify the administrator can open the view and the standard user cannot reach it by direct navigation.
2. Share only the test dashboard. Leave an unsent draft in one profile while the other sends a permitted question. Repeat in reverse. Check each profile’s own draft and replies, including after switching layouts.
3. Interrupt only the disposable client during a live text turn. Record whether the request started and whether it completed before loss. Check for a closed conversation and a warning. Reload that client if needed. The next chat must start empty. Verify zero automatic sends and a successful explicit request. Leave the other session connected.
4. Restore administrator-only access with an unsent draft open in the standard profile. Verify loss of the view and draft, denial on direct return and continued administrator access. Dashboard denial and denial by a conversation agent are separate checks.
5. Sign out the temporary profile and revoke temporary access. Record missing or unverified evidence explicitly. Follow the approved cleanup procedure for any disposable test identity.

After checking for concurrent changes, remove both custom view definitions or remove only the disposable dashboard. Remove the exact trial resource in dashboard settings and stop the loopback server or remove the matching test file. Refresh the client, verify normal controls, compare with the baseline and confirm the module is no longer served. If rendering fails use the independent resource management route in [recovery](validation.md#recovery-sequence-for-an-authorised-trial).
