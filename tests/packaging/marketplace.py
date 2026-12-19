"""Private 5.2f experiment. Only locally built bytes and synthetic installer decisions.

Models the two release choices for Taplin, not general installer behaviour. The
source references and limits are in docs/marketplace.md. No downloaded code.
"""
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import runpy
import sys
from tempfile import TemporaryDirectory
from zipfile import BadZipFile, ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
CUSTOM = runpy.run_path(str(ROOT / "scripts/custom_candidate.py"))
JS, ZIP = "taplin.js", "taplin.zip"


def digest(data):
    return sha256(data).hexdigest()


def pack(files):
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        for name, data in sorted(files.items()):
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED, compresslevel=6)
    return stream.getvalue()


def resolve(assets, modern):
    # Pinned source model, release assets only. Never extract to a filesystem.
    # A missing picture in a valid ZIP is NOT a reason for Marketplace to retry.
    if modern and ZIP in assets:
        try:
            with ZipFile(BytesIO(assets[ZIP])) as archive:
                if archive.testzip() is not None:
                    raise BadZipFile
                names = archive.namelist()
                folders = [n.split("/")[0] + "/" for n in names
                           if n.count("/") == 1 and n.endswith("/" + JS)]
                prefix = "" if JS in names else folders[0] if len(folders) == 1 else None
                if prefix is not None:
                    return {n[len(prefix):]: archive.read(n) for n in names if n.startswith(prefix)}
        except BadZipFile:
            pass
    if JS not in assets:
        raise ValueError("No dashboard module in this release")
    # HACS 2.0.5 can queue all assets but does not unpack a plugin ZIP.
    return {n: data for n, data in assets.items() if not modern or n != ZIP}


def approve(files, expected):
    # A stricter, independent Taplin check, not a guarantee by either store.
    if files.keys() != expected.keys() or any(data != expected[n] for n, data in files.items()):
        raise ValueError("Not the exact Taplin runtime")


