# Using Taplin

## First visit

Administrators can [add Taplin to the sidebar](sidebar.md) and open **Taplin → Start setup** to choose a dashboard, tab and account. Select [Manage Taplins](setup.md#manage-taplins) to find an existing assignment or copy it to another tab. Opening the list saves nothing.

On your assigned tab, tap the pet to chat or the paw to open settings. A [standalone card](installation.md#add-your-first-card) has a small light instead of the paw. Residents can use either layout without access to the manager.

On the manager’s welcome page, choose **Hide guide** to give the pet the full page for this visit. Choose **Show guide** at the top of the page or inside the paw menu to bring it back. If the pet is hidden, choose **Show pet** first. The welcome page appears only on a dedicated Floating view with no cards or badges. Your other dashboards stay as they are.

Open the paw on a floating view or the small light at the lower left of the card. Choose **Quick start** for a short tour. Select **Choose a pet** to open a preview. Cancel leaves the current pet alone. **Use pet** saves a choice for this account, view and browser when storage is available. Use **Show pet** first if the pet is hidden.

On a standalone card or dedicated dashboard, administrators can select **Check installation**. To [verify the launcher and artwork](installation.md#check-your-installation), the check reads about 28 MB for the Marketplace ZIP or 73 MB for the standalone script before transport compression. It also checks floating setup and the assistant list. Check each assigned view separately. Choose **Check again** after a repair or **Back** to stop. No message is sent.

## Chat

Chat uses a [text assistant configured in Home Assistant](installation.md#what-you-need-for-chat). Both layouts offer built-in Assist and configured AI assistants according to your account and view. Your pet can still play without an assistant. [Connect your pet to an assistant](installation.md#connect-the-pet-to-your-assistant).

Tap your pet and choose a text assistant if asked. The assistant list opens in the middle of the screen with your pet in the header. After you choose, the chat can sit beside your pet again. Next time, the bubble opens while Taplin checks your saved assistant. You can type once the check succeeds. If the assistant is unavailable, the list reopens. For an agent other than the built-in one, review the warning and tick **Allow this agent for this Taplin** to enable **Use as default**. Select **Use as default** to open the chat. A new chat opens with a blank message field and expands on the first Send. Opening the chat sends no prompt. Type a question and press **Send** or Enter. Shift+Enter adds a line. When the keyboard opens, the composer stays above it and the pet moves into the header. Tap the pet there to hide the chat. Choose a saved assistant if you want to [resume it](#pause-and-return).

The full message field asks your keyboard for spelling help, autocorrection and predictions. Availability depends on your keyboard, language and [device settings](privacy.md). After dictating, check the draft and press Return or **Send**. Accepting a correction edits the draft.

### Pause and return

With a saved default assistant, tap the pet to put the bubble away. You can also switch views with the chat open. **Return to the same view and tap the pet within five minutes** to pick up your messages and draft. Taplin uses the previous conversation ID for your next question if Assist supplied one. Opening the bubble never repeats a request.

- Use **× or Escape** to clear the open chat. Other views can still have paused chats. Before handing over a shared screen, reload this tab to clear its paused chats. If the pet offers a [clue](#someone-at-the-door), Escape closes just the clue. Tap the pet again to resume your chat and clear it.
- If you left while a reply was pending, check the result before asking again. The command may have finished in Home Assistant. Taplin stops waiting and drops the follow-up ID.
- A paused chat lives in the current tab’s memory. A reload, closed app, lost connection, account change or a different assistant can end it sooner. **Use until close** discards the conversation and draft when you hide chat or switch views. [What stays in memory](privacy.md#paused-chats)

**New chat** clears this conversation and keeps your assistant. The two opposing arrows in the chat header open **Change assistant**. Use **Back to chat** to keep your draft. Confirming a choice clears the draft and starts a new chat, even if you pick the same assistant. **Forget default** clears the conversation and removes the saved choice. Taplin never switches automatically if a question goes unanswered. Each account, browser and view has its own choice. Changing the pet keeps that choice.

In either layout, administrators can choose from all eligible text assistants. A resident’s choices follow the [card or floating settings](setup.md#available-assistants). Review the selected agent before enabling it. Even arithmetic can trigger a read of personal notes. The agent may send data to a provider, incur fees or control devices. **Stop waiting** ends the wait in Taplin. The request may still finish on the server. The × button clears the local draft and replies. [Server and provider history](privacy.md#assistant-defaults) may remain.

A dashboard administrator can also [keep a pet floating](setup.md#float-over-your-existing-cards) on an existing view. A saved pet takes priority over that view’s default. The paw near the top right of the view opens settings. It floats below Home Assistant’s toolbar so the three-dot menu stays reachable. You can [move the paw](#move-the-settings-paw) if it covers a control. The grey speech-bubble paw in the sidebar opens the dedicated dashboard when configured.

## Put the pet where you want it

- **Floating** — Press the pet with your finger or mouse pointer. Hold to push or pull it across the dashboard. Flick towards an edge and release while moving to make it coast and bounce. Pause before releasing for a precise drop. Reduced motion disables the flick. With keyboard focus on the pet use arrows, Shift with arrows for small steps or Home to reset. Enter or Space opens chat, or the clue while **Knock knock** is visible.
- **Card** — The bordered card stays in its slot. The lake follows the light or dark theme. Tap the lower-left light and switch **Lake background** off for a transparent card. Its pet can roam inside it. Scroll normally over the card.
- **Settings** — Tap the grey speech-bubble paw or the small light at the lower left of the card. **Hide pet** frees a covered control. Choose **Show pet** from the same paw or light to bring it back. The light turns blue during movement. Check assistant availability in chat.
- **Pet size** — At the bottom of settings, slide from 75% to 150%. **Auto** uses the configured starting size. If none is set, it chooses 115% on larger touch screens and 100% elsewhere. The pet shrinks to fit a small card. Each account and view keeps its own setting on this browser.
- **Motion** — Open **Pet and movement**. Choose **Stay**, **Wander** or **Play**, then **Use pet**. Wander is the default. Play mixes Wander glides with rebounds from the walls. Trips alternate with rests of 15–120 seconds. Reduced motion pauses automatic travel.

### Look this way

Reduced motion pauses both mouse tracking and tilt.

**On a computer**, move your mouse pointer in a small circle near your resting pet. Watch its eyes follow the arrow. Move the pointer away and the pet relaxes. There’s nothing to switch on.

**On an iPhone or iPad**, try **Follow tilt** on a supported device.

1. Open the Home Assistant dashboard over **HTTPS**. Hold your device at your normal viewing angle.
2. Tap the paw or the card’s light, turn on **Follow tilt** and allow motion access if asked.
3. Wait for **On**, close settings and tilt gently left or right while your pet rests. Its gaze changes while it stays in place. Rotating the screen sets a new centre.

Tilt starts off. After a valid reading, Taplin tries to remember your choice for this account in this browser at this Home Assistant address. When your pet returns, Taplin tries to resume without asking again. If you see **Retry tilt**, tap it to retry. Check that your app allows motion, the dashboard uses HTTPS and reduced motion is off. Imported pets need gaze poses. [How tilt data stays on your device](privacy.md)

### Move the settings paw

On either floating layout, hold the paw for 1.2 seconds and drag. Choose **Save new paw location** or **Cancel**. To use the keyboard, open **Move paw** in settings, move with arrows, then Tab to Save. Escape cancels. **Reset paw** restores automatic placement. Each browser remembers the location separately for each account and view. **Reset position** moves the pet.

## Choose a companion

Preview Bubble, Sprout or Ember in **Pet and movement**. **Meet your pet** opens the story. Return to the picker and confirm with **Use pet**. Cancel keeps your current choice.

If a **Default** pet is already on the dashboard, **Adopt pet** keeps it for this account and view in the current browser. When you select another pet, **Use pet** confirms that preview instead.

The label below the name tells you which pet will come back when you refresh.

| Label | What it means |
| --- | --- |
| **Default** | The dashboard provides this pet when you have no saved choice for this view. |
| **Visiting** | This view is hosting your visitor. Return to your regular pet without losing it. |
| **Adopted** | You saved this pet for this account and view in this app or browser. It takes priority over the default. |
| **Temporary** | You’re trying a change for now. Refreshing restores your saved choice or the dashboard default. |
| **Preview** | You’re comparing pets in the picker. Your dashboard pet stays the same until you confirm. |

For another pet, choose **More pets → Local files** (or **Custom pet → Pick both files (local)** without the catalogue). Select `pet.json` and `spritesheet.webp` from the same compatible package. Review the preview, then choose **Use for now** or **Adopt pet on this browser**. A download link opens separately. You choose the files locally afterwards. See [formats and removal](pets.md#dashboard-adoption).

## Invite a friend

Open the paw or the card light, then **Pet and movement → More pets → Codex Pets**. Tap a name to see the animation. Scroll inside the list for more choices. When the list grows beyond eight friends, **Find a pet** filters names on this device. **Back** returns to your place in the list. Try **Say hello**. Choose **Invite to stay** or **Maybe later**. The catalogue is a verified selection supplied with Taplin. It works without a Codex account.

- **Another dashboard** — In the picker, choose **Manage visit** beside the title and select **Use on this view**. Your regular pet stays saved underneath. Each view chooses independently.
- **Back to a regular pet** — Choose **Manage visit** and then **Return to regular pet**. Selecting a resident directly and choosing **Use pet** replaces the regular adoption on that view.
- **Change or remove** — Confirm **Replace friend** to swap visitors. To remove the friend from this account on this device, select **Manage visit → End visit** and confirm. You can do this without inviting another friend. Other views hosting the previous friend return to their saved pet, then the configured default if there is no saved choice. Open views check on a local change signal or when reopened. Close any unfinished preview to let it update.
- **Your own character** — Choose **More pets → Local files** and select the matching `pet.json` and `spritesheet.webp`. After previewing, choose **Invite friend**, then **Invite to stay** or **Replace friend**. **Use a link** opens the manual download options. Extract ZIP files before selecting the pair.

Visits have no timer. They stay in this app or browser for this Home Assistant address and account until replaced, removed or cleared by browser storage management. Another device or browser needs its own invitation. A custom view needs the [local catalogue](lab.md#local-pet-catalogue) enabled for visiting friends.

The bundled friends come from a [specific Codex Pets revision](../THIRD_PARTY_NOTICES.md). A newer download can look different. To try it, choose **Local files** and select both files from the same download. Previewing the pair leaves your saved visitor in place.

**Coming home.** If the app uses a different address while you're away, you may see your regular pet. Once the app reconnects to the original Home Assistant address, open the same tab with the same account. Your saved guest returns automatically. You don't need to invite them again. If you use the same address everywhere, your guest can travel with you.

**If a guest is missing** — Check the Home Assistant address, account and tab first. If you see **Checking saved pet…**, let the picker finish. If only the guest artwork is unreadable, Taplin can show your regular pet. Reopen that view to try again. Use **Manage visit → End visit** only if you want the guest to leave. Keep your app data intact.

## Someone at the door

Between 1 December and 5 January, look for **Someone’s at the door…** in the paw menu or the card’s light. If there’s room beside your pet, **Knock knock** and **Tap to open** appear for one minute when you first open a dashboard with Taplin. Switching views or leaving the page open won’t repeat the hint. A full reload can show an unanswered invitation again.

Tap the pet while the hint is showing for a clue. **Open paw** closes the clue and takes you to **Open the door** in settings. **Close** or Escape returns to the pet. Once the hint is gone, tapping the pet opens or resumes Assist as usual.

1. Select **Open the door** in settings or **Special guest** beside the regular pets in the picker. Both open Pocket Santa’s **The last parcel** preview directly. Pocket Santa waves. **See the gift** plays his parcel animation. With reduced motion enabled, the preview uses still poses.
2. Choose **Invite Pocket Santa** to have him stay on this view. If another friend is visiting, read the warning and choose **Replace friend** only if you want that friend to leave. **Maybe later** keeps your current pet.
3. Use [Manage visit](#invite-a-friend) on another view to host Santa there too. He stays until you end or replace the visit, including after the season ends.
4. To send Santa home, open **Pet and movement**, select **Manage visit** beside his name, choose **End visit** and confirm. To change just this view, choose **Return to regular pet** instead.

Opening the door, choosing **Special guest** or pressing the small × silences the reminder for this season, including after **Maybe later** or a failed preview. To find the preview again during the season, go to **Pet and movement → Special guest**. Your current visitor stays accessible under **Manage visit** year-round. The catalogue needs browser storage and an enabled pet catalogue.

**Play it again.** During the season, an administrator can choose **Replay knock** from the paw on Taplin’s own floating view or the light on its card. Look beside the pet after about a second. If space is tight, the menu takes you straight to **Open the door**. Replay works even after dismissal or while Santa is staying. It leaves your saved choices and other devices alone.
