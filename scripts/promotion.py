"""Bind a main PR to a tested develop candidate. No ref, network or setting writes."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import runpy
import subprocess

ROOT = Path(__file__).resolve().parents[1]
release = runpy.run_path(str(ROOT / "scripts/release.py"))


def git(*args):
    return subprocess.check_output(
        ["git", "--no-replace-objects", *args], cwd=ROOT, text=True,
        env={**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_OPTIONAL_LOCKS": "0"}
    ).strip()


def require_checkout():
    redirects = {"GIT_DIR", "GIT_COMMON_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE",
                 "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES"}
    if redirects.intersection(os.environ):
        raise ValueError("Use the normal Git checkout and index")
    if Path(git("rev-parse", "--show-toplevel")).resolve() != ROOT:
        raise ValueError("Build inputs must come from the Git root")


def candidate(version, base, head):
    if release["release_key"](version)[3] != 1:
        raise ValueError("Promotion requires an RC label")
    if any(not re.fullmatch("[0-9a-f]{40}", oid) for oid in (base, head)) or head == base:
        raise ValueError("Expected distinct full base and candidate commit IDs")
    return ":".join((version, base, head))


def develop_head():
    if (git("symbolic-ref", "HEAD") != "refs/heads/develop"
            or git("status", "--porcelain", "--untracked-files=normal")):
        raise ValueError("Use a clean develop checkout")
    return git("rev-parse", "HEAD")


def prepare(version, base, directory):
    head = develop_head()
    identity = candidate(version, base, head)
    rebuilt = release["bundle"](version)
    release["verify"](directory, rebuilt)
    if develop_head() != head:
        raise ValueError("Candidate changed during verification")
    manifest = json.loads(rebuilt["release.json"])
    return identity + ":" + manifest["files"]["taplin.js"]


def approved_source(pr, repository, approval):
    base, head = pr["base"], pr["head"]
    if (not repository or base["ref"] != "main" or head["ref"] != "develop"
            or not head["repo"] or head["repo"]["id"] != base["repo"]["id"]
            or base["repo"]["full_name"] != repository or head["repo"]["full_name"] != repository):
        raise ValueError("Only this repository's develop branch can promote to main")
    identity, _, digest = approval.rpartition(":")
    version = identity.partition(":")[0]
    if (not re.fullmatch("[0-9a-f]{64}", digest)
            or identity != candidate(version, base["sha"], head["sha"])):
        raise ValueError("Missing or stale TAPLIN_APPROVED_RC for this base and head")
    return version, digest


def confirm(pr, merge, approval):
    """Run from the maintainer's trusted checkout, independently of the PR job."""
    version, _ = approved_source(pr, "senyo888/taplin", approval)
    head, base = pr["head"]["sha"], pr["base"]["sha"]
    if (pr["state"] != "open" or pr["mergeable"] is not True
            or not re.fullmatch("[0-9a-f]{40}", merge["sha"])
            or pr["merge_commit_sha"] != merge["sha"]
            or [p["sha"] for p in merge["parents"]] != [base, head]
            or git("rev-parse", head + "^{tree}") != merge["commit"]["tree"]["sha"]):
        raise ValueError("Live PR and merge do not match the approved candidate")
    return version


def check(pr, repository, merge, approval):
    version, digest = approved_source(pr, repository, approval)
    base, head = pr["base"], pr["head"]
    # A depth-two checkout must be the exact PR merge with both expected parents.
    # A conflict resolution or extra change needs a fresh rehearsal on develop.
    commit, tree, *parents = git("show", "-s", "--format=%H %T %P", "HEAD").split()
    if (commit != merge or parents != [base["sha"], head["sha"]]
            or tree != git("rev-parse", head["sha"] + "^{tree}")):
        raise ValueError("Checkout does not match the reviewed merge and candidate tree")
    if sha256(release["launcher"](version)).hexdigest() != digest:
        raise ValueError("RC launcher differs from the tested package")
    return version


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(required=True, dest="mode")
    local = modes.add_parser("prepare", help="Print a proposed value after a full local rebuild")
    local.add_argument("version")
    local.add_argument("base", help="Full reviewed main commit ID")
    local.add_argument("directory", type=Path, help="Tested release set")
    modes.add_parser("check", help="Check the GitHub PR merge without downloading artwork")
    trusted = modes.add_parser("confirm", help="Compare fresh GitHub metadata with a private approval")
    trusted.add_argument("approval", type=Path, help="Separately retained approved prepare output")
    trusted.add_argument("pr", type=Path, help="GitHub pull request JSON")
    trusted.add_argument("merge", type=Path, help="GitHub test merge commit JSON")
    args = parser.parse_args()
    require_checkout()
    if args.mode == "prepare":
        print(prepare(args.version, args.base, args.directory))
        return
    if args.mode == "confirm":
        version = confirm(json.loads(args.pr.read_bytes()), json.loads(args.merge.read_bytes()),
                          args.approval.read_text(encoding="ascii").removesuffix("\n"))
        print("PR metadata matches the retained candidate", version)
        return
    if os.environ.get("GITHUB_EVENT_NAME") != "pull_request":
        raise ValueError("Expected a pull request event")
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_bytes())
    version = check(event["pull_request"], os.environ["GITHUB_REPOSITORY"],
                    os.environ["GITHUB_SHA"], os.environ.get("TAPLIN_APPROVED_RC", ""))
    print("Candidate and launcher match", version)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"Promotion check failed. {exc}") from None
