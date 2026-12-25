# Model Execution Plan SDK

Status: public structural contract; device execution remains qualification-gated.

The Lokai model execution-plan contract lets a model or hardware contributor
describe a complete bounded execution island through a stable, reviewable
interface. It is the layer between one primitive call and a complete model
executor.

## What The Plan Declares

A `lokai.model_execution_plan.v1` plan binds:

- A stable plan, architecture, backend, model-config, tensor-map, and sealed
  execution-contract identity.
- Exact numeric storage contracts, including block values, block bytes, decode
  target, tail policy, and specification hash.
- Tensor buffers by stable semantic role, shape, stride, storage format,
  memory domain, device ordinal, access, owner, lifetime, and source identity.
- Execution nodes by primitive ID, semantic role, input/output buffer IDs,
  dependencies, scratch demand, and monotonic wait/signal epochs.
- Separate source, activation/output, state, and scratch budgets.
- A bounded maximum number of in-flight nodes.
- A host-issued device lease contract with named capabilities.

The matching dependency-free C ABI structures are:

- `LokaiExecutionPlanBufferV1`
- `LokaiExecutionPlanNodeV1`
- `LokaiBorrowedDeviceLeaseV1`
- `LokaiModelExecutionPlanV1`

They are defined in `native/lokai_runtime_abi` and
`native/lokai_runtime_abi/include/lokai_runtime_abi.h`.

## What The Plan Never Carries

The public plan cannot contain:

- Raw pointers or host/device addresses.
- CUDA streams or events.
- Vulkan queues or command buffers.
- Allocator handles.
- Local file paths or credentials.
- Host-internal selection state or deployment-private metadata.
- Authority to execute tools, expand autonomy, sign, share, or promote itself.

A device lease is an identity- and epoch-bound capability description. It is
not a raw device object. Unknown native code still belongs in a disposable
sandbox worker until separately signed, admitted, and qualified.

## Authoring And Validation

Generate the public two-linear CPU reference plan and its qualification:

```sh
python tools/model_execution_plan.py \
  --write-reference my_execution_plan.json \
  --out my_execution_plan_qualification.json
```

Generate a model-shaped, host-staged CUDA F32 projection plan:

```sh
python tools/model_execution_plan.py \
  --write-f32-linear cuda_projection_plan.json \
  --backend cuda --rows 4096 --columns 5120 \
  --out cuda_projection_qualification.json
```

The generated plan is shape-, backend-, tensor-map-, numeric-contract-, budget-,
and completion-epoch-bound. It requests a host-issued transfer/compute lease but
does not carry a CUDA stream, event, allocation, pointer, or authority to run.

Validate an authored plan fail-closed:

```sh
python tools/model_execution_plan.py \
  --validate my_execution_plan.json \
  --out my_execution_plan_qualification.json \
  --fail-on-error
```

The validator rejects, among other failures:

- Incorrect canonical plan hashes.
- Unknown or inconsistent numeric contracts.
- Invalid tensor shapes, strides, byte counts, access, or lifetimes.
- Missing buffers, missing writers, multiple writers, and source writes.
- Dependency cycles, missing dependencies, and epoch violations.
- Source, activation, state, or scratch budget overflow.
- Raw backend handles, local paths, and protected routing material.
- Trust, device qualification, or promotion claims made by the plan itself.

## Qualification Boundary

Passing structural validation produces
`structurally_qualified_candidate_untrusted`. It does not prove that a kernel is
correct, fast, safe, or admitted into Lokai.

A CPU or device implementation still needs:

1. Exact artifact hash and signature admission.
2. A host binding to the exact plan, model, tensor map, qtype,
   backend, and hardware identity.
3. Bounded buffer allocation and device-lease enforcement.
4. Exact output/top-k or task-appropriate parity.
5. Tensor-touch, fallback, source, transfer, synchronization, and completion
   receipts appropriate to its claimed assurance level.
