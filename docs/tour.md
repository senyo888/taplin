# Five minutes with Taplin

These examples use a fictional home. Start with Sprout on a [floating view](setup.md#float-over-your-existing-cards) or a [card](setup.md#put-a-pet-inside-a-card). The steps below use a Home Assistant dashboard. The separate [offline demo](configuration.md#try-the-preview) uses **Pet → Try sample** for Ember. Its chat clears when you tap the pet again. Use a dashboard for the adoption and pause steps.

## Find the controls

![Tap the paw below the toolbar on a floating view, or the small light in the bottom-left corner of a card. Dotted rings are annotations.](assets/settings-map.svg)

Tap the **pet** to talk. Use the **paw or light** for settings. If a floating pet covers a switch, drag it aside or choose **Hide pet**. The settings control stays available so you can bring it back.

## Your first visit

Administrators see this guide when they open [Taplin in the sidebar](sidebar.md). **Hide guide** leaves the pet and paw in place. A standalone card starts directly with the pet. You can always open **Quick start** from its light.

![Taplin guide with a pointer to the settings paw and another to the pet. Administrators can start setup or manage existing assignments.](assets/taplin-welcome.png)

## Try a different pet

1. Open **Pet and movement**, select Bubble and choose **Meet your pet**. Read the story and return to the picker.
2. Choose **Play** and then **Cancel**. Check that your original pet is still there.
3. Select Bubble again, leave **Wander** selected and choose **Use pet**. Reload this view. The picker should now show Bubble as **Adopted** if browser storage is available.

![Bubble selected for preview with Use pet at the bottom right.](assets/taplin-preview.png)

Already like the **Default** pet? Choose **Adopt pet** to keep it for this view in this browser, even if an administrator changes the default later.

Want a pet of your own? Open **More pets → Local files** and select the matching [manifest and WebP](pets.md#choose-a-local-pair) together. A temporary preview lets you try the animation before saving.

## See how the movement changes

| Pick | Watch for |
| --- | --- |
| Stay | Your pet stays in place. Idle animation can continue. |
| Wander | A glide to another spot, then a rest of 15 to 120 seconds. |
| Play | A mix of glides and rebounds. The next trip might be a quiet one. |

Use **Pet size** at the bottom of settings to resize the pet. Reduced motion turns off automatic travel and flicks. You can still move a floating pet yourself.

## Move from a card to a floating view

In the sidebar, an administrator can choose **Taplin → Start setup**. A standalone card’s light also offers **Set up Taplin**. Choose another eligible tab, select an audience and review the starting pet and size. Marketplace saves the rule on a separate hidden settings dashboard. The manual kit updates the module registration. Where available, **Undo** restores the previous rule from that screen. [Read the setup steps](setup.md) before applying.

Reload the selected view. Your cards should stay in place. Look for the paw below the toolbar. Hold it for 1.2 seconds, drag it and choose **Save new paw location**. **Reset paw** restores automatic placement.

## Give your Taplin a push

Try this on a floating view with reduced motion off.

1. Touch the pet or click it with your mouse and keep holding. Push it across the dashboard, then pull it back. You can even catch it mid-glide.
2. Flick it towards an edge and let go while it’s moving. Watch it coast, bounce back and slow to a stop.
3. Want to park it beside a favourite card? Drag it there and pause before releasing. **Wander** and **Play** can resume after a rest. Choose **Stay** to keep it there. Moving the pet leaves chat closed.

With a keyboard, focus the pet and use the arrow keys. Hold Shift for smaller steps or press Home to reset its position. Inside a card the pet roams within the border and you can scroll over it.

## Catch their eye

Try this while your pet rests. Reduced motion pauses both pointer tracking and tilt.

On a computer, move the mouse pointer slowly around your resting pet. Can you get it to look up? Now move the pointer away.

On a supported iPhone or iPad, open Home Assistant over HTTPS. Tap the paw or the card light and switch on **Follow tilt**. Allow motion access if asked, hold the device normally and wait for **On**. Close settings and gently tilt towards one side. Your resting pet looks that way. [Tilt settings and troubleshooting](usage.md#look-this-way)

## Try a conversation

Tap the pet. If you see an invitation, dismiss the clue first. Choose your [assistant](installation.md#start-a-chat-or-let-your-pet-roam) if prompted. Check the name before sending. Opening the chat can load the list without submitting a question.

![A fictional conversation with Bubble. The user asks which lights are on, then follows up about upstairs.](assets/taplin-chat.png)

This example uses simulated replies. The [offline preview](configuration.md#choose-an-assistant) has its own canned responses. A real assistant may run tools or contact a provider.

1. Type a question. Tap the up arrow (**Send**) or press Enter to submit it. Shift+Enter adds a line.
2. With a saved assistant, type a follow-up and tap the pet in the header to pause. **Use until close** discards the draft when the bubble closes. Switch views, then come back to this view and tap the pet within five minutes.
3. Check your draft. Send it when ready, or tap **×** to clear the conversation. The pencil (**New chat**) starts over with the same assistant.

[Pause and return](usage.md#pause-and-return) · [Browser storage and history](privacy.md) · [Troubleshooting](troubleshooting.md)

## Invite a friend

Try inviting Bella to keep you company on Bubble’s card. Tap the card’s light or a floating pet’s paw, then **Pet and movement → More pets → Codex Pets**. Pick Bella. **Say hello** previews her greeting. **Maybe later** leaves Bubble in place.

![Bella’s preview explains where the visit is saved. Say hello, choose Maybe later or Invite to stay.](assets/taplin-friend.png)

Choose **Invite to stay**. Bella takes Bubble’s place on this view. Reload and check **Pet and movement**. Bella now says **Visiting** and you’ll find **Manage visit** beside the title.

| What you want | Choose in Manage visit |
| --- | --- |
| Have Bella on another view too | **Use on this view** on that other Taplin |
| Bring Bubble back here and keep Bella available | **Return to regular pet** |
| Say goodbye everywhere in this browser for this account and address | **End visit**, then confirm **End visit** |

There’s room for one visitor. Choosing **Replace friend** brings the new friend to this view and restores the regular pet on other views that hosted the old friend. If your app changes Home Assistant addresses when you leave Wi-Fi, [return to the original address](usage.md#invite-a-friend) before inviting again.

## Answer a knock

When **Knock knock** appears, tap the pet for a clue. The hint itself does not respond to taps. Open the paw and choose **Open the door**, or go straight to **Pet and movement → Special guest**. Choose **See the gift** to play along. **Maybe later** leaves your pet as it was.

![Pocket Santa with his last parcel and a choice to invite him or wait.](assets/taplin-guest.png)

Choose **Invite Pocket Santa** or, if Bella is still visiting, **Replace friend**. Opening the door silences the knock for this season. The seasonal invitation ends after 5 January, but Santa can stay as long as you like.

When it’s time to say goodbye, open **Pet and movement → Pocket Santa · Manage visit → End visit** and confirm. That works year-round. Your saved pet comes back, or the dashboard default if you haven’t adopted one. [Special guest details](usage.md#someone-at-the-door)

## Find a floating pet

Open **Taplin → Manage Taplins** in the sidebar or **Set up Taplin → Manage Taplins** under a card’s light. Search for a pet, person or dashboard. In this sample home, Alex sees Ember. The administrator has invited Pocket Santa to visit instead. Editing the shared default and ending a visit are separate actions.

![Tablet view of Manage Taplins. Two assignments share the Living room tab. Only the administrator’s own visit is listed.](assets/taplin-manage.png)

All screenshots show a fictional home, with reduced motion on. [Pet artwork and profiles by Senyo via Codex Pets](../THIRD_PARTY_NOTICES.md) are shown at dashboard size under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
