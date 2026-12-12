# Verification and recovery

## Foundation

From the repository root with Git and Python 3.11 or later, run these on the intended index.

```sh
python3 -I -B scripts/check.py
python3 -I -B tests/test_check.py
git diff --check
git diff --cached --check
```

The checker reads staged blobs. It verifies routing, relative document links, package naming and selected private-path exclusions. It does not detect every secret, validate Home Assistant, exercise the feature or establish store acceptance. Review the actual diff, files and history separately. The Foundation workflow runs on pull requests or manual dispatch. Measure remote CI independently.

## Test by risk

| Area | Minimum observation before claiming support |
| --- | --- |
| Host lifecycle | One active launcher in one configured view, absent elsewhere. Instrument listener, timer and subscription counts across repeated mounts, hidden views, editor previews, reconnects and back navigation. |
| Interaction | Distinguish tap, long press, drag, cancelled gesture, double tap and scroll. Verify adjacent controls and the previously covered control after moving or dismissing the pet. Restore it by touch and keyboard without editing configuration. Rotate, resize, open the soft keyboard, reset position and test near screen edges. |
| Text and accessibility | Tab, Enter, Space, Escape, non-pointer movement, readable focus, sensible announcements, reduced motion, zoomed text, light and dark mode, long translated labels and right-to-left text. |
| Assistant | Preferred and explicit selection, missing pipeline, no microphone on open, one send, multi-turn context, empty reply, error, uncertain timeout, close during run and delayed prior reply. Verify no silent fallback or replay. |
| Account isolation | Synthetic standard and admin identities, two clients and one shared tablet after account switch. Check native host history separately. Keep commands read-only or simulated unless otherwise authorised. |
| Pets | Original compatible fixture, bad JSON, wrong pair, unsupported layout, invalid dimensions, excessive size, disabled storage and rapid replacement. Previous valid pet survives rejection. |
| Optional adapter | Browser Mod absent, present, unavailable and reconnected. No popup on a second client, no registration dependency, no disabled core path. |
| Reliability | Establish baseline resource use. Repeat view churn and import replacement. Check memory, animation when hidden, browser console, resource cache and unrelated UI controls. Report actual measurement limits. |
| Distribution | Build from a clean checkout. Compare bytes and SHA-256 at build, artifact, installed and served locations. Test update, previous compatible build, removal and a stale browser. |

Begin with synthetic browser fixtures at 320, 390, 736 and wider desktop widths. Test touch and mouse, Chromium and WebKit. Only add real Home Assistant, Companion, kiosk, wall-display and physical-device claims after version-specific observations in an authorised environment. Browser emulation is not device proof.

## Evidence record

For each claim record timestamp, revision and build hash, input fixture or anonymised environment, client and host versions, procedure, expected result, observation, pass/fail/blocked, open limitations and recovery result. Keep owner-local raw evidence separate. Publish only sanitised summaries tied to a release. Re-run after material changes to the host, dialog, packaging or dependency.

## Recovery sequence for an authorised trial

1. Capture the specific resource, view configuration, existing version, files, settings and checksums needed to undo the experiment. Confirm the ordinary Assist path works beforehand. Prove an authorised recovery route independent of dashboard rendering, such as the supported resource management API or a YAML configuration restore. A globally loaded module can break every view.
2. Prefer disabling the opt-in card. If the dashboard breaks, use a separate known-working view or client to edit the affected configuration. Remove only Floaty's reference or restore the previous verified compatible bundle and resource version. Respect YAML versus UI ownership.
3. Compare the latest state with the pre-trial capture before reverting. Preserve unrelated edits. Avoid global cache or browser storage clearing. Confirm whether import data or preferences require migration before downgrading.
4. Reload the affected client, verify the served resource, native Assist, normal controls, console and absence of abandoned subscriptions or duplicate resources. Record any gap. A rollback plan is not a tested rollback.
