"""Offline benchmark integrity. Synthetic timings, no browser or catalogue needed."""
from contextlib import redirect_stdout
from io import StringIO
from itertools import product
import json
from pathlib import Path
import runpy
import unittest

summarise = runpy.run_path(str(Path(__file__).parent / "packaging/summary.py"))["summarise"]


class Comparison(unittest.TestCase):
    def setUp(self):
        variants = ["full", "trio", "button", "local"]
        self.header = {"rounds": 2, "run": "first", "sizes": {},
                       "modules": {name: {"sha256": "a" * 64, "served": 20} for name in variants}}
        self.rows = []
        for engine, (w, h), name, n in product(
                ["chromium", "webkit"], [(390, 844), (1180, 820)], variants, range(2)):
            row = dict(run="first", engine=engine, variant=name, width=w, height=h,
                       round=n, resume=1, preview=2, gallery=3, visitor=4)
            for step in ["away", "cachedAway", "cold", "warm"]:
                row[step] = dict(bytes=20, ready=1, heap=10)
            self.rows.append(row)

    def report(self):
        log = ["Launcher SHA-256 " + "a" * 64, json.dumps(self.header)]
        with redirect_stdout(StringIO()) as output:
            summarise(iter(log + [json.dumps(row) for row in self.rows]))
        return output.getvalue()

    def test_complete_rounds_cannot_mask_a_truncated_run(self):
        self.assertIn("32 samples", self.report())
        self.header["rounds"] = 3
        with self.assertRaisesRegex(ValueError, "missing"):
            self.report()

    def test_foreign_sample_with_same_dimensions_and_bytes(self):
        self.rows[-1]["run"] = "second"
        with self.assertRaisesRegex(ValueError, "mixed"):
            self.report()

    def test_repeated_sample_does_not_replace_a_missing_sample(self):
        self.rows[-1] = self.rows[0]
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            self.report()

    def test_missing_run_metadata_fails_closed(self):
        del self.header["rounds"]
        with self.assertRaisesRegex(ValueError, "planned"):
            self.report()
