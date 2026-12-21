# Set up Taplin visually

After [installation](installation.md), use the [sidebar manager](sidebar.md) for a floating pet or save a card for a bounded scene. Use one Taplin per view on a storage-managed dashboard. The manager works without a saved card.

## Put a pet inside a card

Use a regular Sections or Masonry tab. Give it a unique path using letters, digits, hyphens or underscores. If the path is omitted, Taplin uses the tab’s number, starting at zero. Avoid a matching numeric path on another tab. Duplicate paths and subviews leave the card paused.

Choose **Edit dashboard → Add card → By card → Taplin**. Pick a starting pet, movement and size. Save the card and leave edit mode. The launcher pauses during editing and preview.

- **Sections** uses the native **Layout** tab. Taplin starts at 12 columns by 3 rows.
- **Masonry** uses a height slider from 120 to 480 pixels.
- **Pet size** changes the size of the companion inside the card.

Everyone who can see the card can use it. Administrators can [choose assistants for each resident](#available-assistants) in the card editor. Keep the card on a separate view from any floating pet. Stacked or conditional layouts and host-specific wrappers may not expose reliable view information.

## Float over your existing cards

1. As an administrator, choose **Taplin → Start setup** in the sidebar. If you have a standalone card, its light also offers **Set up Taplin**. A paw above an existing dashboard controls that pet only.
2. On the dashboard selection screen, open **Backup and recovery → Download backup** if you already have saved assignments. Store the file privately. Then choose a dashboard and view. **Continue** shows the audience options. The view needs a unique path consisting of letters, digits, hyphens or underscores. Choose a native Sections, Masonry or Panel tab. Panel requires a single top-level card, which can be a vertical stack. Keep the existing card in place. Custom views, legacy panel flags, subviews and tabs without explicit paths are excluded.
3. Select **Choose an account** for one owner, administrator or resident. A shared tablet login counts as one account. Choose **All administrators** for a group default instead. A personal administrator rule takes priority on that tab.
4. Pick Bubble, Sprout or Ember, then movement and pet size. **Auto** uses the device size. Administrators keep all eligible assistants. For a resident, review [Available assistants](#available-assistants).
5. **Review** the tab, audience and proposed changes. Choose **Apply** and wait for **Setup saved**. You can **Undo** here. Choose **Done** and reload the affected dashboards.

The first managed save creates the hidden settings dashboard. Reopen **Set up Taplin** after each change to [download a fresh backup](settings-recovery.md#administrator-rehearsal). Use one setup window at a time. Manual builds instead update the shared module registration, so keep a private copy of its URL.

Repeat for each additional view or account. Browser choices take precedence over starting settings. An adopted pet stays adopted. To change a saved choice use **Pet and movement** on the affected device. Tap the pet to open Assist. Opening sends no prompt.

## Manage Taplins

Open **Taplin** in the sidebar and choose **Manage Taplins** on the welcome page. If the guide is hidden, choose **Show guide**. From a standalone card, use the light, then **Set up Taplin → Manage Taplins**. Only administrators have these controls.

Search by dashboard, tab, account or pet. Each row shows who the assignment is for, the starting pet, movement, size and permitted assistants. Two tabs with the same title can have different paths. Check the path before changing anything.

- **Add Taplin** opens setup. Choose one tab and audience.
- **Edit** changes that assignment. For a resident, you can also change **Available assistants**. To turn off the assignment, choose **Remove from this view**. Check whether a group default will take its place.
- **Copy** starts a new assignment for the same account or administrator group. Choose another tab, check the settings, then select **Review**. Existing assignments for that audience cannot be overwritten by copying. If an older resident rule allows every assistant, first edit it to choose the permitted assistants.
- **Apply** or **Remove** writes one reviewed change. Use **Undo** on the confirmation screen to reverse it. Reload the affected dashboards. A manual installation also needs a reload of this setup window after its resource changes. The [managed installation](settings-recovery.md) saves assignments separately.

**Needs attention** filters the list to problems such as a missing tab, a disabled account or an unavailable assistant. Check Home Assistant and choose **Refresh**. Rows with an unresolved target or failed account or assistant lookup are read-only. If one selected assistant has disappeared, **Edit** lets you remove the unavailable entry or return to built-in Assist. Review the remaining choices before saving.

**Your guest in this browser** shows the visiting friend saved for your signed-in account at this Home Assistant address. Search for the guest’s name to find your matching floating assignments. A visit can also be saved on a card or a dedicated Taplin view. The count includes those views. **Refresh** checks again after a change.

Each view keeps its regular pet saved during the visit. **Copy** carries over the starting settings only. Use **Pet and movement → Manage visit** on the hosting view to return to your regular pet or end the visit.

This list covers floating assignments. Standalone cards and administrator trial links have separate controls. Device preferences can override the starting pet, size and movement. An administrator cannot see which pet is currently on another screen, read a private chat or copy a personal assistant selection here.

## Available assistants

If names match, Taplin adds pipeline IDs. When two labels still look identical, both choices are disabled. Rename the assistants in Home Assistant and reopen setup. To replace a previously selected ambiguous entry, choose **Clear unavailable entries**, check the remaining choices and review the change before saving. This also clears other unavailable choices from the current selection.

Taplin lists assistants already configured in Home Assistant. If the one you want is missing, [check its conversation agent or create an assistant](installation.md#choose-or-create-an-assistant-in-home-assistant) first. Administrators can choose any eligible assistant. The resident chooses their own default from the list you allow. Taplin remembers it separately for the card and floating view on this browser. Home Assistant still controls access.

New residents start with **Built-in only**. The number beside **Available assistants** includes disabled choices. The resident sees only the assistants allowed by the saved rule on that view.

**On a card** open the card editor on a saved, shared storage dashboard. Select **Resident assistants** and choose a resident on this tab. Under **Available assistants**, choose **Choose specific assistants** and tick one to sixteen assistants. Include built-in Assist if you want it available. Choose **Apply to card** for each person, then **Save** in Home Assistant. Reload the card on the resident’s device to pick up the new choices. Use **Discard changes** to drop an unfinished selection before switching residents. To restore the default, choose **Built-in only** and apply and save again.

This changes only the assistant menu on this card. It cannot hide the card from a resident. Rules match the account, dashboard path and tab path or fallback index. Reusing a path or index can reactivate an older choice. Before copying the card or reusing a tab, review saved choices. To remove every resident rule from this card, choose **Reset resident assistants → Reset all**, then save. This also works if the old resident or assistant is unavailable. It leaves floating assignments alone. Use a distinct, stable tab path when possible. Keep a Home Assistant dashboard backup to recover card settings. The floating settings export covers floating assignments only.

**For a floating pet** choose **Edit** in [Manage Taplins](#manage-taplins) or add the assignment. Open **Choose starting settings**, then **Available assistants** and select **Choose specific assistants**. The wizard brings the list into view. Scroll inside the dialog for longer lists. Tick each assistant the resident may use, including the built-in one if you want to keep it. Check which personal information and device controls each assistant can access before granting access.

Select **Review**, check the names, then **Apply**. Once saved, reload the resident’s dashboard. The resident chooses their own default in chat and must agree before using another agent.

## Keep controls accessible

A floating pet can cross buttons and rest on them in Panel, Sections and Masonry. Tap the pet to interact with it. To use a button underneath, drag the pet aside or move it with the arrow keys. You can also choose **Hide pet** from the paw menu. The paw stays clear of the Home Assistant toolbar.

## If an account is unavailable

The card editor lists eligible residents only. In floating setup, **Choose an account** shows the Home Assistant account role. **Hidden on this tab** means the selected tab’s visibility list excludes the account. Try the tab the person actually uses. An administrator-only dashboard excludes residents. Disabled accounts, ambiguous names and unsupported roles also show an explanation. System accounts and people without a login do not appear. Setup leaves Home Assistant permissions unchanged.

For example, choose a shared tablet’s login to give it Ember and leave the other administrators on Sprout. The rule follows the login and tab across devices. To distinguish devices sharing that login, use **Pet and movement** on each device. Removing the tablet’s individual rule restores its group default, if present. A saved adoption still wins.

## Check or undo

- The wizard shows current enrollment on the chosen tab. To remove one rule, select that audience, **Remove from this view**, review and confirm. Other rules, administrator trial links and saved preferences remain. Use the normal view address with no extra options.
- If the pet and paw are missing, check the exact tab and account in [Manage Taplins](#manage-taplins). Keep app data intact. See [missing controls](troubleshooting.md#when-both-the-pet-and-paw-disappear).
- After an interrupted save, check for intervening changes before retrying. On Marketplace, close setup and fully reload Home Assistant. Then open **Set up Taplin** and check the [hidden settings dashboard and recovery options](settings-recovery.md#administrator-rehearsal). Keep the installed module address. Only the manual kit uses the [recorded resource](migration.md) to recover rules. Reload clients after an update or rollback. Leave app storage intact.
- An existing YAML installation, an unavailable user, a missing tab or a malformed rule may require manual review. [Manual configuration](lab.md) remains available.

See [privacy](privacy.md#visual-setup) before adding residents. Setup controls who sees a floating pet and which assistants the picker offers. Home Assistant still controls account permissions.
