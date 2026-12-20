# Taplin in the sidebar

An administrator can add one **Taplin** entry to Home Assistant’s sidebar. It opens a welcome page with **Start setup** and **Manage Taplins**. Residents see their assigned pets on their own dashboards. You can keep the [card](installation.md#add-your-first-card) as an option and leave every existing dashboard layout alone.

## Add the manager

[Add Taplin to the sidebar](installation.md#add-taplin-to-the-sidebar) once from the card editor. Installation alone leaves the sidebar unchanged. Use one setup window at a time.

If you opened an existing card for editing, **Save** any changes you want to keep. The sidebar action is independent of card edits.

A customised sidebar can hide an entry. Check the native sidebar or open the path `/taplin-manager/start` as an administrator. A separate kiosk menu may need its own shortcut.

## Dashboard icons

Open a dashboard that loads Taplin, then search for **Taplin** in Home Assistant’s icon picker. Choose a named result. You can use either icon on your own cards and dashboards.

| Dashboard in Settings → Dashboards | Default icon | Purpose |
| --- | --- | --- |
| **Taplin** | `taplin:speech-paw` | The optional administrator sidebar entry for setup and management. |
| **Taplin settings** | `taplin:home` | Stores [floating assignments](settings-recovery.md). It stays out of the sidebar. Keep this dashboard even if you remove the manager. |

An older **Taplin settings** entry can have a blank icon. You can leave it blank or edit just its icon in **Settings → Dashboards** and choose `taplin:home`. Leave its address, visibility and contents unchanged.

Keep the speech paw on the **Taplin** manager. Taplin checks this icon along with the rest of the manager before offering to change or remove it.

The icons load with Taplin. If the picker opened first and the names are missing, reload on a dashboard and open the picker again.

## Resume setup

Return to the same card editor. Choose **Manage sidebar entry**, or **Add Taplin to sidebar** if the entry has yet to appear. Both check the existing dashboard before offering a change.

| What you see | What to do |
| --- | --- |
| **Taplin is in the sidebar** | Close the editor. Open Taplin in the sidebar. |
| **Finish interrupted setup?** | Choose **Finish setup** to continue with the hidden dashboard. You can also remove it. |
| **Check the sidebar** | A response was lost or the check stopped. Wait for Home Assistant to reconnect, then choose **Check again**. If necessary, reload and reopen the editor. |
| **Setup still pending** | Wait for any other setup window to finish. If a change has no reply, reload Home Assistant, reopen the editor and check the result before deciding how to continue. |
| **Taplin name already in use** | Another dashboard or panel acquired the name during setup. Resolve the conflict first or remove just the unfinished manager. |
| **Could not verify setup** | Check the connection, administrator session and [module version](troubleshooting.md#installation). Reload the app or browser after an update. |
| **Dashboard already in use** | Inspect the dashboard title, path and contents in Home Assistant. A dashboard you created or changed stays yours. Keep using it if it works. You can also set up a floating pet from a saved card’s light. |

## Remove the manager

Before uninstalling or reverting to a build without this control, review your [assignments](setup.md#manage-taplins) and [back up settings](settings-recovery.md). Open the Taplin editor from **Add card** again. Choose **Manage sidebar entry → Remove sidebar entry**. Choose **Keep manager** to cancel or **Delete manager** to confirm. Wait for **Sidebar entry removed** and cancel the unused card.

This deletes the separate `taplin-manager` dashboard and its entry for **all administrators**. Floating assignments, the hidden settings dashboard, other dashboards, cards and device preferences remain. Reopening the app leaves the manager removed. You can add it again later. For a full uninstall, follow [Remove a managed installation](migration.md#remove-a-managed-installation).

## How it works

The Marketplace dashboard plugin supplies the floating pet, chat and optional card. A separate integration and a saved card are unnecessary. The manual trial kit retains its existing setup path.

The editor creates a hidden administrator dashboard, saves and checks a single welcome view, then shows the entry. An interrupted setup may leave a temporary name starting with `Taplin setup`. The [editor](../src/managed/sidebar.js) checks the installation, administrator session, dashboard identity, permissions and contents before continuing or removing it. Avoid concurrent edits. Home Assistant handles these operations separately and cannot guarantee an atomic change across windows.

The manager and hidden settings dashboard are separate. The manager contains a public setup marker and a view template. Home Assistant can expose dashboard metadata and configuration to signed-in accounts. Keep secrets out of dashboard configuration. [Data boundaries](privacy.md) · [Offline checks](validation.md#sidebar-manager)

The offline evidence covers the pinned [plugin installer](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/marketplace/repositories/plugin.py), [dashboard commands](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/lovelace/websocket.py), [panel listing](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/frontend/__init__.py) and [custom panel registration](https://github.com/home-assistant/core/blob/2026.12.2/homeassistant/components/panel_custom/__init__.py). Verify current distribution rules separately before a submission.
