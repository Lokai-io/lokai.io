# Tensor-Level Evidence And Sparse Execution

Public architecture note | 25 December 2026

Lokai preserves tensor identities in its MLF model representation. Execution
backends can group and fuse operations without discarding those identities.
This creates a basis for measuring which tensors were used, managing their
placement, and evaluating policies that propose doing less computation.

## Different Kinds Of Selection

| Mechanism | What It Changes | What It Does Not Establish |
| --- | --- | --- |
| A model's native MoE router | Which experts its architecture selects. | Additional learned tensor-level sparsity. |
| Residency, prefetch and streaming | Where weights are kept and when bytes move. | That any required model computation was skipped. |
| Tensor-level tracing | Evidence about operations and tensor use in the traced lane. | A quality improvement or a sparse speedup by itself. |
| TSE / Phase C | An experimental policy can propose less computation using tensor-level evidence. | A qualified sparse path for every model, backend or task. |

The Universal Stream Engine (USE) is the shared execution machinery. The
Aether Stream Router (ASR) composes and governs work. The Tensor Shard Engine
(TSE) names the experimental additional-sparsity path. These are parts of one
system, not separate applications to assemble.

## What Makes A Useful Experiment

Start with an identified model representation, hardware, execution path and
working baseline. Compare the candidate on the same useful tasks, including
follow-ups and retained context. Report completed work, errors, sustained speed,
memory, movement of weights and any fallback. A faster repetitive answer is
not a successful optimization.

Exact numerical comparisons are useful diagnostics. They are not the only
evaluation for a deliberately approximate sparse method: its useful output and
failure behavior must also be evaluated. A controller or repair mechanism
does not turn an unmeasured quality regression into a validated result.

Predictors need representative traces. Repeated optimization prompts are not
evidence of coverage across all experts or workloads. Training an expert
prefetch predictor and training a policy to omit computation are different
experiments and should have separate results.

## Publication Scope

This note makes no new throughput, accuracy or energy claim and does not enable
an experimental runtime by default. The longer historical tensor-shard working
papers remain separate from this public description. Private map-making
implementation, deployment keys and private trace payloads are not included.

See the [system glossary](SYSTEM_GLOSSARY.md),
[execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md),
[benchmark protocol](BENCHMARK_SPEC_SPEED_COHERENCE_PUBLIC.md), and
[ASR evidence assessment](ASR_EVIDENCE_STATUS.md).
