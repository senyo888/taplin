"""Check a paginated GitHub release feed before running installer validation."""
import json
from pathlib import Path
import runpy
import sys

release_key = runpy.run_path(str(Path(__file__).with_name("marketplace_zip.py")))["release_key"]


def has_stable_release(pages):
    if not isinstance(pages, list) or not pages:
        raise ValueError("Missing release response")
    available = False
    for page in pages:
        if not isinstance(page, list):
            raise ValueError("Invalid release page")
        for release in page:
            if release["draft"]:
                continue
            if release["prerelease"] or release_key(release["tag_name"])[3] != 2:
                raise ValueError("Public prereleases are outside the Marketplace channel")
            # A standalone script takes precedence over the complete ZIP in Core.
            assets = [a["name"] for a in release["assets"] if a["state"] == "uploaded"]
            if assets.count("taplin.zip") != 1 or "taplin.js" in assets:
                raise ValueError("Expected one complete installer ZIP and no standalone launcher")
            available = True
    return available


if __name__ == "__main__":
    print("stable" if has_stable_release(json.load(sys.stdin)) else "unreleased")