6. Same-shape wall-time and resource-use qualification.
7. Warden, repair, stop, and cancellation integration when the route claims
   full Lokai execution.
8. Separate signing and promotion. A candidate cannot promote itself.

CUDA and Vulkan plans therefore remain review-only until the host device lease,
buffer binding, and completion-epoch implementation are qualified for the exact
model and hardware. The Bonsai Q1 NUC lane is one receipt-bound qualification;
it does not authorize other Vulkan devices or model families. This is deliberate:
the SDK exposes enough structure to develop model and hardware
support without handing unknown modules unrestricted ownership of the runtime.

The runtime host can now validate the generated single-projection ABI plan
against an exact host-issued lease before executing a hash-bound host-staged
CUDA primitive. That proves the public plan/lease/admission chain for one bounded
projection island. Device-buffer sharing, zero-copy synchronization, complete
model graphs, and default-route promotion remain separate qualifications.

## Extension Strategy

Contributors should build reusable modules rather than one engine per weight
checkpoint:

- Backend modules own hardware-specific execution.
- Numeric/quant modules own exact storage and decode contracts.
- Architecture-family modules own attention, FFN/MoE, state, output, and
  multimodal execution structure.
- Concrete model manifests bind a checkpoint, tokenizer, tensor map,
  capabilities, and trust evidence to those reusable modules.

This keeps Lokai model- and quant-agnostic without pretending every model
automatically inherits an optimization it has not qualified.

The current public numeric reference closure demonstrates the first part of
that separation directly:

- `native/lokai_quant_*` crates own individual packed numeric contracts.
- `native/lokai_quant_q1` exposes the architecture-neutral binary Q1/G128 CPU
  primitive, including separately gated x86 SIMD and AArch64 NEON candidates.
- `native/lokai_quant_dispatch` selects an exact implementation from a bounded
  `PackedMatrix` descriptor and rejects unsupported or malformed storage.
- `native/lokai_quant_dispatch_module` exports that dispatcher through the
  stable primitive ABI as `lokai.packed.linear.cpu.v1`.
- The separately qualified `native/lokai_model_qwen4_exp_core` crate consumes
  the dispatcher while retaining architecture-specific attention, state, and
  MoE ownership.

The reference provider has exact real-weight projection proof and host-admission
negative admission tests, but it is not a performance-qualified backend or a
trusted model route. A hardware contributor can replace the provider internals
without changing the execution-plan or quant contracts; the resulting artifact
still requires independent hardware, parity, quality, fallback, and promotion
evidence.

Q1_0, Q2_0, and Q8_0 emitted by the public direct-MLF converter are now all
recognized by the public packed dispatcher. This closes the mechanical CPU
storage-to-execution path for binary Bonsai-style matrices as well as Qwen Q8
experiments. The
reviewed `native/lokai_vulkan_q1_provider` crate now makes one complete Q1/Q8
SwiGLU FFN lifecycle externally buildable through the same stable primitive
ABI. Its NUC proof covers deterministic numerical parity and persistent source
reuse. The same provider compiles with Rust `1.75.0` and has independent tower
proof on legacy NVIDIA, AMD, and Intel Vulkan devices. Driver-supported but
non-accelerated packed dot remains explicitly visible in receipts; full models,
quality, representative performance, Warden, and route promotion remain
separate gates.

Standard dense Qwen3 now exposes the same provider pattern at a complete FFN
island in `native/lokai_model_qwen3/src/packed_ffn.rs`. The public CPU
reference accepts every format supported by `lokai_quant_dispatch`. An
accelerated provider may override the complete gate/up/SwiGLU/down lifecycle,
which avoids turning each projection into a host-visible synchronization
boundary. This source contract is sufficient for clean-stage CPU reference
development and Vulkan-island work. A complete CPU-owned Bonsai Q1 token
session with a Vulkan projection, linear-attention, and FFN companion is now
qualified on one exact NUC hardware binding; generic Qwen3, phone, and other
Vulkan token sessions remain separately gated.

