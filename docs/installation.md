# Install Taplin

Find **Taplin** in the default catalogue under **Settings → Marketplace**. [Install from Marketplace](#install-from-marketplace) as a **Dashboard** item. You don’t need a [GitHub connection](https://www.home-assistant.io/integrations/marketplace/#connecting-github), a repository URL or a separate HACS installation. See the [installation checks for 1.0.2](compatibility.md#taplin-102).

**Already installed through Marketplace?** Keep your existing copy, even if you used **Add from link**. Look for Taplin in **Settings → Updates** when a new version is available. [Back up and update](migration.md#managed-updates-and-rollback) without adding a second resource.

**Already using the preview?** Keep it installed. A direct upgrade from a preview remains unverified. [Back up your settings and review the upgrade steps](migration.md#managed-updates-and-rollback). Skip commit IDs and proceed only if Marketplace offers the stable version. Marketplace cannot reinstall the preview.

![Search for Taplin in Marketplace, install and reload, then open Taplin under Add card.](assets/custom-route.svg)

## What you need

- Home Assistant **2026.12.2 or later**. If you’re on an earlier version, [update Home Assistant first](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/).
- An administrator account in Home Assistant and a storage-managed dashboard you can edit.
- An editable Sections or Masonry tab to open the card picker. You can close it without adding a card. The floating pet can live on a different tab, including a supported Panel view. Use one Taplin per view.

Taplin includes Bubble, Sprout and Ember. The steps below require no YAML, separate pet downloads or ChatGPT sign-in. [Check the tested environment](compatibility.md).

## Install from Marketplace

Both routes open the same **Dashboard** listing for `senyo888/taplin`. On your first visit, review the Marketplace community software notice before continuing.

- Go to **Settings → Marketplace → Browse**, search for **Taplin** and open the result.
- **[Open in Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=senyo888&repository=taplin&category=plugin)** uses [My Home Assistant](https://www.home-assistant.io/integrations/my/), enabled by default. If prompted, choose your instance and select **Open link**. If the button returns **404** before you see the listing, use search.

1. Choose **Install** and review the offered version. If you see only a commit ID, beta or release candidate, stop and [check the listing](troubleshooting.md#installation). For the [latest stable version](https://github.com/senyo888/taplin/releases/latest), confirm **Install**.
2. Reload each browser or app. In our [Core 2026.12.2 tests](validation.md#live-catalogue-installation-on-29-december-2026), reloading was enough when the `www` folder already existed at startup. When it was missing, we had to [restart Home Assistant once](troubleshooting.md#installation) and reload again.
3. [Open the Taplin editor](#open-the-taplin-editor) to choose a floating pet or a standalone card. Installation leaves your dashboards and sidebar unchanged.

Home Assistant loads dashboard resources across dashboards. Choosing one view limits where the pet appears. Use a separate instance for an isolated trial.

## Custom Marketplace repository

If you previously added a stable release by link, Marketplace can [recognise the existing installation](compatibility.md#taplin-102) when the catalogue refreshes. Leave the single managed resource in place. [Check your installation](#check-your-installation) after an update.

If you installed files manually, [check the migration limits](migration.md#changing-installation-method) before adding a managed copy. If you used HACS before updating Home Assistant, [check the migrated resources](migration.md#managed-updates-and-rollback).

## What you need for chat

You can move your pet and invite visitors without an assistant. **Chat needs a text assistant configured in Home Assistant.** Taplin passes your message to that assistant. Its conversation agent decides how to answer.

### Choose or create an assistant in Home Assistant

As an administrator, open **Settings → Voice assistants → Assistants**. If you already have a suitable assistant, keep it and note its name. You can use the same assistant with several pets.

To create one just for Taplin, choose **Add assistant**.

1. Give it a name you’ll recognise, such as **Taplin**, and select your language. The name is yours to choose.
2. Under **Conversation agent**, choose **Home Assistant** for built-in Assist. For either layout you can also choose an AI conversation agent you’ve already set up in Home Assistant.
3. Taplin uses text. You can leave **Speech-to-text**, **Text-to-speech** and the wake word off. Choose **Create**. You can leave Home Assistant’s preferred assistant unchanged.
4. Open Assist in Home Assistant, select the assistant by name and try “What time is it?” Check which agent you’re using before sending. Some AI providers can receive your message and home context or charge for use.

Already installed Taplin? [Connect your pet](#connect-the-pet-to-your-assistant) or [allow an assistant for a resident](#allow-an-ai-assistant-for-a-resident).

## Open the Taplin editor

As an administrator, open an editable Sections or Masonry tab. For a standalone card, use the tab where you want the pet to live.

Choose **Edit dashboard → Add card**. Select **By card** if the picker shows entities. Search for **Taplin** and select it. If the card is missing, [check the existing module](troubleshooting.md#installation). Keep a single Taplin resource.

With the editor open, choose a [floating pet](#add-taplin-to-the-sidebar) or a [standalone card](#add-your-first-card).

## Add Taplin to the sidebar

Choose this route for a floating pet. The [card](#add-your-first-card) is optional.

1. At the top of the [Taplin editor](#open-the-taplin-editor), choose **Add Taplin to sidebar**. Review the new administrator dashboard and choose **Create sidebar entry**. Keep the editor open.
2. Wait for **Taplin is ready**. Choose **Cancel** in the card editor, then **Done**. This discards the unsaved card. Home Assistant has already saved the manager.
3. Open **Taplin** in Home Assistant’s sidebar. Choose **Start setup** to [assign a floating pet](setup.md#float-over-your-existing-cards), or **Manage Taplins** to review assignments.

You only need to add the manager once. Residents use their pets on the views you choose. [Find both dashboard icons](sidebar.md#dashboard-icons) or [resume setup or remove the sidebar entry](sidebar.md).

## Add your first card

Use this route for a pet inside a card. You can skip the sidebar controls. Choose a regular Sections or Masonry tab without a floating Taplin. Use a unique tab path or [check the numbered fallback](setup.md#put-a-pet-inside-a-card). Subviews are unsupported.

1. In the [Taplin editor](#open-the-taplin-editor), pick Bubble, Sprout or Ember. Leave **Wander** and **Auto** selected to start.
2. Choose **Save**, then **Done**. Your pet appears in a lakeside scene. [If the card stays paused](troubleshooting.md#installation), reload this dashboard once. For a transparent card, tap the lower-left light and turn off **Lake background**. Reduced motion keeps it still.

![Sprout on a Taplin card with the optional lake scene. Tap the light at the bottom left for settings.](assets/taplin-card.png)

In a Sections dashboard, open **Layout** to adjust the card in columns and rows. Taplin starts at 12 columns by 3 rows. In Masonry, use the height slider. [Card setup](setup.md#put-a-pet-inside-a-card)

## Check your installation

On the Taplin welcome page select the paw, or on a card select the light. Choose **Quick start → Check installation**. This administrator check reads files from Home Assistant. Allow about **28 MB** for the [Marketplace ZIP](marketplace-zip.md) or **73 MB** for the standalone script before transport compression. On a slow connection the check can time out. Choose **Back** to stop.

![A fresh card passes all five installation checks. Floating setup says None saved.](assets/taplin-check.png)

Look for a passing **Launcher and version** check. The Marketplace and Taplin versions should agree for a stable release. Check that both show the version you selected. Earlier preview installations used a commit ID in Marketplace.

**None saved** means Taplin found no saved floating rules in this installation. A new card can show **Configured** if another view already has rules. If the version check fails, [repair the installation](troubleshooting.md#installation) before changing any pet settings.

| Check | What it confirms |
| --- | --- |
| Bubble, Sprout and Ember | All three resident sheets match. |
| Visitors and previews | The seven friends, Pocket Santa and all seven previews match. |
| Launcher and version | Taplin checks the registration and verifies that the running launcher and freshly served file agree before and after the artwork checks. |
| Floating setup | Taplin checks shared floating settings across views. Check individual assignments in [Manage Taplins](setup.md#manage-taplins). |
| Text assistant listed | Taplin found a compatible assistant for the administrator. Verify resident choices separately. If this is the only failed check, you can still play with your pet. [Set up chat](#what-you-need-for-chat) and choose **Check again**. |

No message is sent. After an [update](migration.md#managed-updates-and-rollback), open each floating view and check the pet, paw and assistant choices. If you expected assignments and see **None saved**, check setup even if all five checks passed. [Troubleshoot a failed check](troubleshooting.md#installation).

Choose **Back** twice, then **×**. To choose your own pet, go to the assigned dashboard tab and open **Pet and movement** from its paw or card light. Tap a different name to preview it, then choose **Use pet**. To keep the current default, choose **Adopt pet**. Reload that tab to check your choice. Changing the welcome page’s pet affects only that page. For a floating pet’s starting choice, use [Manage Taplins](setup.md#manage-taplins). To change a card’s starting pet, edit and save the card.

## Start a chat or let your pet roam

### Connect the pet to your assistant

After adding the card or floating pet, tap it on the dashboard where you want to chat. Choose the assistant by name. For an AI agent, read the warning and tick **Allow this agent for this Taplin** if you agree. Select **Use as default**. Opening the chat sends no message.

Taplin remembers the default for your account, view and browser. With a saved assistant, tapping the pet to hide the bubble pauses your chat and draft for up to five minutes. Tap the pet again on the same view to return. **×** clears the open chat.

If storage is unavailable, **Use until close** starts a temporary chat. Hiding that bubble discards the conversation and draft immediately. Changing pets keeps your assistant choice. To switch assistants, tap **Change assistant** (the two arrows in the chat header). Confirming a new choice clears the current conversation.

If you see **Knock knock**, [close the clue](usage.md#someone-at-the-door) and tap the pet again to chat. The assistant name comes from your Home Assistant setup. In this sample home it’s called Local.

![Bubble’s assistant selector showing Local as the preferred built-in assistant and the Use as default button.](assets/taplin-assistant.png)

Check the assistant name before sending. Try “What time is it?” or close the bubble without sending anything. [How chat and privacy work](usage.md#chat)

### Let your pet float

[Assign a floating pet](setup.md#float-over-your-existing-cards) from **Taplin → Start setup** in the sidebar or **Set up Taplin** under a saved card’s light.

### Allow an AI assistant for a resident

Residents start with **Built-in only**. [Choose the assistants to offer](setup.md#available-assistants) in the saved card’s editor or in **Manage Taplins** for a floating assignment. Reload the affected view on the resident’s device and check the list before sending anything.

[Take the tour](tour.md) · [Update](migration.md#managed-updates-and-rollback) · [Remove Taplin](migration.md#remove-a-managed-installation) · [Troubleshooting](troubleshooting.md) · [Compatibility](compatibility.md)

Sprout and Bubble by Senyo via [Codex Pets](../THIRD_PARTY_NOTICES.md), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The screenshots show cropped and scaled frames in a fictional home.
