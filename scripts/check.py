"""Verify the staged Taplin foundation with Git and Python 3.11+."""

from __future__ import annotations

import json
import posixpath
import re
import subprocess
import sys
import tomllib
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PROFILE = ".fifth-ledger/project.toml"
LINK = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
PRIVATE = {".codex", "local", "private", "evidence", "AGENTS.local.md", ".DS_Store",
           "draw-ember.cjs"}
NEEDED = {
    "AGENTS.md", "README.md", "docs/README.md", "docs/handoff.md",
    "docs/decisions.md", "docs/validation.md", "docs/distribution.md",
    "SECURITY.md", "CONTRIBUTING.md", ".gitignore", "hacs.json",
    "docs/architecture.md", "docs/product.md", "docs/pets.md",
    "docs/privacy.md", "docs/roadmap.md",
}


def git(*args: str) -> bytes:
    return subprocess.check_output(["git", *args], cwd=ROOT)


def read_index() -> dict[str, bytes]:
    if Path(git("rev-parse", "--show-toplevel").decode().strip()).resolve() != ROOT:
        raise ValueError("Run from the Taplin repository")
    result = {}
    for record in git("ls-files", "-s", "-z").split(b"\0"):
        if not record:
            continue
        info, name = record.split(b"\t", 1)
        mode, oid, stage = info.decode().split()
        path = name.decode()
        if stage != "0" or mode not in {"100644", "100755"}:
            raise ValueError("Unmerged or non-regular index entry")
        result[path] = (
            git("cat-file", "blob", oid)
            if path.endswith(".md") or path in {PROFILE, "hacs.json"} else b""
        )
    return result


def violations(files: dict[str, bytes]) -> list[str]:
    errors = [f"Missing {path}" for path in sorted(NEEDED - files.keys())]
    for number, (path, raw) in enumerate(files.items(), 1):
        parts = PurePosixPath(path).parts
        if (PRIVATE.intersection(parts) or parts[-1].startswith(".env")
                or path.lower().endswith((".har", ".pem", ".key", ".p12", ".log", ".mobileprovision"))):
            errors.append(f"Private path at index entry {number}")
            continue
        if not path.endswith(".md"):
            continue
        for position, link in enumerate(LINK.findall(raw.decode()), 1):
            parsed = urlsplit(link)
            if parsed.scheme in {"https", "mailto"}:
                continue
            rel = unquote(parsed.path)
            if not rel and link.startswith("#"):
                continue
            target = posixpath.normpath(posixpath.join(posixpath.dirname(path), rel))
            if parsed.scheme or parsed.netloc or target not in files:
                errors.append(f"Broken or unsupported link {position} in index entry {number}")
    if PROFILE in files:
        profile = tomllib.loads(files[PROFILE].decode())
        routes = profile.get("routed_paths")
        if (profile.get("schema") != "fifth-ledger.project.v1"
                or profile.get("profile_path") != PROFILE
                or profile.get("visibility") != "tracked-public"
                or not isinstance(routes, list) or not routes
                or not all(isinstance(x, str) for x in routes)
                or len(routes) != len(set(routes))):
            errors.append("Invalid project routes or placement")
        else:
            errors.extend(f"Missing route {i}" for i, p in enumerate(routes, 1) if p not in files)
    if "hacs.json" in files:
        manifest = json.loads(files["hacs.json"])
        # The module uses the lower-case product name from this snapshot.
        title = files.get("README.md", b"").partition(b"\n")[0].decode().strip()
        if (not isinstance(manifest, dict) or not title.startswith("# ") or not title[2:].strip()
                or manifest.get("name") != title[2:]
                or manifest.get("filename") != title[2:].lower() + ".js"
                or manifest.get("content_in_root") or manifest.get("zip_release")):
            errors.append("Package entry does not match the single-module contract")
    return errors


if __name__ == "__main__":
    try:
        index = read_index()
        failures = violations(index)
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Foundation check unavailable ({type(exc).__name__}). Inspect the index locally.")
    if failures:
        sys.exit("\n".join(failures))
    print(f"Foundation OK for {len(index)} index paths. No runtime or store checks.")