Public model authors can create exact mechanical low-bit MLF tensor controls
directly from F16, BF16, or F32 MLF tensors with
`tools/stream_quantize_mlf_low_bit.py`. The bounded-memory tool supports
Q8_0/G32, binary Q1_0/G128, and ternary Q2_0/G64, writes atomically, validates
sampled blocks, and emits source/output hashes. A successful conversion proves
the storage contract only; capability preservation and runtime promotion stay
blocked until logit, activation, task-quality, Warden, and wall-time gates pass.

Storage format and authoring algorithm are separate identities. The legacy
`q2_0_g64` writer uses an absolute-maximum scale and three reconstruction
levels. The opt-in development policy `q2_0_g64_signed_mse_v1` uses the same
18-byte/64-weight Q2_0 layout, but fits a signed FP16 scale and can use all four
decoder values. It is a two-bit policy, not a pure ternary representation. No
inference-kernel change is required solely for this authoring choice.

The fitted policy evaluates stored-scale block error and retains the legacy
block as a fallback. Lower unweighted weight error is not evidence of better
task performance, and it does not replace activation/logit or sustained-work
evaluation. Sampled authoring-block validation recomputes the chosen algorithm;
it is not an independent model-fidelity oracle. Derived tensor metadata records
`authoring_algorithm_id`, and pack reuse does not substitute an existing Q2
tensor produced by a different authoring policy just because the format matches.

The native offline fitter requires a C compiler. Linux uses the configured
`CC` (normally `cc`); Windows supports `CC=cl.exe` from a Visual Studio developer
environment as well as a GCC-compatible compiler. This is an authoring-tool
dependency, not a Python callback or compiler invocation in the inference path.

An entire floating-point MLF pack can be derived without GGUF as a mechanical
starting point:

```sh
python tools/quantize_mlf_pack.py \
  --model-id my-model-q8-candidate \
  --source-pack /path/to/bf16-mlf-pack \
  --out-dir /path/to/new-q8-mlf-pack \
  --contract q8_0_g32 \
  --receipt /path/to/q8-derivation-receipt.json
```

The pack derivation quantizes row-aligned rank-2 matrices and retains norms and
other non-matrix tensors byte-for-byte at source precision. Its tensor map keeps
source precision as provenance while declaring the actual executable storage
dtype and exact block contract. It refuses an existing output directory and
leaves capability and runtime promotion blocked. Tensor-touch and activation
evidence can subsequently drive deployment-specific mixed-fidelity repair;
there is no claim that one blanket quant recipe is optimal for every workload.

Tensor-touch maps are deployment and workload evidence, not universal model
truth. A deployment may use its own trace history to prioritize candidate
residency, prefetch, or upward precision repair because different users can
exercise different parts of the same model. Opt-in aggregates may supply a
starting prior for a new deployment, but must not disclose private prompts,
projects, or raw traces. Touch frequency alone never authorizes dropping a
tensor or reducing its precision: mixed-fidelity promotion still requires
activation/logit checks, representative task quality, Warden behavior,
resource receipts, and rollback proof for the exact model and workload scope.

The public source candidate now includes the reviewed
`native/lokai_model_qwen4_exp_core` crate. It is the first reusable
architecture-family reference over the public packed dispatcher and can be
built and tested independently. Its boundary is intentionally narrow:
architecture component math and probes are public, while lifecycle, placement,
cache, prefetch, policy, trust, and scheduling are supplied through the runtime
host contract.

This does not weaken the default model-source boundary. The release builder
still denies `native/lokai_model_*` as a class and overrides that rule only for
the exact reviewed Qwen4Exp files. An undeclared sibling file in the same crate
and every other model implementation remain blocked. The crate proves a
practical model-authoring reference, not complete Qwen3.8 inference: all 48
layers, persistent recurrent/KV state, terminal/output-head execution,
multimodal binding, useful-output qualification, and accelerated providers
still require their own receipts and promotion gates.

