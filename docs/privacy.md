# Data and trust boundaries

The selected Home Assistant assistant handles the question. Its own provider may process messages externally or retain history. Taplin must explain this before implying local handling. Closing a preview or bubble cannot erase the server's records.

| Data | Intended boundary |
| --- | --- |
| [Sidebar manager](sidebar.md) | Administrator confirmation creates a dedicated dashboard. Its title, path, view template, storage ID and random setup marker may be readable by signed-in accounts. The marker identifies setup progress and grants no permissions. Assignment storage is separate. Removing the manager keeps these assignments. |
| Assistant selection and actions | Current signed-in Home Assistant session, existing permissions and exposed entities. Never use a privileged service account or request a separate token. |
| Input, output and follow-up identifier | In memory during full chat and for a [short pause](#paused-chats). Clear on ×, reset, account change or assistant change. No transcript in configuration, logs, URLs, analytics or local storage. |
| Imported files | Explicit local selection. In-memory preview first. No automatic upload, telemetry, remote fetch, executable metadata or public directory writes. |
| Position and preferences | The trial saves explicit paw locations, pet size, movement and assistant defaults per account and view in the current browser. The offline demo can also remember artwork and position by request. |
| Tilt gaze | Off by default. After a successful opt-in, local storage holds only `on` under `taplin:tilt:v1:` followed by the JSON pair `["ha",accountId]`. This covers eligible views in the same app or browser on the same origin. Off removes that entry. Only **Follow tilt** and **Retry tilt** can request permission. Taplin stops listening while hidden. It keeps readings and calibration in memory and never sends them. The app or browser manages permission separately. |
| Diagnostics | Collect minimum version and failure category using synthetic fixtures. Share only after review and redaction. |

Hidden or idle pets do not use the microphone, run prompts or send dashboard state. Never infer permissions from the appearance, voice, room, browser ID or selected pet. One person at a shared display may inherit that display's session. Respect explicit confirmations. Do not resend on timeout or fall through to a different agent behind the user's back.

The [native handoff](architecture.md#slice-41--offline-native-handoff) carries the selected pipeline and a text-only action. The host owns any text typed after opening. Neither pet artwork, saved position, account ID nor conversation text enters that action. The demo header owns a separate transient conversation which clears on dismissal, page hide, sample account change or navigation.

In full Home Assistant chat, Taplin enables the keyboard’s native spelling, correction, capitalisation and prediction options. Form autofill stays off. Your keyboard, browser or operating system controls whether writing tools or dictation process text remotely. Taplin adds no spelling service and does not request microphone access. Check the draft before sending a device command.

## Home Assistant trial

A standalone card and a floating overlay use full text chat through the current Home Assistant session. Home Assistant decides access. Taplin uses no separate credentials. Manual imports stay temporary until you adopt the pet or confirm a visit. The [dedicated trial view](lab.md) also supports a limited mode with two test questions. [Full mode](lab.md#assistant-comparison) allows free text, including device commands, and warns about device control and server history. Taplin retains at most 24 messages in the open chat. New chat and × clear this local view. Neither deletes server records.

### Paused chats

In full mode with a saved assistant, tapping the pet, switching dashboard views or hiding this tab pauses the chat for up to five minutes. The bubble goes away immediately. With **Use until close**, putting it away discards the chat and draft. Up to three recent views can hold a paused chat in this document. Each holds at most 24 messages, a draft of up to 4,096 characters, a local status and any usable follow-up ID. The Send limit remains 500 characters. Longer drafts than the pause limit are discarded in full. The two-question trial and offline demonstration keep their original dismissal behaviour.

Taplin checks the deadline again at the moment it restores a chat. It needs the same connection, user, role, view, placement and verified assistant. A stored default must still match. Changing or forgetting that default, leaving the document, reloading or disconnecting can end a pause early. Closing the app can discard the entire document. No transcript, draft or follow-up ID enters browser storage. No background prompt or automatic retry is made.

**Shared screen.** Anyone using the same signed-in account in the same tab can tap the pet to resume during this window. Use **×** or Escape to clear the open conversation. If a knock appears, close the clue first. A paused chat on another view can still be resumed. Reload the tab before handing over the tablet to discard all paused conversations in that tab. Check other tabs separately.

Without the picker both modes resolve a built-in agent on Send. The client refuses a changed pipeline ID, drops follow-up context on interruption and never retries automatically. Lookup and execution are separate. An administrator could change the agent under the same ID between them. A built-in agent can also invoke custom sentences or automations. Use a controlled test environment.

## Assistant defaults

Only the optional [assistant picker](lab.md#assistant-picker) reads and writes an assistant preference. In `all` mode another agent may send text and home context to a provider, retain history, incur charges or control devices. Check the provider in Home Assistant before opting in. Taplin uses Home Assistant's connection and requests no vendor key. Home Assistant controls access. The assistant picker is a preference and cannot enforce permissions on a shared display.

A configured agent can retrieve a personal briefing on the first turn of a new chat, even for arithmetic. Those notes may reach the configured provider. A final answer may repeat private information. The current build warns about personal notes before selection and in the chat when a non-built-in choice returns. Review the agent’s instructions and available tools before testing it with a real account. Taplin displays the final answer and ignores intermediate tool events. It cannot prevent a server-side tool call or confirm cancellation when you stop waiting.

**Use as default** stores the pipeline ID, conversation engine ID and assistant name together in one `localStorage` record. The prefix is `tapling:assistant:v1:`. The browser origin, account ID, dashboard path and view path identify a Taplin. Standalone cards append `card` to the scope, so they have a separate default from a floating pet at the same path. Changing the pet keeps the choice. The offline demo uses a separate key with synthetic account, dashboard and view identifiers. No draft, transcript, follow-up ID or provider credential enters this record.

New chat, closing and signing out leave the saved default in place. Users sharing that account and browser share the default. Other scripts on the origin can read or alter the record. Only a current host match can populate the chat. Check the displayed assistant before sending. A matching ID cannot establish who operates a provider, its settings or its retention policy.

**Change → Forget default** removes the current view's record. If deletion fails, retry while the picker is open. Where storage is blocked or full, an unsaved choice lasts until the dialog closes. A previous default may return. Clearing site data, renaming a view or changing browser profile can make a saved choice unavailable. Disabling the picker leaves saved records on that browser. Remove them before reusing a dashboard path.

The picker checks for changes made by another tab before saving, forgetting and sending. Reads and writes are separate operations. Exactly simultaneous changes can race. Reopen to check the displayed selection after concurrent edits.

## Pet size

The settings slider stores one percentage from 75 to 150, in steps of five, under `tapling:size:v1:` with the same account, dashboard and view scope as movement. **Auto** removes the override. The browser computes its default locally without saving a device type. The [earlier storage prefixes](migration.md#upgrading-from-tapling) remain in use.

## Paw location

The floating view checks for a `tapling:paw:v1:` record in this origin’s `localStorage`. The key includes the Home Assistant account ID, dashboard base path and view path. **Save new paw location** writes only two fractions of the available travel area. No pointer history is retained. **Reset paw** removes that record. Moving or cancelling leaves storage alone. If the browser refuses a write or the saved record changed in another tab, the move bar stays open. Cancel to reload the current value. Simultaneous writes can still race.

The location stays on this browser after sign-out. Other people using the same browser and account share that location. Other same-origin scripts can access it. It has no effect on permissions, pets, movement or Assist.

## Movement defaults

In either Home Assistant placement, applying a changed mode with **Use pet** can save `stay`, `wander` or `playful` in `localStorage`. **Play** keeps the original `playful` value for compatibility. The key starts with `tapling:movement:v1:` and includes the account ID and dashboard and view paths. The browser origin separates instances. Choosing the configured starting mode removes this entry. A missing or invalid override uses the starting mode, normally **Wander**. The standalone card adds a `card` segment and keeps its own movement and size choices. Separate view paths have independent choices. Position, trips and activity stay temporary. Adoption saves artwork and pace separately.

The choice survives sign-out. People using the same browser profile and account share it. Scripts on the same origin can read or change it. There is no cross-device sync. Clear the choice before renaming or reusing a path. Older modules ignore the entry.

Opening the picker checks for newer choices. A conflicting save asks you to reopen it. Simultaneous writes can still race. **Use for now** applies a temporary mode if storage is unavailable. A prior saved choice may return after a reload. Selecting new artwork alone never retries a failed movement save.

## Overlay trial

**Floating pet status** shows an administrator the most recent overlay check in the same tab, through the dedicated Taplin settings. The check keeps one fixed message in memory until replaced or reloaded. It contains no URL, user identifier, pet choice, raw error or conversation. Taplin does not save or transmit the message. The status is unavailable on resident and overlay settings panels.

The [managed ZIP](#offline-managed-setup-trial) reads shared rules separately. In the manual kit, the [experimental overlay](lab.md#native-overlay-trial) lists dashboard paths in the resource URL. A link-only trial requires a query flag on the active page. An explicit `float` entry also enables normal visits to that exact view and names its default pet. Paths can be visible in resource settings, browser history and server logs. Use only non-sensitive paths. The flag is a display preference. Home Assistant still controls access. Link trials and `float` are administrator-only. A [resident rule](lab.md#resident-access) matches a standard account to one exact normal visit. It uses the existing signed-in session. Administrators see all eligible assistants on these overlays. A standard account sees built-in assistants by default. Its rule may instead specify individual entries or all eligible choices. Other agents require consent. Exact-choice rules add stable fingerprints of the pipeline ID, engine and name to the shared URL. Anyone with the pipeline list can match them. The signed-in client receives the host list before filtering. Home Assistant must enforce any actual permission limits. It reads the active layout, edit and session signals without collecting card contents or sending dashboard context to Assist.

The shared resource contains the pet, path and a pseudonymous SHA-256 label derived from the path and user ID. People with access to user IDs can match labels. The label is neither a secret nor an access token. Do not publish resource URLs or use display rules as access control. Same-origin scripts can read stored preferences, whose existing keys include the raw user ID. Separate Home Assistant logins avoid accidental preference carryover. Use different browser profiles where stronger local separation is needed.

The overlay drops an unconfirmed preview if the renderer is replaced, hidden or moved away from its authorised view. A new binding can restore only the confirmed choices for its own scope. A structured Assist denial clears the current messages, draft and follow-up identifier. A refreshed picker also clears them if the selected assistant no longer matches. A temporary connection failure alone does not prove revocation. The managed launcher checks paused overlay drafts against each verified settings update, even when the pet has been removed. Changes made and reversed between checks can go unobserved. Raw exception details stay out of the conversation.

## Dashboard adoption

On the dashboard, **Adopt pet** for a configured default, **Use pet** after a catalogue preview and **Adopt pet on this browser** for a manual pair explicitly save an adoption. Preview and Cancel leave the adoption unchanged. Pet and movement storage can be available independently. A temporary movement choice can accompany a saved pet. The record uses the IndexedDB store below with a key containing `ha`, account ID, dashboard path and view path. A standalone card adds a fifth segment, `card`, so its adoption is separate. The browser origin and profile separate installations. It holds a generation token, name, playback pace and validated cropped frames. Position is null. No assistant choice, movement, link, original package, prompt or reply enters the record.

People sharing the same account and browser see the same saved pet. Other scripts on the origin can access browser data. Signing out preserves the choice. There is no cloud sync. Browser eviction, clearing site data and private browsing can shorten retention. Changing a path can orphan a record. Remove the pet on the original view before renaming or reusing it. **Remove saved pet** deletes only the matching generation. Reload a stale tab before retrying a failed edit.

The [three profiles](pets.md#meet-your-pet) are local display text. Reading one makes no request and stores nothing. An explicit source or licence click opens a new tab without a referrer. No profile text comes from an imported file or enters Assist.

The [single-file candidate](distribution.md#custom-repository-candidate) includes 11 public sheets and seven previews in the module, even on views where no pet is visible. Decoding and checking an embedded pet needs no separate server request. No personal import or saved preference belongs in that module.

The manual kit’s optional [local catalogue](lab.md#local-pet-catalogue) requests local PNG thumbnails near the visible part of the friend gallery and a pinned sheet when you choose a preview. Catalogue searches filter names on this device and disappear when you close the picker. The local server may log thumbnail requests too. On a configured floating view it can also request the named default after confirming there is no saved adoption. This does not save a choice. A missing or invalid sheet leaves the built-in drawing available. Cancelling after selection cannot undo that request. The request omits credentials and referrer, rejects redirects and uses browser integrity checking. The local server may log the requested filename. Normal browser caching may retain public sheet bytes after removing an adoption. Custom imports stay local. No link can supply a catalogue URL or trigger a write.

## Remembered pets

In the offline demo, only an eligible launcher with a [valid scope](configuration.md#preference-scope) checks for existing preferences. It checks database names to avoid creating a database on a first visit. It reads only its own scoped choice. A fresh preview, file selection or cancelled import does not opt in.

**Remember pet and position** and **Use pet** save one record in IndexedDB (`tapling-preferences`, schema 1, store `choices`). The key is a JSON array of instance, account and dashboard identifiers. Use opaque identifiers. The record holds a version, a random generation token, an initial relative position and, for an imported pet, its name, playback pace and up to 74 cropped RGBA poses. Version 1 records contain idle artwork only. Version 2 adds optional rows and pace without changing the database schema. Gaze and reaction state stay transient. Completed moves update only a small `localStorage` entry prefixed with `tapling:position:` under the same scope. A matching token ties the current position to the saved artwork.

Version 2 also accepts an optional [movement choice](pets.md#floating-movement) for either built-in or imported artwork. The only accepted values are `stay`, `wander` and `playful`. Missing or unknown values use Wander. Automatic travel, trip counts, pointer activity and stops stay transient. The choice uses the same opt-in as the pet and position.

The demo keeps the placement mode in memory only. Changing artwork or pace from a dashboard card preserves the last matching saved floating position, including moves or resets from another tab. IndexedDB and local storage cannot commit together. Avoid simultaneous edits and reload to check the result if two tabs change the same choice.

Stored data is untrusted. Check the version, coordinates, name, buffer size and each frame before reuse. A failed read keeps the launcher usable. A missing or invalid position falls back to the position at save time. The stores can fail independently. **Forget and reset** targets only this scope. If removal is interrupted, reopen the same scope and retry. Clearing the application or replacing the script cannot clear every browser’s data.

Sign-out drops the in-memory selection. Saved choices remain for the same account. A shared account or browser profile can expose the artwork, name and identifiers. Other scripts on the same origin can read browser storage. The sample account switcher provides no authentication. Keep the setting off for sensitive artwork and shared displays. Browser policy, eviction and local-file origin handling can affect retention.

## External links

The three companion installer links and a user-entered HTTPS link open in a separate browser tab only on explicit activation. Taplin uses `noopener noreferrer`, displays the custom destination origin, rejects embedded login credentials and clears the address on handoff or picker close. It does not fetch, authenticate to or inspect the destination. Browser history and the destination site can retain the address. Avoid links containing secrets. A valid address does not establish trust in a site or its downloads.

Import from an external link still requires local file selection. No links, original files, manifest descriptions, conversations or assistant settings enter the pet preferences.

## Boundaries to test

- Two users, two clients, a shared client on sign-out, stale callbacks, dashboard switches, locked display, long replies, disabled Assist and unavailable storage.
- Inspect network and storage with synthetic data. Confirm no additional provider traffic, drafts after explicit clearing or expiry, accidental microphone requests or cross-browser popups.
- Treat manifest text, response text, links and filenames as data. Verify safe rendering, size bounds and graceful rejection. Keep controls accessible when data is missing.
- Failure must leave the ordinary dashboard and native Assist route usable. Document anything that depends on host behaviour, including native history and client input settings.

Any cloud import, shared server library, proactive monitoring or backend service requires a separate design, review and explicit authority.

## Card scene and paw placement

The lakeside scene is drawn locally with static SVG and CSS. Turning it off saves only a display choice in this browser, scoped to account and card view. Turning it back on removes that choice. No location or time service is used. Paw placement uses transient hit tests and the geometry of nearby controls. Taplin does not copy their labels, contents or actions.

## Visual setup

Quick start stores no visit flag. Only an administrator can start **Check installation**. It reads resources and pipelines. The [Marketplace package](marketplace-zip.md) also reads the dashboard list and Taplin settings if present. The file check reads from the same origin without credentials or browser caching. For the ZIP installation it reads the launcher and 18 images (about 28 MB). For the standalone installation it reads the script twice (about 73 MB before transport compression). It leaves imported pets alone. The manual and embedded trials check only the three resident sheets when enabled.

The check displays no account or assistant names. Back cancels file requests, stops further settings reads and discards late replies. Existing Home Assistant and server logging still applies. The separate offline guide checks selected files on this device and writes an address or dashboard example to the clipboard only on a copy action.

An administrator opens setup explicitly. Home Assistant returns resource and dashboard metadata, and the selected dashboard configuration. **Choose an account** requests the Home Assistant account list, including administrators. The wizard displays names, roles and reasons an account is unavailable. It omits system accounts. It uses the account ID to derive a view-specific label. Editing a resident assignment requests pipeline choices. The welcome page and **Hide guide** save no visit flag and request no account list. No user list or dashboard copy is saved by Taplin. Names appear locally in setup. Protect this screen on shared displays.

**Resident assistants** in the card editor requests dashboard metadata, the saved tab, accounts and pipelines when an administrator opens it. It stores view-specific account labels and assistant fingerprints in the card configuration after Home Assistant saves it. These labels can be matched against known accounts or pipelines. Treat dashboard exports as private. Do not put secrets in sidebar or card configuration. Menu visibility and client-side filtering do not enforce server permissions. An already open card needs the updated dashboard configuration to reflect changed choices.

**Manage Taplins** reads the configured dashboards when an administrator opens or refreshes the list. Individual rules require the account list to resolve per-view labels. Restricted assistant lists require pipeline names. Search stays in the open dialog. A static portrait can request local catalogue artwork for each distinct starting pet. The overview stores no roster, search history or device preferences. A session change dismisses the list. Copy checks the same audience on both tabs and derives a new destination label. The manager checks the signed-in administrator’s local guest record for the saved name and hosting views. It reads no guest image or other account’s visit. The guest stays out of shared assignments, copies and exports. Assistant consent, defaults chosen in chat, adoption and chat contents stay separate.

In the manual build, Apply, Remove and Undo update the shared Taplin registration. The managed installation uses [separate settings](settings-recovery.md). Route paths, pet defaults, movement, size and pseudonymous rule labels are visible to clients that can read the resource. The same [display and consent boundaries](lab.md#resident-access) apply. The editor and setup preview request the chosen pinned artwork locally. Opening the wizard does not run Assist. Do not rely on frontend display rules as permission enforcement.

## Visiting friend

A confirmed visitor adds two account-scoped keys to the existing IndexedDB store. One holds validated frame pixels, pace, name and a random token. The other holds the token, name and the Taplin view keys using that visitor. Those keys include dashboard and tab paths. The selection is local to this browser profile, Home Assistant origin and account. Other scripts on that origin can read browser storage. Signing out leaves it on the device. **End visit** removes both records and retains regular pets.

A local change signal contains no pet or account details. Receiving views recheck only their own records. The same-origin catalogue omits credentials and referrers, rejects redirects and fetches only pinned public artwork. Opening a source link explicitly leaves Taplin. Files in the installation folder are publicly readable by anyone who can reach that host. Never place personal imports there. No account linking, server library, presence tracking, prompts or automatic seasonal requests are part of an invitation.

## Seasonal notice

The device calendar determines when to offer Pocket Santa. A one-minute visual cue may appear once per account and season in a loaded page. There is no repeat timer. It uses memory only and can return after a reload. Opening the door, choosing **Special guest** or dismissing the invitation stores a season label in a local `tapling:invitation:v1:` preference for this account on this browser. A blocked write may let the invitation reappear. No push notifications, location, microphone, audio or server events are used.

Reading the pet’s clue, using **Open paw** and replaying the hint are local actions. They leave any paused chat private, make no Assist request and never reset a saved dismissal. The administrator replay lasts only on this mounted view and leaves the visitor unchanged.

The manual kit requests the pinned local Santa sheet only when you open the invitation in settings or choose **Special guest**. The server can log this request. The single-file build already contains the sheet. Both wait for explicit confirmation before changing a visitor. For an accepted seasonal visitor, Taplin also keeps the public sheet integrity string with the local visitor records so it can reuse the same visit on another view. The saved friend is independent of the calendar.

## Offline managed setup trial

The [managed launcher](settings-recovery.md) reads the resource list, dashboard metadata and, when present, a designated shared settings document through the signed-in session. It checks these settings before matching the current view, even if that view has no pet. While visible and connected, it normally refreshes the checks about every 30 seconds. Navigation, a return to the foreground or a failed read can trigger an earlier check. A hidden dashboard is readable by design. The launcher uses the current account and role to match rules. Administrator setup and recovery can also look up other accounts. Backup files are sensitive, unencrypted and device-local. They contain paths and pseudonymous permissions. Store them privately and review every restored entry. No personal choices, pet files, identities in plain text, messages or credentials belong in a backup. The normal manual build keeps its existing rules.
