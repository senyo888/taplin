"""Offline release boundaries. The version and bundle tests require no pet downloads."""
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
release = runpy.run_path(str(ROOT / "scripts/release.py"))
build = release["builder"]
kit = release["kit"]
artwork = [f"{k}-{pin[1][:12]}.webp" for k, pin in kit["PINS"].items()]
artwork += [f"{k}-{pin[:12]}.png" for k, pin in kit["pets"]["PREVIEWS"].items()]


class Versions(unittest.TestCase):
    def test_source_launcher_carries_credits_for_every_distributed_pet(self):
        # Also run on a clean checkout without the optional sheets.
        module = release["launcher"]("1.0.0-rc.1")
        notices = (ROOT / "THIRD_PARTY_NOTICES.md").read_bytes()
        self.assertIn((ROOT / "LICENSE").read_bytes(), module)
        self.assertIn(notices, module)
        credited = set(re.findall(
            r"https://github\.com/senyo888/codex-pets/tree/[a-f0-9]{40}/pets/([a-z0-9-]+)\)",
            notices.decode()))
        self.assertFalse(set(kit["PINS"]) - credited, "Missing revision-specific pet credits")
        self.assertTrue(set(kit["pets"]["PREVIEWS"]) <= credited)

    def test_numeric_precedence_and_channels(self):
        ordered = ["0.9.10", "1.0.0-beta.2", "1.0.0-beta.10", "1.0.0-rc.1",
                   "1.0.0", "1.0.1", "1.10.0", "10.0.0"]
        keys = [build["release_key"](v) for v in ordered]
        self.assertTrue(all(a < b for a, b in zip(keys, keys[1:])))

    def test_only_canonical_labels_before_interpolation(self):
        for label in ["", "v1.0.0", "1.0", "1.0.0.0", "01.0.0", "1.00.0", "1.0.01",
                      "1.0.0+other", "1.0.0-beta", "1.0.0-beta.0", "1.0.0-rc.02",
                      "1.0.0-preview.ba", "1.0.0\n", " 1.0.0", "１.0.0", "1.0.0';",
                      "../1.0.0", "1.0.0?x=1", "1.0.0-rc.1/foo", "1"*100+".0.0"]:
            with self.subTest(label=label), self.assertRaises(ValueError):
                build["stamp"](b"module", b"{}", version=label)

    def test_stamp_and_body_agree(self):
        source = b"const demo = true;\n"
        for label in ["1.0.0-rc.1", "1.0.0"]:
            version, module = build["stamp"](source, b"{}", version=label)
            self.assertEqual(version, label)
            header, body = module.split(b"\n", 1)
            self.assertEqual(body, f"const marketplaceVersion = '{label}';\n".encode() + source)
            self.assertEqual(header, f"const marketplaceDigest = '{sha256(body).hexdigest()}';".encode())
        self.assertTrue(build["stamp"](source, b"{}")[0].startswith("0.0.0-preview."))

    def test_ref_and_previous_are_independent_checks(self):
        validate = release["validate"]
        validate("1.0.0", "1.0.0-rc.1", "refs/tags/1.0.0")
        validate("1.0.0", None, "refs/heads/develop")
        for version in ["1.0.0-beta.2", "1.0.0-rc.3"]:
            validate(version, None, "refs/heads/develop")
            with self.subTest(version=version), self.assertRaises(ValueError):
                validate(version, None, "refs/tags/" + version)
        for ref in ["refs/tags/1.0.1", "refs/tags/v1.0.0", "refs/tags/1.0.0/next"]:
            with self.subTest(ref=ref), self.assertRaises(ValueError):
                validate("1.0.0", None, ref)
        for previous in ["1.0.0", "1.0.1", "2.0.0-beta.1", "unknown"]:
            with self.subTest(previous=previous), self.assertRaises(ValueError):
                validate("1.0.0", previous, "")


