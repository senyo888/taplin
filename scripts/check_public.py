"""Check the current public-source candidate without staging it or fetching links."""

import posixpath
import re
import runpy
import subprocess
import sys
from hashlib import sha256
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit

BASE = runpy.run_path(str(Path(__file__).with_name("check.py")))
ROOT = BASE["ROOT"]
# Common accidental disclosures. Also run an independent secret scan before publication.
PRIVATE = re.compile(
    r"/(?:Users|home)/[\w.-]+/|[A-Z]:\\Users\\[^\\]+\\|"
    r"\b(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+\b|"
    r"https?://(?:[^/\s@\\]+@|[\w.-]+\.local\b)|"
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----|Bearer [\w.-]{16,}|"
    r"\b(?:gh[pousr]_|github_pat_)[\w]{20,}", re.I
)
LINK = re.compile(r"(!?)\[([^\]]*)\]\(([^)]+)\)")


def working_files():
    git = BASE["git"]
    if Path(git("rev-parse", "--show-toplevel").decode().strip()).resolve() != ROOT:
        raise ValueError("Wrong repository")
    # A tracked deletion is absent from the working candidate. Check it as
    # such so a deleted document cannot satisfy a link via the index.
    paths = git("ls-files", "-co", "--exclude-standard", "-z").split(b"\0")
    files = {}
    for entry in sorted(set(paths) - {b""}):
        name = entry.decode()
        path = ROOT / name
        if path.is_symlink() or path.resolve() != path:
            raise ValueError("Unexpected link")
        if path.exists():
            if not path.is_file():
                raise ValueError("Non-regular entry")
            files[name] = path.read_bytes()
    return files


def display_metadata(header):
    # WebKit emits this exact big-endian EXIF directory for sRGB captures.
    # Only ColorSpace, PixelXDimension and PixelYDimension. Reject other tags,
    # extra data and dimensions inconsistent with the PNG header.
    return (bytes.fromhex("4d4d002a00000008000187690004000000010000001a00000000"
                          "0003a00100030000000100010000a002000400000001")
            + header[16:20] + bytes.fromhex("a003000400000001") + header[20:24] + bytes(4))


def inspect_image(data, png):
    """Walk chunk boundaries, never search compressed pixels for strings."""
    if png:
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            return "invalid PNG header"
        offset = 8
    else:
        if (data[:4] != b"RIFF" or data[8:12] != b"WEBP" or
                int.from_bytes(data[4:8], "little") + 8 != len(data)):
            return "invalid WebP header"
        offset = 12
    while offset + 8 <= len(data):
        a, b = data[offset:offset+4], data[offset+4:offset+8]
        if png:
            kind, size = b, int.from_bytes(a, "big")
            if kind == b"eXIf" and data[offset+8:offset+8+size] == display_metadata(data):
                kind = None
            offset += size + 12
            if kind == b"IEND":
                if not size and offset == len(data):
                    return None
                break
        else:
            kind, size = a, int.from_bytes(b, "little")
            offset += size + 8 + size % 2
        if kind in {b"iCCP", b"ICCP"}:
            # The published Ember fixture contains a reviewed colour profile.
            if sha256(data).hexdigest() != "8ce0e3d81524b6e461d321319ba51d6bcfa24696439ecc9e669906dca4d52a1e":
                return "image colour profile needs review"
        if kind in {b"eXIf", b"tEXt", b"iTXt", b"zTXt", b"EXIF", b"XMP "}:
            return "image metadata needs review"
        if not png and offset == len(data):
            return None
    return "unexpected image structure"


def public_issues(files):
    expected = runpy.run_path(str(ROOT / "scripts/check_dist.py"))["pins"]()
    distribution = {name for name in files if name.startswith("dist/")}
    if ("hacs.json" in files or distribution) and distribution != expected.keys():
        yield "Expected only the reviewed artwork in dist/"
    # Marketplace can install a branch directly from either the root or dist/.
    if {"taplin.js", "taplin.umd.js", "taplin-bundle.js"}.intersection(files):
        yield "Keep Marketplace launchers in approved release assets only"

    # Taplin uses inline Markdown links and simple ATX headings.
    anchors = {}
    for name, data in files.items():
        if name.endswith(".md"):
            titles = re.findall(r"^#{1,6} +(.+)$", data.decode(), re.M)
            anchors[name] = {re.sub(r"[^\w -]", "", h.strip().lower()).replace(" ", "-")
                             for h in titles}
    for i, (name, data) in enumerate(files.items(), 1):
        where = f"Working entry {i}"
        if PRIVATE.search("/" + name):
            yield f"{where}: possible private filename"
        suffix = PurePosixPath(name).suffix.lower()
        if name in expected:
            if sha256(data).hexdigest() != expected[name]:
                yield f"{where}: changed distribution file"
        elif {"dist", "build", "test-results", "playwright-report", ".tmp"}.intersection(PurePosixPath(name).parts):
            yield f"{where}: generated output"
        if suffix in {".zip", ".sqlite", ".db", ".tar", ".gz", ".bak", ".mov", ".mp4"}:
            yield f"{where}: archive, recording or private data"
        elif suffix in {".png", ".webp"}:
            issue = inspect_image(data, suffix == ".png")
            if issue:
                yield f"{where}: {issue}"
        elif b"\0" in data:
            yield f"{where}: unexpected binary"
        else:
            text = data.decode()
            # These two literal malformed examples exercise the URL rejection path.
            if name in {"tests/preferences.cjs", "tests/picker.cjs"}:
                for example in ("user:pass", "a:b"):
                    text = text.replace("https://" + example + "@example.invalid/", "")
            if PRIVATE.search(text):
                yield f"{where}: possible private value"
            if suffix != ".md":
                continue
            for j, (image, label, link) in enumerate(LINK.findall(text), 1):
                url = urlsplit(link)
                external = url.scheme or url.netloc
                if image and (external or not label.strip() or not url.path):
                    yield f"{where}, link {j}: use a local image with alternative text"
                if external or not url.fragment:
                    continue
                dest = posixpath.join(posixpath.dirname(name), unquote(url.path))
                target = posixpath.normpath(dest) if url.path else name
                if target in anchors and unquote(url.fragment) not in anchors[target]:
                    yield f"{where}, link {j}: missing heading"


if __name__ == "__main__":
    try:
        candidate = working_files()
        errors = BASE["violations"](candidate) + list(public_issues(candidate))
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Public-source check unavailable ({type(exc).__name__}). Inspect locally.")
    if errors:
        sys.exit("\n".join(errors))
    print(f"Public-source checks OK for {len(candidate)} working files. History and remote state excluded.")
