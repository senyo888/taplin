"""Check candidate integrity and recovery with isolated disposable copies."""
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest


ROOT = Path(__file__).resolve().parents[1]
check = runpy.run_path(str(ROOT / "scripts/check_package.py"))
verify = check["verify"]


class PackageTests(unittest.TestCase):
    def setUp(self):
        scratch = ROOT / ".tmp"
        if scratch.is_symlink():
            self.fail("Refusing a linked scratch directory")
        scratch.mkdir(mode=0o700, exist_ok=True)
        directory = TemporaryDirectory(dir=scratch)
        self.addCleanup(directory.cleanup)
        self.project = Path(directory.name)
        for name in (*check["INPUTS"], "hacs.json", "build/taplin.js", "build/preview.html"):
            destination = self.project / name
            destination.parent.mkdir(exist_ok=True, parents=True)
            destination.write_bytes(check["read_regular"](ROOT, name))
        self.module = self.project / "build/taplin.js"
        self.preview = self.project / "build/preview.html"

    def test_exact_module_and_unrelated_files(self):
        extra = self.project / "build/other.js"
        extra.write_bytes(b"unrelated")
        data = self.module.read_bytes()
        result = verify(self.project)
        self.assertEqual(result["filename"], self.module.name)
        self.assertEqual(result["sha256"], sha256(data).hexdigest())
        self.assertEqual(result["bytes"], len(data))
        self.assertEqual(result["preview_sha256"], sha256(self.preview.read_bytes()).hexdigest())
        self.assertEqual(extra.read_bytes(), b"unrelated")
        self.assertFalse(list((self.project / ".tmp").iterdir()))

    def test_build_rejects_linked_outputs_before_writing_either_file(self):
        target = self.project / "retained"
        target.write_bytes(b"unrelated")
        for path in (self.module, self.preview):
            for hard in (False, True):
                with self.subTest(output=path.name, hard=hard):
                    other = self.module if path == self.preview else self.preview
                    other.write_bytes(b"original")
                    path.unlink()
                    if hard:
                        path.hardlink_to(target)
                    else:
                        path.symlink_to(target)
                    result = subprocess.run([sys.executable, "-IB", "scripts/build.py"],
                                            cwd=self.project, capture_output=True)
                    path.unlink()
                    path.write_bytes(b"placeholder")
                    self.assertNotEqual(result.returncode, 0)
                    self.assertEqual(target.read_bytes(), b"unrelated")
                    self.assertEqual(other.read_bytes(), b"original")

    def test_build_rejects_linked_output_directory(self):
        folder = self.project / "build"
        retained = self.project / "retained"
        folder.rename(retained)
        folder.symlink_to(retained, target_is_directory=True)
        (retained / "taplin.js").write_bytes(b"original")
        result = subprocess.run([sys.executable, "-IB", "scripts/build.py"],
                                cwd=self.project, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((retained / "taplin.js").read_bytes(), b"original")

    def test_unreviewed_inline_art_cannot_replace_build(self):
        before = self.module.read_bytes(), self.preview.read_bytes()
        mark = self.project / "docs/assets/taplin.svg"
        mark.write_bytes(mark.read_bytes().replace(b'opacity=".095"', b'opacity=".5"'))
        result = subprocess.run([sys.executable, "-I", "-B", "scripts/build.py"],
                                cwd=self.project, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.module.read_bytes(), self.preview.read_bytes()), before)
        with self.assertRaises(ValueError):
            verify(self.project)

    def test_old_artwork_or_broken_hero_reference_blocks_packaging(self):
        hero = self.project / "docs/assets/taplin-hero.png"
        approved = hero.read_bytes()
        hero.write_bytes((self.project / "docs/assets/taplin.png").read_bytes())
        with self.assertRaisesRegex(ValueError, "artwork"):
            verify(self.project)
        hero.write_bytes(approved)
        readme = self.project / "README.md"
        readme.write_bytes(readme.read_bytes().replace(b"taplin-hero.png", b"tapling-hero.png"))
        with self.assertRaisesRegex(ValueError, "header"):
            verify(self.project)

    def test_repinning_an_incompatible_master_fails_before_write(self):
        before = self.module.read_bytes(), self.preview.read_bytes()
        mark = self.project / "docs/assets/taplin.svg"
        old = mark.read_bytes()
        revised = old.replace(b'"paw"', b'"other"').replace(b'#paw', b'#other')
        mark.write_bytes(revised)
        script = self.project / "scripts/build.py"
        script.write_text(script.read_text().replace(sha256(old).hexdigest(), sha256(revised).hexdigest()))
        result = subprocess.run([sys.executable, "-I", "-B", "scripts/build.py"],
                                cwd=self.project, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"speech pad", result.stderr)
        self.assertEqual((self.module.read_bytes(), self.preview.read_bytes()), before)

    def test_requires_reviewed_core_minimum(self):
        manifest = self.project / "hacs.json"
        base = json.loads(manifest.read_text())
        del base["homeassistant"]
        for change in ({}, {"homeassistant": "2026.12.1"}, {"homeassistant": None},
                       {"homeassistant": "2027.1.0"}):
            with self.subTest(change=change):
                manifest.write_text(json.dumps({**base, **change}))
                with self.assertRaises(ValueError):
                    verify(self.project)

    def test_rejects_wrong_path_and_archive(self):
        manifest = self.project / "hacs.json"
        base = json.loads(manifest.read_text())
        for patch in [{"filename": "../taplin.js"}, {"zip_release": True}, {"content_in_root": True},
                      {"zip_release": []}, {"content_in_root": 0}, {"zip_release": None}]:
            manifest.write_text(json.dumps({**base, **patch}))
            with self.assertRaises(ValueError):
                verify(self.project)
        duplicate = '{"filename":"other.js",' + json.dumps(base)[1:]
        self.assertEqual(json.loads(duplicate), base)
        manifest.write_text(duplicate)
        with self.assertRaisesRegex(ValueError, "Duplicate manifest field"):
            verify(self.project)

    def test_input_identity_tracks_builder_and_manifest(self):
        initial = verify(self.project)
        for filename in ["scripts/build.py", "hacs.json"]:
            path = self.project / filename
            path.write_bytes(path.read_bytes() + b"\n")
            modified = verify(self.project)
            self.assertNotEqual(modified["inputs_sha256"], initial["inputs_sha256"])
            self.assertEqual(modified["sha256"], initial["sha256"])
            initial = modified

    def test_failed_rebuild_preserves_outputs_and_removes_scratch(self):
        before = self.module.read_bytes(), self.preview.read_bytes()
        (self.project / "scripts/build.py").write_text("raise SystemExit(1)\n")
        with self.assertRaises(subprocess.CalledProcessError):
            verify(self.project)
        self.assertEqual(before, (self.module.read_bytes(), self.preview.read_bytes()))
        self.assertFalse(list((self.project / ".tmp").iterdir()))

    def test_rejects_stale_module_even_if_preview_matches(self):
        before = self.module.read_bytes()
        after = before + b"\n// unexpected payload"
        self.module.write_bytes(after)
        self.preview.write_bytes(self.preview.read_bytes().replace(before, after))
        with self.assertRaises(ValueError):
            verify(self.project)
        self.assertEqual(self.module.read_bytes(), after)

    def test_rejects_stale_host_without_overwriting_preview(self):
        before = self.preview.read_bytes()
        host = self.project / "fixtures/host.js"
        host.write_bytes(host.read_bytes() + b"\n// newer fixture")
        with self.assertRaises(ValueError):
            verify(self.project)
        self.assertEqual(self.preview.read_bytes(), before)

    def test_rejects_missing_and_linked_module(self):
        moved = self.module.rename(self.project / "saved.js")
        with self.assertRaises(ValueError):
            verify(self.project)
        self.module.symlink_to(moved)
        with self.assertRaises(ValueError):
            verify(self.project)

    def test_rejects_duplicated_module(self):
        self.preview.write_bytes(self.preview.read_bytes() + self.module.read_bytes())
        with self.assertRaises(ValueError):
            verify(self.project)

    def test_notices_travel_with_standalone_module(self):
        module = self.module.read_bytes()
        for name in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
            data = (self.project / name).read_bytes()
            self.assertIn(data, module)
            self.module.write_bytes(module.replace(data, b""))
            self.preview.write_bytes(self.preview.read_bytes().replace(module, self.module.read_bytes()))
            with self.assertRaises(ValueError):
                verify(self.project)
            self.preview.write_bytes(self.preview.read_bytes().replace(self.module.read_bytes(), module))
            self.module.write_bytes(module)

    def test_rebuilt_candidate_missing_credit_or_permission(self):
        for name, fragment in (("LICENSE", b"Copyright (c) 2026 Taplin contributors"),
                               ("LICENSE", b"Permission is hereby granted"),
                               ("THIRD_PARTY_NOTICES.md", b"by Senyo"),
                               ("THIRD_PARTY_NOTICES.md", b"personality text by\nCodex Pets")):
            with self.subTest(removed=fragment):
                path = self.project / name
                raw = path.read_bytes()
                self.assertIn(fragment, raw)
                path.write_bytes(raw.replace(fragment, b""))
                subprocess.run([sys.executable, "-I", "-B", "scripts/build.py"],
                               cwd=self.project, capture_output=True, timeout=30, check=True)
                with self.assertRaisesRegex(ValueError, "notice"):
                    verify(self.project)
                path.write_bytes(raw)

    def test_notice_cannot_escape_module_comment(self):
        path = self.project / "THIRD_PARTY_NOTICES.md"
        path.write_bytes(path.read_bytes() + b"*/\nthrow Error()\n/*")
        before = self.module.read_bytes()
        result = subprocess.run([sys.executable, "-I", "-B", "scripts/build.py"],
                                cwd=self.project, capture_output=True, timeout=30)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(self.module.read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
