# Global Impact White Paper (Public)

**20 December 2026 reading note.** The newer study covers two specific older cards. It is not a survey of affordability, access or support for an entire device family.
See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md). The sections below retain their original scope.

## Status (2026-10-16)
- Public release-candidate evidence summary.
- Product availability and model publication remain explicitly gated below.

**Release status (2026-12-13):** The public stack is not generally available.
Publicly listed model packs are distribution assets, not proof that a clean
installation can load them and complete governed work on the current build.

## Executive Summary
The current scope and limits of ASR evidence are recorded in
[`ASR_EVIDENCE_STATUS.md`](ASR_EVIDENCE_STATUS.md). Intended benefits below are
not universal performance or deployment guarantees.

Lokai and Aether Stream aim to make useful intelligence locally available on hardware people already own. The system combines storage-backed grounding, modular native execution, governed tools, persistent project memory, and optional multi-device workers. The intended benefit is not only private chat. It is practical agency: help managing work, learning, projects, media, software, community operations, and local infrastructure without requiring every action or file to pass through a centralized service.

## Why Local Capability Matters
- **Access:** useful models can run on phones, older PCs, workstations, and shared local servers.
- **Privacy:** personal and organizational context can remain under the owner's control.
- **Cost:** owned hardware can continue providing value without per-token dependence.
- **Resilience:** local work can continue when external services or internet access are unavailable.
- **Longevity:** adaptive streaming and hardware-aware placement can preserve the usefulness of older hardware.
- **Choice:** the same system can operate as one private assistant, a household fabric, or a governed multi-user deployment.

## Evidence Of Portability
Current modular proofs cover Windows, Linux, and Android/Termux packages; CPU, CUDA, and bounded Vulkan components; an RTX 3090 server; an Intel NUC; an older mixed-GPU tower; and mobile ARM64 devices. Qualified lanes use content-addressed native modules and explicit hardware admission. Negative results are retained, including earlier NUC Vulkan shapes that were slower than CPU. A later complete Bonsai CPU/Vulkan lane passed exact semantic and no-fallback gates on that NUC and reduced packaged wall time by 3.046x; that promotion remains bound to the exact hardware receipt.

Qualified modular lanes execute through the native Phase B spine without Torch, Transformers, or compatibility-monolith ownership in their hot path. That statement is deliberately lane-scoped: historical model support that has not yet been extracted remains available only through compatibility paths and is not represented as launch-grade modular support.

Portability does not mean every backend is equally optimized. It means unsupported combinations are visible, qualified combinations are reproducible, and new hardware support can be added through stable public contracts while release promotion remains independently verified.

## Practical Use
The release-candidate product includes surfaces for:

- grounded partner sessions and sustained project work;
- local project indexing and living memory;
- governed skills, tools, plugins, and provider actions;
- local model installation and honest readiness reporting;
- LAN worker enrollment and bounded compute sharing;
- cohort and workflow customization;
- local media and file access patterns;
- opt-in community contribution and ordered verification;
- adapter and skill growth that remains private by default.

## Governance
Human control remains essential for consequential external actions, public promotion, authority changes, and sensitive deployments. Governance is designed to distinguish those boundaries from ordinary authorized work. It should prevent hidden or unauthorized effects without forcing a user to babysit every safe step of a mission.

Public users receive the full released capability set for supported platforms. Commercial and partner licensing covers commercial rights, white-label deployment, private integration, custom packs, validation, support, and service scope rather than a secretly stronger product tier.

## Current Launch Boundary
The clean public candidate is technically packageable and passes boundary scans. Immutable anonymous Hugging Face sources are registered for the launch Bonsai and Qwen Q4 packs, while the source/runtime release, clean first-install rehearsal, and final product activation remain explicit launch gates. Qwen vision/video execution is also not broadly qualified. These are explicit boundaries, not hidden failures or promises presented as finished features.

## Evaluation
Impact claims must be supported by:

- useful mission completion on representative hardware;
- first-run and repeat-use reliability;
- quality and capability gates, not coherence alone;
- measured wall time, resource use, and energy where available;
- privacy, authority, provenance, and rollback evidence;
- clear separation of qualified, candidate, planned, and rejected paths.

## Verification Surface
The public interfaces and evidence are designed to support practical use,
extension, independent verification, and deployment-specific governance.

## Closing Statement
The project has crossed from architecture research into an integrated local product candidate. Its public value will depend on making installation, model access, and daily work boring and reliable while retaining the adaptability that makes local intelligence useful.
