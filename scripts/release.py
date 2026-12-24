"""Rehearse a versioned Marketplace release locally. No Git writes or network access."""
import argparse
import json
import os
from pathlib import Path
import runpy
import stat
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
builder = runpy.run_path(str(ROOT / "scripts/marketplace_zip.py"))
kit = builder["kit"]
digest = builder["digest"]
release_key = builder["release_key"]
BLOCK = 128 * 1024
LIMIT = 48 * 1024 * 1024


def validate(version: str, previous: str | None, ref: str) -> None:
    key = release_key(version)
    if previous is not None and key <= release_key(previous):
        raise ValueError("An upgrade must have a higher version than the previous build")
    if ref.startswith("refs/tags/"):
        if ref != "refs/tags/" + version:
            raise ValueError("Release version differs from the tag")
        if key[3] != 2:
            raise ValueError("Only stable releases may be tagged")


def launcher(version: str) -> bytes:
    """Verify the source path even on a checkout without the external catalogue."""
    base = kit["package"]["verify"](ROOT)
    manual = kit["read"](ROOT, "build/taplin.js")
    if digest(manual) != base["sha256"]:
        raise ValueError("Manual base changed during verification")
    kit["verify_profiles"](manual)
    source = builder["managed"]["compose"](manual, split=True, marketplace=True, paired=builder["paired"](version))
    manifest = builder["custom"]["checked_manifest"](ROOT)
    return builder["stamp"](source, manifest, version=version)[1]


def standalone(version: str, source: bytes) -> bytes:
    """Stamp the independent script without relaxing the split launcher's size limit."""
    if not builder["paired"](version):
        raise ValueError("This version uses the ZIP alone")
    body = f"const marketplaceVersion = '{version}';\n".encode() + source
    if len(body) > LIMIT:
        raise ValueError("Standalone module exceeds the rehearsal limit")
    parts = []
    start = 0
    while start < len(body):
        end = min(len(body), start + BLOCK)
        # Preserve UTF-8 characters for the browser's local HTTP verifier.
        while end < len(body) and body[end] & 0xC0 == 0x80:
            end -= 1
            if end == start:
                raise ValueError("Invalid module encoding")
        block = body[start:end]
        block.decode("utf-8")
        parts.append((len(block), digest(block)))
        start = end
    header = b"const marketplaceParts = " + json.dumps(parts, separators=(",", ":")).encode() + b";\n"
    if len(header) > BLOCK or len(header) + len(body) > LIMIT:
        raise ValueError("Oversized standalone module or header")
    return header + body


def bundle(version: str) -> dict[str, bytes]:
    # A complete package must agree with the source-only check as well as
    # the independently pinned, on-disk artwork and attribution checks.
    expected = launcher(version)
    label, files = builder["candidate"](version=version)
    if label != version or files["taplin.js"] != expected:
        raise ValueError("Inconsistent launcher or version")
    data = builder["archive"](files)
    report = {
        "version": label, "prerelease": "-" in label,
        "filename": "taplin.zip", "bytes": len(data), "sha256": digest(data),
        "manifest_sha256": digest(builder["custom"]["checked_manifest"](ROOT)),
        "files": {name: digest(b) for name, b in files.items()},
    }
    assets = {"taplin.zip": data}
    if builder["paired"](version):
        single = builder["custom"]["candidate"](ROOT)
        if digest(single["hacs.json"]) != report["manifest_sha256"]:
            raise ValueError("Installer manifests differ")
        source = builder["managed"]["compose"](single["dist/taplin.js"], split=False,
                                               marketplace=True, paired=True)
        module = standalone(version, source)
        report["standalone"] = {"filename": "taplin.js", "bytes": len(module), "sha256": digest(module)}
        assets["taplin.js"] = module
    for name, content in list(assets.items()):
        assets[name + ".sha256"] = f"{digest(content)}  {name}\n".encode()
    assets["release.json"] = (json.dumps(report, indent=2, sort_keys=True) + "\n").encode()
    return assets


