"""Verify the artwork and rebuild the private launcher without publishing it."""
import argparse
from hashlib import sha256
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
VERSION = "1.0.0-rc.3"
LAUNCHER = "fa7ec9aef052e32d5fd1fbdf758aee68fb3a9e5302acd7f63e75927a03a46df4"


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
