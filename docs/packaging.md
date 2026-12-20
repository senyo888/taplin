# 5.2e · How should Taplin deliver pets?

**Offline comparison, 16 December 2026.** The four candidates use the same artwork and launcher sources. No installer, host, release or product behaviour changed. The [custom Marketplace plan](distribution.md#custom-repository-candidate) remains in effect pending a distribution decision.

The figures below use the earlier 20-image catalogue. The current kit has 18 images. Rebuild it before making size comparisons.

## Recommendation for review

Install the complete catalogue on Home Assistant once, as separate files beside a small module, **if the custom Dashboard installer supports it**. In first-time setup, offer **Adopt a pet** with three small portraits. Tapping **Adopt Ember** should load and check Ember, then save the choice through the existing adoption flow. Keep the picker available until that succeeds. Show a retry for a failed selection and preserve the previous choice. A new device should be able to display its configured pet without a three-pet setup step. Availability of artwork does not synchronise individual preferences.

The [separate first-choice experiment](../tests/packaging/adopt.cjs) produced three cropped, resized previews totalling 18,982 bytes. The complete standalone HTML mock-up was 31,154 bytes with inline previews and branding. In the browser test, one action for each pet loaded the corresponding sheet and mounted the real launcher and paw on an already permitted synthetic view. All 18 choices passed across two engines and three sizes, including 320 × 568. The harness simulates defaults in a disposable browser. The standalone preview changes only its caption. Neither saves an adoption. The measurements below exclude that extra screen.

**Download all three pets** is a viable optional convenience for someone who wants local copies in one browser. It requires the same host artwork as the recommended route, adds storage and recovery work, and ties first use to the availability of every resident. One download in a browser cannot provision other devices. A hosted asset request can reveal the chosen filename in local access logs even though it carries no credentials or referrer. Keep the current local-only artwork boundary.

## Browser costs

MB uses 1,000,000 bytes. Transfers count actual gzip-compressed JavaScript response bodies and original image bytes. A dashboard without a pet still imports the globally registered module. Bubble is the largest regular pet.

| Candidate | Raw JS | Fresh dashboard without a pet | First Bubble visit | First Bubble in Chromium / WebKit | Repeat in Chromium / WebKit |
| --- | ---: | ---: | ---: | ---: | ---: |
| All 20 images embedded | 40.509 MB | 30.112 MB | 30.112 MB | 221 / 214 ms | 105 / 97 ms |
| Three residents embedded, visitors separate | 7.402 MB | 5.190 MB | 5.190 MB | 87 / 107 ms | 71 / 75 ms |
| One button saves all three locally | 0.457 MB | 0.134 MB | 5.348 MB | 179 / 291 ms | 71 / 77 ms |
| Separate files, load the selected pet | 0.446 MB | 0.129 MB | 2.595 MB | 70 / 89 ms | 71 / 74 ms |

The separate files saved **91.4%** on the first Bubble visit and **99.6%** without a pet versus embedding everything. The same module plus just Sprout or Ember totals 1.451 or 1.553 MB respectively, calculated from verified file sizes. The one-button time excludes the wait for a tap and includes sequential download, verification, decoding and a single storage transaction for three pets. Even when the network is fast, doing that work up front has a cost.

- Cold views without a pet took 158 / 138 ms with everything embedded, 37 / 33 ms with three embedded, 20 / 15 ms with one button and 21 / 14 ms with separate files. These are shell timings, measured separately from pet readiness.
- All four reloaded with zero additional module or image bytes under the test cache policy. Simulated return took about one frame in all cases and requested no further bytes. A force-quit, process eviction and long suspension remain physical tests.
- Opening the visiting friend gallery fetched eight PNGs totalling 754,755 bytes for the three split designs. Previewing Bella fetched her 2,579,582-byte animation only. The full bundle had already transferred both. Median click to invitation was 77–78 ms in Chromium and 60–63 ms in WebKit. No external pet source was contacted.
- Chromium's median JavaScript heap after garbage collection with Bubble visible was 40.7, 9.1, 2.6 and 2.5 MiB in table order. Without a pet it was 40.1, 8.6, 1.9 and 1.9 MiB. These are whole fixture heap snapshots. Decoded graphics, peak process memory, browser disk usage and iOS memory pressure are unmeasured.

## Where ZIP helps

ZIP is an installer choice. Once extracted, browser costs depend on which files a dashboard requests. The [package experiment](../tests/packaging/build.py) built deterministic ZIPs in memory with DEFLATE level 6 and compared every member with its input. Each installer below includes the same 12 original WebP sheets and eight PNGs, embedded or separate, plus module and notices. Repository metadata, previews of the software itself and trial paperwork are excluded.

| Complete runtime | Files | Raw bytes | ZIP bytes |
| --- | ---: | ---: | ---: |
| Full embedded | 1 | 40,508,876 | 30,283,321 |
| Three embedded | 18 | 32,219,802 | 30,040,642 |
| Download button | 21 | 30,487,968 | 29,987,533 |
| Separate files | 21 | 30,476,464 | 29,982,097 |

Artwork alone went from 30,030,805 to 29,853,626 bytes, a **0.59%** saving. The three residents alone saved 3.45%. The visitor files grew by 2,927 bytes. A ZIP of the full module mainly compresses the text encoding. It still expands into 40.51 MB of JavaScript.

A ZIP does not authenticate the package. Verify the trusted release digest, exact member names, counts, sizes and hashes, then check that installation, updates and rollback preserve a matched set. Keep untrusted archive handling out of the dashboard. No user ZIP import or extraction code was added. Browser checks can detect damaged artwork but cannot authenticate a replaced module.

**Compatibility gate.** This comparison used a single JavaScript file as its compatibility baseline. The [current distribution contract](distribution.md#one-marketplace-plugin) targets a managed ZIP on Marketplace. All three other variants require the installer to deliver additional same-origin files. Prove custom repository discovery, path layout, file types, cache invalidation, retention of floating rules, clean removal and rollback on supported clients. If a single file is mandatory, the full candidate remains the only tested self-contained option here. A three-pet-only build with an optional visitor pack would need a separate product decision and a supported delivery path. Do not silently drop visiting friends or contact a public site.

## Evidence and limits

The [comparison](../tests/packaging/compare.cjs) ran eight rounds per engine, viewport and variant, rotating and reversing the order. Each of the 128 samples used fresh browser contexts for the unconfigured and enabled routes and repeated each navigation within its own context. The medians pool 16 observations per engine and variant. The synthetic view used one permitted account, reduced motion and an ordinary date outside the special guest period. The synthetic setup screen assumes eligibility before host creation. This trial cannot establish real permissions or discovery.

The non-forwarding loopback fixture served immutable files for one day, with no service worker, an exact response map and origin checks. Measurements exclude headers and fixture HTML. The browser clock ran normally. Launch requires nontransparent canvas pixels, visible pet and paw controls that receive centre hits, then one frame. Resume checks the same conditions as soon as they hold after a synthetic visibility event. Compare like metrics across builds. A loopback benchmark cannot predict mobile network latency, native app behaviour or physical frame rates. Desktop Chromium 159.0.8154.6 and WebKit 27.2 used 390 × 844 and 1180 × 820 viewports, Node 22.23.3 and Python 3.14.5.

The [failure suite](../tests/packaging/check.cjs) exercised both engines. It covered duplicate taps, a missing second image, a corrupted third image, interrupted download, quota abort, storage timeout, late completion, visit-only fallback, damaged cached bytes, retry with and without Web Crypto, a second empty browser profile and restoration of an Ember choice. It also checked the built-in fallback on missing default artwork, recovery, a failed visitor preview without replacing Bubble and a saved friend's return. No Assist run was sent. The [button prototype](../tests/packaging/setup.js) stores only the three verified resident sheets in a disposable origin-wide record. It does not make the entire app available offline.

### Repeat locally

Use the [development prerequisites](development.md#test-offline), the verified base build and all 18 pinned files already present in `dist/`. Use a private temporary log. Run timing separately from other browser work.

```sh
python3 -IB scripts/check_package.py
log=$(mktemp)
node tests/packaging/compare.cjs > "$log" && python3 -IB tests/packaging/summary.py < "$log"
node tests/packaging/check.cjs
node tests/packaging/adopt.cjs
```

The default is eight rounds. Set `TAPLIN_ROUNDS=1` for a smoke check only. Add `--screens` to the last two commands for private synthetic previews in ignored evidence. The [summary](../tests/packaging/summary.py) checks the declared round count and per-sample run ID before computing medians. Regenerate older logs that lack these fields. Current preview timing ends on the first browser frame with the invite control visible and enabled. The original preview measurements included a round trip to the test runner. This run used prefixes `dc1186d78f54`, `c71c60ec5516`, `58613333f49c` and `358cf357a210` in table order. The builder leaves installable output untouched. Closing the test contexts discards their state.
