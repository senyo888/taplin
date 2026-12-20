"""Negative controls for the index checker. All altered inputs stay in memory."""

import json
import runpy
import unittest
from pathlib import Path

CHECK = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/check.py"))
check = CHECK["violations"]


class FoundationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = CHECK["read_index"]()

    def test_baseline_and_relative_link(self):
        files = {**self.files, "docs/deeper/check.md": b"[privacy](../privacy.md#x)"}
        self.assertEqual(check(files), [])

    def test_traversal_and_broken_links(self):
        for target in ("missing.md", "%2E%2E/README.md", "file:///tmp/local"):
            with self.subTest(target=target):
                files = {**self.files, "test.md": f"[open]({target})".encode()}
                errors = check(files)
                self.assertTrue(any("link" in x for x in errors))
                self.assertNotIn(target, str(errors))

    def test_accidental_private_files(self):
        for path in (".codex/evidence.json", "AGENTS.local.md", "trace.har", "x/.env",
                     "home.log", "tablet.mobileprovision", "scripts/draw-ember.cjs"):
            with self.subTest(path=path):
                errors = check({**self.files, path: b""})
                self.assertTrue(any("Private path" in x for x in errors))
                self.assertNotIn(path, str(errors))

    def test_optional_router(self):
        profile = CHECK["PROFILE"]
        files = {k: v for k, v in self.files.items() if k != profile}
        self.assertEqual(check(files), [])
        header = b'''schema="fifth-ledger.project.v1"
profile_path=".fifth-ledger/project.toml"
visibility="tracked-public"
'''
        valid = header + b'routed_paths=["README.md"]'
        self.assertEqual(check({**files, profile: valid}), [])
        broken = header + b'routed_paths=["lost.md"]'
        self.assertIn("Missing route 1", check({**files, profile: broken}))
        del files["docs/pets.md"]
        self.assertIn("Missing docs/pets.md", check(files))

    def test_package_identity_and_layout(self):
        manifest = json.loads(self.files["hacs.json"])
        for change in ({"name": "Unrelated"}, {"filename": "other.js"},
                       {"content_in_root": True}, {"zip_release": True}):
            with self.subTest(change=change):
                altered = json.dumps({**manifest, **change}).encode()
                self.assertTrue(any("Package" in x for x in check({**self.files, "hacs.json": altered})))

    def test_module_follows_product_name(self):
        files = {**self.files, "README.md": b"# Taplin\n",
                 "hacs.json": b'{"name":"Taplin","filename":"taplin.js"}'}
        self.assertEqual(check(files), [])
        for filename in ("Taplin.js", "dist/taplin.js", "previous.js"):
            with self.subTest(filename=filename):
                files["hacs.json"] = json.dumps({"name": "Taplin", "filename": filename}).encode()
                self.assertTrue(any("Package" in x for x in check(files)))


if __name__ == "__main__":
    unittest.main()
