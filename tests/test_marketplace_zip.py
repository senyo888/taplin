"""Release-file checks, separate from Marketplace's willingness to install a ZIP."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
build = runpy.run_path(str(ROOT / "scripts/marketplace_zip.py"))
kit = build["kit"]
images = {f"{k}-{v[1][:12]}.webp": v[1] for k, v in kit["PINS"].items()}
images.update({f"{k}-{v[:12]}.png": v for k, v in kit["pets"]["PREVIEWS"].items()})


class ArchiveTests(unittest.TestCase):
    def test_curated_catalogue(self):
        friends = {"bella", "aetherwing", "aethercore", "aethermite", "aetherbite", "calian", "scarlet"}
        self.assertEqual(set(kit["pets"]["PREVIEWS"]), friends)
        self.assertEqual(set(kit["PINS"]), friends | {"floaty", "sprout", "ember", "pocket-santa"})

    def test_reject_substitutions_and_noncanonical_archives(self):
        files = {"taplin.js": b"launcher", "ember.webp": b"image"}
        expected = build["archive"](files)
        with TemporaryDirectory() as temp:
            path = Path(temp).resolve() / "taplin.zip"
            for bad in ({"taplin.js": b"launcher"}, {**files, "taplin.js": b"previous"},
                        {**files, "ember.webp": b"other"}, {**files, "extra.js": b""},
                        {"dist/" + k: v for k, v in files.items()}):
                path.write_bytes(build["archive"](bad))
                with self.assertRaises(ValueError):
                    build["verify"](path, expected)
            for bad in (expected[:-1], expected + b"extra", b"x" + expected[1:]):
                path.write_bytes(bad)
                with self.assertRaises(ValueError):
                    build["verify"](path, expected)

    def test_output_reuse_and_collision(self):
        with TemporaryDirectory() as temp:
            root = Path(temp).resolve()
            data = build["archive"]({"taplin.js": b"test"})
            save = build["save"]
            path = save(root, data)
            self.assertEqual(save(root, data), path)
            other = path.with_name("other")
            other.write_bytes(data)
            with self.assertRaises(ValueError):
                save(root, data)
            other.unlink()
            path.write_bytes(b"keep")
            with self.assertRaises(ValueError):
                save(root, data)
            self.assertEqual(path.read_bytes(), b"keep")
            path.unlink()
            other = root / "copy"
            other.write_bytes(data)
            path.symlink_to(other)
            with self.assertRaises(ValueError):
                save(root, data)
            self.assertTrue(path.is_symlink())

    @unittest.skipUnless(all((ROOT / "dist" / name).is_file() for name in images), "Requires verified companions")
    def test_contents_and_rebuild(self):
        version, files = build["candidate"]()
        data = build["archive"](files)
        other_version, other = build["candidate"]()
        self.assertEqual(version, other_version)
        self.assertEqual(data, build["archive"](dict(reversed(list(other.items())))))
        with ZipFile(BytesIO(data)) as payload:
            self.assertEqual(payload.namelist(), sorted([*images, "taplin.js"]))
            self.assertEqual(len(payload.infolist()), 19)
            for name, pin in images.items():
                self.assertEqual(sha256(payload.read(name)).hexdigest(), pin)
            source = payload.read("taplin.js")
            # Installation verifies the launcher before and after fetching all artwork.
            transfer = sum(i.file_size for i in payload.infolist()) + len(source)
            self.assertIn(f"about {round(transfer / 1_000_000)} MB".encode(), source)
            head, body = source.split(b"\n", 1)
            self.assertIn(sha256(body).hexdigest().encode(), head)
            self.assertIn(version.encode(), body)
            self.assertIn((ROOT / "THIRD_PARTY_NOTICES.md").read_bytes(), source)
            self.assertIn((ROOT / "LICENSE").read_bytes(), source)
            self.assertNotIn(b"lovelace/resources/update", source)
        with TemporaryDirectory() as temp:
            path = build["save"](Path(temp).resolve(), data)
            build["verify"](path, build["archive"](other))
            self.assertEqual(path.name, "taplin.zip")


if __name__ == "__main__":
    unittest.main()
