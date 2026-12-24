"""Check a paginated GitHub release feed before running installer validation."""
import json
import os
from pathlib import Path
import runpy
import sys

builder = runpy.run_path(str(Path(__file__).with_name("marketplace_zip.py")))
release_key = builder["release_key"]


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
            # Both installers share a resource name. Require the exact case and
            # a complete, unique upload for each format belonging to this tag.
            tag = release["tag_name"]
            required = builder["installer_assets"](tag)
            assets = []
            for asset in release["assets"]:
                name = asset["name"]
                if name.lower().endswith((".js", ".zip", ".js.sha256", ".zip.sha256")):
                    if asset["state"] != "uploaded":
                        raise ValueError("Incomplete installer upload")
                    assets.append(name)
            if sorted(assets) != sorted(required):
                raise ValueError(f"Expected {', '.join(required)} for {tag}")
            versions.add(tag)
    newest = max(versions, key=release_key, default=None)
    if published_tag is not None and published_tag != newest:
        raise ValueError("Published tag differs from the latest stable version")
    return newest


if __name__ == "__main__":
    published = os.environ["PUBLISHED_TAG"] if os.getenv("GITHUB_EVENT_NAME") == "release" else None
    print(latest_version(json.load(sys.stdin), published) or "")