## Precision Belongs To The Execution Profile

Stored qtypes alone do not describe execution fidelity. An engine can retain
BF16 tensors in a pack but build a Q8 runtime cache, or round F32 activations
before a tensor-core prefill projection. Validate both the authored bytes and
the selected runtime arithmetic for the exact representation. A profile for
another pack is an experimental starting point, not inherited qualification.

For derived packs, `source_dtype` describes upstream provenance, while
`mlf_dtype` and `ggml_quant_contract` describe executable storage. Reusing a Q4
tensor whose upstream source was BF16 does not restore BF16 weights. New authoring
receipts split `retained_input_tensor_count` into
`retained_source_precision_tensor_count` and
`retained_packed_precision_tensor_count`; tensor selection uses
`retained_packed_precision` for an unchanged packed input. Older receipts may
have counted both as source precision, so inspect the actual tensor storage
rather than inheriting that label. Existing packs are not rewritten in place.

Host placement also belongs to the measured execution profile.
`LOKAI_ENGINE_CUDA_MAPPED_HOST_HUGEPAGE_HINT=1` is an opt-in Linux allocation
experiment over registered, prefaulted mapped host buffers. Advice precedes
first touch and pinning; the kernel can retain ordinary pages, and unsupported
advice falls back to them. It does not change weights, arithmetic, NUMA policy,
or the global Linux huge-page setting. The selected-control receipt reports a
request, not proof of huge-page backing or faster execution. Verify actual page
backing and both cold and warm full-request wall before profile admission.

The source-tree diagnostic
`native/lokai_model_qwen4_exp_mlf/examples/qwen4exp_history_projection_probe.rs`
compares identical real history embeddings through PB1 and wide hyper paths,
with an independent F32 calculation over stored BF16 weights. It exports sampled
activation values and explicit environment/source identities. Its readbacks and
CPU oracle are not part of normal inference or throughput measurement. Local
error metrics must be followed by complete useful generations and conversation
tests; neither low error nor bitwise agreement alone establishes task quality.

For workload replay, preserve the complete cold request and its exact token IDs.
A retained append is not a standalone full prompt: it also needs the matching
sequence state. Source-tree experiments do not establish public installer or
automatic optimization-map admission.

Expert residency is phase-specific. Use completed decode activity rather than
assuming a long source prompt's most popular experts are also the next turn's
decode hot set. A residency-profile author must verify the receipted trace
payload, source identity and physical prompt boundary, then record the work
digest and selected phase in the profile manifest. The current public SDK does
not bundle the private residency-profile authoring command. Placement never
substitutes for the model's exact router.
Evaluate the candidate on later work before enabling it: within-conversation
coverage is not cross-domain generalization, a learned prefetch predictor, or
approval to train on an incorrect generated answer. Diagnostic trace windows
without a complete work receipt are not equivalent qualification evidence.

## Experimental Native CPU Miss Split

`LOKAI_QWEN4EXP_CUDA_NATIVE_CPU_MISS_PROFILE` selects a JSON experiment for the
native Q2 linear/adaptive-cache decode path. It does not enable the older
mapped-CPU ring or change prompt processing. Schema `lokai.native-cpu-miss-cost.v1`
requires `cpu_threads`, same-length `cpu_us`/`gpu_us` count curves including zero,
nonnegative `handoff_us` and `minimum_saving_us`, and optional `layers`.
Positive-count zero costs mean unsupported measurements, not free computation.
Curves must describe the selected hardware and implementation; a component
curve does not qualify whole-model performance. In particular, calibrate the
native blob layout, native-linear reduction/hidden-Q8 arithmetic, and realistic
inter-job gaps. Back-to-back scalar-order Q2/Q8 timings are not interchangeable
with intermittent native-graph CPU work. The chosen CPU count is uploaded
once, selected by the device from current cache misses, and every routed expert
still contributes. There is one persistent dispatcher and a reusable CPU pool.

