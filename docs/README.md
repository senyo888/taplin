# Documentation and source map

Start with the [project handoff](handoff.md). Each subject has one home. Link to the owner when a summary belongs elsewhere.

| Question | Owning source |
| --- | --- |
| Who can decide and what work is allowed? | Current human instruction and [working agreements](../AGENTS.md) |
| Which decisions have been made? | [Decision record](decisions.md) |
| Who is this for, and how should it feel? | [Product and interaction](product.md) |
| How does the launcher reach Assist? | [Architecture and Assist contract](architecture.md) |
| How are pets imported and played? | [Pet contract](pets.md) |
| What stays private? | [Data boundaries](privacy.md) and [reporting policy](../SECURITY.md) |
| How do we prove behaviour? | [Validation and recovery](validation.md) |
| What can we distribute? | [Distribution and releases](distribution.md) and [package metadata](../hacs.json) |
| What work comes next? | [Roadmap](roadmap.md) and [first work order](handoff.md) |

## Precedence and evidence

A current instruction governs the authorised task. An explicit decision supersedes a conflicting proposal. The subject contract owns intended behaviour. Code at the identified revision determines implemented behaviour. A reproducible test or dated observation determines what was seen. A provider record establishes its own publication or catalogue state. Record discrepancies and resolve them at the owning source. Documentation or a passing mockup cannot establish an installation.

## Grow the documentation with the product

Keep this index and the root README as entry points. Create the following pages when their subject exists. Link them here and test their examples at that milestone.

| Milestone | Additional pages and purpose |
| --- | --- |
| First working build | `docs/development.md` for pinned toolchain, build, fixture runner and bundle verification. `docs/configuration.md` for the schema, defaults, editor, examples and errors. |
| First supported installation | `docs/installation.md` for manual, Marketplace and HACS paths tested, YAML resources and removal. `docs/usage.md` for tapping, typing, moving, accessible operation and device scope. |
| Device trials | `docs/compatibility.md` for tested versions and limitations. `docs/troubleshooting.md` for missing pets, stale resources, keyboards, unavailable Assist, duplicate overlays and recovery. |
| Public candidate | `docs/assets/` for consented, sanitised images with alt text. `THIRD_PARTY_NOTICES.md` for provenance. `LICENSE` for the chosen licence. `CHANGELOG.md` for user-visible changes and migrations. |
| First update | `docs/migration.md` for old/new configuration, storage changes, downgrade and loss warnings. `docs/releases/` for versioned public evidence summaries. |

Keep versioned user guidance in this repository. Derive any future website, translations or wiki from it. Keep work notes, device evidence, review transcripts and access instructions outside tracked documentation.
