"""Rehearse the custom Dashboard repository locally. No Git or host operations."""
from base64 import b64encode
from hashlib import sha256
import json
import os
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
kit = runpy.run_path(str(ROOT / "scripts/private_candidate.py"))
read = kit["read"]
# Require a review before replacing a different catalogue loader.
LOADER = "e14b201100ad4a2026be73f6fc963093e6e540c50866a00334ef1a2b18d627bb"
ADAPTER = "0d6bce84d4b9f98de1d177d033300b120f426117cfb7ec9199d4d485c7000845"
CHUNK = 131072
DIST = "dist/taplin.js"


def checked_manifest(root: Path) -> bytes:
    manifest = read(root, "hacs.json")
    if json.loads(manifest, object_pairs_hook=kit["package"]["unique_keys"]) != {
            "name": "Taplin", "filename": "taplin.js", "homeassistant": kit["package"]["MINIMUM_CORE"]}:
        raise ValueError("Review custom repository metadata")
    return manifest


def candidate(root: Path) -> dict[str, bytes]:
    root = root.resolve()
    # Share the manual verifier, including independent profile and artwork pins.
    files = kit["contents"](root)
    manifest = checked_manifest(root)
    module, = [data for name, data in files.items() if name.endswith("/taplin.js")]
    sheets = {}
    for name, data in sorted(files.items()):
        if name.startswith("www/") and name.endswith((".webp", ".png")):
            source = b64encode(data)
            pins = [sha256(source[i:i + CHUNK]).hexdigest() for i in range(0, len(source), CHUNK)]
            sheets[Path(name).name] = (source.decode("ascii"), pins)
    if len(sheets) != len(kit["PINS"]) + len(kit["pets"]["PREVIEWS"]):
        raise ValueError("Expected all verified assets")
    catalogue = read(root, "src/catalogue.js")
    prefix, marker, tail = catalogue.partition(b"// Only a catalogued choice")
    if not marker or module.count(catalogue) != 1 or sha256(marker + tail).hexdigest() != LOADER:
        raise ValueError("Review the changed catalogue loader")
    adapter = read(root, "scripts/packaged-art.js")
    repair = b"File missing or unreadable. Restore the matching WebP beside taplin.js and try again."
    if adapter.count(b"TAPLIN_SHEETS") != 1 or module.count(repair) != 1:
        raise ValueError("Review bundled artwork and recovery instructions")
    if sha256(adapter).hexdigest() != ADAPTER:
        raise ValueError("Review changed artwork adapter")
    adapter = adapter.replace(b"TAPLIN_SHEETS", json.dumps(sheets, separators=(",", ":")).encode())
    module = module.replace(catalogue, prefix + adapter).replace(
        repair, b"Bundled artwork unavailable. Reload, then check the installed Taplin module.")
    return {"hacs.json": manifest, DIST: module}


def save(root: Path, files: dict[str, bytes]) -> Path:
    # A two-file repository projection. Never write into the checkout's dist/
    # or use the working directory as a release archive.
    if set(files) != {"hacs.json", DIST}:
        raise ValueError("Unexpected custom files")
    parent = root / "local"
    if parent.is_symlink():
        raise ValueError("Refusing linked output directory")
    parent.mkdir(mode=0o700, exist_ok=True)
    # A compatibility change can leave every byte of the module unchanged.
    module_id = sha256(files[DIST]).hexdigest()[:12]
    manifest_id = sha256(files["hacs.json"]).hexdigest()[:12]
    folder = parent / f"Taplin-custom-{module_id}-{manifest_id}"
    if not os.path.lexists(folder):
        with TemporaryDirectory(dir=parent) as tmp:
            stage = Path(tmp) / "candidate"
            stage.mkdir(mode=0o700)
            (stage / "dist").mkdir(mode=0o700)
            for name, data in files.items():
                (stage / name).write_bytes(data)
                (stage / name).chmod(0o600)
            stage.rename(folder)
    if folder.is_symlink() or (folder / "dist").is_symlink() or not folder.is_dir() or (
            {p.relative_to(folder).as_posix() for p in folder.rglob("*")} != {*files, "dist"} or
            any(read(folder, name) != data for name, data in files.items())):
        raise ValueError("Custom candidate changed. Preserve it and review the difference")
    if os.name == "posix" and any(p.stat().st_mode & 0o077 for p in [folder, *folder.rglob("*")]):
        raise ValueError("Keep the custom output private")
    return folder


if __name__ == "__main__":
    files = candidate(ROOT)
    path = save(ROOT, files)
    print(json.dumps({"module": str((path / DIST).relative_to(ROOT)), "bytes": len(files[DIST]),
                      "sha256": sha256(files[DIST]).hexdigest(),
                      "manifest_sha256": sha256(files["hacs.json"]).hexdigest()}, indent=2))
