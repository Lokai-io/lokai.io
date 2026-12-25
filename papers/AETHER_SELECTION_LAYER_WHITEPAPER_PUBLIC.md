# Aether Selection Layer White Paper (Public)

**20 December 2026 reading note.** A memory-budget decision improved one placement. It does not establish that a particular selection algorithm is superior to alternatives.
See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md). The sections below retain their original scope.

## Status (2026-10-16)
- Public release-candidate evidence summary.
- Public architecture and observable-contract summary.

## Abstract
See [`ASR_EVIDENCE_STATUS.md`](ASR_EVIDENCE_STATUS.md) for current empirical
boundaries, missing comparisons, and the distinction between implemented
contracts and demonstrated comparative advantage.

The Aether Selection Layer is Lokai's deterministic control plane. It turns a request into a bounded work unit: relevant grounding, available capabilities, model and adapter candidates, hardware placement, runtime policy, authority, completion criteria, and required receipts. Its purpose is to reduce uncertainty before expensive execution while preserving the model's ability to explore, repair, and continue until the requested outcome is complete.

## Public Contract
For each work unit, selection may produce:

- public-safe grounding references and a final grounded-prompt hash;
- capability, skill, tool, plugin, and provider candidates;
- model, backend, qtype, hardware, and memory-shape requirements;
- execution limits that are safety and resource bounds rather than arbitrary mission-completion caps;
- authority and side-effect requirements;
- a route identity that the compiled runtime independently validates;
- a receipt contract for execution, fallback, completion, and external effects.

Receiving a route does not grant a model credentials, external-effect authority, or access beyond the admitted work unit.

## Native Selection And Indexing
The qualified public package includes compiled Phase A and a content-addressed Rust HNSW/mmap index runtime. Public seed corpora, facts, domains, and capability records are pre-indexed for low-latency retrieval. Large corpora stay storage-backed; the mmap index and compact catalogs provide direct access without loading all grounding text into RAM.

Selection time must be reported separately from the larger work-unit envelope. Tokenization, prompt construction, capability discovery, process startup, and Phase B activation are not HNSW routing latency and must not be mislabeled as such.

## Hardware And Runtime Composition
Phase A can select among qualified runtime contracts using model identity, architecture, qtype, backend, available memory, hardware features, workload width, context shape, and deployment policy. Compiled admission then validates the exact module, model pack, source identity, and authority. Unsupported or unqualified combinations fail closed rather than silently entering a slow or untrusted path.

This contract is designed to scale from one CPU or phone to multi-device workers. It does not assume that static residency is always fastest. Retention, source admission, cache size, batch width, and placement are workload- and hardware-dependent decisions informed by measured tensor touches and lifecycle receipts.

## Current Evidence
- The clean Windows candidate includes 191 public-safe capability routes spanning skills, tools, plugins, providers, harnesses, and a runtime execution path.
- Public grounding indexes contain separate corpus, fact, and domain lanes and pass private-boundary scans.
- Qwen product rehearsals distinguish Phase A routing from native activation and inference wall, preventing fast selection from being blamed for unrelated lifecycle work.
- Public extension rehearsals prove that an outside module can author a bounded execution plan, cross a hash-first ABI, and produce evidence without acquiring promotion authority.
- Community submissions move through explicit opt-in and ordered review; internal first-party work uses first-party release gates rather than unnecessary community friction.

## Trust Boundary
Public interfaces expose what was selected, which public evidence supported it, which runtime contract was requested, and whether execution was admitted. Implementation-local state remains encapsulated behind the validated contract.

## Evaluation
The selection layer is evaluated on:

- relevant evidence retrieval and route agreement;
- low selection latency after index activation;
- exact identity and authority binding;
- hardware-compatible placement;
- absence of private-data leakage;
- useful outcome quality after grounding;
- deterministic rejection of stale, missing, or unqualified components.

## Conclusion
The selection layer is no longer a conceptual front end to a separate engine. It now participates in a sealed control-to-execution contract that public users can inspect, extend, and verify.
