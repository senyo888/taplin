# Get help with Taplin

**Installing Taplin?** Search for **Taplin** in **Settings → Marketplace** and follow the [installation guide](docs/installation.md#install-from-marketplace). Already installed? [Update your existing copy](docs/migration.md#managed-updates-and-rollback). Keep any preview installed, [back it up](docs/migration.md#backup-and-recovery-for-both-builds) and skip updates labelled with a commit ID.

**A chat, pet or account appeared where it shouldn’t?** Stop there and [report the concern privately](SECURITY.md). Keep the details out of public issues, comments and screenshots.

## What happened?

| Symptom | First check |
| --- | --- |
| Taplin is missing from Add card | [Check the installation](docs/troubleshooting.md#installation). Reload the app after installing. Keep a single module registration. |
| The floating pet and paw are both gone | Ask an administrator to [check the affected tab and account](docs/troubleshooting.md#when-both-the-pet-and-paw-disappear) in **Manage Taplins**. |
| The paw is there but the pet is missing | Open the paw and look for **Show pet**. Check the [current view and assignment](docs/setup.md#manage-taplins). |
| My guest disappeared | Return to the [same browser, Home Assistant address, account and view](docs/troubleshooting.md#when-a-visiting-friend-disappears). Keep app data intact. |
| My assistant isn’t listed | Ask the administrator to check [available assistants](docs/setup.md#available-assistants) in the card editor or the floating assignment. |
| I sent a message and saw an error | Check the result in Home Assistant before retrying. A command might have completed. [Chat help](docs/usage.md#chat) |
| I want to update or remove Taplin | Check [update and recovery](docs/migration.md#managed-updates-and-rollback) or [removal](docs/migration.md#remove-a-managed-installation) before changing files or settings. |

## Report a reproducible problem

[Search existing issues](https://github.com/senyo888/taplin/issues) before opening a [behaviour report](https://github.com/senyo888/taplin/issues/new?template=bug_report.md). A short example with a built-in pet on a test tab is usually enough.

> On a phone in portrait, I added Sprout to a Sections card. After saving and leaving edit mode I expected the settings light at the bottom left. The pet appeared but the light was missing.

Include version numbers, browser or app, installation route, layout, and whether you used an administrator or resident account. Distinguish a physical device from a simulation. Say whether you saw the pet, the light or the paw and when the problem began.

Leave out real names, addresses, account IDs, dashboard exports, backups, credentials, messages, imported files, raw logs and screenshots of your home. For an idea, describe [what you want to do](https://github.com/senyo888/taplin/issues/new?template=feature_request.md) with a fictional example.

[Installation](docs/installation.md) · [Tour](docs/tour.md) · [Compatibility](docs/compatibility.md) · [Privacy](docs/privacy.md)
