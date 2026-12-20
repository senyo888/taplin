"""Exercise the catalogue pins locally without requiring a Codex Pets checkout."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest


ROOT = Path(__file__).resolve().parents[1]
verify = runpy.run_path(str(ROOT / "scripts/prepare_pets.py"))["verify_pair"]
fixture = ROOT / "fixtures/ember"


class EmberTests(unittest.TestCase):
    def setUp(self):
        scratch = ROOT / ".tmp"
        if scratch.is_symlink():
            self.fail("Refusing a linked scratch directory")
        scratch.mkdir(mode=0o700, exist_ok=True)
        folder = TemporaryDirectory(dir=scratch)
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        source = (ROOT / "src/catalogue.js").read_text(encoding="utf-8")
        pets, _ = json.JSONDecoder().raw_decode(source.split("const launchPets = ", 1)[1])
        self.entry = next(pet for pet in pets if pet["id"] == "ember")
        self.manifest = self.folder / "pet.json"
        self.manifest.write_bytes(self.entry["manifest"].encode("utf-8"))
        self.sheet = self.folder / "spritesheet.webp"
        self.sheet.write_bytes((fixture / self.sheet.name).read_bytes())

    def test_catalogue_pair_and_fixture_are_distinct(self):
        self.assertEqual(verify(self.folder, self.entry), self.sheet.read_bytes())
        self.manifest.write_bytes((fixture / self.manifest.name).read_bytes())
        with self.assertRaises(ValueError):
            verify(self.folder, self.entry)

    def test_matching_catalogue_and_package_cannot_replace_manifest_pin(self):
        changed = self.manifest.read_bytes().replace(b"teal", b"blue")
        self.manifest.write_bytes(changed)
        with self.assertRaises(ValueError):
            verify(self.folder, {**self.entry, "manifest": changed.decode()})

    def test_matching_filename_and_integrity_cannot_replace_artwork_pin(self):
        changed = bytearray(self.sheet.read_bytes())
        changed[-10] ^= 1
        self.sheet.write_bytes(changed)
        digest = sha256(changed)
        entry = {**self.entry, "file": f"ember-{digest.hexdigest()[:12]}.webp",
                 "integrity": "sha256-" + b64encode(digest.digest()).decode()}
        with self.assertRaises(ValueError):
            verify(self.folder, entry)


if __name__ == "__main__":
    unittest.main()
