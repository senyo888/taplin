# Update and recovery

For a first installation, follow [Install Taplin](installation.md). This reference covers managed updates, recovery and earlier test builds. The [single-file rehearsal](validation.md#single-file-lab-trial) used one manually managed registration throughout.

The managed ZIP keeps floating rules in a hidden settings dashboard. The manual kit stores rules in the module address. Both builds include the licence and pet credits. Instructions about copying or restoring the module URL or query apply **only to manual installations**. For Marketplace, use [managed backup and recovery](#backup-and-recovery-for-both-builds). Marketplace manages the exact versioned module address. Keep it unchanged. Only the manual kit uses URL parameters for the [persistent overlay and sidebar](lab.md#floating-on-normal-visits). For a manual rollback to a build without this icon, restore the prior sidebar icon before changing the module URL. The prior [live recovery cycle](validation.md#shared-resource-recovery) used earlier manual builds.

## Floating controls

The D69 update needs no new rule or data migration. Existing assignments use the named tab even when a device opens its number or a trailing slash. Reload an open client after the module switch. On rollback use the named tab address. A second dashboard showing the same content needs a separate assignment.

The D68 Panel update makes all floating pets free to move and rest over buttons. The earlier `data-taplin-protect` attribute no longer reserves a pet exclusion area. No dashboard edit or preference reset is needed. Move or hide the pet to reach a covered button.

## Personal administrator rules

Existing group defaults and resident rules continue to work. A personal administrator rule adds `admin_pet` and may add a role-specific `look`. For a manual installation, keep the exact previous URL. Restore it with the previous build on rollback, since older editors cannot interpret the new settings. After an account changes role, review its rules. A rule for the former role stays inactive unless that role returns. This change does not migrate pet files or sign anyone in.

## Managed updates and rollback

**Already installed through Marketplace?** Keep your stable installation, including one originally added by link. Marketplace can [recognise it in the default catalogue](compatibility.md#taplin-102) without reinstalling. Keep one managed module.

When a new version appears in **Settings → Updates**, [back up your settings](#backup-and-recovery-for-both-builds), open **Taplin**, review the release notes and choose **Update**. Reload each browser or app and [check the installation](installation.md#check-your-installation). Marketplace prefers `taplin.zip`. The standalone `taplin.js` is for installers that need a single file. Do not add it as another resource.

We verified two signed-in Marketplace upgrades on Core 2026.12.2, [1.0.0 to 1.0.1](compatibility.md#taplin-101) and [1.0.1 to 1.0.2](compatibility.md#taplin-102). Both kept one registration and preserved the saved assignments.

**If you installed the branch preview**, [back up your settings](#backup-and-recovery-for-both-builds) and keep your installation. Skip updates labelled with a commit ID. Choose the [current stable release](https://github.com/senyo888/taplin/releases/latest) only when Marketplace offers the matching version. We verified [fresh installation and reinstall of Taplin 1.0.0](validation.md#public-marketplace-installation). A direct upgrade from the preview remains unverified.

For a managed installation, keep Home Assistant on a patched version at or above 2026.12.2. Use [backup and recovery](settings-recovery.md) for floating assignments. When [moving from HACS](https://www.home-assistant.io/integrations/marketplace/#coming-from-hacs), verify a single Marketplace resource under `/local/community/taplin/` and check the assigned pet on the shortest configured view before adding anything.

If installation reports an error after writing files, the resource can still point to the previous version. [Reinstalling the same complete, verified package](installer-trial.md) repaired that case. Reload in both a returning and a fresh browser. In the [verified ZIP trial](marketplace-zip.md), run **Quick start → Check installation** and confirm **Launcher and version** passes. Check each floating assignment even when **Floating setup** passes. Preserve pet data. Avoid a second module and do not downgrade Home Assistant.

**Manual builds only.** The [5.2f investigation](marketplace.md) found a release blocker. Both installer versions inspected can replace the complete module address. The manual build stores floating views, audiences, restricted assistant lists and starting settings there. An update can remove the paw and floating pet while the card still passes all five checks. This risk applies when an installer takes over a rule-bearing address. The managed ZIP saves assignments separately.

### Backup and recovery for both builds

**Before updating**, keep a restorable Home Assistant backup. If you have saved managed settings, also [download a current settings backup](settings-recovery.md#administrator-rehearsal). Privately record the exact version, single resource entry and intended views, accounts, assistants and appearance. Keep a working way into Home Assistant independent of Taplin. For a manual kit, keep the exact rule-bearing URL and avoid unattended replacement.

**After updating**, fully reload each client. Check any saved cards, then open each configured dashboard directly for each assigned account. Confirm the paw, correct pet, size, movement and allowed assistants. Verify an excluded account stays excluded. If managed settings are missing, [review a trusted settings backup](settings-recovery.md#administrator-rehearsal) first. If rules must be recreated, an administrator can review and recreate each current assignment from [Set up Taplin](setup.md#float-over-your-existing-cards). Keep the installer’s new version marker. Never restore access from stale browser data. Leave unconfirmed assignments off.

Before a planned rollback to a build without sidebar setup, [remove the manager](sidebar.md#remove-the-manager) using the current editor. Assignment backups exclude the manager.

**For a failed update**, distinguish an interrupted download from a completed installation that behaves incorrectly. Check the actual installed version and registration first. If the prior state is needed, use the verified backup recovery route. [Home Assistant advises restoring a backup](https://www.home-assistant.io/integrations/marketplace/#installing-another-version) for rollback. Choosing an older release alone cannot reconstruct an earlier resource or configuration. A server restore can affect unrelated changes and does not restore browser storage. Restoring an older backup can reinstate access you have since revoked. Reconcile assignments and assistant permissions with your current decisions before returning the system to use. Repeat the checks above. Keep site data intact.

## Changing installation method

A switch from manual files to Marketplace has not been tested. Leave working installations in place until there is a verified migration path. Never add a managed copy alongside the manual module. A different resource URL can lose floating rules even when the dashboard cards are unchanged.

For an isolated trial, keep the old assets, registration ID, exact URL and dashboard backup privately. Check that you can recover independently. Record which tool owns the resource. On update, check the new version parameters and every intended tab and audience. Stop for duplicate entries, lost options or another administrator’s edits. For managed rollback, follow the [backup procedure](#backup-and-recovery-for-both-builds) so the module and its configuration return together. Keep the existing site data and verify both a returning client and a fresh client.

## Remove a managed installation

**Preview users** should keep their installation and [a verified backup](#backup-and-recovery-for-both-builds). The branch preview has ended. Uninstalling it will leave the card and manager without their module.

For a temporary reinstall of a stable release, first confirm Marketplace still offers the same verified build. If it is unavailable, stop and [review recovery options](#backup-and-recovery-for-both-builds). Preserve the dashboard configuration and your browser data. In **Marketplace → Installed → Taplin**, open the menu and choose **Uninstall**. Confirm the removal. The [public preview trial](validation.md#public-marketplace-installation) removed the files and registration but kept the card, manager and floating settings. They need the module to work. Recheck the offered version, install that same build, reload each client and [check the installation](installation.md#check-your-installation).

If you want to clear local preferences, do the [browser cleanup](#before-removal) before removing access. Use [Manage Taplins](setup.md#manage-taplins) to remove the floating assignments you want to retire. Keep a private backup of saved settings. While the current editor is available, [remove the sidebar manager](sidebar.md#remove-the-manager) if you added it. The hidden settings dashboard stays in place. Also remove any Taplin cards or dedicated views before uninstalling. Check other consumers before using the installer’s removal action. Confirm there is no obsolete resource and that the normal Assist route still works. For manual installations, follow the [private kit instructions](manual-trial.md).

## Remembered tilt

Previous builds forgot tilt on exit. Switch on **Follow tilt** once for each account, app or browser and server address where you want it. Wait for a reading. A rollback ignores this [preference](privacy.md) and a later upgrade can use it again. Switch tilt off before rolling back to remove it.

## Upgrading from Tapling

Replace the existing resource with the new `taplin.js` URL and reload each client fully. Keep the previous folder and exact resource URL for rollback. Never load both modules together. Retain the dashboard URL and view paths so account preferences still resolve. Its visible title and sidebar icon may change to **Taplin** and `taplin:speech-paw`.

Previously installed `custom:tapling-view`, `custom:tapling-launcher`, the `tapling:` options block, `tapling:speech-paw`, `--tapling-card-height` and exact `?tapling=1` links still work. New examples use `taplin`. Supply only one options block. Browser keys, IndexedDB and resident digest prefixes keep their original spelling. No export, reset or re-adoption is needed.

If renaming the dedicated built-in pipeline from **Tapling** to **Taplin**, edit only its display name. Regenerate its [resident rule digest](lab.md#resident-access) with the new exact name. Retain the same pipeline ID, engine, account, view and other allowed entries. An old saved built-in choice can reopen only after filtering the fresh list and matching that ID and engine. Other renames and external agents do not receive this exception. Close any open chat before updating. On a manual installation, roll back the matching name, sidebar metadata and exact previous query along with the module. A choice explicitly saved under the new name may need selecting again on the older build.

## Assistant choices

Administrator overlays now offer all eligible text assistants. Previously saved valid choices still open directly. Use **Change assistant** to switch. Plain resident rules and `:all` keep their existing behaviour. Review provider access before adding [specific entries](lab.md#resident-access). Older modules reject `:only-` and can hide all resident overlays. On a manual installation, roll back the module and its exact earlier query together. Reload each client. There is no preference migration or need to clear site data.

## Bubble and existing adoptions

Pet 010 now appears as **Bubble**. Reload the dashboard to see the new name. Keep the existing installer link, sheet filename and `floaty` identifier. Taplin recognises [original artwork](pets.md#launch-companions) on import or reload and leaves the saved record alone. No new download or reset is required.

For new overlay and resident rules, `bubble` and `floaty` select the same companion. Before rolling back to an older module, replace `:bubble` with `:floaty` in any new rules. Older modules reject a list containing an unknown name.

## Update in place

These steps apply to the manual kit.

1. Keep both versions, the current resource ID, exact URL including any overlay query and the dashboard configuration. Check for concurrent changes. Confirm a separate management route and a working native Assist shortcut.
2. [Verify the new kit](manual-trial.md#verify-the-kit) and [stage the files](manual-trial.md#stage-the-files) in a fresh hash-named folder. Once the served files pass, return here without adding a resource. Retain the previous folder.
3. Edit the existing module URL once, keeping any intentional overlay query. Never register two versions. Reload a returning client and a fresh client. Verify the fetched digest, one launcher per opted-in view, pet, movement, assistant and native controls. Drafts should clear.
4. If anything fails, restore the previous URL and matching configuration. Reload and check the same items again. If the frontend cannot load, use the independent management route. If a resource was recreated, discover and verify its current ID. Stop on an unexpected registration or dashboard edit.

Builds predating the catalogue or picker reject unknown keys. Remove unsupported options before downgrading. Removing `conversation: full` also requires removing `assistant_picker` and returns the limited question mode. See [configuration details](lab.md#assistant-picker).

Existing installs start with automatic paw placement. The earlier temporary side switch held no saved record. A saved location remains local to the browser. Earlier builds ignore it. The smaller reset margins do not rewrite a saved pet or paw position.

## Before removal

If a visitor is on this view, choose **Manage visit → Return to regular pet** and reopen **Pet and movement** to see the saved pet controls. Choose **End visit** only to remove that guest across all hosting views for this account in this browser at this address.

On each affected account, view and browser, choose **Reset paw** if available to clear the paw location, the configured starting mode followed by **Use pet** to clear the movement preference, **Remove saved pet** to clear adoption and **Change assistant → Forget default** to clear the assistant. Do this before removing access or reusing a path. Clearing all site data can affect other dashboard settings. Removing a resource leaves browser choices and server history in place. For manual trials only, finish with [trial removal](manual-trial.md#verify-and-remove).

## Visual setup trial

Keep the complete pre-update resource URL and previous bundle. Existing dedicated views and overlay rules continue to work. The optional `look` parameter provides per-rule size and movement defaults. Earlier clients can ignore it. Standalone cards use a distinct preference scope. Adding a card does not transfer a floating pet’s saved choices.

Before returning to a build without standalone card support, remove the new cards in Home Assistant or restore the affected view from a reviewed copy. Undo setup edits or restore only the intended resource settings after checking for concurrent changes. Reload each affected client. See [visual setup](setup.md) and [recovery](troubleshooting.md).

## Native Panel and scenic card

Existing floating rules keep their exact paths and audience. Review any previously unused rules that already point to a native Panel before replacing the module. A valid rule can now activate there. No new dashboard, role or floating rule is created. Existing cards gain a theme-aware lake scene. Turn off **Lake background** under the card light to restore transparency. A previous build ignores the new visual preference. For manual rollback restore the prior module path while retaining the current options and reload the client.

## Visiting friends

The built-in catalogue now offers seven friends. A visitor already saved on a device can stay until you choose **Manage visit → End visit** or invite another friend. An update leaves that local artwork and your regular pet alone. Manual installers should copy only the new file list into a fresh folder and retain the previous complete folder for recovery.

No migration or reimport is required. Builds without visitor support ignore the two account-scoped visitor keys and use the existing view adoption. End a visit before removal to clear the visitor if desired. Preserve existing browser storage and registration settings. For a manual update, switch to the complete matching folder and retain the prior folder for rollback.

## Seasonal files

Keep a manual installation’s module with all 18 matching images. Pocket Santa needs the published gift sheet in the same versioned folder. Retain the previous folder and registration to roll back. Removing a module does not delete visitors or the local reminder choice. Use **End visit** on an active visitor before removal if you want the regular pet back.
