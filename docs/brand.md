# Taplin artwork

**At Home** is Taplin’s official logo and icon. The white centre of the paw forms a speech bubble. Its long tail points down and left. Use the same mark for all companions. See [D35](decisions.md).

At dashboard size, use the grey **speech-bubble paw** from the same artwork. Leave the house off the floating view and overlay control so the tail stays legible. Keep the coloured status light beside the paw. Leave the background transparent, including on hover. Keep the keyboard focus outline visible. The card keeps just its bottom-left light. Use the full-colour house beside the titles in settings, the picker and pet profiles. See [D36](decisions.md) and [view controls](lab.md#view-controls).

Home Assistant colours both [dashboard icons](sidebar.md#dashboard-icons) to match the theme. The compact icon uses the speech paw alone. The house uses the same four toes, pad and tail as a transparent cutout.

| Asset | Use |
| --- | --- |
| [Master SVG](assets/taplin.svg) | Scale the original square artwork with its transparent margin. Keep all four toes, the longer tail and the blue house. |
| [Transparent PNG](assets/taplin.png) | 1024 × 1024 fallback for surfaces without SVG support. |
| [Documentation header](assets/taplin-hero.png) | 1440 × 400. Scale to the available width without cropping. Use the text alternative “Taplin — Home Assistant AI companion, with Sprout, Bubble and Ember”. |

![Taplin — Home Assistant AI companion, with Sprout, Bubble and Ember](assets/taplin-hero.png)

[Sprout, Bubble and Ember by Senyo](https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets) appear under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The header crops, scales and arranges one wave frame from each original sheet on a new background. Keep the [credits](../THIRD_PARTY_NOTICES.md) with the artwork. The logo contains no pet sheet or third-party logo.

## Artwork in the repository

| Where | Origin and treatment |
| --- | --- |
| Logo, compact paw and settings light | Taplin project artwork. The compact dashboard control omits the house. Keep the mark distinct from third-party logos. |
| [README](../README.md) footer | The [Humidity Intelligence logo](https://github.com/senyo888/humidity-intelligence/blob/6d904934c61dace7857a4fdef1d04f53df69f2b0/assets/logo.png) retains its original pixels with embedded metadata removed. The [Thermal Intelligence logo](https://github.com/senyo888/humidity-intelligence/blob/6d904934c61dace7857a4fdef1d04f53df69f2b0/assets/site/thermal-intelligence-logo-96.png) uses the existing 96 px thumbnail. The [Humidity Intelligence card](assets/project-humidity-intelligence.svg) and [Thermal Intelligence card](assets/project-thermal-intelligence.svg) embed those same logos at 48 px. Each card links to the corresponding project site. |
| [Installation diagram](assets/custom-route.svg) and [settings map](assets/settings-map.svg) | Illustrated instructions. The dotted rings mark where to tap. The [Marketplace trial](validation.md#public-marketplace-installation) verified setup on 1.0.0 and the earlier branch preview. |
| [Card](installation.md#add-your-first-card), [picker](tour.md#try-a-different-pet), [visiting friend](tour.md#invite-a-friend), [assistant selector](installation.md#start-a-chat-or-let-your-pet-roam) and [chat](tour.md#try-a-conversation) | Synthetic dashboard captures. The [lake scene](../src/scenery.js) is drawn by Taplin. Screenshots show scaled frames from the credited pet sheets. The welcome page, installation check and manager also use test data. |
| [Ember fixture](pets.md#provenance) | Published sheet and a shortened sample manifest. Retain the [published source credit](../THIRD_PARTY_NOTICES.md). |
| Residents, visitors and [Pocket Santa](tour.md#answer-a-knock) | The managed package carries 11 sheets and seven previews. The [notices](../THIRD_PARTY_NOTICES.md) identify the revisions, creators, licence, profile changes and display crops. The seasonal door is original to Taplin. |

## Release artwork

The [1.0.0 header](release.md#candidate-review) shows Bubble, Sprout and Ember welcoming Pocket Santa. Its still shows the same gift reveal for people who prefer reduced motion. Both use original poses by Senyo via Codex Pets, cropped, scaled and arranged in a fictional winter dashboard scene. The animation sequences those poses. Keep [all four source credits](../THIRD_PARTY_NOTICES.md) and the [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/) with the release notes.

## Distribution scope

Under [D84](decisions.md), Sprout is the default for new cards and floating assignments. A configured pet or personal adoption takes precedence. The reviewed set includes Bubble, Sprout and Ember, the seven friends in D82 and Pocket Santa. The seven friends come from Codex Pets revision `7ec88506` and Pocket Santa from `ce401e3d`. See [the complete credits](../THIRD_PARTY_NOTICES.md) for each source and modification. The published Ember sheet preserves its browser-generated sRGB colour profile marked Google Inc. 2016.

The [MIT licence](../LICENSE) covers the original software. Keep the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) credits, source links and changes with the pet artwork and profiles, including in screenshots. Carry the notices inside the installed module. For replacements, review the source, rights, modifications and file hashes again. Keep permission records private.

Use the At Home mark to identify Taplin. Follow [Home Assistant’s name and logo guidance](https://contributors.home-assistant.io/brand/name-and-logo/). Describe compatibility in words. Do not imply certification, sponsorship, third-party endorsement or permission to use someone else’s marks.
