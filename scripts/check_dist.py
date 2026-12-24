"""Verify the artwork and rebuild the private launcher without publishing it."""
import argparse
from hashlib import sha256
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
VERSION = "1.0.2-rc.1"
LAUNCHER = "d043603b6a7da66db1be1251d32872aadfd8d04d8ba042772e03df621384eecf"
ARCHIVE = "dc588f5d827f5d72c73e0af86fbf812b82395d9ea5bb005edce92d82f8443cc8"
STANDALONE = "b8ac9ef7f6a0bcc41cf1438b1cef1d54b1e7caf463475dabdbff92c94025d8bd"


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