The selected-control receipt names a requested cost curve, not executed offload.
Completed native requests separately report `native_cpu_miss`: profile SHA256,
CPU threads, completed jobs/experts, compute time and failures. This is an
experimental extension with CPU/GPU arithmetic differences requiring
complete response-quality and timing checks, not an automatically admitted
optimization-map default. A malformed or incompatible profile is an explicit
error, not silent fallback to an unmeasured configuration.

## Experimental Device Copy And Shared-Down Geometry

`LOKAI_QWEN4EXP_CUDA_EXPERT_CACHE_COMPACT_COPY_CTAS` requests a compact
device-side copy queue instead of the per-route copy grid. Missing, empty or
zero retains the original route. Positive values specify the CUDA CTA count;
invalid values fail rather than truncating. This groups planned transfers, not
router selections or tensor identities, and still copies every planned byte.
Completed `device_expert_cache.copy_configuration` reports the bound strategy.
It is a diagnostic alternative, not an established throughput improvement.

`LOKAI_CUDA_PACKED_Q4_0_640_SUBWARP_CANARY=1` requests two independent 16-lane
rows per warp with shared input staging for Q4_0 PB1 `[2560,640]` projections.
Stored Q4 weights, F32 inputs/accumulators, and the original reduction order are
retained. Other shapes/formats keep their existing dispatch. It cannot be
combined with the earlier `LOKAI_CUDA_PACKED_Q4_0_640_PB1_CANARY`; conflicting
requests are errors. `packed_projection_configuration` names the bound
shape-specific selector, not proof that every projection used that kernel.

Both controls are opt-in experiments. Selected-control metadata is not runtime
execution proof or automatic ASR/profile admission. Compare complete useful
responses and whole wall with the same binary, source and settings, then inspect
device execution before admitting a hardware/model/work-shape profile.

`LOKAI_QWEN4EXP_CUDA_Q4_K_Q8_PAIRED_OUTPUT_CANARY=1` selects adjacent-row
activation reuse for Q4_K PB1 `[2560,6144]`, retaining the existing Q8 activation
groups and each row's original FP32 accumulation/reduction order. It is distinct
from the existing MMVQ/parallel-K output alternatives, which regroup reductions;
conflicting output strategies are explicit errors. The bound strategy and
precision appear under `packed_projection_configuration.q4_k_6144_pb1`.
Other shapes retain their existing route.

`LOKAI_QWEN4EXP_CUDA_Q4_K_PREPARED_METADATA_CANARY=1` requests an execution-only
header for the same Q4_K PB1 output shape. At stable weight admission it expands
the block's scale/minimum fields into a 24-byte header, without rewriting the
canonical 144-byte block, changing Q8 activation groups, or regrouping the row's
FP32 accumulation. Headers belong to fixed cache entries, count against their
memory/headroom budgets, and retire with them. Transient/replaced slots and
metadata first encountered during graph capture use the original projection.
Conflicting MMVQ, parallel-K, or paired-row output selectors are errors.

The completed module's `prepared_q4_output_metadata` snapshot reports resident
entries/bytes, cumulative uploads/preparation time, memoized headroom denials,
and capture deferrals. Static-budget denials remain retryable under the existing
cache policy. Totals include both bindings; `providers.router_and_experts` and
`providers.attention_and_output` retain separate ownership evidence. These are
owner-admission counters, not token-progress counters or
proof that every call used the new kernel. Inspect device execution and compare
complete, verified responses before admitting a profile. The flag defaults off;
selected-control metadata alone is not performance qualification.

