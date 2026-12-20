"""Assemble a private manual trial kit from the verified local build."""
from base64 import b64encode
from hashlib import sha256
from html import escape
from io import BytesIO
import json
import os
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
package = runpy.run_path(str(ROOT / "scripts/check_package.py"))
pets = runpy.run_path(str(ROOT / "scripts/prepare_pets.py"))
read = package["read_regular"]
PINS = pets["PACKAGE_HASHES"]
# Reviewed profile block from the Codex Pets text handoff at 7ec88506 with the D41 name change.
PROFILE_SHA256 = "335cc6026b0f3a3506c6d9d4ed81d6d837c4799e7e5e4c326de09ed2b3f30a9f"


def verify_profiles(module: bytes) -> None:
    marker = b"const petProfiles = "
    profiles = module.partition(marker)[2].partition(b"\n};")[0]
    if module.count(marker) != 1 or sha256(profiles).hexdigest() != PROFILE_SHA256:
        raise ValueError("Review changed profiles and credits before packaging")


def instructions(folder: str, digest: str) -> bytes:
    count = 1 + len(PINS) + len(pets["PREVIEWS"])
    return f"""# Taplin · private installation trial

Module SHA-256 `{digest}`. This is an unversioned manual trial. Keep it private.
Opening the archive performs no installation. Obtain host approval before any live steps.

## Preflight

1. Compare the ZIP digest with the independent handoff. In a new empty directory unpack
   the ZIP and run `shasum -a 256 -c SHA256SUMS`. Stop on any mismatch.
   Open START-HERE.html locally for the visual walkthrough. Its file check covers
   only the {count} selected assets. It cannot authenticate the kit or inspect your host.
2. Check the host and frontend versions, dashboard ownership, resource management mode,
   working native Assist shortcut and a local built-in pipeline. The trial targets the
   2026.12.2 host with frontend 20261125.5. Other combinations remain unverified.
3. Record current resource URLs, dashboard config and file hashes privately. Confirm a
   recovery route independent of the frontend. Stop for a matching destination folder,
   unmanaged changes, YAML-managed resources or multiple Taplin registrations.
   For Marketplace or HACS use the original installer and stop here.
4. Registration loads code across the host. Anyone who can reach /local can retrieve
   the module and artwork without logging in. Use only the {count} supplied static files.
   Keep the archive, documentation, licence, credits, backups and all personal files outside www.

## Stage the verified files

Create `www/{folder}` under the Home Assistant configuration directory. Copy only
the {count} static files. Verify the served files against SHA256SUMS before activation.

## Update one existing manual installation

Keep the old folder, resource ID, full URL and configuration. Use the existing
manual registration only. Check for concurrent changes. Change just its path to
`/local/{folder}/taplin.js`, keeping the entire query string. Reload returning
and fresh clients. Verify the new files, existing pet and assistant on each assigned
view without changing the selection. Restore the old URL and configuration and
reload if a check fails. Skip the first installation steps.

## First manual installation

1. Stop if any Taplin registration already exists.
2. In dashboard resources add one JavaScript module at
   `/local/{folder}/taplin.js`. Use the exact URL. No overlay is enabled.
3. Reload the trial client. Try a standalone card first (Visual setup below). For a
   dedicated dashboard create a new empty admin-only dashboard. Check its access
   before replacing its raw configuration with dashboard.yaml. Keep existing dashboards
   and the native Assist entry point intact.
4. Open settings from the paw or lower-left light. Try Quick start → Check installation.
   Choose Adopt pet for the default, or preview another pet and choose Use pet.
   Reload and verify the choice, dragging, keyboard focus and dismissal on each view.
   Check short screens and reduced motion.
5. Tap opens text Assist. Select a built-in assistant. Opening sends no prompt. Use a
   harmless date question only if authorised. Send can control real devices. Home
   Assistant may keep history. Closing clears the local conversation. Follow tilt is
   optional and needs a secure context, app support and device permission.
6. Check a normal dashboard remains unchanged. Stop for a blank view, unexpected prompt,
   loss of native controls or mismatched files. Contact the maintainer privately through
   the channel that supplied this kit. Keep logs, household data and credentials private.

## Visual setup

After registration and reload, use Edit dashboard → Add card → Taplin on an authorised
trial tab for a standalone card. Exit edit mode to activate it. Its lower-left light
or the dedicated Floating paw opens Set up Taplin for administrators. Start setup
on the welcome page also offers one account or all administrators. Choose a different
Sections or Masonry tab with an explicit path, then audience, starting pet, movement
and size. Review before applying. This updates the shared module registration.
Only enable agents reviewed for the account. Undo is available on the success screen.
Reload affected clients. To remove a rule, select that audience again and review removal.
Never overlap another resource edit. Verify an interrupted save before retrying.

## Recovery

While the trial is accessible, use Remove saved pet and Change assistant → Forget default
on each trial view and client if desired. Movement preferences may remain in the browser.
Do not clear site storage. Check for concurrent edits. Remove any new floating rule
from Set up Taplin first. On an existing dashboard remove only your trial card.
Only remove a dashboard created for this trial after checking it has no other content.
Keep existing registrations. Remove a new trial resource only if unused.
If access fails use the independent
preflight recovery route to restore the recorded configuration. Reload affected clients,
verify native Assist and original controls, and check for duplicate resources. Remove
only the unchanged {count} files once unreferenced and authorised. Keep a private recovery
copy. For an update follow the rollback steps under Update one existing manual installation.
Recheck the registration ID if a resource was removed and recreated.

Original software is covered by LICENSE. See CREDITS.md for pet material.
""".encode()


