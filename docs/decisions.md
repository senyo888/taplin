# Decision record

Use one stable identifier per decision. Record who decided, the scope, alternatives, the reason, validation needed and any superseded entry. Keep an unresolved question open until the responsible human or delegated maintainer resolves it.

## Owner direction · 12 December 2026

| ID | Direction | Consequence |
| --- | --- | --- |
| D01 | Call the project Floaty. | Use this spelling throughout the interface and documentation. |
| D02 | A floating pet should be the user's portal to Home Assistant Assist, with typed questions. | The assistant stays in Home Assistant. How the conversation opens is a design choice. |
| D03 | Explore importing a Codex pet. | Prove compatibility with real files before advertising it. |
| D04 | Keep the Git repository private for now. Aim for HACS and Marketplace quality. | No public distribution, listings or release implied. |

## Working proposals

| ID | Starting point | Alternative and evidence needed |
| --- | --- | --- |
| P01 | One opt-in dashboard plugin with a single `floaty.js` entry. | Consider a companion backend only if a real requirement, such as managed multi-device storage, cannot be met safely in the frontend. |
| P02 | Prove a text-first native handoff, then compare an anchored conversation. | Prefer the bubble if it preserves the selected pipeline, caller, follow-ups, accessibility and recovery with supported APIs. |
| P03 | Own the floating surface locally. | Trial optional Browser Mod hosting only if it solves a measured display problem without changing targeting or requiring it on every client. |
| P04 | Begin with temporary local imports and browser-local placement. | Consider explicit persistence after storage limits, shared logins, deletion, upgrade and privacy are proven. |
| P05 | Keep native Assist available. | Consider replacing a user-configured shortcut after parity and rollback tests. Do not hide the whole header to remove a single icon. |

## Unresolved before promotion

Choose the supported host range, implementation toolchain, long-term storage, distributed default character and rights, software licence, support and private disclosure channels, public identity, release cadence and exact public transition. A GitHub namespace identifies the repository custodian. It does not confer approval over these decisions.
