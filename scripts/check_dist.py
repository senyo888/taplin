"""Check the public dashboard folder without writing to it or fetching anything."""
import argparse
from hashlib import sha256
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[1]
VERSION = "1.0.0-rc.2"
LAUNCHER = "0177a65ac423e4bb62a836587df23dcc139cef4b3b839cc5f1dc278fe9be6325"


def pins():
    pets = runpy.run_path(str(ROOT / "scripts/prepare_pets.py"))
    return {
        "dist/taplin.js": LAUNCHER,
        **{f"dist/{pet}-{sheet[:12]}.webp": sheet
           for pet, (_, sheet) in pets["PACKAGE_HASHES"].items()},
        **{f"dist/{pet}-{image[:12]}.png": image
           for pet, image in pets["PREVIEWS"].items()},
    }


def verify(version):
    if version != VERSION:
        raise ValueError("Branch package version differs from the approved version")
    release = runpy.run_path(str(ROOT / "scripts/release.py"))
    label, files = release["builder"]["candidate"](version=version)
    if label != version or files["taplin.js"] != release["launcher"](version):
        raise ValueError("Managed launcher differs from the source rebuild")
    if {f"dist/{name}": sha256(data).hexdigest() for name, data in files.items()} != pins():
        raise ValueError("Package differs from the reviewed distribution")
    release["verify"](ROOT / "dist", files)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--expect-version", default=VERSION)
    args = parser.parse_args()
    verify(args.expect_version)
    print(f"Verified {len(pins())} dashboard files for {VERSION}")