def guide(root: Path, folder: str, files: dict[str, bytes]) -> bytes:
    template = read(root, "scripts/start-here.html").decode()
    assets = [dict(name=Path(name).name, bytes=len(data), sha=sha256(data).hexdigest())
              for name, data in sorted(files.items()) if name.startswith(f"www/{folder}/")]
    if len(assets) != 1 + len(PINS) + len(pets["PREVIEWS"]) or not all(tag in template for tag in
                                   ("@FOLDER@", "@LOGO@", "@FILES@", "@DASHBOARD@", "@SCRIPT@",
                                    "@COUNT@", "@SHEETS@", "@PREVIEWS@")):
        raise ValueError("Incomplete installation guide")
    page = (template.replace("@FOLDER@", folder)
            .replace("@COUNT@", str(len(assets)))
            .replace("@SHEETS@", str(len(PINS)))
            .replace("@PREVIEWS@", str(len(pets["PREVIEWS"])))
            .replace("@LOGO@", read(root, "docs/assets/taplin.svg").decode().strip())
            .replace("@DASHBOARD@", escape(files["dashboard.yaml"].decode()))
            .replace("@FILES@", json.dumps(assets, separators=(",", ":"))))
    if page.count("<script>") != 1 or page.count("</script>") != 1:
        raise ValueError("Unexpected guide scripts")
    script = page.split("<script>")[1].split("</script>")[0]
    return page.replace("@SCRIPT@", b64encode(sha256(script.encode()).digest()).decode()).encode()


def contents(root: Path) -> dict[str, bytes]:
    root = root.resolve()
    digest = package["verify"](root)["sha256"]
    folder = f"taplin-{digest[:12]}"
    module = read(root, "build/taplin.js")
    if sha256(module).hexdigest() != digest:
        raise ValueError("Module changed during verification")
    verify_profiles(module)
    prefix = f"www/{folder}/"
    files = {prefix + "taplin.js": module, "README.md": instructions(folder, digest)}
    entries, _ = json.JSONDecoder().raw_decode(module.decode().split("const launchPets = ", 1)[1])
    visitors, _ = json.JSONDecoder().raw_decode(module.decode().split("const visitingPets = ", 1)[1])
    entries += visitors
    if [e["id"] for e in entries] != list(PINS):
        raise ValueError("Unexpected catalogue")
    for member, source in (("LICENSE", "LICENSE"), ("CREDITS.md", "THIRD_PARTY_NOTICES.md")):
        files[member] = read(root, source)
        if files[member] not in module:
            raise ValueError("Notices changed during verification")
    for entry in entries:
        key = entry["id"]
        name = f"{key}-{PINS[key][1][:12]}.webp"
        sheet = read(root, "dist/" + name)
        files[prefix + name] = pets["verify_bytes"](entry, entry["manifest"].encode(), sheet)
    for entry in visitors:
        if entry["id"] == "pocket-santa":
            continue
        name = f"{entry['id']}-{pets['PREVIEWS'][entry['id']][:12]}.png"
        files[prefix + name] = pets["verify_preview"](entry, read(root, "dist/" + name))
    views = "".join(f"""  - title: {placement.title()}
    path: {placement}
    type: custom:taplin-view
    taplin:
      placement: {placement}
      conversation: full
      assistant_picker: built_in
      pet_catalogue: true
    cards: []
""" for placement in ("floating", "card"))
    files["dashboard.yaml"] = ("views:\n" + views).encode()
    files["START-HERE.html"] = guide(root, folder, files)
    files["SHA256SUMS"] = "".join(f"{sha256(data).hexdigest()}  {name}\n"
                                  for name, data in sorted(files.items())).encode()
    return files


def archive(files: dict[str, bytes]) -> bytes:
    stream = BytesIO()
    with ZipFile(stream, "w") as out:
        for name, data in sorted(files.items()):
            info = ZipInfo(name)  # fixed epoch and uncompressed bytes
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            out.writestr(info, data)
    with ZipFile(stream) as check:
        if check.namelist() != sorted(files) or any(check.read(k) != v for k, v in files.items()):
            raise ValueError("Archive verification failed")
    return stream.getvalue()


def save(root: Path, data: bytes) -> Path:
    digest = sha256(data).hexdigest()
    folder = root / "local"
    if folder.is_symlink():
        raise ValueError("Refusing linked output directory")
    folder.mkdir(mode=0o700, exist_ok=True)
    name = f"Taplin-private-{digest[:12]}.zip"
    outputs = {name + ".sha256": f"{digest}  {name}\n".encode(), name: data}
    for filename, raw in outputs.items():
        if os.path.lexists(folder / filename) and read(folder, filename) != raw:
            raise ValueError("Refusing to replace a different file")
    # Prepare complete bytes on this filesystem. Link without replacement,
    # exposing the ZIP last. Only undo links created by this attempt.
    with TemporaryDirectory(dir=folder) as tmp:
        created = []
        try:
            for filename, raw in outputs.items():
                dest = folder / filename
                if not os.path.lexists(dest):
                    ready = Path(tmp) / filename
                    ready.write_bytes(raw)
                    ready.chmod(0o600)
                    os.link(ready, dest)
                    created.append((ready, dest))
                if read(folder, filename) != raw:
                    raise ValueError("Candidate output changed")
        except BaseException:
            for ready, dest in reversed(created):
                if not dest.is_symlink() and dest.exists() and ready.samefile(dest):
                    dest.unlink()
            raise
    return folder / name


if __name__ == "__main__":
    data = archive(contents(ROOT))
    print(sha256(data).hexdigest(), save(ROOT, data).relative_to(ROOT))
