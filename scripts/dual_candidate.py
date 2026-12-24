"""Retain the private 5.32 trial directory separately from release.py outputs."""
import argparse
import os
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[1]
release = runpy.run_path(str(ROOT / "scripts/release.py"))
builder = release["builder"]
standalone = release["standalone"]


def bundle(version: str) -> dict[str, bytes]:
    release["validate"](version, "1.0.0", "")
    if release["release_key"](version)[3] != 2:
        raise ValueError("Use a numeric stable label in this isolated trial")
    return release["bundle"](version)


def rehearse(version: str, *, build: bool) -> Path:
    expected = bundle(version)
    local = ROOT / "local"
    folder = local / ("Taplin-dual-" + version)
    if local.is_symlink():
        raise ValueError("Refusing linked rehearsal directory")
    if build:
        release["save"](ROOT, version, expected, trial=True)
    release["verify"](folder, bundle(version) if build else expected)
    if os.name == "posix" and any(p.stat().st_mode & 0o077 for p in (folder, *folder.iterdir())):
        raise ValueError("Keep the rehearsal private")
    return folder


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("build", "verify"))
    parser.add_argument("version")
    args = parser.parse_args()
    print("Verified local trial", rehearse(args.version, build=args.action == "build"))
