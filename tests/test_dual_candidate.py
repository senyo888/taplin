"""The two local candidates must carry the same verified art, label and checksums."""
from base64 import b64decode
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
trial = runpy.run_path(str(ROOT / "scripts/dual_candidate.py"))
version = "1.0.2"
kit = trial["builder"]["kit"]
art = {f"{k}-{pin[1][:12]}.webp" for k, pin in kit["PINS"].items()}
art.update(f"{k}-{pin[:12]}.png" for k, pin in kit["pets"]["PREVIEWS"].items())


def verify_blocks(script):
    header, _, payload = script.partition(b"\n")
    blocks = json.loads(header.removeprefix(b"const marketplaceParts = ").removesuffix(b";"))
    offset = 0
    for size, expected in blocks:
        piece = payload[offset:offset + size]
        piece.decode("utf-8")
        if not 0 < size <= 131072 or size != len(piece) or sha256(piece).hexdigest() != expected:
            raise ValueError("Bad module block")
        offset += size
    if offset != len(payload):
        raise ValueError("Unexpected bytes")
    return payload


class PairedTrial(unittest.TestCase):
    def test_reject_invalid_earlier_and_prerelease_before_build(self):
        with patch.dict(trial["builder"], candidate=lambda **_: self.fail("Read the catalogue")):
            for label in ("1.0.0", "1.0.1-rc.1", "1.0.1-beta.2", "01.0.1", "../1.0.1", "1.0.2\n"):
                with self.assertRaises(ValueError, msg=label):
                    trial["bundle"](label)

    def test_multibyte_boundaries_and_changes(self):
        for boundary in range(4):
            payload = "🐾".encode() * 70000
            data = b"x" * boundary + payload
            result = trial["standalone"](version, data)
            self.assertEqual(verify_blocks(result).partition(b"\n")[2], data)
            for bad in [result[:-1], result + b"x", result[:-2] + b"xx"]:
                with self.assertRaises(ValueError):
                    verify_blocks(bad)
        with self.assertRaises(UnicodeError):
            trial["standalone"](version, b"\xff")

    def test_isolated_output_refuses_mixed_set_and_keeps_release_separate(self):
        build = trial["rehearse"]
        with TemporaryDirectory() as scratch:
            root = Path(scratch).resolve()
            sample = {n: n.encode() for n in ("taplin.js", "taplin.zip", "taplin.js.sha256",
                                              "taplin.zip.sha256", "release.json")}
            sample["release.json"] = json.dumps({"version":version}).encode()
            with patch.dict(build.__globals__, ROOT=root, bundle=lambda _: sample):
                folder = build(version, build=True)
                self.assertEqual(folder, root / "local" / ("Taplin-dual-" + version))
                self.assertEqual(folder, build(version, build=False))
                target = trial["release"]["save"](root, version, sample)
                self.assertNotEqual(folder, target)
                (folder / "taplin.js").write_bytes(b"truncated")
                for write in (True, False):
                    with self.assertRaises(ValueError):
                        build(version, build=write)
                self.assertEqual((folder / "taplin.js").read_bytes(), b"truncated")
                trial["release"]["verify"](target, sample)

    @unittest.skipUnless(all((ROOT / "dist" / name).is_file() for name in art),
                         "requires the verified offline catalogue")
    def test_real_pair(self):
        dual = trial["bundle"](version)
        receipt = json.loads(dual["release.json"])
        self.assertEqual(set(dual), {"taplin.js", "taplin.zip", "taplin.js.sha256",
                                     "taplin.zip.sha256", "release.json"})
        original = trial["release"]["bundle"](version)
        self.assertEqual(dual, original)
        # A rollback must still use the exact published ZIP-only installer.
        previous = trial["release"]["bundle"]("1.0.0")
        self.assertNotIn("taplin.js", previous)
        self.assertEqual(sha256(previous["taplin.zip"]).hexdigest(),
                         "4190e556d01e56d1e26be4ed8a49ef0902466bf65b44b415c8f766d50cad503b")
        with TemporaryDirectory() as scratch:
            root = Path(scratch).resolve()
            folder = trial["release"]["save"](root, version, dual)
            for name in dual:
                path = folder / name
                path.write_bytes(dual[name][:-1])
                with self.assertRaises(ValueError):
                    trial["release"]["verify"](folder, original)
                path.write_bytes(dual[name])
            with self.assertRaises(ValueError):
                trial["release"]["save"](root, version, {k:v for k,v in dual.items() if k != "taplin.js"})
        single = receipt.pop("standalone")
        reference = json.loads(original["release.json"])
        self.assertEqual(receipt["manifest_sha256"], reference["manifest_sha256"])
        self.assertEqual(receipt["version"], version)
        for name in art:
            self.assertEqual(receipt["files"][name], reference["files"][name])
        for info in (single, receipt):
            name = info["filename"]
            pin = sha256(dual[name]).hexdigest()
            self.assertEqual((info["bytes"], info["sha256"]), (len(dual[name]), pin))
            self.assertEqual(dual[name + ".sha256"], (pin + "  " + name + "\n").encode())
        module = verify_blocks(dual["taplin.js"])
        with ZipFile(BytesIO(dual["taplin.zip"])) as archive:
            self.assertEqual(module.partition(b"\n")[0], archive.read("taplin.js").splitlines()[1])
            self.assertEqual(receipt["files"], {k: sha256(archive.read(k)).hexdigest()
                                                for k in archive.namelist()})
            self.assertEqual(set(archive.namelist()), art | {"taplin.js"})
            sheets = json.loads(module.split(b"const packagedSheets = ")[1].partition(b";\n")[0])
            self.assertEqual(set(sheets), art)
            for name, (source, blocks) in sheets.items():
                self.assertEqual(b64decode(source, validate=True), archive.read(name))
                self.assertEqual(blocks, [sha256(source[i:i + 131072].encode()).hexdigest()
                                          for i in range(0, len(source), 131072)])
