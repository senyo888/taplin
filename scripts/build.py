"""Build a standalone module and a file:// preview with the same module bytes."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import re
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
out = root / "build"
notices = b"\n".join((root / name).read_bytes() for name in ("LICENSE", "THIRD_PARTY_NOTICES.md"))
if b"*/" in notices:
    raise ValueError("Unsafe module notice")
# Only the reviewed master may enter a template literal or inline SVG.
logo = (root / "docs/assets/taplin.svg").read_bytes()
if sha256(logo).hexdigest() != "83f9dec183dc59ecfa4e381746891d47c6acfd9dd04ff0423c9a9dd0b18b8e5c":
    raise ValueError("Review the Taplin logo before embedding it")
# A future re-pinned master must still supply the compact control in brand.js.
paw = re.search(rb'<g id="paw">([\s\S]*?)</g>\s*</defs>', logo)
if not paw or paw[1].count(b"<ellipse ") != 4 or paw[1].count(b"<path ") != 1:
    raise ValueError("Expected the four toes and speech pad in the Taplin logo")
brand = (root / "src/brand.js").read_bytes().replace(b"TAPLIN_MASTER_SVG", logo.strip())
module = b"/*!\n" + notices + b"*/\n" + brand + b"\n" + b"\n".join((root / name).read_bytes() for name in (
    "src/native.js", "src/conversation.js", "src/pet-files.js", "src/motion.js", "src/travel.js", "src/tilt.js",
    "src/catalogue.js", "src/preferences.js", "src/season.js", "src/friends.js", "src/pet-picker.js", "src/taplin.js",
    "src/assist.js", "src/paw.js", "src/welcome.js", "src/scenery.js", "src/view.js", "src/setup-rules.js", "src/manage.js", "src/setup.js", "src/quick-start.js", "src/card.js", "src/view-address.js", "src/overlay.js",
))
# The fixture can open its reference dialog even if the resource is absent.
host = brand + b"\n" + b"\n".join((root / name).read_bytes() for name in (
    "src/conversation.js", "fixtures/assist.js", "fixtures/host.js",
))
for marker, name in ((b"PET_JSON_BASE64", "pet.json"), (b"PET_WEBP_BASE64", "spritesheet.webp")):
    if host.count(marker) != 1:
        raise ValueError("Check sample file slots")
    host = host.replace(marker, b64encode((root / "fixtures/ember" / name).read_bytes()))
preview = (root / "fixtures/dashboard.html").read_bytes()
for marker, source in (
    (b"/* LAUNCHER */", module),
    (b"/* HOST */", host),
):
    if preview.count(marker) != 1 or b"</script" in source.lower():
        raise ValueError("Check preview slots and inline module safety")
    preview = preview.replace(marker, source)
outputs = {"taplin.js": module, "preview.html": preview}
if out.is_symlink() or out.resolve() != out:
    raise ValueError("Refusing a linked build directory")
out.mkdir(exist_ok=True)
for name in outputs:
    path = out / name
    if path.is_symlink() or (path.exists() and (not path.is_file() or path.stat().st_nlink != 1)):
        raise ValueError("Expected regular, unlinked build outputs")

# Stage both writes before replacing either file. Never truncate an existing
# destination, even if a link appears after the checks above.
with TemporaryDirectory(dir=out) as folder:
    for name, data in outputs.items():
        (Path(folder) / name).write_bytes(data)
    for name, data in outputs.items():
        (Path(folder) / name).replace(out / name)
        print(sha256(data).hexdigest(), name)
