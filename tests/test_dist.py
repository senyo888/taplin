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
    def test_publication_must_check_the_triggering_tag(self):
        select = runpy.run_path(str(ROOT / "scripts/check_marketplace.py"))["latest_version"]
        release = {"tag_name": "1.0.0", "draft": False, "prerelease": False,
                   "assets": [{"name": name, "state": "uploaded"}
                              for name in ("taplin.zip", "taplin.zip.sha256")]}
        self.assertEqual(select([[release]], "1.0.0"), "1.0.0")
        for feed in ([[]], [[release]], [[release, dict(release, tag_name="1.2.0")]]):
            with self.subTest(feed=feed), self.assertRaises(ValueError):
                select(feed, "1.1.0")

    def test_published_feed(self):
        check = runpy.run_path(str(ROOT / "scripts/check_marketplace.py"))["latest_version"]
        archive = {"name": "taplin.zip", "state": "uploaded"}
        checksum = dict(archive, name="taplin.zip.sha256")
        stable = {"tag_name": "1.0.0", "draft": False, "prerelease": False, "assets": [archive, checksum]}
        draft = dict(stable, draft=True, prerelease=True, tag_name="1.0.1-rc.1")
        self.assertFalse(check([[]]))
        self.assertFalse(check([[draft]]))
        self.assertEqual(check([[draft], [stable]]), "1.0.0")
        script = dict(archive, name="taplin.js")
        script_sum = dict(archive, name="taplin.js.sha256")
        pair = [script, checksum, archive, script_sum]
        successor = dict(stable, tag_name="1.0.1", assets=[*pair, dict(archive, name="header.gif")])
        self.assertEqual(check([[draft, successor], [stable]], "1.0.1"), "1.0.1")
        for bad in [pair[:i] + pair[i+1:] for i in range(len(pair))] + [
                pair + [script], pair + [dict(script, name="other.js")],
                [dict(script, name="Taplin.js"), *pair[1:]],
                [dict(script, state="starter"), *pair[1:]], pair + [dict(checksum, state="starter")]]:
            with self.subTest(assets=bad), self.assertRaises(ValueError):
                check([[dict(successor, assets=bad)], [stable]])
        # Neither publication order nor string comparison establishes the newest version.
        self.assertEqual(check([[dict(successor, tag_name="1.9.0")], [draft, dict(successor, tag_name="1.10.0")],
                                [stable]]), "1.10.0")
        for change in [{"tag_name": "1.1.0-beta.1"}, {"tag_name": "1.1.0-rc.3"},
                       {"prerelease": True}, {"assets": []},
                       {"assets": [archive]}, {"assets": [checksum]},
                       {"assets": [archive, checksum, checksum]},
                       {"assets": [dict(archive, state="starter"), checksum]},
                       {"assets": [archive, checksum, dict(archive, name="taplin.js")]}]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                check([[stable], [dict(stable, **change)]])
        for missing in [[], None, [{"message": "unavailable"}]]:
            with self.subTest(missing=missing), self.assertRaises(ValueError):
                check(missing)
