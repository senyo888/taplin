"""Build or verify a single private Marketplace ZIP. No tag or remote operations."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
import runpy
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
managed = runpy.run_path(str(ROOT / "scripts/managed_candidate.py"))
custom = managed["CUSTOM"]
kit = custom["kit"]
MODULE = "taplin.js"
ARCHIVE = "taplin.zip"


def digest(data: bytes) -> str:
    return sha256(data).hexdigest()


def release_key(label: str) -> tuple[int, ...]:
    """Canonical Marketplace labels only. Preview hashes have no release order."""
    number = r"(0|[1-9][0-9]*)"
    match = len(label) <= 32 and re.fullmatch(r"\.".join([number] * 3) + r"(?:-(beta|rc)\.([1-9][0-9]*))?", label)
    if not match:
        raise ValueError("Use X.Y.Z, X.Y.Z-beta.N or X.Y.Z-rc.N, up to 32 characters")
    major, minor, patch, stage, serial = match.groups()
    return int(major), int(minor), int(patch), {"beta": 0, "rc": 1, None: 2}[stage], int(serial or 0)


def paired(version: str | None) -> bool:
    """Preserve the original ZIP-only release and unstamped local previews."""
    return version is not None and release_key(version)[:3] >= (1, 0, 1)


def installer_assets(version: str) -> tuple[str, ...]:
    names = ("taplin.zip", "taplin.js") if paired(version) else ("taplin.zip",)
    return tuple(item for name in names for item in (name, name + ".sha256"))


def stamp(source: bytes, manifest: bytes, *, version: str | None = None) -> tuple[str, bytes]:
    # The first line pins everything after it, including the label.
    if version is None:
        version = "0.0.0-preview.b" + digest(manifest + b"\0" + source)[:16]
    else:
        release_key(version)
    body = f"const marketplaceVersion = '{version}';\n".encode() + source
    module = f"const marketplaceDigest = '{digest(body)}';\n".encode() + body
    if len(module) > 1024 * 1024:
        raise ValueError("Launcher exceeds installation check limit")
    return version, module


def candidate(*, version: str | None = None) -> tuple[str, dict[str, bytes]]:
    manifest = custom["checked_manifest"](ROOT)
    # Rebuild the manual base and check the independent licence, profile,
    # manifest, preview and sprite pins before composing the managed launcher.
    verified = kit["contents"](ROOT)
    files = {Path(k).name: data for k, data in verified.items() if k.startswith("www/")}
    sheets = {f"{key}-{pin[1][:12]}.webp" for key, pin in kit["PINS"].items()}
    previews = {f"{key}-{pin[:12]}.png" for key, pin in kit["pets"]["PREVIEWS"].items()}
    if len(sheets) != 11 or len(previews) != 7 or set(files) != {MODULE} | sheets | previews:
        raise ValueError("Review the Marketplace file list")
    source = managed["compose"](files[MODULE], split=True, marketplace=True, paired=paired(version))
    version, files[MODULE] = stamp(source, manifest, version=version)
    return version, files


def archive(files: dict[str, bytes]) -> bytes:
    # Store the already compressed images. Fixed metadata and no dependency
    # on the host's deflater make verification byte-for-byte reproducible.
    stream = BytesIO()
    with ZipFile(stream, "w") as out:
        for name, data in sorted(files.items()):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            out.writestr(info, data)
    data = stream.getvalue()
    with ZipFile(BytesIO(data)) as check:
        if check.namelist() != sorted(files) or any(check.read(n) != b for n, b in files.items()):
            raise ValueError("Marketplace archive differs from its verified files")
    return data


def verify(path: Path, expected: bytes) -> None:
    # Only the trusted rebuild is parsed. Unknown input cannot select output
    # paths or cause decompression, even with duplicate or misleading headers.
    path = path.absolute()
    if (path.name != ARCHIVE or path.resolve() != path or not path.is_file()
            or path.stat().st_size != len(expected)):
        raise ValueError("Expected one regular taplin.zip matching this build")
    with path.open("rb") as source:
        if source.read(len(expected) + 1) != expected:
            raise ValueError("Archive differs from this build")


def save(root: Path, data: bytes) -> Path:
    local = root / "local"
    folder = local / ("Taplin-marketplace-" + digest(data)[:16])
    for parent in (local, folder):
        if parent.is_symlink():
            raise ValueError("Refusing linked output directory")
        parent.mkdir(mode=0o700, exist_ok=True)
    target = folder / ARCHIVE
    if not os.path.lexists(target):
        if any(folder.iterdir()):
            raise ValueError("Unexpected files in output directory")
        with TemporaryDirectory(dir=local) as tmp:
            stage = Path(tmp) / ARCHIVE
            stage.write_bytes(data)
            stage.chmod(0o600)
            os.link(stage, target)  # Never replace an existing file.
    verify(target, data)
    if set(folder.iterdir()) != {target} or (
            os.name == "posix" and any(p.stat().st_mode & 0o077 for p in (folder, target))):
        raise ValueError("Keep one private ZIP in the output directory")
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", type=Path, metavar="PATH", help="Compare with an independent local rebuild")
    args = parser.parse_args()
    version, files = candidate()
    data = archive(files)
    if args.verify is None:
        path = save(ROOT, data).relative_to(ROOT)
    else:
        verify(args.verify, data)
        path = args.verify.name
    print(json.dumps({"version": version, "path": str(path), "bytes": len(data), "sha256": digest(data),
                      "files": {k: digest(v) for k, v in sorted(files.items())}}, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as error:
        raise SystemExit(f"Marketplace check failed. {error}") from None
