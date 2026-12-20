"""D83 promotion checks with synthetic PRs. No repository writes or network."""
from copy import deepcopy
from hashlib import sha256
import json
import os
from pathlib import Path
import runpy
import unittest
from unittest.mock import Mock, patch

ROOT = Path(__file__).resolve().parents[1]
promotion = runpy.run_path(str(ROOT / "scripts/promotion.py"))
check = promotion["check"]
prepare = promotion["prepare"]
repo = {"id": 11, "full_name": "example/project"}
base, head, merge, tree = (c * 40 for c in "abcd")
rc = "1.0.0-rc.1"
module = b"tested RC launcher"
digest = sha256(module).hexdigest()
approval = f"{rc}:{base}:{head}:{digest}"


class Promotion(unittest.TestCase):
    def setUp(self):
        self.pr = {
            "base": {"repo": repo.copy(), "ref": "main", "sha": base},
            "head": {"repo": repo.copy(), "ref": "develop", "sha": head},
        }
        self.commit = f"{merge} {tree} {base} {head}"
        self.candidate_tree = tree
        self.launcher = Mock(return_value=module)
        self.release = dict(promotion["release"], launcher=self.launcher)
        overrides = patch.dict(check.__globals__, git=self.git, release=self.release)
        overrides.start()
        self.addCleanup(overrides.stop)

    def git(self, *args):
        if args[0] == "show":
            return self.commit
        self.assertEqual(args, ("rev-parse", head + "^{tree}"))
        return self.candidate_tree

    def run_check(self, value=approval):
        return check(self.pr, repo["full_name"], merge, value)

    def test_rehearsal_to_merge(self):
        files = {"release.json": json.dumps({"files": {"taplin.js": digest}}).encode()}
        self.release.update(bundle=Mock(return_value=files), verify=Mock())
        with patch.dict(prepare.__globals__, develop_head=lambda: head):
            value = prepare(rc, base, Path("tested"))
        self.release["verify"].assert_called_once_with(Path("tested"), files)
        self.assertEqual(self.run_check(value), rc)
        self.launcher.assert_called_once_with(rc)

    def test_reject_drift_or_failed_full_package_before_issuing_receipt(self):
        self.release.update(bundle=Mock(return_value={}), verify=Mock())
        with patch.dict(prepare.__globals__, develop_head=Mock(side_effect=[head, merge])):
            with self.assertRaisesRegex(ValueError, "changed"):
                prepare(rc, base, Path("tested"))
        self.release["verify"].side_effect = ValueError("ZIP mismatch")
        with patch.dict(prepare.__globals__, develop_head=lambda: head):
            with self.assertRaisesRegex(ValueError, "ZIP mismatch"):
                prepare(rc, base, Path("tested"))

    def test_only_clean_develop_can_prepare(self):
        for branch, status in [("refs/heads/main", ""), ("refs/heads/develop", "?? new")]:
            with patch.dict(prepare.__globals__, git=Mock(side_effect=[branch, status])):
                with self.assertRaisesRegex(ValueError, "clean develop"):
                    prepare(rc, base, Path("tested"))

    def test_nested_build_and_redirected_index_are_rejected(self):
        root = promotion["ROOT"]
        for path, env in [(root.parent, {}), (root, {"GIT_INDEX_FILE": "alternate"}),
                          (root, {"GIT_DIR": "elsewhere"}), (root, {"GIT_WORK_TREE": "copy"})]:
            with self.subTest(path=path, env=env), patch.dict(os.environ, env, clear=True), \
                    patch.dict(check.__globals__, git=Mock(return_value=str(path))):
                with self.assertRaises(ValueError):
                    promotion["require_checkout"]()

    def test_direct_beta_fork_deleted_and_other_routes_are_rejected(self):
        original = deepcopy(self.pr)
        for side, field, value in [
            ("head", "ref", "senyo888-patch-1"), ("head", "ref", "develop/rc"),
            ("head", "repo", {**repo, "id": 12}), ("head", "repo", None),
            ("head", "repo", {**repo, "full_name": "fork/project"}),
            ("base", "ref", "develop"), ("base", "sha", tree), ("head", "sha", merge)
        ]:
            self.pr = deepcopy(original)
            self.pr[side][field] = value
            with self.subTest(side=side, field=field, value=value), self.assertRaises(ValueError):
                self.run_check()
        self.launcher.assert_not_called()

    def test_missing_stale_and_non_rc_approvals(self):
        for value in ["", approval[:-1], approval+"\n", approval.replace(head, base),
                      approval.replace(base, tree), approval.replace(rc, "1.0.0"),
                      approval.replace(rc, "1.0.0-beta.3"), approval.replace(rc, "1.0.0-rc.0")]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                self.run_check(value)
        self.launcher.assert_not_called()

    def test_different_merge_commit_parents_or_file_tree(self):
        for record in [f"{head} {tree} {base} {head}", f"{merge} {tree} {head} {base}",
                       f"{merge} {tree} {head}", f"{merge} {base} {base} {head}"]:
            self.commit = record
            with self.subTest(record=record), self.assertRaises(ValueError):
                self.run_check()
        self.launcher.assert_not_called()

    def test_trusted_confirmation_ignores_pr_checks_and_uses_the_recorded_head(self):
        confirm = promotion["confirm"]
        pr = dict(self.pr, state="open", mergeable=True, merge_commit_sha=merge)
        for part in ("base", "head"):
            pr[part]["repo"]["full_name"] = "senyo888/taplin"
        data = dict(sha=merge, parents=[{"sha": base}, {"sha": head}],
                    commit={"tree": {"sha": tree}})
        self.assertEqual(confirm(pr, data, approval), rc)
        for update in ({"merge_commit_sha": head}, {"state": "closed"}, {"mergeable": None},
                       {"head": dict(pr["head"], ref="other")}):
            with self.assertRaises(ValueError):
                confirm({**pr, **update}, data, approval)
        for update in ({"parents": [{"sha": head}]}, {"commit": {"tree": {"sha": base}}}):
            with self.assertRaises(ValueError):
                confirm(pr, {**data, **update}, approval)
        with self.assertRaises(ValueError):
            confirm(pr, data, approval.replace(head, tree))
        self.launcher.assert_not_called()

    def test_changed_launcher_or_stamp(self):
        self.launcher.return_value = b"different"
        with self.assertRaisesRegex(ValueError, "launcher"):
            self.run_check(approval.replace(rc, "1.0.0-rc.2"))
        self.launcher.assert_called_once_with("1.0.0-rc.2")
