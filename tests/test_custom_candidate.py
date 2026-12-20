"""Verify the exact custom repository projection and the embedded artwork."""
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
builder = runpy.run_path(str(ROOT / "scripts/custom_candidate.py"))
sheets = [f"dist/{key}-{pin[1][:12]}.webp" for key, pin in builder["kit"]["PINS"].items()]
sheets += [f"dist/{key}-{pin[:12]}.png" for key, pin in builder["kit"]["pets"]["PREVIEWS"].items()]


class ProjectionTests(unittest.TestCase):
    def test_manifest_only_change_preserves_previous_candidate(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            save = builder["save"]
            original = {"hacs.json": b'{"name":"Taplin"}', "dist/taplin.js": b"unchanged"}
            revised = {**original, "hacs.json": b'{"name":"Taplin","homeassistant":"2026.12.2"}'}
            before = save(root, original)
            after = save(root, revised)
            self.assertNotEqual(before, after)
            for folder, files in ((before, original), (after, revised)):
                self.assertEqual(save(root, files), folder)
                self.assertEqual((folder / "hacs.json").read_bytes(), files["hacs.json"])
                self.assertEqual((folder / "dist/taplin.js").read_bytes(), b"unchanged")

    def test_closed_output_preserves_concurrent_files(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            files = {"hacs.json": b"{}", "dist/taplin.js": b"one"}
            save = builder["save"]
            with self.assertRaises(ValueError):
                save(root, {**files, "dist/preview.html": b"extra"})
            dest = save(root, files)
            self.assertEqual(save(root, files), dest)
            extra = dest / "other"
            extra.write_bytes(b"kept")
            with self.assertRaises(ValueError):
                save(root, files)
            self.assertEqual(extra.read_bytes(), b"kept")
            extra.unlink()
            module = dest / "dist/taplin.js"
            module.write_bytes(b"other")
            with self.assertRaises(ValueError):
                save(root, files)
            self.assertEqual(module.read_bytes(), b"other")
            module.unlink()
            module.symlink_to(dest / "hacs.json")
            with self.assertRaises(ValueError):
                save(root, files)


@unittest.skipUnless(all((ROOT / p).is_file() for p in sheets), "Requires verified companions")
class CustomTests(unittest.TestCase):
    def setUp(self):
        kit = builder["kit"]
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        for name in (*kit["package"]["INPUTS"], "hacs.json", "build/taplin.js", "build/preview.html",
                     "scripts/start-here.html", "scripts/packaged-art.js", *sheets):
            dest = self.root / name
            dest.parent.mkdir(exist_ok=True, parents=True)
            dest.write_bytes(kit["read"](ROOT, name))

    def test_reproducible_repository(self):
        files = builder["candidate"](self.root)
        self.assertEqual(set(files), {"hacs.json", "dist/taplin.js"})
        self.assertEqual(files, builder["candidate"](self.root))
        self.assertEqual(files["hacs.json"], (ROOT / "hacs.json").read_bytes())
        module = files["dist/taplin.js"]
        for notice in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
            self.assertIn((ROOT / notice).read_bytes(), module)
        self.assertEqual(module.count(b"async function cataloguePet("), 1)
        payload, _ = json.JSONDecoder().raw_decode(module.decode().split("const packagedSheets = ")[1])
        self.assertCountEqual(payload, [Path(sheet).name for sheet in sheets])
        for sheet in sheets:
            encoded, hashes = payload[Path(sheet).name]
            self.assertEqual(b64decode(encoded, validate=True), (ROOT / sheet).read_bytes())
            self.assertEqual([sha256(encoded[i:i+131072].encode()).hexdigest()
                              for i in range(0, len(encoded), 131072)], hashes)
        self.assertEqual((self.root / "build/taplin.js").read_bytes(), (ROOT / "build/taplin.js").read_bytes())

    def test_reject_manifest_drift_or_sheet_corruption(self):
        manifest = self.root / "hacs.json"
        old = manifest.read_bytes()
        manifest.write_text(json.dumps({**json.loads(old), "render_readme": True}))
        with self.assertRaisesRegex(ValueError, "metadata"):
            builder["candidate"](self.root)
        manifest.write_bytes(old)
        pet = self.root / sheets[1]
        pet.write_bytes(b"X" + pet.read_bytes()[1:])
        with self.assertRaisesRegex(ValueError, "revision"):
            builder["candidate"](self.root)

    def test_reject_unexpected_adapter(self):
        adapter = self.root / "scripts/packaged-art.js"
        adapter.write_text(adapter.read_text() + "\n// unexpected code\n")
        with self.assertRaisesRegex(ValueError, "changed artwork adapter"):
            builder["candidate"](self.root)
        adapter.write_text(adapter.read_text().replace("TAPLIN_SHEETS", "{}"))
        with self.assertRaisesRegex(ValueError, "bundled artwork"):
            builder["candidate"](self.root)
        adapter.unlink()
        adapter.symlink_to(ROOT / "scripts/packaged-art.js")
        with self.assertRaisesRegex(ValueError, "regular project file"):
            builder["candidate"](self.root)


if __name__ == "__main__":
    unittest.main()
