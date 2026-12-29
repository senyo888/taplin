# Taplin

![Taplin — Home Assistant AI companion, with Sprout, Bubble and Ember](docs/assets/taplin-hero.png)

<!-- ha-marketplace:exclude-start -->

[![Latest Taplin release](https://img.shields.io/github/v/release/senyo888/taplin?label=Release&color=2867a8)](https://github.com/senyo888/taplin/releases/latest) [![Marketplace Dashboard installation guide](https://img.shields.io/badge/Marketplace-Dashboard-197190)](https://github.com/senyo888/taplin/blob/main/docs/installation.md) [![Home Assistant 2026.12.2 or later](https://img.shields.io/badge/Home%20Assistant-2026.12.2%2B-126e91?logo=homeassistant&logoColor=white)](https://github.com/senyo888/taplin/blob/main/docs/compatibility.md) [![MIT software licence](https://img.shields.io/badge/Code-MIT-465c80)](https://github.com/senyo888/taplin/blob/main/LICENSE)

[![Visit the Taplin website](https://img.shields.io/badge/Project%20site-147369)](https://senyo888.github.io/codex-pets/taplin/) [![Star Taplin on GitHub](https://img.shields.io/badge/Star-28704c?logo=github&logoColor=white)](https://github.com/senyo888/taplin) [![Share feedback on GitHub](https://img.shields.io/badge/Feedback-4d609a)](https://github.com/senyo888/taplin/issues/new/choose) [![Sponsor Senyo on GitHub](https://img.shields.io/badge/Sponsor-934e78?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/senyo888)

<!-- ha-marketplace:exclude-end -->

**Tap a pet. Ask your home.** Taplin brings an animated companion to your Home Assistant dashboard. Ask which lights are still on, check another room and come back to finish the conversation. Your pet can live inside a card or float above your dashboard.

**Taplin is now in [Home Assistant’s Marketplace](https://www.home-assistant.io/integrations/marketplace/).** It’s an independent community project for Home Assistant 2026.12.2 or later.

[Take the tour](docs/tour.md) · [Latest stable release](https://github.com/senyo888/taplin/releases/latest) · [Try it offline](docs/development.md#build-and-inspect)

<!-- ha-marketplace:exclude-start -->

[![Open Taplin in Home Assistant Marketplace](docs/assets/open-in-marketplace.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=senyo888&repository=taplin&category=plugin)

Choose your Home Assistant instance or search for **Taplin** in **Settings → Marketplace**. [Installation steps](#put-a-pet-on-your-dashboard)

<!-- ha-marketplace:exclude-end -->

## Meet the launch companions

| <img src="docs/assets/bubble.png" width="128" alt="Blue house spirit with a golden star"><br>Bubble | <img src="docs/assets/sprout.png" width="128" alt="Mint-green seedling with two leaves"><br>Sprout | <img src="docs/assets/ember.png" width="128" alt="Orange fox in a teal scarf"><br>Ember |
| :---: | :---: | :---: |
| A quiet house spirit with a speech-bubble tail. | A curious seedling who waves one leaf at a time. | A little fox with a big cheer for every small win. |

In **Pet and movement**, tap a name to preview a pet. Choose **Meet your pet** for the story, then **Use pet** to save a different pet for this account and view in this browser. To keep the current default, choose **Adopt pet**. [Optional ChatGPT shares and Codex Pets files](docs/pets.md#optional-pet-links)

## A family favourite

My daughter loves Sprout. My partner wanted a pet of her own, so she made one with OpenAI’s Hatch Pets and imported it onto her Home Assistant dashboard.

If you set up Home Assistant, you probably know where every switch is. For the rest of the family, especially younger children, it can be hard to know where to start. That’s where a waving seedling comes in. One minute you’re bouncing Sprout across the screen. The next you’re tapping that familiar little face to ask, “Did I leave my bedroom light on?”

It’s worth spending as much time [choosing an assistant](docs/installation.md#what-you-need-for-chat) as choosing a pet. That’s who answers when you tap Sprout, and you’ll know whether your family prefers a quick reply or a bit of banter. On a shared login, anyone using that screen can reopen a paused conversation. Clear it with **×** before handing over the device. Reload the tab to clear paused chats on other views.

[Invite a friend from Codex Pets](#invite-a-friend) · [Make your own Taplin with Hatch Pets](#custom-pets)

## Play with your Taplin

Push or pull a floating pet across the dashboard with your finger or mouse pointer. Flick it towards an edge and watch it bounce back. When it rests, move your mouse nearby and its eyes follow the pointer.

On a supported **iPhone or iPad**, open your dashboard over HTTPS and turn on [Follow tilt](docs/usage.md#look-this-way). Tilt the screen gently and your Taplin looks in that direction. Reduced motion pauses both tilt and pointer tracking.

[Installation guide](docs/installation.md) · [Choose a pet](#meet-the-launch-companions) · [Invite a friend](#invite-a-friend) · [Get help](SUPPORT.md)

## Put a pet on your dashboard

<!-- ha-marketplace:exclude-start -->

1. As an administrator, open **Settings → Marketplace** and search for **Taplin**.
2. Open the **Dashboard** result, choose **Install**, review the stable version and confirm.
3. Reload Home Assistant in each browser or app. Catalogue installs [work without a GitHub account](https://www.home-assistant.io/integrations/marketplace/#connecting-github) or a separate HACS installation.

**Already installed through Marketplace?** Keep your existing copy. Future versions appear in **Settings → Updates**.

[Full installation guide](docs/installation.md#install-from-marketplace) · [Updates and recovery](docs/migration.md#managed-updates-and-rollback)

<!-- ha-marketplace:exclude-end -->

Bubble, Sprout and Ember come with Taplin. You can play and invite friends without setting up an assistant.

**To chat, Taplin needs a text assistant configured in Home Assistant.** Both cards and floating pets can use built-in Assist or an AI assistant allowed for your account. Built-in Assist works without a ChatGPT account.

Installation leaves your dashboards and sidebar unchanged. Open **Edit dashboard → Add card → Taplin** to choose where your pet lives.

- **Floating** · [Add Taplin to the sidebar](docs/installation.md#add-taplin-to-the-sidebar) from the card editor. Once the manager is ready, cancel the unused card. In the sidebar choose **Taplin → Start setup** to assign a pet to a person and dashboard.
- **In a card** · [Save a card](docs/installation.md#add-your-first-card) for a pet in a lakeside scene. The light at the bottom left opens settings.

[Set up Assist for chat](docs/installation.md#what-you-need-for-chat) · [Check installation](docs/installation.md#check-your-installation) · [Resume sidebar setup](docs/sidebar.md#resume-setup)

![Sprout by moonlight in a Taplin card. The settings light is at the bottom left.](docs/assets/taplin-card.png)

## Give your pet room to roam

Use **Pet and movement** to choose **Stay**, **Wander** or **Play**. Caught your pet sitting on a switch? Drag it aside and pause before letting go to place it where you want it. Choose **Stay** to keep it there. With the pet focused, use the arrow keys to move it or hold Shift for smaller steps. Reduced motion turns off automatic travel and flicks.

![A floating view has a speech-bubble paw below the toolbar. A card has a light at the bottom left. Dotted circles mark the two settings controls.](docs/assets/settings-map.svg)

- **Inside a card** · Everyone who can see the card sees a pet. [Resize the card](docs/setup.md#put-a-pet-inside-a-card) or turn off **Lake background** for a transparent, bordered card.
- **Above your cards** · An administrator can [set up a floating pet](docs/setup.md#float-over-your-existing-cards) from the sidebar or a card’s light. Choose who sees it. Hold the paw for 1.2 seconds to move it.
- **Around the house** · [Manage Taplins](docs/setup.md#manage-taplins) lets administrators review assignments, set assistant choices and copy a setup to another tab.

## Pick up a conversation

![Bubble’s text chat in a simulated home. The reading lamp is on and the upstairs lights are off.](docs/assets/taplin-chat.png)

This example uses simulated replies. Taplin opens **text** Assist. Your administrator can [choose which assistants to offer](docs/setup.md#available-assistants) in either layout. Check the name before sending. An assistant may control devices or use an external provider.

Opening chat sends no prompt. **Send** or Enter submits your message. With a saved assistant, tap the pet to pause and return to the same view in this tab within five minutes. **Use until close** ends the chat when you put the bubble away. **×** clears the current chat in Taplin. Home Assistant and providers may keep history. [Chat controls](docs/usage.md#chat) · [Privacy](docs/privacy.md)

## Invite a friend

Meet seven visiting friends from [Codex Pets](https://github.com/senyo888/codex-pets) right in the picker. Taplin keeps your usual pet saved while a friend takes its place.

From the paw or settings light, open **Pet and movement → More pets → Codex Pets**. Try **Say hello** and choose **Invite to stay**. If you already have a visitor, **Replace friend** ends their visit on every view hosting them.

One visitor can stay per account, browser and Home Assistant address. **Manage visit** lets you take your guest to another view, return to your regular pet here or end the visit everywhere in this browser. [See the illustrated walkthrough](docs/tour.md#invite-a-friend) · [How visits are saved](docs/usage.md#invite-a-friend)

### Special guests

From 1 December to 5 January, look for a **Knock knock** speech bubble. Tap your pet for a clue, then choose **Open paw → Open the door**. Or go straight to **Pet and movement → Special guest** to meet Pocket Santa. Choose **See the gift** for a surprise.

Choose **Invite Pocket Santa**, or **Replace friend** if someone is already visiting. He can stay past January. To send him home at any time, select **Manage visit → End visit** and confirm. [Answer the door](docs/tour.md#answer-a-knock)

### Custom pets

If you’re making a pet together, let everyone pick a detail. Here’s an idea to try with **OpenAI’s Hatch Pets**.

> Make a tiny hedgehog in yellow wellies. Give it a shy wave and a great big jump when it’s excited.

You can also pick a ready-made pet from [Codex Pets](https://github.com/senyo888/codex-pets). Once you have the [two compatible pet files](docs/pets.md#choose-a-local-pair), you can bring it home.

1. On the dashboard where you want your pet, tap the paw or the card’s light.
2. Open **Pet and movement → More pets → Local files**. Select `pet.json` and `spritesheet.webp` together.
3. Preview your pet. Choose **Adopt pet on this browser** to keep it on this view, or **Invite friend** to preview a visit. Confirm with **Invite to stay**. If someone is already visiting, **Replace friend** ends the previous visit on every view hosting that guest.

Your choice stays with your account in this browser or app at this Home Assistant address. Keep both files if you want to bring the same pet to another device.

**Could your pet knock on someone’s door?** [Submit it to Codex Pets](https://github.com/senyo888/codex-pets/issues/new?template=add-your-pet.yml) and include an optional [Special Guest request](https://senyo888.github.io/codex-pets/taplin/#special-guest). If you’ve already submitted your pet, comment on the original issue. Submissions are public. Taplin chooses guests separately from catalogue listings.

## Help and support

[Documentation](docs/README.md) · [Troubleshooting](docs/troubleshooting.md) · [Compatibility](docs/compatibility.md) · [Support](SUPPORT.md) · [Report a security concern](SECURITY.md)

[Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [MIT software licence](LICENSE) · [Artwork and credits](docs/brand.md)

Bubble, Sprout and Ember by Senyo via [Codex Pets](THIRD_PARTY_NOTICES.md), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The portraits use the original Codex Pets previews. The header and examples crop, scale and arrange frames. See the [full credits](THIRD_PARTY_NOTICES.md). Taplin is an independent community project with no affiliation to Home Assistant, HACS or OpenAI.

---

<p align="center">
  Explore our other projects<br>
  <a href="https://senyo888.github.io/humidity-intelligence/"><img src="docs/assets/project-humidity-intelligence.svg" alt="Humidity Intelligence →" width="268"></a>
  <a href="https://senyo888.github.io/thermal-intelligence/"><img src="docs/assets/project-thermal-intelligence.svg" alt="Thermal Intelligence →" width="268"></a>
</p>
