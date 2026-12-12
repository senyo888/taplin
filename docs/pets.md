# Pet compatibility contract

**Proposed v2 import scope.** The format here is deliberately narrow. It describes a first compatibility target, not every Codex, ChatGPT or community pet.

## Input

The user deliberately selects two local files together. Preview from memory before offering any future persistence. Nothing is synchronised with a desktop installation. Keep a simple, bundled, rights-cleared fallback available.

| File | Initial contract |
| --- | --- |
| `pet.json` | UTF-8 object with a nonempty bounded display name, `spriteVersionNumber: 2` and `spritesheetPath: "spritesheet.webp"`. Use an internal key for storage. Ignore descriptions as instructions. |
| `spritesheet.webp` | Single transparent static WebP atlas. Require decoded 1536 × 2288 pixels, eight columns and eleven rows, with 192 × 208 cells. |

Evaluate 64 KiB for metadata and 12 MiB for the image as local starting bounds. These are engineering proposals. Bound file and decoded sizes before expensive processing. Reject mismatched names, duplicate keys or files, invalid encodings, remote paths, archives, animated containers, non-WebP data and unsupported versions. Decode from a local blob and verify dimensions again. Do not interpolate metadata as HTML, CSS or file paths. Pairing by name and dimensions cannot authenticate the artwork.

## Rendering and recovery

Preserve original bytes. Select one sprite cell at a time. Begin with the six idle frames in row zero. Avoid treating the neutral pose or unused cells as loop frames. Two final rows allow directional looks in the target layout. Verify every additional row and timing against the actual package before enabling it. Use a static pose for reduced motion. Suspend playback when hidden. Release decoded images, URLs and timers on replacement, teardown or rejection. An older asynchronous result cannot overwrite a more recent selection.

Validate a replacement fully before switching. Retain the previous working pet on failure. Provide a safe reset without deleting unrelated settings. Test malformed data, oversized headers, rapid substitution, a valid but visually unusable atlas, reload and quota denial.

## Provenance

The [community package reference](https://github.com/senyo888/codex-pets/blob/main/pets/bella/README.md) illustrates the geometry. Record the exact source revision, creator, rights, required attribution, consent and checksum for every bundled image, fixture, GIF or screenshot. A user-supplied pet stays with that user. Compatibility never grants redistribution rights. Keep developer fixtures synthetic or independently cleared.