def must_fail(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError("Unexpectedly admitted an incomplete candidate")


def historic(current, full):
    if os.environ.get("TAPLIN_HISTORY") != "1":
        marker = b"// Synthetic previous version for offline tests only.\n"
        return {**current, JS: marker + current[JS]}, marker + full, "synthetic"
    # Optional historical pair. Never run an arbitrary archive or earlier script.
    data = (ROOT / "local/Taplin-private-4059824195d4.zip").read_bytes()
    older = (ROOT / "local/Taplin-custom-e981b32df489/dist/taplin.js").read_bytes()
    if (digest(data) != "4059824195d4872272de4845732970a831d8377bffcef91565904b63d33c938e"
            or digest(older) != "e981b32df48994e1dec7273b55bbc0b5f7751188b55a7f90b817566211252c8b"):
        raise ValueError("Unknown previous pair")
    with ZipFile(BytesIO(data)) as archive:
        prior = {Path(n).name: archive.read(n) for n in archive.namelist() if n.startswith("www/")}
    if digest(prior[JS]) != "7361a19fa5de27be9b3c3a84f0eb86fe00214e2551d28eacbf4def26b5f7842c":
        raise ValueError("Unknown previous loader")
    # The pinned historical kit included a retired visitor and its preview.
    # Compare every retained file and refuse any other difference in membership.
    retired = set(prior) - set(current)
    if len(retired) != 2 or {Path(n).suffix for n in retired} != {".png", ".webp"}:
        raise ValueError("Unexpected historical catalogue delta")
    approve({n: b for n, b in prior.items() if n not in retired}, {**current, JS: prior[JS]})
    must_fail(approve, {**current, **{n: prior[n] for n in retired}}, current)
    return prior, older, "historical"


def rehearse(directory, *, managed=False):
    single = CUSTOM["candidate"](ROOT)
    full = single["dist/" + JS]
    current = {Path(n).name: data for n, data in CUSTOM["kit"]["contents"](ROOT).items()
               if n.startswith("www/")}
    assert len(current) == 19 and len([n for n in current if n.endswith(".webp")]) == 11
    assert len([n for n in current if n.endswith(".png")]) == 7
    assert json.loads(single["hacs.json"]) == {
        "name": "Taplin", "filename": JS, "homeassistant": "2026.12.2"}
    if managed:
        if os.environ.get("TAPLIN_HISTORY") == "1":
            raise ValueError("Historical manual builds cannot stand in for managed settings")
        builder = runpy.run_path(str(ROOT / "scripts/managed_candidate.py"))
        with TemporaryDirectory() as scratch:
            candidate = Path(scratch) / "managed"
            builder["build"](candidate)
            current[JS] = (candidate / JS).read_bytes()
            full = (candidate / "embedded.js").read_bytes()
    prior, older, mode = historic(current, full)
    assert prior[JS] != current[JS] and older != full
    report = {"previous": mode, "versions": {}}
    for key, files, embedded in (("A", prior, older), ("B", current, full)):
        packed = pack(files)
        assert packed == pack(files)
        assert len(packed) < 100 * 1024**2 and sum(map(len, files.values())) < 100 * 1024**2
        pair = {JS: embedded, ZIP: packed}
        assert sum(map(len, pair.values())) <= 100 * 1024**2  # Aggregate release asset limit
        split = resolve(pair, True)
        legacy = resolve(pair, False)
        approve(split, files)
        approve(legacy, pair)
        approve(resolve({ZIP: packed}, True), files)
        must_fail(resolve, {ZIP: packed}, False)
        for modern in (False, True):
            approve(resolve(files, modern), files)  # Flat alternative
            approve(resolve({JS: embedded}, modern), {JS: embedded})
        # Write only trusted, fully compared bytes into a new temporary directory.
        folder = directory / key
        folder.mkdir(mode=0o700)
        for n in files:
            if n != Path(n).name or n in (".", ".."):
                raise ValueError("Non-flat output")
            (folder / n).write_bytes(split[n])
        (folder / "embedded.js").write_bytes(legacy[JS])
        report["versions"][key] = {
            "assets": {n: digest(b) for n, b in split.items()}, "embedded": digest(embedded),
            "zip": digest(packed), "zipBytes": len(packed), "jsBytes": len(embedded),
            "flatBytes": sum(map(len, files.values())), "pairBytes": len(packed) + len(embedded)
        }
    for bad in (packed[:100], pack({"other.js": b""}),
                pack({"one/taplin.js": b"", "two/taplin.js": b""})):
        approve(resolve({ZIP: bad, JS: full}, True), {JS: full})
        must_fail(resolve, {ZIP: bad}, True)
    approve(resolve({ZIP: pack({"dist/" + n: b for n, b in current.items()})}, True), current)
    image = next(n for n in current if n.startswith("ember-"))
    incomplete = {k: v for k, v in current.items() if k != image}
    # Structurally installable cases which must fail our independent release gate.
    for bad in (incomplete, {**current, image: b"wrong"}, {**current, "preview.html": b""},
                {**current, JS: prior[JS]}):
        chosen = resolve({ZIP: pack(bad), JS: full}, True)
        assert chosen[JS] == bad[JS]
        must_fail(approve, chosen, current)
    must_fail(approve, {JS: current[JS]}, current)
    return report


if __name__ == "__main__":
    with TemporaryDirectory() as scratch:
        # The browser harness passes a new child of its own temporary directory.
        args = sys.argv[1:]
        managed = args[:1] == ["--managed"]
        if managed:
            args = args[1:]
        if len(args) > 1:
            raise SystemExit("Usage: marketplace.py [--managed] [new-output-directory]")
        dest = Path(args[0]) if args else Path(scratch) / "fixture"
        dest.mkdir(mode=0o700)
        print(json.dumps(rehearse(dest, managed=managed)))
