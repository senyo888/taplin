# Develop the offline preview

## Build and inspect

Use Python 3.11+ with its standard library. The reference build used Python 3.14.5 and Git 2.53.0. There are no runtime dependencies, package installs or build-time downloads. From the project root run

```sh
python3 -I -B scripts/build.py
node --input-type=module --check < build/taplin.js
python3 -I -B scripts/check_package.py
python3 -I -B scripts/check_dist.py
python3 -I -B tests/test_package.py
python3 -I -B tests/test_prepare_pets.py
```

The [package check](distribution.md#offline-package-check) reads the current outputs and runs the trusted local builder again in a temporary directory under `.tmp/`. It prints the module size and three SHA-256 digests. A mismatch leaves your original files intact for comparison. The package tests modify disposable copies only.

Open `build/preview.html` as a local file. [Try the controls](configuration.md). The build prints SHA-256 digests and overwrites only the two generated files under ignored `build/`. The module opens with the [MIT licence](../LICENSE) and [pet credits](../THIRD_PARTY_NOTICES.md) in a comment. The builder checks the [master SVG](assets/taplin.svg) against its reviewed SHA-256 and checks the paw structure before embedding it in [the two icons](../src/brand.js). A change to the master requires review of the markup, both digest pins and how the compact paw renders. No image request is needed. See [the builder](../scripts/build.py) for the exact source order. A linked output or build directory stops the build before either file changes. The preview inlines this module verbatim. A separate script combines the same icons and conversation helper with [the synthetic view](../fixtures/dashboard.html), [demo assistant](../fixtures/assist.js) and [fake host](../fixtures/host.js). The build embeds the original [Ember sample and artwork](pets.md#provenance) only in the standalone preview. The module contains 11 pinned manifests, including the [renamed Bubble package](pets.md#launch-companions). The tracked dashboard artwork lives in `dist/`. Its content security policy blocks external resources. External download links leave the demo in a new tab when activated. Keep the preview local. Use the module only in an authorised [isolated trial](lab.md).

### Custom repository rehearsal

Start with the verified base build and the 18 [pinned images](lab.md#local-pet-catalogue) in `dist/`. Run from the repository root with locally installed tools.

For the current Marketplace trial, follow [Build and verify the ZIP](marketplace-zip.md#build-and-verify). It includes the managed settings and the administrator’s full installation check. The following commands reproduce the earlier single-file comparison.

```sh
python3 -I -B scripts/custom_candidate.py
python3 -I -B tests/test_custom_candidate.py
node tests/custom-install.cjs
node tests/resident-soak.cjs --custom
```

The [builder](../scripts/custom_candidate.py) writes a private directory under ignored `local/`. The directory name includes the module and manifest hashes so a change in the required Core version preserves the earlier candidate. Its `hacs.json` and `build/taplin.js` model the earlier single-file layout. The reported module digest identifies the one-file candidate. The working tree’s `build/taplin.js` is still the manual build. Check the output path carefully.

The [browser test](../tests/custom-install.cjs) runs offline using the Playwright library described below. It simulates versioned resource paths, a configuration change and Undo, removal, restoration and corrupted artwork. It does not run Marketplace. See [distribution limits](distribution.md#custom-repository-candidate).

### Private installation rehearsal

After preparing the 18 [local catalogue images](lab.md#local-pet-catalogue), run the following from the project root.

```sh
python3 -I -B tests/test_private_candidate.py
python3 -I -B scripts/private_candidate.py
```

The optional kit tests skip without the sheets. The builder requires all 18 images. It prints the archive hash and the ignored local path. Repeat to verify reproducibility. See [kit contents](distribution.md#private-trial-kit) and [manual test instructions](manual-trial.md). Nothing is uploaded or registered.

### Branch distribution

The checked-in `dist/` contains the managed launcher and exactly 18 pinned images. The [distribution check](../scripts/check_dist.py) rebuilds the launcher, verifies the artwork, and compares every file with the approved candidate. An extra file, even a preview, fails the check. CI also runs the real branch launcher through the public source checks. The [branch policy](distribution.md#branch-installation) describes changing this set.

### Updating an earlier preview

Rebuild from the renamed checkout and open its `build/preview.html` in a fresh tab. Update local scripts and bookmarks to the new checkout path. If you maintain a separate test harness, point it at `build/taplin.js` and use `<taplin-launcher>` with `customElements.whenDefined('taplin-launcher')`. Load only that module. Existing custom elements and configuration still work through the [Taplin compatibility aliases](migration.md#upgrading-from-tapling). The two-file pet format is unchanged.

## Test offline

First run the [foundation checks](validation.md). For the browser suite, use an **already installed** Node and Playwright library with Chromium and WebKit. Slices 4.3–4.7 used Node 22.23.3, Playwright 1.66.0-alpha-2026-12-10, Chromium 159.0.8154.6 and WebKit 27.2 (installed builds 1255 and 2388 via explicit executable overrides). These identify the test environment only. There is no managed browser toolchain or supported host version.

```sh
node tests/launcher.cjs
node tests/conversation.cjs
node tests/pets.cjs
node tests/preferences.cjs
node tests/motion.cjs
node tests/float.cjs
node tests/travel.cjs
node tests/interaction.cjs
node tests/movement.cjs
node tests/reactions.cjs
node tests/movement-default.cjs
node tests/adoption.cjs
node tests/picker.cjs
node tests/card.cjs
node tests/dashboard.cjs
node tests/overlay.cjs
node tests/native.cjs
node tests/resource.cjs
node tests/host.cjs
node tests/setup.cjs
node tests/welcome.cjs
node tests/first-use.cjs
node tests/access.cjs
node tests/chat-return.cjs
node tests/chat-size.cjs
node tests/upgrade.cjs
node tests/providers.cjs
```

The following four checks use the [local catalogue](lab.md#local-pet-catalogue) included in `dist/`.

```sh
node tests/panel.cjs --companions
node tests/clearance.cjs --companions
node tests/routes.cjs --companions
node tests/keyboard-entry.cjs --companions
```

If the library is outside Node's search path, set `NODE_PATH` to its containing `node_modules` directory. Use `CHROMIUM_EXECUTABLE` and `WEBKIT_EXECUTABLE` to select separately installed browser builds. The runner does no discovery or installation. The optional `--capture` flag saves synthetic Chromium screenshots in ignored local evidence. Keep them private.

For a repeatable household stability check after preparing the catalogue, run `node tests/resident-soak.cjs --companions`. Use `--custom` instead for the single-file build. Allow about three minutes. Both modes use isolated Chromium, alternate phone and tablet widths, check the paw after returning, check draft recovery after hiding and navigating, clear with ×, and compare heap, listener and node counts after garbage collection. Visibility events simulate backgrounding. A physical app suspension is a separate check. It reports JavaScript heap in KiB, document, listener and node counts every ten cycles after garbage collection. Compare like-sized samples, then check teardown. This [test](../tests/resident-soak.cjs) does not measure graphics memory or operating system suspension.

For [visitor recovery](validation.md#visitor-recovery-and-memory), run `node tests/visitor-reliability.cjs --companions`, `node tests/visitor-origin.cjs --companions` and `node tests/resident-soak.cjs --companions --visitor`. They use the local Panel candidate and prepared artwork. The guest endurance run prints the served digest and samples backing storage where Chromium exposes it. No Home Assistant login or running server is required.

For [Manage Taplins](setup.md#manage-taplins), prepare the 18 local images as in the [Marketplace ZIP trial](marketplace-zip.md#build-and-verify). Run `node tests/manage.cjs --companions` for the manual and Marketplace modules. Add `--screens` for private synthetic phone and tablet captures. Run `node tests/packaging/durable.cjs` to check settings, access changes and recovery alongside the wizard.

The [setup suite](../tests/setup.cjs) uses a synthetic registry, users and dashboard. With local artwork available, run `node tests/setup.cjs --companions --capture` for local phone and tablet captures in the ignored evidence folder.

With all 18 pinned images prepared, build the private kit. Use the exact archive printed by the builder. Test the guide over a local file URL with browser networking disabled.

```sh
python3 -I -B scripts/private_candidate.py
TAPLIN_KIT="local/Taplin-private-<digest>.zip" node tests/install-guide.cjs --capture
node tests/first-use.cjs --companions --capture
```

Replace `<digest>` with the archive suffix before running. The guide suite mocks the clipboard. The ordinary first-use test above also runs without any catalogue files and checks missing-artwork recovery.

The [overlay suite](../tests/overlay.cjs) serves the actual module to a simulated native dashboard in memory. Alongside the Panel check above, run `node tests/overlay.cjs --companions` with prepared sheets to check persistent defaults, interrupted fetches, saved choices and navigation. The normal run covers unavailable sheets. The [host suite](../tests/host.cjs), [dashboard suite](../tests/dashboard.cjs), [movement default suite](../tests/movement-default.cjs) and [assistant picker suite](../tests/providers.cjs) fulfil loopback navigations directly from local content in offline browsers. The picker suite uses disposable browser storage, including two tabs on the same synthetic origin, and also exercises the [standalone demo](configuration.md#choose-an-assistant). No running server, provider account or credentials are needed.

Run `node tests/picker.cjs --companions --capture` with the prepared sheets to check catalogue previews and capture synthetic dialogs. Without the sheets, omit `--companions` to test the local file picker and adoption.

The [adoption suite](../tests/adoption.cjs) uses a separate offline browser context and synthetic host. It serves the actual module from memory. Add [the optional companions](lab.md#local-pet-catalogue) for positive catalogue coverage.

The [shared harness](../tests/offline.cjs) rejects stale output, uses offline contexts, rejects extra resources and denies media access. The launcher, conversation and pet suites simulate a first visit and disallow storage writes. The preference, motion, movement and Float suites and the card and resource transition tests enable IndexedDB and local storage in disposable browser profiles. The preference suite intercepts links before navigation. macOS WebKit uses Option+Tab for button navigation. See [coverage limits](validation.md).

The included Ember pair is sufficient for the standalone import check. Checks with `--companions` require the separate local catalogue. Compare the sheet against the [fixture checksum](pets.md#provenance). The build uses the original published WebP bytes directly.

## Combined regression run

After the build, prepare the complete local catalogue and the installed browsers as above. From the project root, use the [runner](../tests/regression.py) to check the current package and run the suites in order. It stops on the first error. The guide test creates or verifies a private kit in the ignored `local/` directory. Browser delivery checks use isolated loopback fixtures. Deny external network access in the test environment.

```sh
python3 -IB tests/regression.py --list
python3 -IB tests/regression.py
python3 -IB tests/regression.py --only picker --only view-address
```

To focus on settings changes and visitor memory, run `python3 -IB tests/regression.py --only managed-session --only resident-soak`. This includes both the ordinary and managed 100-cycle checks. See [what they measure](validation.md#managed-session-and-recovery).

The runner includes installer simulations and recovery. The [versioned ZIP rehearsal](marketplace-zip.md#versioned-rehearsal) runs alongside the preview. Use `--versions PREVIOUS VERSION` to exercise another pair on this same source. The optional [Core selector test](marketplace-zip.md#version-selection-rehearsal), historical comparisons, disposable Core installation and physical device checks require separate environments. Record the actual tested digests with the [combined trial](validation.md#combined-candidate).

## Recovery

Remove any saved assistant separately with **Change → Forget default** in the picker. The [scope and storage notes](privacy.md#assistant-defaults) cover blocked storage and failure to remove a preference.

Use **Restore Taplin** after a simulated removal. For a failed real file load in the fixture, rebuild and open the new preview in a fresh tab. Set **Native handoff** to **Available** or use **Bubble** to exit the failure simulations. Choose **Floating pet** to undo the card placement. Reloading also returns to floating mode. Both layouts use the same saved data as 3.2. Hide the launcher, change views or close the local file to stop the demo. To remove saved data before reverting, use **Pet → Forget and reset** in each affected sample account and dashboard. Reload to check the default drawing and unchecked control. Rebuild from the previous source to replace the generated files. Removing the generated pair alone leaves browser data in place. The 3.1 reader cannot display new version 2 records. The [upgrade notes](pets.md#remember-or-forget) explain how to add motion to a previous selection. Conversations never persist.

## Isolated candidates

The manual and managed builds share view routing, Panel motion and guest handling. Verify the regular build before packaging. The managed launcher uses separate settings and artwork delivery. Keep both previews local.

- [Managed settings and backup](settings-recovery.md#reproduce-offline) uses the split and embedded modules with the common Panel behaviour.
- [Managed delivery](delivery.md#repeat-offline) checks real browser cache behaviour and includes an optional static file test for environments with Core already installed.
- [Panel movement](validation.md#panel-movement-during-resize) uses the regular build. The compatibility wrapper checks that the bytes are identical.

For the [combined checks](validation.md#combined-candidate), run the following in addition to the suites above. The final command needs an isolated Python runtime containing Core 2026.12.2. It uses an in-memory feed and starts no server.

```sh
node tests/account-switch.cjs
node tests/view-address.cjs --companions
node tests/packaging/zip.cjs
node tests/packaging/durable.cjs
python3 -IB tests/packaging/version_order.py
```

## Reproduce the guide images

With the [versioned ZIP prerequisites](marketplace-zip.md#versioned-rehearsal) in place, run the first-card journey as part of the offline package suite.

```sh
node tests/packaging/zip.cjs --versions 1.0.0-rc.1 1.0.0 --capture-guide
```

This runs both engines. WebKit captures the installation check, picker, assistant selector, chat and visiting friend preview in a fresh temporary directory printed on success. It uses simulated replies and a fictional household. Review the five images and captions before copying any into `docs/assets/`. Ordinary runs produce no guide images. Other suites with optional `--capture` or `--screens` output use ignored `test-results/` directories. Keep raw output out of Git.
