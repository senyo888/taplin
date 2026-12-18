"""5.2e fixture only. Build from the verified kit, without changing installable output."""
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import gzip
import json
import runpy
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
custom = runpy.run_path(str(ROOT / "scripts/custom_candidate.py"))


def archive_size(files):
    # Measure an installer payload, excluding repository files and trial documents.
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        for name, data in sorted(files.items()):
            if Path(name).name != name:
                raise ValueError("Unexpected member")
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED, compresslevel=6)
    with ZipFile(stream) as archive:
        assert sorted(archive.namelist()) == sorted(files)
        assert all(archive.read(name) == data for name, data in files.items())
    return stream.getbuffer().nbytes


def build(folder):
    kit = custom["kit"]["contents"](ROOT)
    assets = {Path(n).name: b for n, b in kit.items() if n.startswith("www/")}
    module = assets.pop("taplin.js")
    full = custom["candidate"](ROOT)["dist/taplin.js"]
    catalogue = (ROOT / "src/catalogue.js").read_bytes()
    marker = b"// Only a catalogued choice"
    prefix = catalogue[:catalogue.index(marker)]
    residents, _ = json.JSONDecoder().raw_decode(prefix.decode().split("const launchPets = ")[1])
    names = [p["file"] for p in residents]
    assert [p["name"] for p in residents] == ["Bubble", "Sprout", "Ember"]
    # Reuse the exact embedded decoder and the existing same-origin SRI loader.
    encoded, _ = json.JSONDecoder().raw_decode(full.split(b"const packagedSheets = ", 1)[1].decode())
    assert set(encoded) == set(assets) and len(assets) == 20
    assert all(b64encode(b).decode() == encoded[n][0] for n, b in assets.items())
    trio = {n: assets[n] for n in names}
    visitors = {n: b for n, b in assets.items() if n not in trio}
    local = catalogue.replace(b"function catalogueAsset(", b"function localAsset(")
    adapter = (ROOT / "scripts/packaged-art.js").read_bytes()
    assert sha256(adapter).hexdigest() == custom["ADAPTER"]
    embedded = adapter[adapter.index(b"async function catalogueAsset"):].replace(
        b"function catalogueAsset(", b"function embeddedAsset(")
    bundle = json.dumps({n: encoded[n] for n in names}, separators=(",", ":")).encode()
    hybrid = module.replace(catalogue, local + b"\nconst packagedSheets = " + bundle + b";\n" + embedded + b"""
async function catalogueAsset(entry, signal, thumbnail, cache) {
  return launchPets.includes(entry) ? embeddedAsset(entry, signal, thumbnail)
    : localAsset(entry, signal, thumbnail, cache);
}
""")
    setup = (HERE / "setup.js").read_bytes()
    pins = json.dumps({n: encoded[n][1] for n in names}, separators=(",", ":")).encode()
    assert setup.count(b"RESIDENT_PINS") == 1
    button = module.replace(catalogue, local) + b"\n" + setup.replace(b"RESIDENT_PINS", pins)
    variants = {"full": full, "trio": hybrid, "button": button, "local": module}
    for name, data in variants.items():
        assert all((encoded[file][0].encode() in data) == (
            name == "full" or name == "trio" and file in trio) for file in assets)
        (folder / (name + ".js")).write_bytes(data)
    sizes = {}
    for name, files in {"allImages": assets, "residents": trio, "visitors": visitors,
                        "installer": {"taplin.js": module, **assets},
                        "trioInstaller": {"taplin.js": hybrid, **visitors},
                        "buttonInstaller": {"taplin.js": button, **assets},
                        "embeddedInstaller": {"taplin.js": full}}.items():
        sizes[name] = {"raw": sum(map(len, files.values())), "zip": archive_size(files)}
    return {"modules": {n: {"bytes": len(b), "gzip": len(gzip.compress(b, compresslevel=6, mtime=0)),
                            "sha256": sha256(b).hexdigest()} for n, b in variants.items()},
            "sizes": sizes, "residents": names,
            "assets": {n: sha256(b).hexdigest() for n, b in assets.items()}}


if __name__ == "__main__":
    if len(sys.argv) == 1:
        with TemporaryDirectory() as temp:
            print(json.dumps(build(Path(temp)), indent=2))
    else:
        out = Path(sys.argv[1]).resolve()
        out.mkdir(mode=0o700, exist_ok=False)
        print(json.dumps(build(out)))
