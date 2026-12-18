"""Verify the optional companion pairs before copying only their pinned sheets."""
import argparse
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

# Base pet.json and spritesheet.webp from Codex Pets 7f054fcbae7c85fcfa0fea74cd02d89962e47215.
# Pet 010 uses its owner-approved Bubble display name with the same sheet.
# Check both pins independently of the embedded catalogue before parsing pet data.
ORIGINAL_010 = "5a1c2cc3efc2691db6099ee0fb1c365b29933b02f4059396eb6a34591bb20e83"
PACKAGE_HASHES = {
    "floaty": (
        "2ce68f56fe0c17457d123f2c098bc0b5f7a6b7f46d161d9823791062b5659136",
        "2f58c7e74aec31ff3e9f7611702f8189357c04786bcf558d52c2b1c2f552fe28",
    ),
    "sprout": (
        "71bd62c2656957b5e925e4dc9bd8bf366da054b890c9bf75254ffd402f5c4e72",
        "1afe0cd9d765834ffb1ef2320f3d15bae7b4f3abe6073a1166cc623fb422d7c2",
    ),
    "ember": (
        "26f213c5ee68f797866c8ddf650581a07c17afb1f7a27fc3bef2b7aaf0df6b4b",
        "8ce0e3d81524b6e461d321319ba51d6bcfa24696439ecc9e669906dca4d52a1e",
    ),
    "bella": (
        "2fe16a98659b56739ea7e35e13e87986af050a238a2ad69767292ccb5e9c12ff",
        "548cb72d381fcc861f5017f0213c3d794ce2210d4b9781a58ee53331aa43344d",
    ),
    "aetherwing": (
        "44b8635e8892107f7ca8a1e4113b685bbff09289adbe1a21126b8fadee055ec8",
        "c5b03756e270516b8200b75cef811e094f768638633273eadc3ce0c6fa5002fa",
    ),
    "aethercore": (
        "da8ab1aae4f851af6406f5e03f2766811e85b9da74174413e8c9215bddd0acff",
        "5ad38c56af287375f32e3706f119720a6c9122e8b5490a7fd7d6e07b05fc44dd",
    ),
    "aethermite": (
        "8ecdf2963a85645ff52aa9c1baf4ad654b0386f2192973352affc45701f0cf1e",
        "13869434db6f58f07c0d2571def9d8da624bc77416adc4964727084d23840384",
    ),
    "aetherbite": (
        "d7804b32bf50b9130164daab62a0b614e427dfdea2a1c95c2590feb99aa6af8a",
        "18ce2adf6e4b30c42b1943cd32398757014d26c729b7f3a63e4d969abed40346",
    ),
    "calian": (
        "d65a72fe18c7c7332a1b88c453b939af3c5c0ddfbacea13712b582d45fd6538d",
        "4b9ac6125a4222a5e2391ba04ee3bf0a0b6c2fcd98aa07c8f2b2322dd614933b",
    ),
    "scarlet": (
        "effe3a428030078bb27bc708e603a1816beff0d32956f427ff92dfdade0a6133",
        "f94405dc13396f703b600f4462342d5928ec7716461c86ad96551fec63b54840",
    ),
    "aureo": (
        "69a8294e23d9a581221de637164b339504aa4000f9aa9cd3cd091e6eedddc59c",
        "614dabf05306723f15415b2ae7ecae47ba4e9437ffd5083a437303f763e67098",
    ),
    # Codex Pets 012 at ce401e3dd447569191a588c76644cba5ecec8600. The published jump offers a gift.
    "pocket-santa": (
        "c3c544fbc8959ba4fa47c90dd1df66c671aec97412fa86235a9eb4ad771a6cab",
        "ee6397c56d8d05bdbe9d39701789303109e33e4cfb84eda295a855fd674d3b48",
    ),
}
PREVIEWS = {
    "bella": "8436cb663c6039e8524da63dff8cf39896b3e8b7b9b4081e3f537f5968e45384",
    "aetherwing": "94accc12b55a34d14d42b4e8e1df14c1fae02b990a4c8b6c77846906a094ffab",
    "aethercore": "2ba4756aab0f872ca21dc1766a75e0468aaf9e8a342bf9775c7004e8a7a8b3cc",
    "aethermite": "18a454e860809805ddd563389b1c4a57f7564e821580f249451d294053d31bb9",
    "aetherbite": "4583419284ecef767ec1fae6ccbe832ad1852239a8ec9a03634e298e385f8d3a",
    "calian": "a571bedbe0e02be641f13da0b12540920ecd06b8947dfb1757e55814dd390809",
    "scarlet": "86c46b80845ae6ea70f4b19e60b8a9f7b67cd3bf8d2315d2642b093fae532292",
    "aureo": "9f9b57a1fedb2bcb00d5b2c622bdafde284337ca5021a4e5ead114fccee26054"
}

