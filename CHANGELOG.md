# Changes

## Marketplace listing · 29 December 2026

- Taplin [joined Home Assistant’s default Marketplace catalogue](https://github.com/hacs/default/pull/17138). [Search for Taplin](docs/installation.md#install-from-marketplace) to install it. Existing Marketplace users can [keep their installation](docs/migration.md#managed-updates-and-rollback) and use **Settings → Updates**.
- The listing changed how people find Taplin. The [1.0.2 release](https://github.com/senyo888/taplin/releases/tag/1.0.2) and its files are unchanged.

## 1.0.2

- The README and installation guide point to the latest stable version and explain how to update an existing Taplin without adding another resource.
- The offline Marketplace test now checks both checksum files when the installer falls back to the standalone script.
- Pet behaviour, artwork, chat and saved settings are unchanged from 1.0.1.

## [1.0.1](https://github.com/senyo888/taplin/releases/tag/1.0.1) · 24 December 2026

- **Open in Marketplace** takes you to Taplin in your Home Assistant instance. You still confirm installation there. At launch, **Add from link** was also available.
- A self-contained JavaScript file now supports installers that need a single file. Marketplace prefers the ZIP. Install once and keep one Taplin resource.
- Standalone setup allows extra time to verify the larger file over a slow connection.
- Setup rechecks the dashboard and installer before saving if a reinstall changes the file at the same address.
- The tested [catalogue download path](docs/marketplace-zip.md#installer-results) fetched both files, about 64 MB. A normal custom install fetched the 27 MB ZIP.

## [1.0.0](https://github.com/senyo888/taplin/releases/tag/1.0.0) · 21 December 2026

### Highlights

- Search for **Taplin** in Home Assistant’s [icon picker](docs/sidebar.md#dashboard-icons) to use the speech paw or house on your cards and dashboards.
- Give Bubble, Sprout or Ember a [card or a floating home](docs/installation.md). Play with your pet without setting up chat, or connect a [Home Assistant text assistant](docs/installation.md#what-you-need-for-chat).
- Push, pull or flick a floating pet. Try pointer tracking or, on a compatible iPhone or iPad over HTTPS, [Follow tilt](docs/usage.md#look-this-way).
- [Invite a friend](docs/tour.md#invite-a-friend) from Codex Pets, bring your own pair of files or answer Pocket Santa’s knock. Ending a visit brings back your regular pet.

### Installation and recovery

- The Marketplace branch preview has ended. The first release used **Add from link** on Home Assistant 2026.12.2 or later. [Keep an existing preview installed](docs/migration.md#backup-and-recovery-for-both-builds) and skip updates labelled with a commit ID.
- Fixed a card that could stay paused after **Save → Done**. It now resumes once Home Assistant confirms the current session.

## Preview changes

- Replacing a dedicated Taplin view with another view type closes its chat and removes its controls even if the tab address stays the same.
- Managed installations recheck the module registration before using a settings response. If an update replaces the module mid-read, reload Home Assistant to use the new version.

- The picker offers seven year-round visiting friends. Pocket Santa remains a separate special guest. Existing saved visits and custom imports stay on the device.

- Both editors flag assistants whose names still look identical after Taplin adds pipeline IDs. Administrators can rename those assistants in Home Assistant or choose others.
- Leaving the installation check stops further settings lookups even when a request is still in flight.
- The local builder checks both output files and the build directory for links before replacing either file.

- Taplin clears the conversation when Assist refuses access or a refreshed picker loses the selected assistant. Managed dashboards discard paused drafts when a settings check detects withdrawn access. A change reversed between checks can go unseen.

- Switching accounts closes the previous account’s chat and pet picker. If Home Assistant goes offline during a request, Taplin reminds you to check the result before retrying.
- Reopening the file picker cancels an unfinished import. Returning from Files checks the active session before reading the selected pair. If repeated connection problems prevent verification, Taplin releases the dashboard controls.
- Editing another tab preserves the current draft even on a numbered shortcut. Taplin limits unanswered settings reads. Backup recovery shows pipeline IDs for same-name assistants and stops if two labels still look identical.

- A link-only trial rechecks access after a browser history restore. Sidebar setup can recover from a timed-out check in a hidden tab. A late Save or Forget in the offline preview preserves a newer position saved in another tab. Closing the picker after the local change commits reloads the saved choice.

- Administrators can [add Taplin to the sidebar](docs/sidebar.md) without saving a card, resume interrupted setup and remove the manager while keeping assigned pets.

- Standalone cards and floating pets offer the same [assistant choices](docs/setup.md#available-assistants). Administrators can choose eligible AI agents and offer specific assistants to each resident. Existing resident cards start with built-in Assist. Installing the preview leaves your sidebar unchanged.

- The [tour](docs/tour.md) shows how to push, pull and bounce a floating pet, try mouse and tilt tracking, invite a friend and say goodbye to a special guest.

- The [installation walkthrough](docs/installation.md) now shows a fresh installation, choosing an assistant and [continuing a conversation](docs/tour.md#try-a-conversation). [Support](SUPPORT.md) separates everyday questions from private reports.

- The Marketplace installation check now shows the verified version. A cached launcher running under a different version’s address pauses setup before any change. [Release rehearsals](docs/marketplace-zip.md#versioned-rehearsal) check tags, ZIP contents, checksums and saved choices through updates and rollback.

- The manual and Marketplace builds share free movement over dashboard controls, short-view detection and equivalent view matching.
- The pet picker offers one primary action for the configured default. The guest invitation explains where a visit is saved. The manager announces search results and avoids repeated dashboard names.
- A managed import waits for fresh permissions on return from the system file picker. A change to the current view’s assistant policy blocks a stale send. Guest restoration rechecks the account before reading artwork.
- The picker describes what a temporary adoption will replace. With reduced motion on, assistive technology gets the same movement hint as the visible one.
- See the [illustrated tour](docs/tour.md) and [installation and recovery checks](docs/validation.md#combined-candidate).

## Offline trials

- Administrators can [manage floating Taplins](docs/setup.md#manage-taplins) in one place. Search assignments, spot missing tabs, edit assistant choices or copy settings to another tab for the same audience. The manager closes when the administrator session changes.
- A saved guest such as Pocket Santa now appears separately in the manager on the browser that invited them. Search finds your hosting assignments and copying a setup leaves the visitor in place.

- The [Marketplace ZIP](docs/marketplace-zip.md) now has a reproducible 19-file build. On request, administrators can check the installed version, artwork, floating setup and assistant list. The check catches a launcher change during an update even when the resource address stays the same.

- The [Marketplace candidate](docs/installer-trial.md) now requires Home Assistant 2026.12.2 or later. Linux trials verified migration of a legacy fixture and recovery from an interrupted registration by reinstalling the current version.

- The [split installation candidate](docs/delivery.md) can recover after a missing or corrupt pet image is repaired. It retries the image once without clearing the browser's saved choices.

- A [short dashboard](docs/settings-recovery.md#disposable-core-trial) with just one card can now show its assigned pet and paw in the managed candidate. Taplin checks the visible card area when the first check lands in blank space.

- With a saved assistant, Text Assist opens in the chat bubble while Taplin checks availability. This removes a brief flash of the larger assistant picker. The bubble keeps its position until it needs to move clear of the keyboard. See [opening and rotation checks](docs/validation.md#keyboard-opening-and-rotation).

- [Visiting friends](docs/usage.md#invite-a-friend) recover from a stalled storage read or an interrupted save. Opening a view with a healthy guest loads only the guest artwork. If the guest image cannot be read, the regular pet and **End visit** remain available when their records are readable.

- [Managed settings](docs/settings-recovery.md) keep floating assignments separate from the installer. Administrators can download a backup, review recovery and check for missing assignments.

## Earlier private beta changes

- Keep the pet and paw available after a dashboard shortcut when Home Assistant still lists the previous tab. Preserve an open chat when the Companion app removes its sign-in flag. Reject ambiguous card addresses and recheck the active tab before Send.

- A dashboard’s [equivalent addresses](docs/validation.md#equivalent-view-addresses) now open the same pet and paw when Home Assistant confirms the same tab. Numbered links use the tab’s saved pet, assistant, size, movement and paw settings.

- The [Panel update](docs/validation.md#panel-movement-during-resize) lets pets cross and rest on buttons. Drag your pet aside to use a covered button. Interrupted trips keep their position.

- Keep tablet chat steady when the keyboard reports small height changes or pans to show the cursor. Leave the floating pet layer in place while chat is open.

- The seasonal hint now reads **Knock knock** and **Tap to open**. It stays for one minute and never repeats on a timer. Opening the door silences it for the season.
- Show the number of available assistants in resident setup and bring the choices into view above the Review button.
- Recognise Companion’s single sign-in flag when the app opens directly on a configured dashboard. Keep the same pet, dashboard and account rules as a normal visit.
- Recheck the dashboard and account when the app opens in the background and returns without a visibility notification.
- Centre the assistant selector and keep the pet in its header regardless of where the pet was resting. **Back to chat** returns to the draft and restores typing focus.
- Keep pets visible while scrolling. The card offers a lakeside scene or a transparent background.
- Invite one visiting friend from the catalogue or local files. Ending a visit brings the regular pet back. A seasonal knock opens a clue before chat. **Open paw** leads to the special guest, and administrators can replay the knock.

- Introduce the pet and settings paw on the dedicated [welcome page](docs/usage.md#first-visit). Choose one [account](docs/setup.md#if-an-account-is-unavailable), including an administrator, or set a group default. The wizard explains unavailable choices.

- [Pause a chat](docs/usage.md#pause-and-return) for five minutes by tapping the pet or visiting another dashboard. Return to the same view and tap to continue. **×** clears it immediately.

- Introduce Taplin with a [first installation guide](docs/installation.md), an illustrated [tour](docs/tour.md) and a [single-file trial](docs/validation.md#single-file-lab-trial). Custom Marketplace installation is planned and still requires verification.

- Verify the 19 private kit files offline in START-HERE.html. Open Quick start from the paw or card light. Administrators can check a running installation without sending a message.

- Configure a floating companion by dashboard, tab and audience with [Set up Taplin](docs/setup.md). Review and undo a single change. Add a resizable standalone Taplin card through the Home Assistant card editor.

- Keep the pet picker steady when comparing companions. The previous preview stays visible while the next one loads. Labels distinguish a dashboard default, an adopted pet and a temporary choice.

- Recover the floating pet and paw after a slow refresh or dashboard redraw. Pause the search in the background and recheck access before showing either control.

- Keep the message field above the phone keyboard during pan and resize. Handle Return after dictation and request the device’s own spelling and predictive text tools in full chat.

- Remember **Follow tilt** for this account on this device after the first reading. Pause when hidden and try to resume when the pet returns. Use **Retry tilt** if the app needs a new tap.

- Renamed the project to Taplin. Existing views, saved preferences, artwork and dashboard links remain compatible. See [migration and rollback](docs/migration.md#upgrading-from-tapling).
- On reload, show the saved pet or dashboard default without briefly displaying the built-in sprout first.
- Resize the pet at the bottom of settings. Larger touch screens get a 15% larger pet and more room for messages by default. Enter sends in full chat and Shift+Enter adds a line. The pet moves into the header when space is tight.
- Keep phone chat below the status area as the keyboard moves. The header stays in reach when a long reply or warning needs scrolling and space permits.

- Taplin opens text Assist from a floating companion or a transparent dashboard card. A separate opt-in overlay is experimental.
- Administrator overlays offer all eligible text assistants. [Resident rules](docs/lab.md#resident-access) can list specific choices. Full chat opens without suggested questions and explains simple built-in no-match results.
- Choose a default assistant per account, browser and view. The latest build warns that an agent may retrieve personal notes even on a simple question.
- Preview and adopt Bubble, Sprout, Ember or a compatible local pair. Choose Stay, Wander or Play. Floating pets support flicks and rebounds. Tilt gaze is optional.
- Renamed pet 010 to Bubble. Original installer links, saved adoptions and dashboard rules continue to work. See [upgrade notes](docs/migration.md#bubble-and-existing-adoptions).
- Hold the floating paw for 1.2 seconds, drag it and save a location per browser, account and view. Settings also offer keyboard movement and Reset paw. Reset position brings the pet a little closer to the edge.
- The floating paw follows the visible toolbar and safe areas. The light faces inward on either side. Pets can use the free space beside it. Play mixes Wander glides with angled rebounds.
- Added optional floating pets on named native views and a speech-bubble paw for the dashboard sidebar. Existing link-only trials keep their original behaviour.
- Added the At Home logo, a grey speech-bubble paw for floating settings, [installation guide](docs/installation.md), [tested combinations](docs/compatibility.md) and [rollback steps](docs/migration.md).
- The module and private kit carry the [MIT licence](LICENSE) and separate [pet credits](THIRD_PARTY_NOTICES.md). No saved data migration is required from the previous manual trial.
