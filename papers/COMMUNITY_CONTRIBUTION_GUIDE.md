# Community Contribution Guide

## Status (2026-12-20)
- For now, share issue reports, reproduction steps, suggestions or feedback.
- The [freeware license](WORKSPACE_LICENSE.txt) requires separate terms before code or documentation can enter the product. Keep these changes local for now. The submission workflow below describes technical review, not permission to merge.
- Default posture is local/private. Public sharing requires explicit opt-in, scrubbing, provenance, review, and signing.


## What You Can Prepare Locally
- Public-safe bug reports, benchmark tasks, eval prompts, and reproduction notes.
- Public-safe docs, setup improvements, tools, skills, and runtime wrappers.
- Public-safe backend extension manifests for hardware/backend work, including sanitized probes, public policy handles, compiled artifact hashes, and receipts.
- Public model-pack metadata, manifests, or pack recipes when upstream terms allow them.
- Public adapters or capability packs only when their source data, model lineage, and evaluation receipts are cleared.
- **Opt-in growth/wisdom shards** as distilled summaries only, never raw private logs.

## What You Should Not Include
- Credentials, signing material, or deployment authority files
- Raw chat logs, private files, personal data, or host-local paths
- Internal authoring state, private training data, caches, or local run artifacts
- Model weights or derived artifacts unless redistribution rights and source/provenance gates explicitly allow them

## Opt-In Growth/Wisdom Shards (Safe Format)
If you choose to share learning shards:
- **Only distilled summaries** (never raw logs)
- **No private data** (names, emails, tokens, addresses, file paths)
- **Opt-in only**; default behavior is local-only

## Community Build Flow (Opt-In, Across Shard Sets)
**Goal:** let the system grow with humanity while protecting privacy and integrity.

**Flow sheet**
```
Local interaction/learning
   → Distill (summaries only)
   → Scrub private data
   → Opt-in pack export
   → Key-holder review + benchmarks
   → Apply overlays (meaning tags)
   → Sign + publish to public stack
```

**Shareable contribution shapes after review:**
- Distilled public-safe text rows.
- Public benchmark/eval rows.
- Public-safe model cards and manifests.
- Public-safe adapter metadata and evaluation receipts.
- Public-safe tool/skill packages.
- Public-safe backend extension manifests that import into review storage only until signed and promoted.

Do not submit a deployment's raw memory, local indexes, private links, caches, credentials, or internal run receipts as public content.

**Key-holder responsibilities:**
- Verify opt-in consent.
- Run redaction + safety scans.
- Benchmark against the current public-GA gate for the relevant contribution type.
- Apply overlays (charm/axis) and rebuild constellations.
- Sign and publish to the public registry.

## Community Pack Checklist (Quick Review)
- Distilled summaries only (no raw logs).
- Scrubbed for private data (names, emails, tokens, file paths).
- Contains only the declared contribution source and proof artifacts.
- Includes a short model card + benchmark notes.
- Pack manifest lists only allowed files.

## Submission Flow
1. Keep the work local/private until the user explicitly chooses to export.
2. Select the individual contribution type: tool, skill, plugin, model support, model pack, model optimization,
   adapter, hardware/backend support, documentation, benchmark prompt, bug report, or distilled public learning.
3. Name the exact artifact or public ID inside every selected category.
4. When the item appears in the bounded share inventory, select it and inspect the exact public-relative file names,
   sizes, SHA-256 values, and manifest hash. Inventory selection binds those identities into the local review packet;
   it does not attach, copy, upload, or publish the files.
5. Confirm the live included list and the complete excluded/kept-local list. Category selection never exports the whole
   deployment and never attaches files automatically.
6. To enter local council review, explicitly consent to copying the exact previewed
   files or selected catalog records. Manual text-only packets require no file-copy
   consent. The system freezes and rechecks these bytes in local quarantine; it
   neither uploads them nor gathers dependencies, weights, or unrelated files.
7. Fill out `COMMUNITY_SUBMISSION_TEMPLATE.md` with provenance, license notes, intended use, and test results.
8. Only under separate contribution terms, use the governed anonymous/alias community bundle, an optional Git pull request, or a signed
   source bundle. The review packet must bind the exact source-tree SHA256, reproducible build recipe, compiled artifact
   SHA256, and receipts; none of these transports grants trust by itself.
9. Maintainers/keyholders review, benchmark, scan, and sign approved packs before they become public source truth.

Backend source for hardware the maintainers do not own may be accepted only as experimental and disabled by default
after source review, reproducible build, ABI conformance, and sandbox checks. Contributor receipts are evidence, not
independent verification. Trusted opt-in requires two distinct hardware reproductions, including a maintainer machine,
approved partner lab, or separately obtained device. Default routing remains blocked until quality, fallback,
performance, rollback, and signed-release gates pass.

GitHub is not required for anonymous sharing. After approval, the maintainer release service can apply the exact
hash-bound source bundle to the public repository under a neutral community identity while retaining anonymous or
optional-alias attribution from the packet.

Anonymous here describes public attribution, not an unimplemented network-anonymity promise. The current product keeps
the packet local. A future receiver may retain only the bounded transport-security metadata disclosed by its privacy
policy, must keep it out of public provenance, and must not require a GitHub account.

Local operator login names remain in private custody records, not staged public
attestations. Inspect source and prose for identifying content before sharing.
The static scanner can reject known private material; it cannot prove anonymity,
license rights, or that contributed code is safe. Files are not executed by intake.

## Contributor Identity & Credit
- **Anonymous by default:** submissions do not require a public username or real identity.
- **Optional handle:** contributors may include a pseudonymous handle for attribution.
- **Invite-only trust tier:** high-signal contributors can be privately invited into limited, scoped roles (review + sign), without full core access.
  - Invite-tier reviewers only approve submissions already cleared by automated checks + council of minds/partners.
  - High-risk or ambiguous submissions still require verified keyholder approval.

## Review Criteria
- Valid MLF metadata (GGUF only accepted for conversion).
- Consistent shard IDs and tensor shapes.
- Clean license and provenance.
- Benchmark sanity check.

## Releases
Approved packs are signed and added to the public pack registry.
Premium metadata packs are released under commercial terms.

## Maintainer-Only Steps (Key Holders)
- Apply meaning-tag overlays (charm/axis) after review.
- Rebuild constellation registry + exports.
- Sign and publish the pack to the public registry.

## Current Public Standard
All public contributions should remain compatible with the current public stack boundary:
- Local/private by default.
- Opt-in export only.
- No private data, credentials, local traces, caches, or host-local paths.
- Provenance and upstream license terms preserved.
- Validation receipts included where applicable.
- Backend extension packets are review-only by default and must not enable live runtime execution by themselves.
- Maintainer/keyholder review before public promotion.
