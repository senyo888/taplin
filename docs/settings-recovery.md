# Keeping floating pets through an update

**Private candidate.** The [installer rehearsal](marketplace.md) showed how an update could erase floating rules while the card still passed five checks. The 5.2g candidate gives the installer sole ownership of the module address. An administrator saves the floating setup separately. Compatible builds can read it on a new device after the address changes. The [5.2h host trial](#disposable-core-trial) exercised this design on one isolated version of Home Assistant.

## Where settings live

| Information | Owner and recovery |
| --- | --- |
| Module address and version | The installer. Use a matching set of module and artwork files. Keep a verified copy of the previous delivery. |
| [Sidebar manager](sidebar.md) | Separate administrator dashboard at `/taplin-manager`. The Marketplace module registers the paw independently of the legacy flag. Restoring assignments leaves the manager unchanged. Add it again through the editor if needed. |
| Dashboard and tab assignments | A dedicated Home Assistant storage dashboard called **Taplin settings** at `/taplin-settings`. Hidden from the sidebar. Created on explicit administrator confirmation. |
| Starting pets, movement and size, individual administrator overrides, resident assistant filters, legacy sidebar flag and optional administrator links | Part of the shared settings document and JSON backup. Individual rules take priority over the administrator group. |
| Saved pets, visiting friend, positions, movement, size, tilt and personal assistant choice | Stay on the original browser under the existing account and view rules. A new device starts with the permitted defaults. A saved choice cannot grant a view or enlarge the assistant list. |
| Card configuration and the surrounding dashboard | Remain in their original dashboard. Use normal Home Assistant backup procedures for these. |

This is a trial design. A dedicated document can serve multiple devices without a separate integration. Storing rules only in a browser would lose that property. Putting them on a card in an administrator-only dashboard would require residents to read that dashboard. Never put secrets in this document. Hidden means absent from navigation. Signed-in clients may see its paths, defaults and coded account and assistant labels. Home Assistant controls permissions.

## Administrator rehearsal

Use one administrator and one setup window at a time. A concurrent writer can win the interval between the final read and save. Keep the original module, registration and a separate host recovery point before changing an installation.

1. Open the paw on a dedicated view or the light on a card. Choose **Set up Taplin**. Opening the editor makes no change. On a first install, review the starting settings and the disclosure before applying. The first save creates the hidden dashboard. It never rewrites the target dashboard or the module registration.
2. The experimental managed build can offer **Review previous settings** when rules are still present in the resource address. The Marketplace ZIP requires its exact installer version address. Appending old rules blocks setup. For the ZIP, restore a verified settings backup or recreate the assignments after confirming the dashboards, recipients and assistants. Preserve the old registration privately before any change.
3. Use **Download backup** under **Backup and recovery**. Keep `taplin-settings.json` private. Export again after changes, particularly removals. The bounded file contains paths and coded permissions. Dashboard and tab paths are stored verbatim and may identify people. The file has no separate account name or raw account ID fields. It omits server addresses, cache keys, transcripts, tokens, artwork and personal choices. The checksum detects accidental changes. It cannot prove who produced a file.
4. After a compatible update, reload each affected client. In the Marketplace ZIP, **Floating setup** is one of five installation checks. **None saved** can mean the settings are missing or the saved list is empty. An interrupted setup reports a problem. Inspect **Set up Taplin** before deciding whether to restore. A card-only installation can legitimately have no floating assignments. Check positive and excluded accounts, the actual pet and paw, size, movement and assistant choices separately.
5. If settings are **missing**, choose **Restore from backup** and review the resolved names. When two assistants share a name, check the pipeline ID beside it. If another assistant’s name matches that whole label, restoration stops. A changed ID, engine or name requires a fresh selection in setup. Reject files from unknown sources. Recheck permissions even for your own backup. An old file can describe a previously revoked assignment. Only the confirmation checkbox and **Restore settings** approve a new setup. Cancel leaves the server unchanged.
6. If creation stopped before the first save, confirm the hidden, empty dashboard belongs to Taplin. Restore a backup first, or use **Review empty setup** and **Start empty**. A saved empty setup is a deliberate removal. Recovery never overwrites an existing settings document, even an empty one. Use the normal editor for subsequent changes. **Undo** reverses the previous rule edit after rechecking the latest revision. It leaves the settings dashboard in place.
7. If saving is interrupted, close setup and fully reload Home Assistant before retrying. A tab switch alone can leave the same connection blocked. Inspect the result before making another change. Stop on a different owner, unexpected content, unknown format or unverifiable response. Preserve any conflicting dashboard. Never automatically delete or replace it.

## Recovery boundaries

A failed download can leave the card unavailable. For Marketplace, check the offered commit or version and follow [managed recovery](migration.md#backup-and-recovery-for-both-builds). Leave the module registration to the installer. Reload after recovery. A rollback between compatible builds must use the **current** rules, including revocations. A pre-5.2g build cannot read this document. Before using an older URL-based build, review its registration separately and leave uncertain rules off. A full server backup may rewind access decisions. Reconcile permissions before resuming use. Do not clear browser data to repair a server-side failure.

The [reader and writer](../src/managed/settings.js) verify one local registration, the dedicated dashboard identity, the complete document shape and its revision. The [review](../src/managed/recovery.js) resolves current role, tab eligibility and named assistant filters. It rejects unavailable and ambiguous matches. The [editor](../src/managed/editor.js) rechecks immediately before saving and reads the result back. Only one writer is safe. The host calls in this prototype provide no atomic conditional write.

The [launcher](../src/managed/launcher.js) reads registration, dashboard metadata and the designated configuration using the signed-in frontend session. Before accepting a result, it checks that the same single module is still registered with the same ID and exact URL, including its query. This also applies when no settings document exists. It checks again on navigation, reconnection or return to visibility. The visible page schedules renewal after 30 seconds, allows eight seconds for the read and checks a 40-second lifetime measured from request start. If two reads are still unanswered on the same connection, Taplin waits for one to finish or for a new connection. Fully reload Home Assistant if the connection stays stuck. A session mismatch, unverified read or expired result cannot establish a new grant. A pending response can still predate a server-side change. These are client timers, with no guaranteed server revocation deadline. Keep access control in Home Assistant.

## Reproduce offline

Use the [installed development tools](development.md#test-offline) and prepared local artwork. The [builder](../scripts/managed_candidate.py) verifies the frozen base, applies the managed setup and Panel adaptations, and reports both module hashes. Supplying a new output directory writes the two modules there. The split build still needs the same local artwork. The [browser test](../tests/packaging/durable.cjs) uses disposable storage, synthetic Home Assistant replies and intercepted requests.

```sh
python3 -IB scripts/managed_candidate.py
node tests/packaging/durable.cjs
```

The fixtures simulate the two installer addresses and a compatible older version made by prefixing a comment. They exercise a changed URL, a missing module, return to the earlier bytes, new and existing clients, file download and re-import, controlled access, corrupt backups, a superseded response, interrupted saves and review-time changes. They also switch from the embedded HACS delivery to the split Marketplace delivery. The [historical replay](marketplace.md#what-the-offline-rehearsal-found) remains the separate evidence for older real builds.

## Disposable Core trial

**5.2h · 17 December 2026.** A loopback-only Home Assistant Core 2026.12.2 installation with frontend 20261125.5 ran the split candidate in WebKit and Chromium. The trial used four synthetic accounts, real sign-in sessions and real storage APIs. The browser received an empty service list and synthetic recorder status. The assistant list was a fixture. No prompts were sent.

| Check | Observed result |
| --- | --- |
| First save | The setup wizard created the hidden dashboard and saved revision 1. Core returned `config_not_found` for an unsaved configuration and retained the complete saved document. The target views and an unrelated module registration stayed intact. |
| Account boundaries | Core denied a standard user's attempts to list accounts, create a dashboard, save or delete the configuration and delete the settings dashboard. Both standard users could **read** the settings, including the one with no pet. Only the assigned resident saw the pet and paw. |
| Upgrade | The Marketplace plugin code wrote 21 files and updated the registration from local archives. The previous compatible build and the candidate had different module bytes. A damaged archive left the previous files intact. After the update the existing browser kept Bubble. A fresh browser received Ember, Stay, 110% size and just the permitted assistant. |
| Competing edits | Two administrators reviewed the same removal. After the first confirmed, the second saw a stale setup warning and sent no write. Undo restored the assignment at a later revision. Simultaneous writes can still race after the final read. |
| Revocation | An open resident view dropped both controls at the next renewal, about 30 seconds after removal in this trial. That renewal read the resources, dashboard list and settings document once each. Rolling back and upgrading again preserved the saved empty setup. The old export could not override it in the recovery UI. |
| Recovery | Restart, plugin removal and reinstall preserved the settings. A damaged export and a cancelled review made no writes. Confirmed import repaired both missing storage and a blank row. A stopped directory copy and a separate Core configuration archive each restored the setup. |

For the archive trial, Core's backup writer created a configuration archive without the database. Its startup restore code extracted the archive into a new empty directory. After startup the restored installation passed the file, account, registration, settings, assistant filter and exclusion checks. A full backup can bring back old permissions. Review any removals since the backup before reconnecting users.

### Repeat on an isolated host

1. Start with disposable storage, loopback networking, two administrators, an assigned resident and an excluded resident. Keep an independent recovery copy. Use two verified compatible versions. Record their hashes, Core and frontend versions, the unrelated dashboard and a separate control resource.
2. Install the first version. Configure a resident through the wizard and download the export. Verify the exact document through a standard session and test denied writes. Change the pet on one device. Try a damaged update, then the valid update. Compare every on-disk and served file, the registration, both user experiences and the original dashboard.
3. Check **both controls on the first visit** to a short single-card view. A renderer ending above the normal hit tests used to leave a valid assignment invisible. The managed candidate now retries once inside that same renderer from the front of the page. [Regression tests](../tests/packaging/durable.cjs) keep the overlay off when another surface covers the renderer or two renderers are present.
4. Exercise a stale second editor, Undo, removal, renewal on an open page and rollback. Confirm the resident loses the pet even with a saved local choice. Restore access only by making a fresh administrator assignment. Restart, remove and reinstall the plugin. Check the other resources after every operation.
5. On disposable copies, test a damaged export, cancellation, reviewed import into missing and interrupted storage, and a complete host recovery into a clean destination. Check the served build, permissions and controls independently. Discard accounts, exports and host copies after verification.

### File delivery

Six passes over the same 21 files produced the following results on the disposable host. Each client hashed the response body with caching disabled. All installed files matched on disk before and after the comparison.

| HTTP transfer | WebKit | Chromium | Node 22.23.3 |
| --- | --- | --- | --- |
| Core default | 126 of 126 matched | 126 of 126 matched | 124 of 126 matched |
| Buffered | 126 of 126 matched | 126 of 126 matched | 126 of 126 matched |

The two mismatches affected WebP images in the Node test client. The [5.2i follow-up](delivery.md#why-the-checksums-differed) reproduced corruption under backpressure and isolated a file transfer fault in the sandbox. The original requests lacked that trace. Check served bytes independently on each target host.

**Limits.** Local ZIP bytes replaced remote downloads and the test drove the Marketplace file and registration methods directly. Authenticated discovery, the complete store interface, older HACS installation, Supervisor recovery and physical Companion file selection remain open.
