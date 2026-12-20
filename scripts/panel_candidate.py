"""Compatibility entry point. Panel navigation and motion ship in the regular build."""
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[1]
checks = runpy.run_path(str(ROOT / "scripts/check_package.py"))


def panel_candidate():
    checks["verify"](ROOT)
    return checks["read_regular"](ROOT, "build/taplin.js")


if __name__ == "__main__":
    sys.stdout.buffer.write(panel_candidate())
