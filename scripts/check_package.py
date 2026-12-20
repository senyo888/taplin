"""Verify a local single-file candidate without modifying the current build."""
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
MODULE = "taplin.js"
MINIMUM_CORE = "2026.12.2"
PREVIEW = "preview.html"
# Review licence or attribution changes before accepting new notice bytes.
NOTICES = {
    "LICENSE": "9808affd66dab170674910708b960b846375f463ae3ad77e49a25cac8a80eade",
    "THIRD_PARTY_NOTICES.md": "ec586c7c293e9382d548c57a315fca4b4d3a28bdc6e096d4211c81997b1cf1dd",
}
# These images can carry a stale wordmark even under the right filename.
# Recheck the rendered artwork at phone and desktop widths before repinning.
ARTWORK = {
    "docs/assets/taplin-hero.png": "9bc98b70bbd99d71e5eaccd1641fde0c882bb055fc08537a1c954c09418325be",
    "docs/assets/taplin.png": "b72889b1304f0265f88a916ee212cd05622c872e5bcf19db600683c9816a2b31",
}
HEADERS = ("README.md", "docs/README.md", "docs/brand.md")
# Keep distribution inputs independent of the preview. Never copy a directory
# wholesale into a candidate, including dist/, a local pet or previous output.
SOURCES = (
    "src/native.js", "src/conversation.js", "src/pet-files.js", "src/motion.js", "src/travel.js", "src/tilt.js",
    "src/catalogue.js", "src/preferences.js", "src/season.js", "src/friends.js", "src/pet-picker.js", "src/taplin.js",
    "src/assist.js", "src/paw.js", "src/welcome.js", "src/scenery.js", "src/view.js", "src/setup-rules.js", "src/manage.js", "src/setup.js", "src/quick-start.js", "src/card.js", "src/view-address.js", "src/overlay.js",
)
INPUTS = (
    *ARTWORK, *HEADERS,
    *SOURCES, *NOTICES, "src/brand.js", "docs/assets/taplin.svg", "scripts/build.py", "fixtures/assist.js", "fixtures/host.js",
    "fixtures/dashboard.html", "fixtures/ember/pet.json", "fixtures/ember/spritesheet.webp",
)


def read_regular(root: Path, name: str) -> bytes:
    path = root / name
    if path.resolve() != path or not path.is_file():
        raise ValueError(f"Expected a regular project file at {name}")
    return path.read_bytes()


def unique_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    values = dict(pairs)
    if len(values) != len(pairs):
        raise ValueError("Duplicate manifest field")
    return values


def verify(root: Path) -> dict[str, object]:
    root = root.resolve()
    raw = read_regular(root, "hacs.json")
    manifest = json.loads(raw, object_pairs_hook=unique_keys)
    if (not isinstance(manifest, dict) or manifest.get("name") != "Taplin"
            or manifest.get("homeassistant") != MINIMUM_CORE
            or manifest.get("filename") != MODULE or manifest.get("content_in_root", False) is not False
            or manifest.get("zip_release", False) is not False):
        raise ValueError("Expected the Taplin Dashboard manifest")
    inputs = {name: read_regular(root, name) for name in INPUTS}
    identity = sha256()
    for name, data in sorted({**inputs, "hacs.json": raw}.items()):
        identity.update(name.encode("utf-8") + b"\0" + sha256(data).digest())
    module = read_regular(root, f"build/{MODULE}")
    preview = read_regular(root, f"build/{PREVIEW}")
    for name, expected in NOTICES.items():
        if sha256(inputs[name]).hexdigest() != expected:
            raise ValueError(f"Review changed notice before packaging {name}")
    for name, expected in ARTWORK.items():
        if sha256(inputs[name]).hexdigest() != expected:
            raise ValueError(f"Review changed documentation artwork before packaging {name}")
    for name in HEADERS:
        image = re.search(r"!\[([^\]]*)\]\(([^)]+)\)", inputs[name].decode("utf-8"))
        if (not image or not re.match(r"Taplin\b", image[1]) or
                Path(name).parent / image[2] != Path("docs/assets/taplin-hero.png")):
            raise ValueError(f"Check the Taplin header in {name}")
    header = b"/*!\n" + inputs["LICENSE"] + b"\n" + inputs["THIRD_PARTY_NOTICES.md"] + b"*/\n"
    if sha256(inputs["docs/assets/taplin.svg"]).hexdigest() != "83f9dec183dc59ecfa4e381746891d47c6acfd9dd04ff0423c9a9dd0b18b8e5c":
        raise ValueError("Review the changed logo before packaging")
    brand = inputs["src/brand.js"].replace(b"TAPLIN_MASTER_SVG", inputs["docs/assets/taplin.svg"].strip())
    if module != header + brand + b"\n" + b"\n".join(inputs[name] for name in SOURCES):
        raise ValueError("The module does not match the runtime sources")
    if preview.count(module) != 1:
        raise ValueError("Expected exactly one copy of the module in the preview")

    # Run the trusted local builder with just its declared inputs, no Git
    # metadata, old build outputs, local artwork or development dependencies.
    scratch = root / ".tmp"
    if scratch.is_symlink():
        raise ValueError("Refusing a linked scratch directory")
    scratch.mkdir(mode=0o700, exist_ok=True)
    with TemporaryDirectory(prefix="package-", dir=scratch) as tmp:
        clean = Path(tmp)
        for name, data in inputs.items():
            dest = clean / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        subprocess.run([sys.executable, "-I", "-B", "scripts/build.py"],
                       cwd=clean, check=True, capture_output=True, timeout=30)
        if {p.name for p in (clean / "build").iterdir()} != {MODULE, PREVIEW}:
            raise ValueError("Unexpected clean build outputs")
        for name, data in ((MODULE, module), (PREVIEW, preview)):
            if read_regular(clean, f"build/{name}") != data:
                raise ValueError(f"{name} differs from a clean build")
    return {"filename": MODULE, "bytes": len(module), "sha256": sha256(module).hexdigest(),
            "preview_sha256": sha256(preview).hexdigest(), "inputs_sha256": identity.hexdigest()}


if __name__ == "__main__":
    try:
        print(json.dumps(verify(ROOT), indent=2))
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        raise SystemExit(f"Package check failed. {error}") from None
