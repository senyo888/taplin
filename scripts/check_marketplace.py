"""Check a paginated GitHub release feed before running installer validation."""
import json
import os
from pathlib import Path
import runpy
import sys

release_key = runpy.run_path(str(Path(__file__).with_name("marketplace_zip.py")))["release_key"]


def latest_version(pages, published_tag=None):
    """Return the highest stable version across all pages, or None on an empty feed."""
    if not isinstance(pages, list) or not pages:
        raise ValueError("Missing release response")
    versions = set()
    for page in pages:
        if not isinstance(page, list):
            raise ValueError("Invalid release page")
        for release in page:
            if release["draft"]:
                continue
            if release["prerelease"] or release_key(release["tag_name"])[3] != 2:
                raise ValueError("Public prereleases are outside the Marketplace channel")
            # Keep the installer complete and release-only.
            assets = [a["name"] for a in release["assets"] if a["state"] == "uploaded"]
            if (assets.count("taplin.zip") != 1 or assets.count("taplin.zip.sha256") != 1
                    or "taplin.js" in assets):
                raise ValueError("Expected one ZIP, its checksum and no standalone launcher")
            versions.add(release["tag_name"])
    newest = max(versions, key=release_key, default=None)
    if published_tag is not None and published_tag != newest:
        raise ValueError("Published tag differs from the latest stable version")
    return newest


if __name__ == "__main__":
    published = os.environ["PUBLISHED_TAG"] if os.getenv("GITHUB_EVENT_NAME") == "release" else None
    print(latest_version(json.load(sys.stdin), published) or "")
