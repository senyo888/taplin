"""Optional, offline package resolution using Home Assistant Core 2026.12.2."""
import asyncio
from functools import partial
from hashlib import sha256
from importlib.metadata import version
import json
import logging
from pathlib import Path
import runpy
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[2]
LABEL = "1.0.2"
JS, ZIP = "taplin.js", "taplin.zip"


def offline(event, args):
    if event in {"socket.connect", "socket.bind", "socket.getaddrinfo", "socket.sendto"}:
        raise PermissionError("No network for this fixture")


async def exercise(package, manifest, *, catalogue, broken=False, unavailable=False, zip_only=False):
    from homeassistant.components.marketplace.base import MarketplaceManager
    from homeassistant.components.marketplace.exceptions import CatalogContentUnresolvedError
    from homeassistant.components.marketplace.repositories.base import RepositoryManifest
    from homeassistant.components.marketplace.repositories.plugin import PluginRepository

    receipt = json.loads(package["release.json"])
    # GitHub lists the attachments alphabetically. The receipt is kept locally.
    offered = {name: package[name] for name in sorted(package) if name != "release.json"}
    for name in (ZIP, JS):
        assert offered[name + ".sha256"] == f"{sha256(offered[name]).hexdigest()}  {name}\n".encode()
    if zip_only:
        del offered[JS], offered[JS + ".sha256"]
    if broken:
        offered[ZIP] = b"invalid"
    calls = []

    async def metadata(*args, endpoint, **kwargs):
        assert endpoint == f"/repos/fixture/taplin/releases/tags/{LABEL}"
        if unavailable:
            return None
        return SimpleNamespace(data={"tag_name": LABEL, "assets": [
            {"name": name, "size": len(data)} for name, data in offered.items()]})

    async def download(remote_file, *, limit, **kwargs):
        path = str(remote_file)
        key = path.rsplit("/", 1)[-1]
        assert key in (ZIP, JS, ZIP + ".sha256", JS + ".sha256")
        assert path.endswith(f"fixture/taplin/releases/download/{LABEL}/{key}")
        content = offered.get(key)
        assert content is None or len(content) <= limit
        calls.append(key)
        return content

    with TemporaryDirectory() as scratch:
        root = Path(scratch).resolve()
        # Only supply the file executor and the two local data sources. Never
        # construct a configured instance, HTTP client or GitHub connection.
        manager = SimpleNamespace(
            hass=SimpleNamespace(async_add_executor_job=asyncio.to_thread),
            core=SimpleNamespace(config_path=str(root)), githubapi=SimpleNamespace(generic=None),
            async_github_api_method=metadata, async_download_file=download,
        )
        manager.async_save_file = partial(MarketplaceManager.async_save_file, manager)
        repo = PluginRepository(manager, "fixture/taplin")
        # Core normally translates exceptions via a running HA instance.
        # Capture the expected archive warning without formatting it here.
        warnings = []
        class Capture(logging.Handler):
            def emit(self, record):
                warnings.append(record)

        repo.logger = logging.Logger("fixture")
        repo.logger.addHandler(Capture(level=logging.WARNING))
        repo.repository_manifest = RepositoryManifest.from_dict(manifest)
        repo.data.id = "123"
        dest = root / "www/community/taplin"
        assert Path(repo.localpath).resolve() == dest
        if catalogue:
            try:
                install = await repo._async_resolve_catalog_content(LABEL, commit=False)
            except CatalogContentUnresolvedError:
                assert unavailable and calls == [JS] and not dest.exists()
                print("PASS catalogue release unresolved when the asset list is unavailable")
                return
            await install()
        else:
            repo.data.file_name = JS
            repo.content.path.remote = "release"
            repo.content.single = True
            await repo._async_download_files(await repo.release_contents(LABEL))

        assert not unavailable and not repo.validate.errors
        assert len(warnings) == int(broken)
        if broken:
            assert warnings[0].levelno == logging.WARNING and ZIP in warnings[0].args and JS in warnings[0].args
        expected = {JS: receipt["standalone"]["sha256"]} if broken else receipt["files"]
        files = {p.name: sha256(p.read_bytes()).hexdigest() for p in dest.iterdir() if p.suffix != ".gz"}
        module_requests = [key for key in calls if key in (ZIP, JS)]
        assert module_requests == ([JS, ZIP] if catalogue else [ZIP, JS] if broken else [ZIP])
        checksums = sorted(key for key in calls if key.endswith(".sha256"))
        assert checksums == ([JS + ".sha256", ZIP + ".sha256"] if broken else [])
        for key in checksums:
            expected[key] = sha256(package[key]).hexdigest()
        assert files == expected
        size = sum(len(offered.get(name, b"")) for name in calls)
        print("PASS", "catalogue" if catalogue else "custom", calls, size, "payload bytes,", len(files), "files")


async def main():
    if not __debug__ or version("homeassistant") != "2026.12.2":
        raise RuntimeError("Use Core 2026.12.2 with Python assertions enabled")
    sys.addaudithook(offline)
    package = runpy.run_path(str(ROOT / "scripts/release.py"))["bundle"](LABEL)
    manifest = json.loads((ROOT / "hacs.json").read_text())
    for catalogue in (False, True):
        await exercise(package, manifest, catalogue=catalogue)
        await exercise(package, manifest, catalogue=catalogue, broken=True)
    await exercise(package, manifest, catalogue=True, zip_only=True)
    await exercise(package, manifest, catalogue=True, unavailable=True)


if __name__ == "__main__":
    asyncio.run(main())
