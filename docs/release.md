# Taplin 1.0.0 · A pet is for dashboards, not just for Christmas

**Draft only.** Version 1.0.0 is unpublished. The [custom Marketplace repository](installation.md#custom-marketplace-repository) is reserved for stable releases.

## Short description

An animated dashboard pet for Home Assistant. Tap to chat with Assist or flick your floating Taplin to bounce it off the edge.

## Introducing Taplin

Which lights are still on? With a [text assistant set up in Home Assistant](installation.md#what-you-need-for-chat), tap Ember on your dashboard and ask. On a card or small screen, look for the fox in the chat header. With a saved assistant, tap the fox to pause. Visit another dashboard in the same browser tab, then return to the original view within five minutes and tap the fox to continue. **×** clears the chat. If you chose **Use until close**, hiding the chat or changing views clears the draft too.

Choose **Bubble**, a quiet house spirit, **Sprout**, a curious seedling, or **Ember**, a fox who celebrates every little victory. Try a different pet whenever you like. Your assistant stays the same.

- Choose a lakeside scene or a **transparent card** beside your controls or let a companion **float over a chosen view**.
- Pick **Stay**, **Wander** or **Play**. Adjust the pet’s size or move the settings paw.
- Use your finger or mouse pointer to push or pull a floating Taplin across the dashboard. Flick it towards an edge to see it bounce. The arrow keys move it in steps.
- Move your mouse near a resting pet and its eyes follow the pointer. On a supported iPhone or iPad, use HTTPS and enable **Follow tilt** to let your pet look where you tilt.
- [Invite a friend](tour.md#invite-a-friend) from Codex Pets. One visitor can stay across several views for your account in this browser at this Home Assistant address. Special guests like Pocket Santa share that place. Choose **Manage visit → End visit** when it’s time to say goodbye.
- Preview a compatible custom pet from two local files. Save it for this account and view or try it temporarily.
- Choose a text assistant available to you. Cards and floating pets both support built-in Assist and configured AI agents. Administrators can choose which assistants a resident sees.

[Feature tour](tour.md) · [Custom repository guide](installation.md#custom-marketplace-repository) · [Compatibility](compatibility.md)

## Before using Assist

Taplin sends no prompt when you open a chat. Pressing Send or Enter can trigger real actions. Home Assistant and the selected provider may keep history. People sharing one signed-in account on a tablet share that account’s preferences. [Review privacy](privacy.md) and keep the normal Assist shortcut available.

## Knock knock. It’s Pocket Santa.

One parcel left. The label just says “Dashboard”. From 1 December to 5 January, tap your pet when **Knock knock** appears. Choose **Open paw → Open the door**, or visit **Pet and movement → Special guest**. Try **See the gift**. Choose **Invite Pocket Santa** to welcome him. If a friend is already visiting, **Replace friend** ends that visit across the views hosting them. Santa can stay after Christmas. [Meet your guest](tour.md#answer-a-knock)

## Candidate review

Follow the [promotion sequence](distribution.md#promotion-sequence) before using this draft.

| Item | Status |
| --- | --- |
| First route | Marketplace custom repository, Dashboard category. Default catalogue submission comes later. |
| Release header | Below the title, pair `taplin-1.0.0-special-guest.gif` with `taplin-1.0.0-special-guest-static.png` for reduced motion. Keep the artwork credits in the release notes and both files outside `taplin.zip`. See [D90](decisions.md). |
| Intended deliverable | A Marketplace dashboard plugin with three residents, seven year-round visitors and Pocket Santa as a special guest. The [verified ZIP](marketplace-zip.md) is a private preview. |
| Known limits | Requires Core 2026.12.2 or later. [Private Linux trials](installer-trial.md) covered local release fixtures. The [public branch trial](validation.md#public-marketplace-installation) covered RC2 and RC3 before the preview ended. A tagged download and real update offer remain unverified. Media permissions, tilt and keyboard behaviour vary. |
| First installation | [Add the custom Dashboard repository](installation.md#custom-marketplace-repository), install Taplin, [add the manager](sidebar.md), verify the five checks and test a standalone card separately. Confirm removal and recovery separately. |
| Credits | [MIT software](../LICENSE) · [Pet artwork and profiles](../THIRD_PARTY_NOTICES.md) under CC BY 4.0 · [Brand assets](brand.md) |

Use the [private version rehearsal](marketplace-zip.md#versioned-rehearsal) to check the candidate. Omit example labels from the announcement. Before publishing, record the approved version and source revision, final ZIP and member digests and tested client range. Confirm artwork distribution, support and security reporting, public history review, unfiltered validation and the intended delivery route. After publication, confirm real discovery and installation before announcing availability. Keep installation, updates, removal and default listing as separate evidence. [Release gates](distribution.md#promotion-sequence)
