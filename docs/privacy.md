# Data and trust boundaries

The selected Home Assistant assistant handles the question. Its own provider may process messages externally or retain history. Floaty must explain this before implying local handling. Closing a preview or bubble cannot erase the server's records.

| Data | Intended boundary |
| --- | --- |
| Assistant selection and actions | Current signed-in Home Assistant session, existing permissions and exposed entities. Never use a privileged service account or request a separate token. |
| Input, output and follow-up identifier | In memory for the active custom chat only. Clear on close, account or assistant change, detach and explicit reset. No transcript in configuration, logs, URLs, analytics or local storage. |
| Imported files | Explicit local selection. In-memory preview first. No automatic upload, telemetry, remote fetch, executable metadata or public directory writes. |
| Position and preferences | Start transient. Any opt-in persistence must isolate instance, signed-in account, dashboard and device. Handle storage denial, version changes and reset. Local storage alone does not isolate users sharing a browser. |
| Diagnostics | Collect minimum version and failure category using synthetic fixtures. Share only after review and redaction. |

Hidden or idle pets do not listen, run prompts or send dashboard state. Never infer permissions from the appearance, voice, room, browser ID or selected pet. One person at a shared display may inherit that display's session. Respect explicit confirmations. Do not resend on timeout or fall through to a different agent behind the user's back.

## Boundaries to test

- Two users, two clients, a shared client on sign-out, stale callbacks, dashboard switches, locked display, long replies, disabled Assist and unavailable storage.
- Inspect network and storage with synthetic data. Confirm no additional provider traffic, retained drafts, accidental microphone requests or cross-browser popups.
- Treat manifest text, response text, links and filenames as data. Verify safe rendering, size bounds and graceful rejection. Keep controls accessible when data is missing.
- Failure must leave the ordinary dashboard and native Assist route usable. Document anything that depends on host behaviour, including native history and client input settings.

Any cloud import, shared server library, proactive monitoring or backend service requires a separate design, review and explicit authority.
