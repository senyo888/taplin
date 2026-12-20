"""Optional loopback transfer check with an already installed Core static handler."""
import asyncio
import gzip
from hashlib import sha256
from http.client import HTTPConnection
from importlib.metadata import version
from pathlib import Path
import runpy
import sys
from tempfile import TemporaryDirectory
import time
import zlib


def local_only(event, args):
    if event in {"socket.bind", "socket.connect", "socket.sendto", "socket.getaddrinfo"}:
        address = args[0] if event == "socket.getaddrinfo" else args[-1]
        host = address[0] if isinstance(address, tuple) else address
        if host != "127.0.0.1":
            raise PermissionError("Loopback only")


def verify(port, pins):
    # Delay consumption of large bodies to put pressure on the server's send queue.
    sheet = max((f for f in pins if f.endswith(".webp")), key=lambda f: pins[f][0])
    requests = list(pins) + [sheet] * 12 + ["embedded.js"] * 3
    failures = []
    client = HTTPConnection("127.0.0.1", port, timeout=10)
    try:
        for i, filename in enumerate(requests):
            client.request("GET", "/local/" + filename, headers={"Accept-Encoding": "gzip"})
            if filename.endswith(".webp") or filename == "embedded.js":
                time.sleep(0.065)
            response = client.getresponse()
            data = response.read()
            size, expected = pins[filename]
            encoding = "gzip" if filename == "embedded.js" else None
            if response.status != 200 or response.getheader("Content-Encoding") != encoding:
                raise RuntimeError(f"Unexpected HTTP response for {filename}")
            try:
                if encoding:
                    data = gzip.decompress(data)
                if len(data) != size or sha256(data).hexdigest() != expected:
                    failures.append((i, filename, "digest"))
            except (gzip.BadGzipFile, EOFError, zlib.error):
                failures.append((i, filename, "gzip"))
    finally:
        client.close()
    if failures:
        raise RuntimeError(f"{len(failures)}/{len(requests)} transfers failed, first {failures[0]}")
    print(f"Verified {len(requests)} HTTP responses")


async def serve(root, pins):
    from aiohttp import web
    from aiohttp.web_fileresponse import NOSENDFILE
    from homeassistant.components.http.static import CachingStaticResource

    print("Python", sys.version.split()[0], "Core", version("homeassistant"),
          "aiohttp", version("aiohttp"), "NOSENDFILE", NOSENDFILE, flush=True)
    app = web.Application()
    app.router.register_resource(CachingStaticResource("/local", root))
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    try:
        await web.TCPSite(runner, "127.0.0.1", 0).start()
        [(ip, port)] = runner.addresses
        if ip != "127.0.0.1":
            raise RuntimeError("Unexpected listener")
        await asyncio.to_thread(verify, port, pins)
    finally:
        await runner.cleanup()


if __name__ == "__main__":
    sys.addaudithook(local_only)
    rehearse = runpy.run_path(str(Path(__file__).with_name("marketplace.py")))["rehearse"]
    with TemporaryDirectory() as scratch:
        result = rehearse(Path(scratch), managed=True)["versions"]["B"]
        folder = Path(scratch) / "B"
        digests = {**result["assets"], "embedded.js": result["embedded"]}
        pins = {f: ((folder / f).stat().st_size, pin) for f, pin in digests.items()}
        (folder / "embedded.js.gz").write_bytes(gzip.compress((folder / "embedded.js").read_bytes()))
        asyncio.run(serve(folder, pins))
