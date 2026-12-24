"""Verify the artwork and rebuild the private launcher without publishing it."""
import argparse
from hashlib import sha256
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
VERSION = "1.0.1-rc.1"
LAUNCHER = "ae5acfff5f58d15de4a8d1c842e7840630a011b7a1b2e0bf7c0256845712d407"
ARCHIVE = "c144f0a3e3f3c15f10a2ac9f79cd3b98c3791819a1a17b24a050e31d94ded7f9"
STANDALONE = "dc5e6b495d3095caa95e8671328e695fa0b680edee7a02b6716ea856d554e0e2"


def pins():
    pets = runpy.run_path(str(ROOT / "scripts/prepare_pets.py"))
    return {
        **{f"dist/{pet}-{sheet[:12]}.webp": sheet
           for pet, (_, sheet) in pets["PACKAGE_HASHES"].items()},
        **{f"dist/{pet}-{image[:12]}.png": image
           for pet, image in pets["PREVIEWS"].items()},
    }


def verify(version):
    if version != VERSION:
        raise ValueError("Candidate version differs from the approved version")
    release = runpy.run_path(str(ROOT / "scripts/release.py"))
    label, files = release["builder"]["candidate"](version=version)
    launcher = files.pop("taplin.js")
    if label != version or launcher != release["launcher"](version):
        raise ValueError("Managed launcher differs from the source rebuild")
    if sha256(launcher).hexdigest() != LAUNCHER:
        raise ValueError("Launcher differs from the reviewed candidate")
    if {f"dist/{name}": sha256(data).hexdigest() for name, data in files.items()} != pins():
        raise ValueError("Package differs from the reviewed distribution")
    release["verify"](ROOT / "dist", files)
    assets = release["bundle"](version)
    for name, expected in (("taplin.zip", ARCHIVE), ("taplin.js", STANDALONE)):
        if sha256(assets[name]).hexdigest() != expected:
            raise ValueError(f"{name} differs from the reviewed candidate")
    return launcher


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--expect-version", default=VERSION)
    parser.add_argument("--emit-js", action="store_true")
    args = parser.parse_args()
    module = verify(args.expect_version)
    if args.emit_js:
        sys.stdout.buffer.write(module)
    else:
        print(f"Verified {len(pins())} artwork files and rebuilt the {VERSION} launcher")
