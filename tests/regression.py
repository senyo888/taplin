"""Run the combined offline regression suites against an already built local catalogue."""
import argparse
import os
from pathlib import Path
import runpy
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PYTHON = [sys.executable, "-IB"]
BASIC = """
    account-switch launcher conversation pets preferences motion float travel
    interaction movement reactions movement-default adoption picker card dashboard
    native resource host setup manage access chat-return chat-size upgrade providers card-assistants sidebar managed-session
    install-guide custom-install panel-resize
    packaging/managed packaging/durable packaging/delivery packaging/zip
"""
CATALOGUE = """
    adoption picker manage welcome season friends knock collection notification
    first-use setup overlay visitor-origin visitor-reliability panel panel-free
    clearance routes keyboard-entry view-address
"""


DEFAULT_VERSIONS = ("1.0.1", "1.0.2")


def cases(versions=DEFAULT_VERSIONS):
    yield "python", [*PYTHON, "-m", "unittest", "discover", "-s", "tests"]
    for name in BASIC.split():
        yield name, ["node", f"tests/{name}.cjs"]
    for name in CATALOGUE.split():
        yield name, ["node", f"tests/{name}.cjs", "--companions"]
    yield "packaging/zip", ["node", "tests/packaging/zip.cjs", "--versions", *versions]
    # Only paired releases support format swaps. Exercise the requested build.
    if runpy.run_path(str(ROOT / "scripts/marketplace_zip.py"))["paired"](versions[1]):
        yield "packaging/dual", ["node", "tests/packaging/zip.cjs", "--dual", versions[1]]
        yield "packaging/dual", ["node", "tests/sidebar.cjs", "--dual", versions[1]]
    yield "routes", ["node", "tests/routes.cjs", "--panel", "--companions"]
    soak = ["node", "tests/resident-soak.cjs", "--companions", "--visitor"]
    yield "resident-soak", soak
    yield "resident-soak", [*soak, "--marketplace"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--list", action="store_true", help="Print commands without running them")
    parser.add_argument("--only", action="append", choices=sorted({name for name, _ in cases()}),
                        help="Run all variants of the named suite. Repeat for more suites.")
    parser.add_argument("--versions", nargs=2, default=DEFAULT_VERSIONS,
                        metavar=("PREVIOUS", "VERSION"), help="Rehearse these labels on the same source")
    args = parser.parse_args()
    selected = [(name, cmd) for name, cmd in cases(args.versions) if not args.only or name in args.only]
    if args.list:
        for _, cmd in selected:
            print(*cmd)
        return

    env = {**os.environ, "npm_config_offline": "true"}
    subprocess.run([*PYTHON, "scripts/check_package.py"], cwd=ROOT, check=True)
    if any(name == "install-guide" for name, _ in selected):
        # Only pass a verified kit from this build to the installer guide.
        result = subprocess.check_output([*PYTHON, "scripts/private_candidate.py"], cwd=ROOT, text=True)
        env["TAPLIN_KIT"] = result.strip().split(maxsplit=1)[1]

    for index, (_, cmd) in enumerate(selected, 1):
        print(f"[{index}/{len(selected)}]", *cmd, flush=True)
        subprocess.run(cmd, cwd=ROOT, env=env, check=True)
    print(f"Passed {len(selected)} offline suites")


if __name__ == "__main__":
    main()
