# Contributing to Floaty

The project is in private development. Please agree the scope with the maintainer before contributing. A public contribution and licensing policy remains open.

## Work locally

1. Read the [handoff](docs/handoff.md) and [source map](docs/README.md). Check the working tree and start from the agreed base.
2. Use one focused branch and keep the diff reviewable. Include failure cases and documentation with the behaviour they describe. Use synthetic fixtures with known rights.
3. Run `python3 -I -B scripts/check.py` with Python 3.11+ and Git. It reads the index. For pending changes, first review and stage only the intended paths when staging is in scope. Run `git diff --check` and `git diff --cached --check` separately.
4. Follow [the test matrix](docs/validation.md) for the affected feature. No Node toolchain or runtime test suite has been adopted yet.
5. Include evidence, known gaps and reversal steps in the [PR template](.github/pull_request_template.md). Keep raw traces and personal dashboards local.

When fixing a regression, exercise a failing example first. Keep generated files out of source reviews unless the package contract requires them. Describe browser and Home Assistant versions for UI changes. Never post sensitive evidence in an issue. Read [the reporting guidance](SECURITY.md).