def verify(folder: Path, expected: dict[str, bytes]) -> None:
    """Compare untrusted inputs as bounded bytes. Never extract the supplied ZIP."""
    folder = folder.absolute()
    if folder.resolve() != folder or not folder.is_dir() or set(folder.iterdir()) != {
            folder / name for name in expected}:
        raise ValueError("Expected a regular directory containing exactly the expected files")
    for name, data in expected.items():
        path = folder / name
        before = path.lstat()
        if not stat.S_ISREG(before.st_mode) or before.st_size != len(data):
            raise ValueError(f"Missing or incorrect release file {name}")
        # A swapped FIFO must not block the open. Validate the object we will
        # actually read, including on platforms without O_NOFOLLOW.
        flags = os.O_RDONLY | getattr(os, "O_BINARY", 0)
        if os.name == "posix":
            flags |= os.O_NONBLOCK | os.O_NOFOLLOW
        fd = os.open(path, flags)
        try:
            opened = os.fstat(fd)
            if (not stat.S_ISREG(opened.st_mode) or opened.st_size != len(data)
                    or not os.path.samestat(before, opened)):
                raise ValueError(f"Release file changed during verification {name}")
            with os.fdopen(fd, "rb", closefd=False) as stream:
                matches = stream.read(len(data) + 1) == data
            if not matches or not os.path.samestat(opened, path.lstat()):
                raise ValueError(f"Release mismatch in {name}")
        finally:
            os.close(fd)


def save(root: Path, version: str, expected: dict[str, bytes], *, trial: bool = False) -> Path:
    names = (*builder["installer_assets"](version), "release.json")
    if (set(expected) != set(names)
            or json.loads(expected["release.json"])["version"] != version):
        raise ValueError("Release set does not match the requested version")
    local = root / "local"
    if local.is_symlink():
        raise ValueError("Refusing linked output directory")
    local.mkdir(mode=0o700, exist_ok=True)
    folder = local / (("Taplin-dual-" if trial else "Taplin-rehearsal-") + version)
    # Reserve the version exclusively. Never repair, merge with or overwrite
    # an existing set. If interrupted, a partial set fails verification.
    if not os.path.lexists(folder):
        with TemporaryDirectory(dir=local) as tmp:
            for name, data in expected.items():
                (Path(tmp) / name).write_bytes(data)
                (Path(tmp) / name).chmod(0o600)
            folder.mkdir(mode=0o700)
            for name in reversed(names):
                os.link(Path(tmp) / name, folder / name)
    verify(folder, expected)
    if os.name == "posix" and any(p.stat().st_mode & 0o077 for p in (folder, *folder.iterdir())):
        raise ValueError("Keep the rehearsal private")
    return folder


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("check-source", "build", "verify"))
    parser.add_argument("version")
    parser.add_argument("--previous", help="Require a strictly newer version than this label")
    parser.add_argument("--directory", type=Path, help="Existing release set to verify")
    parser.add_argument("--emit-js", action="store_true", help="Write the checked launcher to stdout for syntax checks")
    args = parser.parse_args()
    if args.emit_js and args.action != "check-source":
        parser.error("--emit-js is only for source checks")
    if args.directory and args.action != "verify":
        parser.error("--directory is only for verification")
    validate(args.version, args.previous, os.environ.get("GITHUB_REF", ""))
    if args.action == "check-source":
        source = launcher(args.version)
        if args.emit_js:
            sys.stdout.buffer.write(source)
        else:
            print("Source launcher only", args.version, digest(source))
        return
    expected = bundle(args.version)
    if args.action == "build":
        folder = save(ROOT, args.version, expected)
    else:
        folder = args.directory or ROOT / "local" / ("Taplin-rehearsal-" + args.version)
    # A second composition catches non-deterministic builders as well as
    # changes to inputs during the build. Verification leaves the supplied files untouched.
    verify(folder, bundle(args.version) if args.action == "build" else expected)
    for name in builder["installer_assets"](args.version):
        if not name.endswith(".sha256"):
            print("Verified", args.version, digest(expected[name]), folder / name)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as exc:
        raise SystemExit(f"Release check failed. {exc}") from None
