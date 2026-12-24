"""Prepare two private versions for offline Marketplace upgrade checks."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]
builder = runpy.run_path(str(ROOT / "scripts/marketplace_zip.py"))


def previews():
    version, files = builder["candidate"]()
    # Change the source before calculating the private version, never after.
    source = files["taplin.js"].split(b"\n", 2)[2]
    manifest = builder["custom"]["checked_manifest"](ROOT)
    assert builder["stamp"](source, manifest) == (version, files["taplin.js"])
    earlier, launcher = builder["stamp"](b"// Synthetic preceding preview\n" + source, manifest)
    assert earlier != version
    for label, module in ((earlier, launcher), (version, files["taplin.js"])):
        yield label, builder["archive"]({**files, "taplin.js": module}), False


def releases(previous, version):
    release = runpy.run_path(str(ROOT / "scripts/release.py"))
    release["validate"](version, previous, "")
    for label in (previous, version):
        bundle = release["bundle"](label)
        receipt = json.loads(bundle["release.json"])
        package = bundle["taplin.zip"]
        assert receipt["version"] == label and receipt["sha256"] == builder["digest"](package)
        yield label, package, "standalone" in receipt


def dual(directory, version):
    trial = runpy.run_path(str(ROOT / "scripts/release.py"))
    assets = trial["bundle"](version)
    receipt = json.loads(assets["release.json"])
    report = {}
    for name in ("A", "B"):
        folder = directory / name
        folder.mkdir()
        if name == "A":
            (folder / "taplin.zip").write_bytes(assets["taplin.zip"])
            with ZipFile(BytesIO(assets["taplin.zip"])) as archive:
                for key in receipt["files"]:
                    assert Path(key).name == key
                    (folder / key).write_bytes(archive.read(key))
            report[name] = receipt
        else:
            (folder / "taplin.js").write_bytes(assets["taplin.js"])
            report[name] = {"version": version, "files": {"taplin.js": receipt["standalone"]["sha256"]}}
    print(json.dumps(report))


def prepare(directory, versions, trial=None):
    directory.mkdir(mode=0o700)
    if trial:
        return dual(directory, trial)
    report = {}
    pair = releases(*versions) if versions else previews()
    for name, (label, package, paired) in zip(("A", "B"), pair, strict=True):
        folder = directory / name
        folder.mkdir()
        (folder / "taplin.zip").write_bytes(package)
        with ZipFile(BytesIO(package)) as archive:
            contents = {key: archive.read(key) for key in archive.namelist()}
            assert len(contents) == 19
            for key, data in contents.items():
                assert Path(key).name == key
                (folder / key).write_bytes(data)
        report[name] = {"version": label, "paired": paired, "sha256": builder["digest"](package),
                        "files": {k: builder["digest"](v) for k, v in contents.items()}}
    print(json.dumps(report))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--versions", nargs=2, metavar=("PREVIOUS", "VERSION"))
    mode.add_argument("--dual", metavar="VERSION")
    args = parser.parse_args()
    prepare(args.directory, args.versions, args.dual)
