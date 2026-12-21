# 5.2i · Installation and file delivery

**Private trial, 17 December 2026.** The split ZIP went on to the [Linux trial](installer-trial.md) and [1.0.0 release](release.md). The self-contained module was a comparison fixture. Installing the ZIP puts the artwork on Home Assistant. A browser opening a dashboard with Ember then needs just the launcher and Ember. No second download button or external pet service is needed.

The [5.2j Linux trial](installer-trial.md) follows up on native transfers, installer recovery, and migration from HACS.

## What a browser fetched

The comparison used disposable Core 2026.12.2, frontend 20261125.5, synthetic accounts and the Marketplace file and registration methods. A local fixture supplied the release assets. Both WebKit and Chromium gave these Taplin response body sizes with buffered file delivery. Headers, other dashboard traffic and the installer download are excluded.

| Visit | Split files | Self-contained module, gzip |
| --- | ---: | ---: |
| New browser, Ember | 1,905,586 B | 30,292,507 B |
| Immediate return | 0 B | 0 B |
| Upgrade with the same Ember artwork cached | 481,170 B | 30,292,507 B |

The first visit transferred 93.7% less data with split files. Extra pets and previews add separate requests. A browser can evict files at any time. These numbers do not predict device speed, memory use or long-term cache retention.

| Candidate | Bytes before HTTP compression | SHA-256 prefix |
| --- | ---: | --- |
| Split ZIP, 21 files | 29,991,874 | `48c578ccfeb9` |
| Launcher inside ZIP | 481,170 | `2c589c17618a` |
| Standalone JavaScript | 40,543,673 | `53b89f437bc3` |

Offering both assets totals 70,535,547 bytes. Marketplace selected the ZIP when both were available. Older clients may download both. The [installer comparison](marketplace.md) describes that distinction. Compare full digests from the same build before installing.

## Why the checksums differed

The [previous trial](settings-recovery.md#file-delivery) saw two bad WebP transfers with correct files on disk. A new trace reproduced the failure on macOS with Python 3.14.5 and aiohttp 3.14.5. The test sandbox denied native `sendfile`. Under backpressure, Python's fallback reused a mutable buffer while portions of it were still queued for transmission. The byte count could stay correct while the contents changed.

- In 96 reads of one large WebP from the earlier split build, 13 Core responses had incorrect hashes. All 13 showed changes to queued bytes. The other 83 did not. Twelve failures came from deliberately slow readers. Copying queued data in the test process and using buffered delivery each gave 96 matches out of 96.
- Generated data without Home Assistant or Taplin reproduced the failure in eight of eight slow reads. Both controls passed eight of eight. The original two requests had no queue trace, so their individual causes remain unconfirmed.
- The current static handler test passed all 37 responses with normal native delivery and all 37 with buffered delivery. With the sandbox forcing fallback, 19 of 37 failed. In that environment the split browser sequence passed, but both browsers failed to decode the current standalone gzip on a fresh load. A split installation can still suffer a bad transfer.

No host or Python settings need changing for these tests. The buffered runs are controls. A checksum or decoding failure on a target host still blocks acceptance there.

## Repair, upgrade and rollback

A malformed ZIP triggered the standalone fallback. A valid ZIP missing Ember installed with only 20 files. A returning browser could hide that defect with cached artwork. A fresh browser showed the fallback drawing and paw. Even after reinstalling all files, the earlier launcher reused a cached 404 with a 31-day freshness lifetime. Bypassing the cache for one read left the cached error intact.

The [split candidate](../src/managed/artwork.js) now makes one cache-replacing retry on a 404 or a fetch `TypeError` during an ordinary artwork read. The latter can mean an integrity rejection or another network error. The retry shares the original cancellation signal, 15-second deadline, same-origin check, credential exclusion and integrity pin. A persistent failure leaves the fallback available. Repairing the file brought Ember back on the next visit in both browsers without resetting any choice.

With an earlier compatible build installed, the test offered an invalid upgrade ZIP and simulated a failed fallback download. A second case failed the standalone JavaScript download directly. Core retained the earlier files and registration in both cases. Existing and fresh browsers still showed Ember and the paw. The fresh browser also verified the resident's assistant filter.

Both formats then passed the buffered upgrade, rejection of a damaged older ZIP, rollback, removal and reinstall checks. The saved rule, unrelated registration and dashboard survived. The resident's allowed assistant was checked again after reinstall. Roll back by restoring the verified matching files and registration together, then check the [saved configuration](settings-recovery.md) and access independently.

**Never replace different module bytes at the same versioned URL.** Switching a split installation to the standalone fallback under the same version left Chromium with the earlier split module in cache. A corrected package needs a fresh version. Check both an existing browser and a clean one. Verify every file on disk and over HTTP, including decompressed copies, before relying on a working pet.

## Repeat offline

Use the [prepared local artwork and installed tools](development.md#test-offline). The first two checks use synthetic versions. The browser test serves only a local fixture with the real HTTP cache enabled. It checks cold and warm loads, upgrade, rollback, a missing file, an integrity mismatch of unchanged length, repair and cancellation during either request.

```sh
python3 -IB tests/packaging/marketplace.py --managed
node tests/packaging/delivery.cjs
```

The optional [transfer test](../tests/packaging/static_delivery.py) needs a Python environment with Core and aiohttp already installed. It runs only Core's static handler on loopback in a temporary directory. Run both commands in that environment. The second setting applies to that command alone.

```sh
python3 -IB tests/packaging/static_delivery.py
AIOHTTP_NOSENDFILE=1 python3 -IB tests/packaging/static_delivery.py
```

For a full trial repeat the [disposable Core procedure](settings-recovery.md#repeat-on-an-isolated-host) with both formats, recording actual response hashes and cache hits. The local tests leave authenticated discovery, a complete older HACS install, representative Linux delivery and physical Companion behaviour open. The manual kit and current release contract are unchanged.