Grouped linear-attention Q4_K diagnostics separately accept
`LOKAI_QWEN4EXP_CUDA_Q4_K_FLAT_PREPARED_METADATA_CANARY=1` and
`LOKAI_QWEN4EXP_CUDA_Q4_K_FLAT_ROW_TILE=1|2|4|8|16` (default 4). The tile changes
activation reuse and register/CTA geometry, not each row's existing MMVQ reduction.
Headers use the same stable-source admission and retirement contract above.
Missing or transient headers keep the original decoder. Receipt fields
`flat_enabled`, `flat_row_tile`, `flat_resident_entries`, and `flat_resident_bytes`
distinguish these from output-projection headers. They do not qualify a speed
gain; wider tiles can be slower, and header memory can outweigh saved work.

`LOKAI_QWEN4EXP_CUDA_IMMUTABLE_MODEL_RESIDENCY_CANARY=1` is a separate memory-policy
experiment. It preserves common immutable weights and the output head across
independent prompts as well as retained appends. Independent KV/recurrent-state
reset is unchanged; all old graphs retire and the phase-separated adaptive expert
cache still yields prompt workspace. It does not preserve an old user's sequence,
skip source identity checks, or make GPU residency a universal requirement.
The `cuda_immutable_model_residency_*` counters report preservation calls and
accumulated resident-byte snapshots, not avoided-transfer bytes. Qualify complete
different-history runs and resource pressure before selecting this policy.

For diagnostics, measure per-family kernel union, overlap, time unoverlapped by
other kernels, stream call counts and actual launch geometries. An expensive
family can be largely hidden behind
another stream. These exposure measurements are not a causal dependency
critical-path calculation and exclude DMA/memset from the per-family overlap
test. Admit speed from complete unprofiled work, not summed kernel durations.

## Experimental Hyper Projection Partitions

`LOKAI_QWEN4EXP_CUDA_HYPER_BF16_DOWN_WARPS` accepts 4 or 8 (default 8).
`LOKAI_QWEN4EXP_CUDA_HYPER_BF16_UP_FEATURES` accepts 0 (original), 8, 16 or 32;
nonzero values select two independent 16-lane rows per warp while preserving the
original row's offset-16 fold and subsequent reduction order.
`LOKAI_QWEN4EXP_CUDA_HYPER_BF16_DOWN_DIRECT=1` replaces software input staging
with independent warp rows reading the existing normalized buffer. The original
40 dot8 terms and their accumulation order remain unchanged.

These are valid launch partitions for hidden=2560, streams=4, rank=320, not
context/action limits. Other shapes retain their existing dispatch. Nondefault
requests require materialized BF16-weight/F32-input hyper execution and cannot
silently select the Q8 or cooperative hyper route. Bound selections appear under
`packed_projection_configuration.hyper_bf16`; device activity, complete output
and useful-work checks must establish what actually executed and improved.

Completed modules also expose `common_weight_owners`, with separate router/expert
and attention/output cache budgets, resident bytes and admission denials. Its
sum includes prepared headers but excludes the separate expert pack, KV,
scratch, and driver memory. It is not total GPU usage. Phase-separated decode
cache sizing must leave space for common-weight residency and graph admission;
fewer expert misses can still be slower if graph capture never becomes active.

## Complete Developer Workflow Is Not Yet Qualified

A clean-source build of the architecture reference is not a demonstration that
an outside developer can reproduce the accelerated model runtime. The current
Qwen4Exp architecture reference is a compile-qualified example rather than an
end-to-end accelerated model lane. Stable-ABI device execution still requires a
continuous public workflow proof.

The missing acceptance test is one continuous workflow from the generated public
package: author a real model pack, implement or bind its source and architecture,
compile from the released SDK, load a separately built provider,
complete a useful generation, modify that provider, and repeat correctness and
performance evaluation without rebuilding the host runtime. Device ownership,
state lifetimes, completion, resource receipts, and fallback must remain visible
through the contract. The workflow depends on public contracts rather than
implementation-local control-plane state.

Existing CPU projection and session-ABI examples demonstrate narrower extension
contracts. They are not evidence that a complete accelerated model extension
automatically inherits the built-in runtime's performance. Agreement between two
variants of the same native baseline also does not establish independent model
correctness or useful output. Those claims require separate execution evidence.
