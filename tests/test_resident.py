"""The manual rule helper must match existing dashboard labels exactly."""
from pathlib import Path
import runpy
import unittest


rule = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/resident.py"))["rule"]


class ResidentTests(unittest.TestCase):
    def test_existing_label_and_view_scope(self):
        # Pre-existing v1 label for the synthetic account in the browser tests.
        account = "a" * 32
        label = "5355a858bff2e31ee4096db431b07cb42b184cd38bfd64660a37e2b9dfa92bf3"
        self.assertEqual(rule("/rooms/hall", account, "ember"), f"/rooms/hall:{label}:ember")
        self.assertNotIn(label, rule("/rooms/away", account, "ember"))
        self.assertNotIn(label, rule("/rooms/hall", "0" + account[1:], "ember"))

    def test_only_canonical_home_assistant_ids(self):
        account = "a" * 32
        for value in (None, "", "a" * 31, "g" * 32, account.upper(), account + "\n",
                      "{" + account + "}", "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                      "urn:uuid:" + account):
            with self.subTest(value=value), self.assertRaises(ValueError):
                rule("/rooms/hall", value, "ember")
