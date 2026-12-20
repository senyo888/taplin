"""The repository supplies artwork but must never offer a branch installer."""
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
        self.assertEqual(len(files), 18)
        self.assertFalse(list(public["public_issues"](files)))
        image = next(path for path in files if path.endswith(".webp"))
        for change in [{image: b""}, {"dist/preview.html": b"private"},
                       {"dist/taplin.js": (ROOT / "build/taplin.js").read_bytes()}]:
            with self.subTest(member=next(iter(change))):
                self.assertTrue(list(public["public_issues"]({**files, **change})))
        del files[image]
        self.assertTrue(list(public["public_issues"](files)))

    def test_even_the_reviewed_launcher_cannot_ship_on_a_branch(self):
        launcher = dist["verify"](dist["VERSION"])
        files = public["working_files"]()
        self.assertFalse(list(public["public_issues"](files)))
        for prefix in ("", "dist/"):
            for name in ("taplin.js", "taplin.umd.js", "taplin-bundle.js", "taplin.zip"):
                path = prefix + name
                with self.subTest(path=path):
                    self.assertTrue(list(public["public_issues"]({**files, path: launcher})))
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


class MarketplaceChannel(unittest.TestCase):
    def test_published_feed(self):
        check = runpy.run_path(str(ROOT / "scripts/check_marketplace.py"))["has_stable_release"]
        archive = {"name": "taplin.zip", "state": "uploaded"}
        stable = {"tag_name": "1.0.0", "draft": False, "prerelease": False, "assets": [archive]}
        draft = dict(stable, draft=True, prerelease=True, tag_name="1.0.1-rc.1")
        self.assertFalse(check([[]]))
        self.assertFalse(check([[draft]]))
        self.assertTrue(check([[draft], [stable]]))
        for change in [{"tag_name": "1.1.0-beta.1"}, {"tag_name": "1.1.0-rc.3"},
                       {"prerelease": True}, {"assets": []},
                       {"assets": [dict(archive, state="starter")]},
                       {"assets": [archive, dict(archive, name="taplin.js")]}]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                check([[stable], [dict(stable, **change)]])
        for missing in [[], None, [{"message": "unavailable"}]]:
            with self.subTest(missing=missing), self.assertRaises(ValueError):
                check(missing)
