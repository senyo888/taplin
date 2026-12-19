# Install the private test kit

This separate procedure is for testers who received the private ZIP. For a first Marketplace install use the [Taplin installation guide](installation.md).

Use only the trusted [manual kit](distribution.md#private-trial-kit) and a separate empty dashboard. This procedure covers storage-managed dashboard resources on the [tested host](compatibility.md). Use the kit’s own 19 files. The one-file custom build has a different checksum.

## Before you start

- Use an administrator account and confirm you have a working built-in text assistant. Keep a separate native Assist shortcut available.
- Record the current module resources, dashboard configuration, access restrictions and file hashes privately. Check that you can restore them independently if the frontend stops loading.
- For an existing manual installation, start with [Update in place](migration.md#update-in-place). For a new installation stop if a Taplin resource already exists. One module registration affects all dashboard clients, even when the test dashboard requires an administrator.

## Verify the kit

Obtain the expected ZIP SHA-256 independently from the maintainer. Compare the **entire** digest before unpacking. A checksum alongside the download alone cannot establish its origin.

Set `KIT` to your archive path. Replace the example filename below.

```sh
KIT="/path/to/Taplin-private-<digest>.zip"
shasum -a 256 "$KIT"
```

After the digest matches, unpack into an empty directory. From that directory run the following check. Stop on any missing file or mismatch.

```sh
shasum -a 256 -c SHA256SUMS
```

## Open the offline guide

Open **START-HERE.html** in the unpacked directory. Select the 19 files together to check their names, sizes and SHA-256 values on this device. The guide cannot authenticate itself, access Home Assistant or inspect files you did not select. If the browser cannot check files, use the command above. Keep the guide open for the exact module address and the Card and Floating instructions. If copying fails, copy the selected text manually.

## Stage the files

1. Create `<config>/www/taplin-<hash>/` under your Home Assistant configuration directory. Match the exact folder name in the guide. Stop if the destination already exists. The suffix is the first 12 characters of the module SHA-256. Copy only the verified `taplin.js` and 11 WebP sheets and seven PNG previews into it. Files under `/local/` are accessible without signing in. Keep the archive, checksums, documentation, offline guide and personal files outside `www`.
2. Compare each served file against `SHA256SUMS`. In the URL replace the initial `www/` with `/local/`. Check that the server returns JavaScript, WebP and PNG with the correct content types. A successful status with a login page is a failure.

**Updating an existing installation?** Return to [step 3 of Update in place](migration.md#update-in-place). Keep the previous folder and edit the existing resource.

## Install one resource

Follow these steps only for a first installation.

1. In dashboard resources add a single **JavaScript module** using the exact `/local/taplin-<hash>/taplin.js` URL from the kit README. Use no query string for this trial. Reload the test client.
2. For a standalone card, [use the visual editor](setup.md#put-a-pet-inside-a-card) on an authorised trial view. For the dedicated dashboard, create an empty storage dashboard restricted to administrators. Verify its access setting. In **that new dashboard only**, apply the supplied `dashboard.yaml` in the raw configuration editor. It creates Floating and Card. For a single view the equivalent configuration is below.

```yaml
views:
  - title: Floating
    path: floating
    type: custom:taplin-view
    taplin:
      placement: floating
      conversation: full
      assistant_picker: built_in
      pet_catalogue: true
    cards: []
```

For Card, use `card` for both the path and placement. Each path must be unique. If testing the standalone module without the artwork, omit `pet_catalogue`. Local two-file import still works. To keep an existing native layout, choose [Set up Taplin](setup.md) in the paw settings. For manual setup use a [link-only trial](lab.md#native-overlay-trial) or [floating on normal visits](lab.md#floating-on-normal-visits). The latter also explains the optional sidebar paw.

## Verify and remove

On a standalone card or dedicated view, open [Quick start](usage.md#first-visit) and run **Check installation** as administrator. Check one pet per view, settings access, Hide and Show, and an empty chat with Send disabled. Close it. Check an unrelated dashboard and the native Assist shortcut. Select a pet, confirm with **Use pet** and reload. See [usage](usage.md) and [troubleshooting](troubleshooting.md).

To remove the trial, first clear any unwanted [saved choices](migration.md#before-removal) while the controls are available. Remove any new floating rule using [Set up Taplin](setup.md#check-or-undo) before removing the starter card. On an existing dashboard remove only the trial card. Remove a new trial dashboard only after verifying it has no unrelated content. Check all other consumers before removing the exact module registration. Reload clients and verify the ordinary dashboard and native Assist. Remove only the verified, unreferenced static files when authorised. Keep the recovery copy.
