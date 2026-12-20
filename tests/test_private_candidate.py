"""Run with the optional verified sheets and previews prepared in dist/."""
from base64 import b64encode
from hashlib import sha256
import json
from io import BytesIO
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
kit = runpy.run_path(str(ROOT / "scripts/private_candidate.py"))
sheets = [f"dist/{key}-{pin[1][:12]}.webp" for key, pin in kit["PINS"].items()]
sheets += [f"dist/{key}-{pin[:12]}.png" for key, pin in kit["pets"]["PREVIEWS"].items()]


@unittest.skipUnless(all((ROOT / p).is_file() for p in sheets), "Requires the optional catalogue")
class CandidateTests(unittest.TestCase):
    def setUp(self):
        kit["package"]["verify"](ROOT)
        temp = TemporaryDirectory(dir=ROOT / ".tmp")
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for name in (*kit["package"]["INPUTS"], "scripts/start-here.html", "hacs.json",
                     "build/taplin.js", "build/preview.html", *sheets):
            dest = self.root / name
            dest.parent.mkdir(exist_ok=True, parents=True)
            dest.write_bytes(kit["read"](ROOT, name))

    def build(self):
        return kit["archive"](kit["contents"](self.root))

    def test_reproducible_closed_file_list_and_digest(self):
        data = self.build()
        (self.root / "dist/unrelated.txt").write_bytes(b"unrelated")
        self.assertEqual(data, self.build())
        prefix = "www/taplin-" + sha256((self.root / "build/taplin.js").read_bytes()).hexdigest()[:12] + "/"
        with ZipFile(BytesIO(data)) as z:
            self.assertCountEqual(z.namelist(), ["README.md", "START-HERE.html", "LICENSE", "CREDITS.md", "dashboard.yaml", "SHA256SUMS",
                                                  prefix + "taplin.js", *(prefix + Path(p).name for p in sheets)])
            for member, source in [("LICENSE", "LICENSE"), ("CREDITS.md", "THIRD_PARTY_NOTICES.md")]:
                self.assertEqual(z.read(member), (self.root / source).read_bytes())
                self.assertIn(z.read(member), z.read(prefix + "taplin.js"))
            lines = z.read("SHA256SUMS").decode().splitlines()
            self.assertCountEqual(lines, [sha256(z.read(k)).hexdigest() + "  " + k
                                          for k in z.namelist() if k != "SHA256SUMS"])
        path = kit["save"](self.root, data)
        self.assertEqual(kit["save"](self.root, data).read_bytes(), data)
        path.write_bytes(b"changed")
        with self.assertRaises(ValueError):
            kit["save"](self.root, data)
        self.assertEqual(path.read_bytes(), b"changed")

    def test_guide_checks_only_the_shipped_static_files(self):
        with ZipFile(BytesIO(self.build())) as z:
            page = z.read("START-HERE.html").decode()
            script = page.split("<script>")[1].split("</script>")[0]
            self.assertIn("script-src 'sha256-" + b64encode(sha256(script.encode()).digest()).decode() + "'", page)
            assets = json.JSONDecoder().raw_decode(script.split("const files = ")[1])[0]
            static = [p for p in z.namelist() if p.startswith("www/")]
            self.assertCountEqual(assets, [dict(name=Path(p).name, bytes=len(z.read(p)),
                                               sha=sha256(z.read(p)).hexdigest()) for p in static])
            self.assertIn("/local/" + next(p[4:] for p in static if p.endswith(".js")), page)

    def test_reject_bad_guide(self):
        path = self.root / "scripts/start-here.html"
        path.write_text(path.read_text().replace("@FILES@", "[]"))
        with self.assertRaises(ValueError):
            self.build()
        path.unlink()
        with self.assertRaises(ValueError):
            self.build()
        path.symlink_to(ROOT / "scripts/start-here.html")
        with self.assertRaises(ValueError):
            self.build()

    def test_corrupt_missing_linked_sheet(self):
        path = self.root / sheets[0]
        raw = path.read_bytes()
        path.write_bytes(raw[:-1] + bytes([raw[-1] ^ 1]))
        with self.assertRaises(ValueError):
            self.build()
        path.unlink()
        with self.assertRaises(ValueError):
            self.build()
        path.symlink_to(ROOT / sheets[0])
        with self.assertRaises(ValueError):
            self.build()

    def test_linked_output(self):
        (self.root / "local").symlink_to(self.root / "dist")
        with self.assertRaises(ValueError):
            kit["save"](self.root, self.build())

    def test_checksum_collision(self):
        data = self.build()
        folder = self.root / "local"
        folder.mkdir()
        checksum = folder / f"Taplin-private-{sha256(data).hexdigest()[:12]}.zip.sha256"
        checksum.write_bytes(b"other")
        with self.assertRaises(ValueError):
            kit["save"](self.root, data)
        self.assertEqual(list(folder.iterdir()), [checksum])
        self.assertEqual(checksum.read_bytes(), b"other")

    def test_interrupted_install_and_retry(self):
        data = self.build()
        link = kit["os"].link

        def interrupted(source, path):
            if path.suffix == ".zip":
                raise OSError("Interrupted")
            link(source, path)

        with patch("os.link", interrupted), self.assertRaises(OSError):
            kit["save"](self.root, data)
        self.assertEqual(list((self.root / "local").iterdir()), [])
        self.assertEqual(kit["save"](self.root, data).read_bytes(), data)

    def test_profile_drift(self):
        module = (self.root / "build/taplin.js").read_bytes()
        with self.assertRaises(ValueError):
            kit["verify_profiles"](module.replace(b"quiet companion", b"different companion"))


if __name__ == "__main__":
    unittest.main()
