# Troubleshooting

For a missing sidebar entry, a partial setup or a dashboard conflict, see [Resume setup](sidebar.md#resume-setup).

If settings open, try [Quick start](usage.md#first-visit) on a dedicated tab or standalone card as administrator. **Check installation** can identify a moved module, unavailable assistant list or individual artwork failure. After updating a path, reload the client. For a timeout reconnect and choose **Check again**. If the module never loads, check the installer and [managed recovery](migration.md#changing-installation-method). For the manual ZIP, start with its [offline guide](manual-trial.md#open-the-offline-guide).

## Installation

**Open in Marketplace returns 404 before the listing appears.** The button uses the [My Home Assistant integration](https://www.home-assistant.io/integrations/my/). If it’s missing, go straight to **Settings → Marketplace → Browse** and search for **Taplin**. You can install from there without changing your configuration.

**The launcher or version check fails, or setup pauses because the version differs.** Wait for Marketplace to finish, reload Home Assistant and run the check again. If the mismatch persists, compare the offered commit or version with the one you installed. Reinstall only if the same verified build is available, then reload. If the branch has moved, [review managed backup recovery](migration.md#backup-and-recovery-for-both-builds) before making changes. Keep the existing pet data and a single resource. Check the pet and paw on each assigned view. A working card in an old window can conceal an interrupted update. If the check passes on a fresh client but fails after a rollback on the original browser, try a hard reload that bypasses cached files. Keep site data, including saved pets. If the client cannot bypass the cache, pause the rollout and report the mismatch.

**Marketplace cannot find Taplin.** Check that Home Assistant is at least 2026.12.2. In **Settings → Marketplace**, clear any active filters and search for **Taplin** or `senyo888/taplin`. You can also [open Taplin directly](https://my.home-assistant.io/redirect/marketplace_repository/?owner=senyo888&repository=taplin&category=plugin). If the catalogue is out of date, check connectivity and try again after the [next catalogue refresh](https://www.home-assistant.io/integrations/marketplace/#keeping-installations-up-to-date). Keep any working installation in place.

**Taplin was added by link.** Marketplace can recognise [the same repository](compatibility.md#taplin-102) automatically. Look in **Settings → Updates** for newer releases. If you already have one managed Taplin resource, leave it in place. Never share GitHub codes or tokens.

**The listing says “Coming with Taplin”.** Marketplace can show the README saved at the 1.0.0 tag. Check the offered version and use the [current guide](https://github.com/senyo888/taplin/blob/main/docs/installation.md). If only a commit ID appears, stop and keep your existing installation.

**HACS says the repository structure is not compliant.** The ZIP-only 1.0.0 package lacked the standalone script that HACS expects. Starting with 1.0.1, releases include both formats. Check for the latest stable version in Home Assistant’s built-in Marketplace and keep one Taplin resource. [Installer comparison](compatibility.md#installer-differences)

**The card is missing after installation.** Exit editing, reload the client and check the dashboard resources as an administrator. Look for one Taplin JavaScript module. If it is missing, check the installer’s result. If two are present, record both addresses privately, check which installer owns each and follow [recovery](migration.md#changing-installation-method) before editing. Avoid registering another copy.

**One module is listed but the card is still missing.** Check **Settings → System → Repairs**. If this was the first install and the registered `/local/community/taplin/taplin.js` address returns **404** after a reload, Marketplace may have created `www` after Home Assistant started. A repair prompt may be absent. In the [fresh installation tests](validation.md#live-catalogue-installation-on-29-december-2026), one Home Assistant restart made the files available. Plan a safe time for the restart, then reload the client. Keep the existing module. If the file is still unavailable, check the installation before trying another restart.

**The saved card says “Paused until the dashboard is active”.** Leave edit mode with **Done**. On the RC2 preview the card can stay paused after Home Assistant moves it out of the editor. Reload the dashboard once. Your saved card and pet choices can stay in place. If it happens again, include the [build and layout](../SUPPORT.md) in your report.

**The card appears but the pet does not move.** Save and exit edit mode. The editor pauses the launcher. Check **Stay** and reduced motion before changing anything.

**An artwork check failed.** Reload once. Check which package was installed. The standalone module embeds artwork. A split installation also needs the matching images beside the module. Compare the complete set with the verified release or manual kit. Keep your current adoption and browser storage intact.

**An update removed a floating pet.** A working card does not confirm the floating assignment. On Marketplace, check **Floating setup**, then have an administrator search **Manage Taplins** for the dashboard and tab. If **None saved** is unexpected, check for a matching backup before creating a new assignment. Follow [managed recovery](migration.md#managed-updates-and-rollback). Only the separate manual kit keeps rules in the resource address.

**The manager shows one pet and the dashboard shows another.** Check **Pet and movement** on that dashboard. An adoption or a visit can override the shared starting pet. The manager shows only your own guest in this browser. For a visit, choose **Manage visit → Return to regular pet** to switch back on this view. A saved adoption can still take priority. To discard that personal adoption and use the dashboard default, choose **Remove saved pet** and reload. Keep the shared assignment.

## On the dashboard

| Symptom | First check | Recovery |
| --- | --- | --- |
| No pet or an unknown custom view | Verify the module URL, response type and full digest. Leave edit mode. Check connection and view configuration. | Use the paw to show a hidden pet. Reload a fresh client. If the custom view fails, use [rollback](migration.md). |
| No overlay or duplicate launchers | Check one module registration, the current login, the exact path and the [assignment in Manage Taplins](setup.md#manage-taplins). | Load the normal address and close any drawer. For Marketplace, use the manager to correct assignments. Keep the installer’s module address intact. [Manual trial rules](lab.md#resident-access) apply only to manual installations. |
| Pet covers a control | Drag it aside or open settings. | Hide it, use the control and show it again. Hold the floating paw for 1.2 seconds, drag it away and save. **Reset paw** restores automatic placement. |
| The top paw has a filled background on one device | Check whether that device kept the dashboard open during an update. The keyboard focus outline and status light are intentional. | Save any draft elsewhere, then reload the dashboard on that device. Leave site data intact so you keep your pets and preferences. |
| Preview unavailable | Check whether the catalogue is enabled and follow the artwork checks above. | Keep the existing pet. Try a [matching local pair](pets.md) and confirm only after a successful preview. |
| Choice disappeared | Check account, browser, origin, path and storage access. Another tab may have changed it. | Reopen the picker and check the current choice. Try a temporary choice if storage is unavailable. |
| Expected assistant missing | Check the active account and view, the configured pipeline and its current engine and name. | Open **Change assistant** using the opposing arrows. After a rename, ask the administrator to [edit the choices](setup.md#available-assistants), select **Clear unavailable entries**, reselect the intended assistant and save. |
| A built-in question gets a Taplin tip | Check the assistant name at the top of chat. The built-in assistant may need a named room or device. | Ask a more specific question or choose another assistant for general conversation. No question is forwarded automatically. |
| Assist unavailable or access denied | Check the current assistant and native text Assist with the same account. Check [the choices for this card or floating pet](setup.md#available-assistants). A trial explicitly restricted to built-in Assist needs a built-in pipeline. | Have the administrator check access. After an interruption check what actually happened before sending again. |
| Return adds a line after dictation | Finish dictation and check that the keyboard has committed the draft. An active composition can consume Return. | Review the draft and use **Send** if it is still there. For missing suggestions, check your keyboard language and spelling or prediction settings. |
| Chat looks empty on return | Confirm the same account, dashboard tab and assistant. Look for a reconnect, reload or a pause longer than five minutes. | [Tap the pet to pause](usage.md#pause-and-return). × clears immediately. If you left mid-request, check the result before asking again. |
| Keyboard covers Send | Check the visible viewport and rotate or dismiss the keyboard. | With a saved assistant, tap the pet to pause. **Use until close** clears the draft when you leave. Reloading or changing assistant can also discard it. |
| Pet rests or tilt is unavailable | Check movement mode and reduced motion. Tilt also needs secure access, permission and usable orientation readings. | Allow up to two minutes between trips. If tilt is on but the pet does not look around while resting, hold the device normally, tap **Retry tilt** if offered and close settings. Check that you are using the same secure address and account. |

## When a visiting friend disappears

Open the same tab with the same account and choose **Pet and movement**. Open **Manage visit** if available. **Use on this view** appears when Taplin can read the guest and this view isn’t already hosting them. **Return to regular pet** means the visit is active here. If the artwork won’t open, leave storage intact and retry before replacing or ending a visit. A separate copy of the room has its own choice.

The app can use different Home Assistant addresses at home and away. A change of protocol, host or port gives the browser a separate store for visiting friends and other personal choices. An empty **Special guest** slot on one address can coexist with a saved guest on the other. Check the original connection before ending a visit or deleting data. During the event you can invite the guest separately on the second address. The two visits stay independent.

## When both the pet and paw disappear

In the D69 build, opening the dashboard itself can match its first tab. A numbered address such as `/rooms/1` follows the second tab only when Home Assistant confirms its position and unique path. A literal tab named `1` prevents that shortcut from selecting a different tab. If you see **No configured view matches the active dashboard tab**, try its named link once and check which dashboard is selected. Two rooms with the same title can have separate settings.

After reopening the app, the pet and paw should return on a configured tab once Home Assistant is connected and the view is visible. You should not need to visit a separate Taplin dashboard first. If both are missing, keep your saved pet and app data intact.

**The address has extra options** means the last dashboard address Taplin checked had an option it couldn’t accept. Companion’s sign-in flag on its own is supported in the app. A second option or a custom shortcut may still suppress the overlay. To compare, open the same tab from Home Assistant’s navigation after recording the status. Keep the address private.

Close any drawer, leave edit mode and check the account and tab. Two tabs with the same title can have different paths. Keep your app data intact.

**Marketplace.** Ask an administrator to open [Manage Taplins](setup.md#manage-taplins) and check the assignment for that exact tab and account. Check **Needs attention** and [installation](#installation), then reopen the affected tab. Switching to the manager runs a fresh check. Its own **Floating pet status** can say it has no assignment even when the original tab does.

**Manual trial.** In the same window, before reloading, go to a dedicated Taplin dashboard without floating rules. Open its settings and expand **Floating pet status**. This describes the last check in that window. Other navigation can replace it and a reload clears it. A successful mount alone cannot confirm visibility. Share only the status line without an address, screenshot or account details.

For a reproducible problem, record the build hash, browser family, layout and steps with synthetic content. Use the [private reporting route](../SECURITY.md) for sensitive issues.

For a short report template and the right contact route, see [Get help with Taplin](../SUPPORT.md).
