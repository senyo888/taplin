"""Working-source checks use synthetic bytes and never print private samples."""

import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

CHECK = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/check_public.py"))


def issues(files):
    return list(CHECK["public_issues"](files))


def png(*chunks):
    # Only the chunk envelope is used in the metadata check. CRCs are placeholders.
    header = (1).to_bytes(4, "big") * 2 + bytes(5)
    return b"\x89PNG\r\n\x1a\n" + b"".join(
        len(payload).to_bytes(4, "big") + key + payload + bytes(4)
        for key, payload in [(b"IHDR", header), *chunks, (b"IEND", b"")])


class PublicFiles(unittest.TestCase):
    def test_unstaged_source_and_linked_directory(self):
        read = CHECK["working_files"]
        with tempfile.TemporaryDirectory() as root:
            folder = Path(root).resolve()
            (folder / "one.md").write_bytes(b"new content")
            (folder / "nested").symlink_to(folder, target_is_directory=True)
            files = b"one.md\0deleted.md\0"

            def git(cmd, *args):
                return str(folder).encode() if cmd == "rev-parse" else files

            with patch.dict(read.__globals__, ROOT=folder), patch.dict(CHECK["BASE"], git=git):
                self.assertEqual(read(), {"one.md": b"new content"})
                files += b"nested/one.md\0"
                with self.assertRaises(ValueError):
                    read()

    def test_local_navigation(self):
        docs = {"docs/start.md": b"# Start here\n[Local](#start-here)"}
        self.assertFalse(issues({**docs, "README.md": b"[Start](docs/start.md#start-here)"}))
        for link in ("[Start](docs/start.md#early)", "![Chat](https://example.invalid/home.png)",
                     "![](image.png)"):
            self.assertTrue(issues({**docs, "README.md": link.encode()}))

    def test_no_private_details_in_errors(self):
        for value in ("192." + "168.0.4", "/Users" + "/sample/home", "https://" + "a:private@example.invalid/",
                      "Bearer " + "x" * 20):
            errors = issues({"docs/story.md": value.encode()})
            self.assertTrue(errors)
            self.assertNotIn(value, str(errors))
        for name in ("test-results/photo.png", "backup.zip", "data.db", "dist/taplin.js"):
            self.assertTrue(issues({name: b""}))

    def test_private_filename_is_flagged_without_printing_it(self):
        for sample in ("192." + "168.0.4", "ghp_" + "x" * 32):
            errors = issues({"images/" + sample + ".png": png()})
            self.assertTrue(errors)
            self.assertNotIn(sample, str(errors))

    def test_review_metadata_without_searching_compressed_pixels(self):
        self.assertFalse(issues({"pet.png": png((b"IDAT", b"EXIF"))}))
        for key in (b"eXIf", b"tEXt", b"iTXt", b"zTXt", b"iCCP"):
            self.assertTrue(issues({"pet.png": png((key, b"sample"))}))
        self.assertTrue(issues({"pet.png": png() + b"extra"}))
        for key in (b"EXIF", b"ICCP", b"XMP "):
            webp = b"WEBP" + key + bytes(4)
            self.assertTrue(issues({"pet.webp": b"RIFF" + len(webp).to_bytes(4, "little") + webp}))
        ember = (Path(__file__).resolve().parents[1] / "fixtures/ember/spritesheet.webp").read_bytes()
        self.assertFalse(issues({"pet.webp": ember}))
        self.assertTrue(issues({"pet.webp": ember[:-1] + bytes([ember[-1] ^ 1])}))

    def test_only_matching_display_fields_are_allowed(self):
        info = CHECK["display_metadata"](png())
        self.assertFalse(issues({"shot.png": png((b"eXIf", info))}))
        for changed in (info + b"extra", info[:-5] + bytes(5)):
            self.assertTrue(issues({"shot.png": png((b"eXIf", changed))}))
