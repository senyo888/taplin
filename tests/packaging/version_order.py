"""Exercise the installed Marketplace release selector using in-memory feeds only.

Optional. Use the isolated Core test runtime, without a Home Assistant instance.
All numbers below are illustrative. This never builds a release or selects a tag.
"""
import asyncio
from pathlib import Path
import runpy
from types import SimpleNamespace

from homeassistant.components.marketplace.repositories.base import Repository, is_newer_version, is_valid_ref


class Feed:
    display_installed_version = Repository.display_installed_version
    display_available_version = Repository.display_available_version
    display_version_or_commit = Repository.display_version_or_commit
    pending_update = Repository.pending_update

    def __init__(self, installed, beta, rows):
        self.rows = rows
        self.releases = SimpleNamespace()
        self.data = SimpleNamespace(installed=True, selected_tag=None,
                                    installed_version=installed, show_beta=beta)

    async def get_releases(self, *, prerelease, returnlimit):
        assert prerelease and returnlimit >= len(self.rows)
        return [SimpleNamespace(tag_name=label, prerelease=is_preview)
                for label, is_preview in self.rows if is_valid_ref(label)]


async def test():
    release = runpy.run_path(str(Path(__file__).resolve().parents[2] / "scripts/release.py"))
    versions = ['0.9.9', '1.0.0-beta.1', '1.0.0-beta.2', '1.0.0-beta.10',
                '1.0.0-rc.1', '1.0.0-rc.2', '1.0.0', '1.0.1']
    for old, new in zip(versions, versions[1:]):
        # Prereleases exercise ordering in a private rehearsal only.
        release['validate'](new, old, 'refs/heads/develop' if '-' in new else 'refs/tags/' + new)
        assert is_valid_ref(old) and is_valid_ref(new)
        assert is_newer_version(new, old) and not is_newer_version(old, new)
    stable = ('1.0.1', False)
    older = ('1.0.0', False)
    preview = ('1.1.0-beta.2', True)
    beta10 = ('1.0.0-beta.10', True)
    rc = ('1.0.0-rc.1', True)
    prior = ('0.9.9', False)
    cases = [
        ('1.0.0-beta.2', True, [beta10, prior], beta10[0], True),
        (beta10[0], True, [rc, beta10, prior], rc[0], True),
        (prior[0], False, [rc, beta10, prior], prior[0], False),
        (rc[0], True, [older, rc, beta10, prior], older[0], True),
        (rc[0], False, [older, rc, prior], older[0], True),
        (older[0], True, [rc, beta10, prior], rc[0], False),
        (rc[0], True, [rc, beta10, prior], rc[0], False),
        ('1.0.0', False, [preview, stable, older], '1.0.1', True),
        ('1.0.1', False, [preview, stable, older], '1.0.1', False),
        ('1.0.1', True, [preview, stable, older], '1.1.0-beta.2', True),
        ('1.1.0-beta.2', False, [stable, older], '1.0.1', False),
        ('1.0.0', True, [stable, ('1.0.1-beta.1', True), older], '1.0.1', True),
        ('1.0.1', False, [older], '1.0.0', False),
    ]
    for installed, beta, rows, expected, update in cases:
        repo = Feed(installed, beta, rows)
        await Repository._async_update_releases(repo)
        assert repo.display_available_version == expected
        assert repo.pending_update is update
        assert repo.data.published_tags == [tag for tag, pre in rows if beta or not pre]
    print('PASS', len(cases), 'synthetic stable, prerelease, opt-in and downgrade cases')


if __name__ == '__main__':
    asyncio.run(test())