class PrivateSets(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()
        self.version = "1.0.0"
        self.expected = {"taplin.zip": b"archive", "taplin.zip.sha256": b"hash",
                         "release.json": b'{"version":"1.0.0"}'}

    def save(self):
        return release["save"](self.root, self.version, self.expected)

    def test_no_overwrite_and_no_other_label(self):
        with self.assertRaises(ValueError):
            release["save"](self.root, "1.0.1", self.expected)
        self.assertFalse((self.root / "local").exists())
        path = self.save()
        self.assertEqual(self.save(), path)
        with self.assertRaises(ValueError):
            release["save"](self.root, self.version, {**self.expected, "taplin.zip": b"changed"})
        self.assertEqual((path / "taplin.zip").read_bytes(), b"archive")
        (path / "taplin.zip").unlink()
        with self.assertRaises(ValueError):
            self.save()
        self.assertFalse((path / "taplin.zip").exists())

    def test_receipt_zip_and_checksum_must_all_match(self):
        path = self.save()
        for name, data in self.expected.items():
            for changed in (data[:-1], data + b"x", bytes([data[0] ^ 1]) + data[1:]):
                (path / name).write_bytes(changed)
                with self.subTest(member=name), self.assertRaises(ValueError):
                    release["verify"](path, self.expected)
            (path / name).write_bytes(data)
        (path / "unexpected").write_bytes(b"")
        with self.assertRaises(ValueError):
            self.save()

    @unittest.skipUnless(os.name == "posix", "POSIX nonblocking file opens")
    def test_reject_member_swapped_for_fifo_during_open(self):
        folder = self.save()
        original = os.open

        def swap(path, flags):
            self.assertTrue(flags & os.O_NONBLOCK)
            self.assertTrue(flags & os.O_NOFOLLOW)
            path.unlink()
            os.mkfifo(path)
            return original(path, flags)

        with patch.object(os, "open", swap), self.assertRaisesRegex(ValueError, "changed"):
            release["verify"](folder, self.expected)

    def test_refuse_linked_folders_and_members(self):
        outside = self.root / "other"
        outside.mkdir()
        local = self.root / "local"
        local.symlink_to(outside, target_is_directory=True)
        with self.assertRaises(ValueError):
            self.save()
        self.assertEqual(list(outside.iterdir()), [])
        local.unlink()
        folder = self.save()
        alias = outside / "alias"
        alias.symlink_to(folder, target_is_directory=True)
        with self.assertRaises(ValueError):
            release["verify"](alias, self.expected)
        path = folder / "taplin.zip"
        path.rename(outside / "original")
        path.symlink_to(outside / "original")
        with self.assertRaises(ValueError):
            self.save()

    def test_source_check_never_substitutes_for_missing_artwork(self):
        # Use actual sources but withhold every optional image, including on
        # machines where a complete catalogue has already been prepared.
        inputs = [*kit["package"]["INPUTS"], "hacs.json", "build/taplin.js", "build/preview.html"]
        inputs.extend(f"src/managed/{name}.js" for name in
                      ("artwork", "editor", "installation", "launcher", "recovery", "settings", "sidebar"))
        inputs.extend(f"scripts/{name}.py" for name in
                      ("release", "marketplace_zip", "managed_candidate", "custom_candidate",
                       "private_candidate", "prepare_pets", "check_package"))
        for name in inputs:
            dest = self.root / name
            dest.parent.mkdir(exist_ok=True, parents=True)
            dest.write_bytes(kit["read"](ROOT, name))

        def invoke(action, tag):
            return subprocess.run([sys.executable, "-IB", "scripts/release.py", action, self.version],
                                  cwd=self.root, capture_output=True, text=True,
                                  env={**os.environ, "GITHUB_REF": "refs/tags/" + tag})

        self.assertNotEqual(invoke("check-source", "1.0.1").returncode, 0)
        checked = invoke("check-source", self.version)
        self.assertEqual(checked.returncode, 0, checked.stderr)
        self.assertIn(sha256(release["launcher"](self.version)).hexdigest(), checked.stdout)
        failed = invoke("build", self.version)
        self.assertNotEqual(failed.returncode, 0)
        self.assertIn(artwork[0], failed.stderr)
        self.assertFalse((self.root / "local").exists())

    @unittest.skipUnless(all((ROOT / "dist" / name).is_file() for name in artwork),
                         "Requires the verified offline catalogue")
    def test_receipts_identify_the_real_upgrade_pair(self):
        for label in ["1.0.0-rc.1", "1.0.0"]:
            expected = release["bundle"](label)
            folder = release["save"](self.root, label, expected)
            release["verify"](folder, release["bundle"](label))
            receipt = json.loads((folder / "release.json").read_bytes())
            self.assertEqual(receipt["version"], label)
            self.assertEqual(receipt["prerelease"], label.endswith("-rc.1"))
            self.assertEqual(receipt["manifest_sha256"], sha256((ROOT / "hacs.json").read_bytes()).hexdigest())
            data = (folder / "taplin.zip").read_bytes()
            checksum = sha256(data).hexdigest()
            self.assertEqual((receipt["filename"], receipt["bytes"], receipt["sha256"]),
                             ("taplin.zip", len(data), checksum))
            self.assertEqual(expected["taplin.zip.sha256"], (checksum + "  taplin.zip\n").encode())
            with ZipFile(BytesIO(data)) as archive:
                self.assertEqual(archive.namelist(), sorted([*artwork, "taplin.js"]))
                self.assertEqual(receipt["files"], {k: sha256(archive.read(k)).hexdigest()
                                                   for k in archive.namelist()})
                module = archive.read("taplin.js")
                self.assertEqual(module, release["launcher"](label))
                self.assertEqual(module.splitlines()[1], f"const marketplaceVersion = '{label}';".encode())


if __name__ == "__main__":
    unittest.main()
