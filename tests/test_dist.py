"""The tracked branch installer must survive preview builds and stay complete."""
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
public = runpy.run_path(str(ROOT / "scripts/check_public.py"))
dist = runpy.run_path(str(ROOT / "scripts/check_dist.py"))


class DashboardDistribution(unittest.TestCase):
    def test_exact_inventory(self):
        files = {"dist/" + p.name: p.read_bytes() for p in (ROOT / "dist").iterdir()}
        self.assertEqual(len(files), 19)
        self.assertFalse(list(public["public_issues"](files)))
        image = next(path for path in files if path.endswith(".webp"))
        for change in [{image: b""}, {"dist/preview.html": b"private"},
                       {"dist/taplin.js": (ROOT / "build/taplin.js").read_bytes()}]:
            with self.subTest(member=next(iter(change))):
                self.assertTrue(list(public["public_issues"]({**files, **change})))
        del files[image]
        self.assertTrue(list(public["public_issues"](files)))

    def test_branch_matches_release(self):
        dist["verify"](dist["VERSION"])
        with self.assertRaises(ValueError):
            dist["verify"]("0.0.1-rc.1")

    def test_manual_build_cannot_replace_installer(self):
        package = runpy.run_path(str(ROOT / "scripts/check_package.py"))
        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch)
            for name in package["INPUTS"]:
                dest = root / name
                dest.parent.mkdir(exist_ok=True, parents=True)
                dest.write_bytes((ROOT / name).read_bytes())
            folder = root / "dist"
            folder.mkdir()
            (folder / "taplin.js").write_bytes(b"tracked launcher")
            subprocess.run([sys.executable, "-IB", "scripts/build.py"], cwd=root,
                           check=True, capture_output=True, timeout=30)
            self.assertEqual([p.name for p in folder.iterdir()], ["taplin.js"])
            self.assertEqual((folder / "taplin.js").read_bytes(), b"tracked launcher")
            self.assertTrue((root / "build/preview.html").is_file())
