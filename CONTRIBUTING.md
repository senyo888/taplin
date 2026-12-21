# Contributing to Taplin

Use [stable releases](https://github.com/senyo888/taplin/releases) for installation. To test changes, [build and run Taplin offline](docs/development.md#build-and-inspect).

Please agree the scope with the maintainer before contributing. Original software uses [MIT](LICENSE). [Pet artwork and profiles](THIRD_PARTY_NOTICES.md) have separate credits. Agree on rights before submitting other material.

## Work locally

1. Read the [handoff](docs/handoff.md) and [source map](docs/README.md). Check the working tree and start from the agreed base.
2. Work on the existing `senyo888-patch-1` for beta, keeping the diff focused. A beta may advance only as far as `develop`, where release candidates are prepared. RC1 is the earliest candidate eligible for `main`. Full releases come only from `main`. See [D05 and D83](docs/decisions.md). Confirm scope separately for promotion. Include failure cases and documentation with the behaviour they describe. Use synthetic fixtures with known rights.
3. Run `python3 -IB scripts/check_public.py` against the working files, including new non-ignored paths. Review [public materials](docs/publication.md) for visible data, licences and links. Run `python3 -I -B scripts/check.py` with Python 3.11+ and Git. It reads the index. For pending changes, first review and stage only the intended paths when staging is in scope. Run `git diff --check` and `git diff --cached --check` separately.
4. Follow [the test matrix](docs/validation.md) and [offline development instructions](docs/development.md) for the affected feature. Run `python3 -I -B scripts/check_package.py` after building. Verify working files separately when the index excludes the change.
5. Run `node --test tests/ci.test.mjs` for a quick check without browser downloads. Include evidence, skipped tests and reversal steps in the [PR template](.github/pull_request_template.md). Keep raw traces and personal dashboards local. Follow the [CI and review guidance](docs/publication.md#ci-and-independent-review) before involving an external service.

When fixing a regression, exercise a failing example first. Keep generated files out of source reviews unless the package contract requires them. Describe browser and Home Assistant versions for UI changes. Never post sensitive evidence in an issue. Read [the reporting guidance](SECURITY.md).