def verify_preview(entry: dict, data: bytes) -> bytes:
    digest = sha256(data)
    if PREVIEWS[entry['id']] != digest.hexdigest() or entry['preview'] != {
        "file": f"{entry['id']}-{digest.hexdigest()[:12]}.png", "size": len(data),
        "integrity": "sha256-" + b64encode(digest.digest()).decode(),
    }:
        raise ValueError("Unexpected preview")
    return data


def verify_pair(folder: Path, entry: dict) -> bytes:
    manifest = folder / "pet.json"
    sheet = folder / "spritesheet.webp"
    for file in (manifest, sheet):
        if file.resolve() != file or not file.is_file():
            raise ValueError("Expected regular package files")
    expected = entry["manifest"].encode("utf-8")
    if manifest.stat().st_size != len(expected) or sheet.stat().st_size != entry["size"]:
        raise ValueError("Unexpected package size")
    return verify_bytes(entry, manifest.read_bytes(), sheet.read_bytes())


def verify_bytes(entry: dict, raw: bytes, data: bytes) -> bytes:
    expected = entry["manifest"].encode("utf-8")
    if len(data) != entry["size"]:
        raise ValueError("Unexpected package size")
    digest = sha256(data)
    if entry["id"] == "floaty" and sha256(raw).hexdigest() == ORIGINAL_010:
        raw = raw.replace(b'"displayName": "Floaty"', b'"displayName": "Bubble"')
    if raw != expected or (sha256(raw).hexdigest(), digest.hexdigest()) != PACKAGE_HASHES[entry["id"]]:
        raise ValueError("Unexpected package revision")
    info = json.loads(raw)
    if (info["id"], info["displayName"], info["spritesheetPath"], info["spriteVersionNumber"]) != (
            entry["id"], entry["name"], "spritesheet.webp", 2):
        raise ValueError("Unexpected package identity")
    name = f"{entry['id']}-{digest.hexdigest()[:12]}.webp"
    if name != entry["file"] or "sha256-" + b64encode(digest.digest()).decode() != entry["integrity"]:
        raise ValueError("Unexpected artwork digest")
    return data


def prepare(repo: Path, destination: Path, check: bool = False) -> None:
    repo = repo.resolve(strict=True)
    source = (ROOT / "src/catalogue.js").read_text(encoding="utf-8")
    pets, _ = json.JSONDecoder().raw_decode(source.split("const launchPets = ", 1)[1])
    visitors, _ = json.JSONDecoder().raw_decode(source.split("const visitingPets = ", 1)[1])
    pets += visitors
    if [entry["id"] for entry in pets] != list(PACKAGE_HASHES):
        raise ValueError("Unexpected launch companions")
    verified = {}
    for entry in pets:
        verified[entry["file"]] = verify_pair(repo / "pets" / entry["id"], entry)
    for entry in visitors:
        if entry["id"] == "pocket-santa":
            continue  # The door uses no downloaded thumbnail.
        preview = repo / "pets" / entry["id"] / "preview.png"
        if preview.resolve() != preview or not preview.is_file():
            raise ValueError("Expected regular preview")
        verified[entry["preview"]["file"]] = verify_preview(entry, preview.read_bytes())
    if destination.is_symlink() or destination.parent.is_symlink():
        raise ValueError("Use a local output directory")
    if not check:
        destination.mkdir(parents=True, exist_ok=True)
    for name, data in verified.items():
        output = destination / name
        if output.is_symlink() or (output.exists() and output.read_bytes() != data):
            raise ValueError("Refusing to overwrite a different file")
        if not output.exists():
            if check:
                raise ValueError("Missing companion sheet")
            with output.open("xb") as handle:
                handle.write(data)
        print(sha256(data).hexdigest(), name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkout", type=Path)
    parser.add_argument("--check", action="store_true", help="Verify the prepared files without writing")
    args = parser.parse_args()
    prepare(args.checkout, ROOT / "dist", args.check)
