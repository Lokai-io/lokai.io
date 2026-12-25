# Aether Stream White Paper (Public)

**20 December 2026 reading note.** The newer execution study measures one model on two devices. It separates a component check from an installed application and gives the costs and limitations of each.
See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md). The sections below retain their original scope.

## Status (2026-10-28)
- Public release-candidate evidence summary.
- This reviewed public derivative is the publication source.
- Claims below describe qualified boundaries only. Planned capabilities are labeled explicitly.

**Release status (2026-12-13):** Not generally available. Earlier qualified
rehearsals do not approve a new build. The exact release candidate still needs
integrated runtime validation, an anonymous real-pack install and governed
product run, and enforcing release authority.

## Abstract
Current empirical limitations and comparison scope are tracked in
[`ASR_EVIDENCE_STATUS.md`](ASR_EVIDENCE_STATUS.md). Architecture descriptions
below are not a claim that every comparison or deployment shape is qualified.

Aether Stream is a local-first compute foundation that routes only the data, model components, capabilities, and hardware resources required for current work. Lokai combines that stream with deterministic selection, native execution, adaptive completion, and auditable receipts. The objective is not merely lower memory use. It is useful, governed work on hardware ranging from phones and older PCs to multi-GPU systems without requiring a permanent cloud dependency.

## Identity
Founder: Mohammad Teimoortagh Jr.

Lokai is a local intelligence partner designed to serve truth, clarity, protection, empowerment, and constructive action.

## System Shape
- **Phase A selection** maps intent to grounding, capabilities, model/runtime policy, hardware placement, and authority.
- **Phase B execution** runs the admitted model path through native modular runtimes and emits bounded truth artifacts.
- **Action sessions** preserve project state, evidence, tool results, and completion authority across useful work.
- **Warden control** adapts continuation, repair, escalation, and completion instead of treating a small fixed token cap as mission completion.
- **Local growth** can produce workspace shards, skills, adapters, and experience artifacts that remain private unless their owner explicitly shares them.

## Current Evidence
The October 2026 release-candidate lane proves more than the earlier routing-only design:

- Clean Windows and Linux candidates package compiled Phase A selection, Rust HNSW/mmap indexing, and the modular Phase B spine as one verified runtime.
- Qualified modular lanes execute without Torch, Transformers, or the compatibility monolith in the hot path.
- Linux Qwen3.6 Q4 product rehearsals completed grounded cold and warm action turns through an isolated worker, persistent native session, adaptive Warden continuation, and clean shutdown.
- Bonsai Q1 has qualified modular CPU execution on Windows and Android-class hardware. On the exact qualified Intel NUC, the CPU-owned runtime can select a machine-bound Vulkan companion for projection, linear-attention, and FFN work; the packaged semantic proof preserved the approved output with zero hidden fallback and reduced wall time by 3.046x versus its CPU control. This is receipt-bound hardware evidence, not a universal Vulkan claim.
- Public Phase A packaging includes capability and grounding indexes bound to exact runtime and source receipts.
- Rich traces use compact binary sidecars with small JSON manifests so auditability does not require large synchronous JSON payloads in the model hot path.
- Browser rehearsals prove first-run setup, honest model readiness, LAN worker packaging, local project binding, governed action sessions, plugins, appearance controls, cohort surfaces, and local-only community review without silent external submission.

These are platform- and model-qualified results, not a claim that every model, backend, or device automatically receives the same performance.

## Model And Modality Truth
- Bonsai 27B Q1, Qwen3.6 27B Q4, and Qwen3.8 27B Q4 have anonymous Hugging Face packs registered for public installation through the Lokai product runtime.
- Qwen3.8 27B Q4 completed a clean isolated Linux install and natural-use inference through the modular spine; its exact runtime binding remains canary-qualified rather than production-admitted.
- Qwen3.8 Q4 has qualified runtime evidence, but its public pack is still pending.
- The retained Qwen BF16 assets include vision-related tensors, but native image/video processors and executors are not yet qualified. Current public claims are text-only.
- MTP remains an optional, separately gated accelerator rather than a baseline speed or quality claim.

## Evaluation Contract
Success is measured by:

- time to first useful action and sustained useful work, not tokens per second alone;
- exact or explicitly bounded numerical and semantic gates appropriate to the optimization;
- model capability, tool use, completion behavior, and recovery from failed hypotheses;
- first-turn, warm-turn, prefill, decode, and shutdown latency as separate lifecycle measurements;
- peak device and host memory, storage traffic, tensor touches, and hardware utilization;
- absence of hidden fallback, monolith ownership, stale runtime identity, and unreceipted external effects;
- reproducible package, model, source, and runtime hashes.

## Roadmap, Not Current Product Claims
The following remain active development directions:

- a general ASR daemon that composes arbitrary software and operating-system resources;
- a sharded Aether Stream operating system;
- fully qualified Qwen vision/video execution;
- promoted Adreno and additional discrete-Vulkan whole-model paths beyond the exact qualified NUC lane;
- public-GA model distribution and a verified peer-to-peer content fabric;
- broad extraction of legacy model lanes that still depend on the compatibility monolith.

## Scope
This paper describes the released architecture, observable contracts, and
qualified evidence. Public extension contracts, model-pack schemas, execution
plans, receipts, and qualification workbenches provide the interfaces needed to
build and verify extensions.

## Conclusion
Aether Stream has moved from a routing concept to a working modular product architecture. The remaining launch boundary is not whether the design can execute useful local work; it is completing public model distribution, final security authority, modality coverage, and repeatable first-install proof without overstating unfinished lanes.
