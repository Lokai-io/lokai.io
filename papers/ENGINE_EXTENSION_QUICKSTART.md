# Engine Extension Quickstart

Status: public modular-engine guide; reviewed execution-source closure selected.  
Updated: 2026-12-26.

This guide is the shortest supported path from a clean checkout to a model,
backend, quantization, or whole-session runtime experiment. It describes the
modular engine spine, not the legacy compatibility monolith.

The file-exact source selection is recorded in
`tools/NATIVE_ENGINE_SOURCE_EXPORT.json`. It includes the CUDA backend and Q4
component, the dense-Qwen and Qwen4 model modules, block-scaled source decoding,
the Qwen3 Vulkan module and their local Cargo dependencies. It is not a
wholesale export of the native
tree or a qualification of every model family. The ASR control plane and
deployment credentials remain outside this engine-source selection. Source
availability does not change the approved license terms, grant execution
authority, or transfer an installed binary's performance qualification to a
freshly compiled artifact.

## Try an existing graphics card

The following check uses generated inputs, not a model. With a working
Vulkan driver and Rust, run it from the package root:

```text
cargo run --release --locked --manifest-path native/lokai_model_qwen3_vulkan/Cargo.toml --example attention_check
```

Confirm which device ran. Compare the printed errors against the reference
for each storage format. Then try a different prompt tile or change how
much history fits on the device in the model module. See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md)
for measured examples, including an older card where the change made little
difference. A pass tests the component, not a chat installation.

## Engine And Control Plane

The public engine owns model execution:

- `native/lokai_runtime_abi`: stable Rust and C module contracts;
- `native/lokai_runtime_core`: request-local scheduling, source access,
  Warden boundaries, traces, and receipts;
- `native/lokai_runtime_host`: admitted whole-session module lifecycle;
- `native/lokai_runtime_loader`: hash-first dynamic loading;
- `native/lokai_prefill_engine`: model-neutral prompt-wide scheduling;
- `native/lokai_quant_*`: packed storage and reference arithmetic;
- `native/lokai_backend_*`: hardware execution providers; and
- `native/lokai_model_*`: architecture and model-session implementations.

The private ASR control plane may select a qualified engine profile, but an
engine extension does not need private geometry, coordinates, maps, policies,
or keys. The engine receives a bounded, sealed contract and returns execution
evidence. It cannot grant itself authority.

## Prerequisites

- Git
- Python 3.11 or newer
- Rust stable; individual crates may declare a lower compatibility floor
- the vendor SDK for the backend being changed, such as CUDA or Vulkan

Start with the included CPU fixture. It needs neither model weights nor a GPU.
Run these commands at the root of the full stack package. If you only have
the standalone engine preview, use the Cargo commands in its README instead.
The Python tooling uses your chosen environment; the packaged app itself
requires the exact interpreter named in the package README.

```powershell
cargo --version
cargo test --locked --manifest-path native/lokai_backend_cpu/Cargo.toml
python tools/backend_extension_workbench.py --backend cpu --module-kind runtime
```

Run from the top of the exported package so Cargo finds its shared
`target/` folder. Each crate keeps its own lockfile. Switching between
backends reuses matching compiler output instead of keeping a cache under
each crate. Debug and release builds are separate. To build elsewhere, set
`CARGO_TARGET_DIR` before running Cargo. Keep source, models and your own
artifacts outside this compiler folder.

The export builds the runtime core as a Rust dependency by default. If
your integration needs its standalone C library, request it explicitly:

```sh
cargo rustc --release --locked --manifest-path native/lokai_runtime_core/Cargo.toml --lib --crate-type cdylib
```

The resulting library is in the release output directory. Building it does
not activate it in an installed app. Keep the identity of any artifact
you test; the next build may replace it.

The workbench compiles a CPU test module and keeps just the module, probe,
manifest and qualification report in the printed evidence folder. It removes
its own temporary compiler files, including on a failed build. It leaves a
module you supply with `--artifact` and your own Cargo build folders alone.
Use the same checkout for further experiments; a new model pack or desktop
installation is not needed to change and test an extension.

Success is `qualified_candidate_untrusted`: not promotion, model inference or
permission to publish. Share findings as described in [CONTRIBUTING.md](CONTRIBUTING.md).

To exercise a reference model plan without installing a model:

```powershell
python tools/model_execution_plan.py --write-reference model-plan.json --backend cuda
python tools/model_execution_plan.py --validate model-plan.json --fail-on-error
```

### Build The Reviewed CUDA Modules

From the exported root, the model and CUDA component compile independently:

```bash
cargo build --release --locked --manifest-path native/lokai_model_qwen4_exp_module/Cargo.toml
cargo build --release --locked --manifest-path native/lokai_backend_cuda_q4_module/Cargo.toml
LOKAI_Q4_MODEL_ID=qwen3_8_27b_q4_k_pure cargo build --release --locked --manifest-path native/lokai_model_qwen36_q4_module/Cargo.toml --features candidate-64k-context
```

Use the intended pack's model ID for a dense-Qwen build. The dense
`row-set-runtime`, `candidate-32k-context`, and `candidate-64k-context`
variants are mutually exclusive. A capacity feature is not evidence that a
model is coherent or fast at that context size. Record the build feature set,
artifact identity, and full-response/resume tests with each candidate. Use
`--offline` only after the lockfile's external dependencies are cached.

Cargo builds do not compile the optional pointer-group MMQ provider. Its CMake
project is under `native/lokai_backend_cuda/providers/q4_k_mmq`; it requires a
pinned external ggml source tree and a CUDA compiler. The required input files
and optional pointer-table fingerprints are specified in its `CMakeLists.txt`.
Preserve the dependency's license notices and record its identity with the
provider artifact. Building Rust modules alone does not qualify that provider
or prove that an optimized runtime profile was selected.

### Model-Specific Activation Data

A custom payload schema name is not a complete model configuration. Inspect the
module's `runtime_payload_contract`: it declares the required fields and the
files that must match their hashes. Keep those architecture-specific values with
the model module rather than adding model-name branches to the shared spine.
The full workspace's `tools/build_native_model_candidate_binding.py` accepts
`--runtime-payload-template` for this purpose. A template must match the selected
model, pack, backend and module contract; its presence does not promote a build.
Run the module against the resulting binding, not just an ABI inspection.

Apply the selected runtime recipe before creating the native owner, and resolve
deferred policies again when the actual prompt shape is known. A recipe can
include shared-library settings such as `CUBLAS_WORKSPACE_CONFIG`, not only
model-prefixed switches. Record the selected recipe and actual native state in
your test evidence. Changing the binary requires fresh profile evidence; using
the old settings in an explicit experiment is not inherited qualification.

An authority failure can deliberately leave a native owner unusable. Release
that owner before starting unrelated work. For a bounded answer that is still
valid, keep the same owner and use the module's declared continuation contract.
Do not confuse releasing and rebuilding context with retained-state reuse.

## Backend Provider Path

1. Read `native/lokai_runtime_abi/include/lokai_runtime_abi.h` or the Rust
   types in `native/lokai_runtime_abi/src/lib.rs`.
2. Start from the closest provider, such as
   `native/lokai_vulkan_q1_provider` or the C/CUDA examples under
   `native/lokai_runtime_abi`.
3. Keep allocations, streams, kernels, and synchronization inside the provider
   boundary. Do not add a host callback per tensor, layer, expert, or token.
4. Build the artifact and calculate its SHA-256.
5. Run the hash-first ABI probe and a bounded smoke.

```powershell
$artifact = Read-Host "Path to the CUDA primitive you built"
$expected = (Get-FileHash -LiteralPath $artifact -Algorithm SHA256).Hash.ToLowerInvariant()
python tools/probe_primitive_module_abi.py $artifact --expected-sha256 $expected --smoke --backend cuda --out primitive-receipt.json
if ($LASTEXITCODE -ne 0) { throw "Primitive probe failed" }
python tools/backend_extension_workbench.py --backend cuda --module-kind primitive --artifact $artifact
```

For a whole-session module, use `--module-kind runtime` and
`tools/probe_runtime_module_abi.py`.

### Packed Kernel And Graph Path

Bind by operation, packed format, shape, and backend capabilities rather
than model name. A provider should report which combinations it actually
implements. An unrecognized combination must choose an independently
qualified fallback or report that it is unsupported.

The optional CUDA pointer-group MMQ provider is a worked example under
`native/lokai_backend_cuda/providers/q4_k_mmq`. Its compiled kernels share
expert scheduling across formats, while each format supplies its block
layout and projection math. The gate/up and down roles do not have to
use the same format. Provider capability, graph coverage, and model
admission are separate: prior decode receipts cannot qualify a new
prefill path, and a supported prefill kernel does not qualify decode.

For graph qualification, compare uncaptured execution to capture/replay
with changed inputs and route data, verify stream and buffer lifetimes,
then measure sustained end-to-end runs with the route and format actually
used in the receipt. Use a new profile when the module, representation,
or backend identity changes; do not reuse a performance number as proof.

When two Linux artifacts have different file hashes, use
`python tools/native_execution_image.py old.so new.so` to distinguish
changed allocated code/data from symbol-table or GNU build-ID drift. This ELF64
diagnostic retains program geometry, relocations, TLS and zero-fill sizes. It
does not prove behavioral equivalence, authorize either artifact, or qualify
performance. Whole-file hash binding and release authority remain required;
record the diagnostic alongside, rather than in place of, those identities.

## Shared Execution Ownership And Phase Transitions

This section explains the execution-ownership model that a new backend or
model module must respect. It is source-backed from the engine crates
and does not require private ASR geometry or keys.

### Three Kinds Of Device Memory

| Role | Lifetime | Owner | Example |
|------|----------|-------|---------|
| **Model weights (immutable sources)** | Session; may be streamed or cached per call | Model module via source admission | `Qwen4ExpMlfSource`, `Qwen4ExpRuntimeSource` |
| **Sequence KV / recurrent state** | Retained sequence; survives request appends | Executor sequence state | `Qwen4ExpSequenceState`, `FullAttentionState`, `LinearAttentionState` |
| **Projection input/output workspace** | Reusable session capacity; retired at explicit phase boundaries | cuBLAS session or provider lease | `CudaBf16ProjectionSession.output_workspace` |

**Model weights** are immutable sources admitted at session open through
source identity and authoring-receipt SHA-256 binding
(`native/lokai_model_qwen4_exp_module/src/runtime.rs`, `create_session`).
The `Qwen4ExpRuntimeSource` trait
(`native/lokai_model_qwen4_exp_core/src/executor.rs`) exposes per-call
accessors such as `token_embeddings_f32`, so a source may be streamed from
disk or served from a cache rather than requiring every tensor resident in
device memory at once.

**Sequence state** belongs to the retained sequence, not to a single
request. `Qwen4ExpSequenceState`
(`native/lokai_model_qwen4_exp_core/src/executor.rs`, line 725) carries
`tokens_seen: usize` that accumulates across chunk calls, and per-layer
`FullAttentionState` or `LinearAttentionState` that advance with each
append. The state is passed as `&mut` through successive
`execute_chunk_inner` calls and survives across request boundaries.

**Projection workspaces** are reusable session capacity. The
`CudaBf16ProjectionSession.output_workspace`
(`native/lokai_backend_cuda/src/bf16_projection_runtime.rs`) is an
`Option<DeviceAllocation>` that persists across calls within the session.
Retirement happens at explicit phase boundaries: the
`PackedLinearProvider` trait
(`native/lokai_model_qwen4_exp_core/src/lib.rs`, line 492) defines
`release_prompt_workspaces_before_terminal` and
`finish_prompt_layer_tiles` / `cancel_prompt_layer_tiles` as the
synchronization points where prompt-only allocations are reclaimed.
Workspaces are **not** freed after each individual projection call or
layer.

### Context-And-Stream-Scoped cuBLAS Ownership

A cuBLAS handle is **private to each projection session by default**.
Opt-in reuse shares a handle across projection sessions that use the same
CUDA context and stream; different streams never share a submission lock
or rebind a handle.

> "Handles are private to each projection session by default. Opt-in reuse
> shares a handle across projection sessions with the same CUDA context and
> stream; different streams never share a submission lock or rebind a
> handle."
> — `bf16_projection_runtime.rs`, `CudaBf16ProjectionSession` doc comment

Key invariants:

- **No cross-stream sharing.** The `StreamHandleKey` includes the CUDA
  context pointer, the stream address, and (for the per-thread default
  stream) the thread ID. Two sessions on different streams never share a
  handle or a submission mutex.
- **Submission serialized within a stream.** Each `ProjectionHandle`
  carries a `Mutex<()>` that serializes cuBLAS calls on that stream.
- **Registry owns no workspaces.** The process-global `STREAM_HANDLES` pool
  holds only `Weak` references. When the last strong `Arc` drops, the cuBLAS
  handle is destroyed and its workspace freed.
- **Math mode scoped to this cuBLAS session.** The handle is created with
  `CUBLAS_DEFAULT_MATH` (value 0), preserving the BF16-input / F32-accumulator
  contract for this session. This does not constrain other engine components
  that may select different precision modes.

The opt-in reuse switch is the environment variable
`LOKAI_CUDA_CUBLAS_STREAM_HANDLE_REUSE` (set to `1` to enable). Without it,
every projection session creates its own handle. This is an **experimental**
switch; the compiled default is one handle per projection session. An exact
qualified runtime profile may explicitly enable reuse.

### Prompt Versus Decode: Tile Selection And Phase Transition

The executor splits a multi-row prompt into **tiles** of at most
`tile_rows` tokens. The tile splitter (`prompt_layer_tile_ranges`,
`native/lokai_model_qwen4_exp_core/src/executor.rs`, line 840) rebalances
the last two tiles where the tile geometry permits, so that a singleton
tail is not routed through decode machinery when the width allows it. A
singleton may be retained for a width-2 tile and an odd prompt length:

```rust
// Rebalance the last two tiles instead of routing a singleton tail
// through decode machinery. Never grow beyond the requested tile size.
if remaining - count == 1 && count >= 3 { count -= 1; }
```

**Single-row inputs retain their decode path.** A prompt of exactly one
token is not a "tile" in the scheduling sense; it follows the decode
execution path (matvec, single-row attention). The multi-row prompt-tile
fast path (wide GEMM, batched MoE dispatch, row-exact prefill provider)
is an **explicit opt-in** for multi-row prompts, gated by the
`Qwen4ExpRowExactPrefillConfig` fields and their environment-variable
switches. The tile size is a scheduling parameter for multi-row prompts,
not a path-selection gate that overrides the decode path for single rows.

For every **non-final** prompt tile, the executor calls
`execute_chunk_body_with_routing_trace`, which advances sequence state and
preserves routing evidence **without** paying for terminal mixing or an
output-head projection. Only the **final** prompt token seeds decode:

> "Prompt chunking uses this for every non-final chunk because only the
> final prompt token can seed decode."
> — `executor.rs`, `execute_chunk_body_with_routing_trace` doc comment

### Experimental Switches Versus Qualified Defaults

The `Qwen4ExpRowExactPrefillConfig` struct
(`native/lokai_model_qwen4_exp_mlf/src/row_exact_prefill_provider.rs`)
derives `Default` with `false` / `0` fields. Its environment constructor
keeps switches off unless enabled, but an absent adaptive MoE row setting
means `usize::MAX`, not zero. Module/profile admission and the environment
controls together determine the usable path.
Examples:

| Config field | Environment variable |
|---|---|
| `aggregate_lease_enabled` | `LOKAI_QWEN4EXP_PROMPT_CHUNK_AGGREGATE_LEASE` |
| `batched_linear_body_enabled` | `LOKAI_QWEN4EXP_PROMPT_CHUNK_BATCHED_LINEAR_BODY` |
| `wide_bf16_projection_enabled` | `LOKAI_QWEN4EXP_PROMPT_CHUNK_WIDE_BF16_PROJECTIONS` |
| `device_resident_linear_rows_enabled` | `LOKAI_QWEN4EXP_CUDA_LINEAR_PROJECTION_BODY_ROWS` |
| `batched_moe_enabled` | `LOKAI_QWEN4EXP_PROMPT_CHUNK_BATCHED_MOE` |

In the model module, `LOKAI_QWEN4EXP_CUDA_LAYER_MAJOR_SINGLE_TILE_CANARY=1`
allows an admitted multi-row prompt to keep the layer-major path even when
it fits inside one tile. It does not change single-row decode.
`LOKAI_QWEN4EXP_CUDA_PROMPT_WORKSPACE_TILE_ADMISSION_CANARY=1` can select a
smaller execution tile from measured physical headroom without reducing the
input or discarding sequence state. Requested and effective tile widths
belong in receipts; enabling a flag alone is not qualification.

**Historical qualified-row arrays are not a description of current product
defaults.** The profile IDs and their associated qualified prompt rows
declared in `native/lokai_model_qwen4_exp_module/src/runtime.rs` (for
example, rows 30, 64, 79, 194, 632) are historical qualification evidence.
Actual binding, policy, artifact, and hardware receipts determine which
execution path is selected at runtime. A row count that was previously
qualified but later revoked (with evidence SHA-256) must not be re-admitted
without new qualification.

> "PB1 row delegation remains an oracle/fallback; it is not the only
> execution path. Admission belongs to the selected binding and qualified
> runtime profile, not this provider's name."
> — `row_exact_prefill_provider.rs`

### What A New Extension Must Preserve

1. **Do not add a host callback per tensor, layer, expert, or token.**
   Allocations, streams, kernels, and synchronization stay inside the
   provider boundary.
2. **Do not rebind a cuBLAS handle to a different stream.** The handle is
   created, stream-bound, and math-mode-set at construction. Reuse is
   same-context/same-stream only.
3. **Do not allocate a new workspace per projection call** when the session
   already holds one. The `CudaBf16ProjectionSession.output_workspace` is
   reused across calls within the session and retired at explicit phase
   boundaries.
4. **Do not assume a single-row prompt uses the multi-row tile path.**
   Single-row inputs retain their decode path. The multi-row prompt-tile
   fast path is explicit opt-in for multi-row prompts.
5. **Do not treat an environment-variable switch as a product default.**
   Every `LOKAI_QWEN4EXP_*` flag in the prefill config is experimental
   until a qualified profile and prompt-row receipt bind it.

## Model Architecture Path

1. Inventory the exact upstream checkpoint and tokenizer. Record revision,
   license, tensor names, shapes, dtypes, architecture metadata, and hashes.
2. Inventory reusable architecture operators, backend kernels, quantization,
   and session machinery first. Prefer a geometry/tensor-role binding to an
   existing executor. Create another core crate only for genuinely new math,
   not for a checkpoint name or changed layer/expert counts.
3. Map source tensors to stable semantic roles and MLF plan slots. A plan slot
   is an engine contract, not an ASR routing coordinate.
4. Reuse the ABI session, prompt-wide prefill, graph/device scheduling, Warden,
   and trace lifecycle. Specialize kernels for the actual tensor geometry;
   never silently substitute token-serial decode for unsupported prefill.
5. Verify tensor packing and operator behavior against trusted source math.
   Qualify compressed representations on sustained useful work and coherence;
   requiring every compressed output to equal F32 is not the quality target.
6. Qualify cold and warm prompt matrices, sustained decode, semantic output,
   cancellation, fallback, and owner reuse.

Create and validate a structural plan:

```powershell
python tools/model_execution_plan.py --write-reference model-plan.json --backend cuda
python tools/model_execution_plan.py --validate model-plan.json --fail-on-error
```

Use several prompt sizes. A single fast prompt does not establish a continuous
range, and decode speed does not establish prefill speed.

The onboarding plan separates small correctness fixtures from useful-work
qualification. Initial text execution does not require a trained expert
predictor, MTP, vision, every advertised context length, or a new compression
research campaign. Those features receive their own evidence scopes. A source
download still needs an explicit acquisition operation and verified bytes;
downloaded repository code is never executed implicitly.

For related releases, preserve declared PLE/ngram, hyperconnection, gated
recurrent attention, indexed attention, and MTP metadata. Similar operators do
not justify aliasing the new model to an older model's tensor layout, fixed
kernel dimensions, trained predictor, module identity, or performance receipt.

Before advertising a device lease, check the actual source expert formats,
not just tensor dimensions. A fused Q2 implementation cannot consume Q4_K
payloads merely because their logical shapes agree. Cross-layer state may be
retained only when the next layer can consume it; device capability alone does
not prove that an incoming device state exists.

The experimental `LOKAI_QWEN4EXP_CUDA_Q4_K_GROUPED_MOE=1` path uses the same
selected-expert staging, grouped reduction, shared-expert completion, and
device-lease lifecycle for homogeneous Q4_K experts. Gate/up/SILU and down
dispatch to Q4_K kernels with Q8 activations. The shared source carrier is
`CudaPackedGatedFfnSource`; the older Q2-named alias remains source-compatible.
Plans still declare actual formats and dimensions. Mixed expert layouts in one
layer are not admitted as a homogeneous group. Native Q2 catalogs and Q2 graph
identities remain Q2-only, rather than being relabeled as generic support.

Qualify numerical behavior against the selected activation precision. Matching
Q8 activation semantics in a kernel test does not establish equivalence to
F32-input model execution. Full responses and workload quality need separate
measurement. Prompt-row dispatch and host-owned attention completion are also
part of format coverage; optimizing PB1 alone does not qualify prefill.

For this architecture, a context allocation does not by itself enable indexed
attention. Beyond its dense-equivalent range, the sparse indexed implementation
and its full-attention device/prompt-lease dependencies must be composed
together. Budget their workspace before assigning the weight cache. More
weight residency can make a wider prompt fail, even when a small prompt fits.
Record that failure and select a measured memory profile, not a smaller hidden
context limit.

`LOKAI_QWEN4EXP_RELEASE_PROMPT_WORKSPACES_BEFORE_DECODE_CANARY=1` retires
prompt-only buffers without discarding KV. With that phase boundary enabled,
`LOKAI_QWEN4EXP_CUDA_DECODE_WEIGHT_CACHE_BYTES` can change the body provider's
weight-cache admission budget for decode. The synchronized transition does
not move resident weights or change their published pointers. It reconsiders
earlier resource denials, while subsequent allocations retain live-headroom
checks. This is an optional measured-profile control, not a replacement for
joint budgeting or an automatically qualified model/hardware default.

Full-response tests must activate EOS handling. The native ABI experiment
`qwen4exp_abi_session_canary` enables Warden completion when
`LOKAI_QWEN4EXP_ABI_CANARY_STOP_TOKEN_IDS` is supplied; omitting stop IDs
intentionally requests fixed-token measurement. A response forced to continue
after EOS is not a valid completion/coherence test. Optional
`LOKAI_QWEN4EXP_ABI_CANARY_RESULT_DIR` saves each completed request separately.

## Direct Source Candidates

For a pinned local safetensors snapshot, the policy-driven author avoids a
floating-point MLF intermediate. It writes separate text/MTP and preserved
vision packs, complete tensor maps, tokenizer data, provenance, and authoring
receipts:

```powershell
python tools/author_safetensors_mlf_candidate.py --source-root SOURCE --source-identity SOURCE_IDENTITY.json --policy PRECISION_POLICY.json --output-root NEW_CANDIDATE --model-id MODEL_ID --contract q4_k_g256
python tools/audit_safetensors_mlf_candidate.py --source-root SOURCE --source-identity SOURCE_IDENTITY.json --policy PRECISION_POLICY.json --candidate-root NEW_CANDIDATE --output NEW_AUDIT.json
```

The source identity is a complete `lokai.hf_repo_file_download.v1` manifest
with exact pinned file sizes and SHA-256 hashes. The precision policy must
match its repository, revision, and actual config hash, and cover every source
tensor exactly once. Each `tensor_policies` row supplies `name`, `source_file`,
`dtype`, `shape`, `payload_bytes`, `category`, and a boolean
`conversion_eligible`. Offsets come from the verified container header; any
policy-provided `data_offsets` must match it. Only the explicit
`routed_expert` role is eligible for conversion in this author. Other roles,
including I64 addressing controls, remain byte-preserved. This conservative
authoring recipe is not a claim that other quantization recipes are invalid.

The auditor rehashes the source and checks complete role coverage, MLF
geometry, component identities, all preserved payloads against source slices,
and quantized source/output provenance. Packed-block self-consistency and
hashes do not establish capability preservation. Follow these checks with
the selected architecture's source admission, operator tests, full-response
quality, sustained work, and cold/warm/retained-context measurements.

The single-tensor API `stream_quantize_safetensors_tensor` in
`tools/stream_quantize_mlf_low_bit.py` can also be used independently. Full
container hashing is optional there because the pack author already hashes
each source file once. Publication of each tensor is atomic and never silently
overwrites an existing output without explicit `force=True`.

Tokenizer data and chat protocol are separate checks. The public exporter
`tools/export_hf_tokenizer_to_lokai.py` converts supported BPE data without
executing model repository Python. BPE parity does not qualify a new
structured-chat or multimodal encoder. Keep source generation stop IDs
separate from any architecture-specific n-gram padding ID.

## Phase Memory Ownership

Budget more than packed model weights. Include derived Q8/BF16 weights, the
output head, index-key storage, GPU KV, selected-KV caches, prompt temporaries,
expert caches, and driver workspace. Logical context capacity is not a promise
that all its state can remain on the accelerator.

Retire graph consumers before freeing their buffers. Return prompt-only query
and selection scratch before decode restores its expert working set. Retire
decode-only derived weights before wide prefill needs that memory again.
Preserve durable KV/recurrent state for retained appends. An empty static-expert
list is not proof that the layer's host expert catalog was registered.

Every candidate must survive a second request on the same owner, a retained
append, and a fresh owner. A completed first answer does not qualify a repeat
that failed. Report complete request wall alongside prefill and decode; a
higher decode rate can still make the overall request slower.

The opt-in `LOKAI_QWEN4EXP_CUDA_SOURCE_PROJECTION_PREWARM_CANARY=1` experiment
prefetches eligible common native-source projections before routed experts
consume the common cache. Its receipt reports eligible and resident bytes;
partial residency is not reported as full residency. Lookup tables, routed
experts, input/output embeddings, and inactive MTP tensors are excluded from
this common-projection pass. It does not qualify fused MoE support or promise
that the available memory is sufficient. Keep it separate from default
selection until complete-work measurements justify admission.

## Quant And Kernel Path

The optional `native/lokai_backend_cuda/providers/q4_k_mmq` module now exposes
format-specific pointer-group admission through
`lokai_q_mmq_pointer_group_supports(ggml_type)`. Q2_0 uses 64-value blocks;
Q4_K uses 256-value blocks. A provider exporting the old pointer-table symbol
alone does not establish Q4 support. Bind the actual library SHA256 and use
the format's MMQ activation quantizer, not the decode Q8 buffer layout.
The module reuses attributed, pinned upstream MMQ primitives; Lokai still
owns MLF mapping, execution, memory ownership, routing and receipts.

Experimental controls include `LOKAI_QWEN4EXP_CUDA_MOE_POINTER_GROUP_MMQ_PREFILL`,
`LOKAI_QWEN4EXP_CUDA_HYPER_MATERIALIZED_NORM_PB1_CANARY`, and
`LOKAI_QWEN4EXP_CUDA_BF16_VECTOR_PB1`. These are not product qualifications.
For a new representation, compose prompt scheduling, recurrent attention,
indexed attention, common projections and expert kernels separately. A fast
PB1 kernel or a shared architecture name does not select a complete profile.
Measure cold/warm complete responses and retained work with realistic context;
keep profiler timings and overlapping-device runs out of qualification rates.

Each packed format needs four independent truths:

1. byte layout and dequantization/reference math;
2. decode-shaped matvec behavior;
3. prompt-shaped matmul or row-batch behavior; and
4. architecture transforms, such as activation rotation, that must occur before
   the packed dot product.

Benchmark at the actual row and column shapes the runtime will select. Record
kernel count, transfers, synchronization, resident reuse, and fallback reasons,
not only tokens per second. A fast kernel hidden behind repeated host-visible
boundaries is not a fast model route.

### Bind a CPU candidate before tuning it

This is a developer test, not part of ordinary desktop setup. In the full
stack, use a module you built or trust: inspecting a native module loads
code. Start with a separate output directory. Use the pack's existing
verified inventory. If you authored the pack, make its inventory once with
`python tools/build_mlf_pack_identity_manifest.py --model-id ID --pack-dir PACK --out identity.json`.
Keep the inventory outside the pack. A local inventory identifies files;
it does not establish where they came from or grant a release signature.

For example, on an AVX2 machine using the Qwen3 4B Q4_0 CPU module with
block prefill and the integer kernel compiled in, substitute the actual
paths and pack ID in this command:

```sh
python tools/build_native_model_candidate_binding.py \
  --runtime-package-dir "$SPINE" --model-module "$MODULE" \
  --pack-root "$PACK" --identity-manifest "$IDENTITY" --pack-model-id "$PACK_ID" \
  --out-root "$NEW_CANDIDATE" --tokenizer-relative-path tokenizer.json \
  --cpu-projection-mode avx2_classic_integer \
  --prefill-mode block_major_causal_canary --blockwise-prefill-min-rows 16 \
  --context-capacity-rows 8192 --maximum-prompt-rows 7168 --maximum-steps 1024
```

`SPINE` is the directory containing the runtime package's `__init__.py`.
`PACK_ID` identifies this exact recipe. Omit `--pack-model-id` when it is
the same as the module's model ID. For modules declaring multiple IDs or
formats, select the matching `--model-id` and `--qtype`. Use the actual
tokenizer filename. The row budget is an example, not a model limit.

Check `candidate_binding_receipt.json` for `model_pack.identity_inventory_verified`,
the recipe ID and `cpu_projection.candidate_mode`. A standard flat inventory
must match every file, size and digest. A custom identity format needs
module-specific verification. A compiled projection still needs a compatible
CPU. The receipt is not a benchmark or an installation. Test the actual
loaded path with a complete task and a changed follow-up. Check that the
answer preserves times, quantities and who each instruction applies to.

## Qualification Contract

Every performance claim must bind:

- model and source representation identity;
- module, component, tokenizer, and tensor-map identity;
- hardware, driver, backend, NUMA, and memory placement;
- prompt rows, decode steps, batch/row geometry, and cache state;
- output token or accepted numerical parity;
- cold, warm, setup, prefill, decode, and complete request wall time; and
- selected path, fallback path, and production-admission state.

Keep the last known good route available until the new profile passes. New
artifact hashes require requalification; they do not require changing the ABI.

For a new checkpoint or quantization, prove two dispatch rows independently:
single-token decode and wide-prompt prefill. A model that admits one row is
supported mechanically, not necessarily performant on the other. Use the
same tokenized workload when comparing representations and report answer
correctness and generated length separately from throughput. A shorter output
must not stand in for a faster decode lane. When profiling, rank device costs
against the target wall-time reduction before deciding which kernel to replace.

An installed model entry is not an execution recipe. Preserve its referenced
engine policies when overlaying a newer catalog, including deployment-local,
opt-in recipes. The private release builder checks this dependency and records
the input and composed registry hashes; it does not silently replace a newer
canonical policy with an inherited recipe. Keep private recipe inputs outside
public export. Test the installed catalog with the current source tests, and
include every referenced qualification file in the selected artifact.

Resolve deferred model/hardware policies before creating a persistent native
session, using the verified binding and actual request geometry. Apply that same
resolved policy plan during execution. Providers may capture device-state,
fusion, or residency options at construction; setting them only for execution
can select a path the session never initialized. Test both phases with the
public resolver, including environment restoration, measured-map precedence,
and rejected binding reselection. A correctly selected execution policy alone
does not prove that the native owner was created with its required controls.

For same-response continuation, distinguish new prompt tokens from the pending
generated token. An exact continuation can process zero new prompt tokens while
advancing one previously selected token. Prove full output-token equality and
natural completion against an uninterrupted answer, plus actual retained-state
reuse. Keep adaptive completion enabled for the split lease: a fixed-budget
fixture does not establish an admissible Warden-managed continuation.

## Trace Width And Repair

Declare the actual `execution_limits.maximum_topk_trace_width` supported by
the native module. A whole-session module that sizes trace output from each
request can declare the boolean binding feature
`runtime_features.request_scoped_topk_trace_width`. The host then uses the
declared native trace capacity rather than a legacy `q4_runtime.top_k`
projection-buffer setting. Fixed-width legacy modules retain their payload
bound. A feature declaration is not performance or quality qualification.

Check the emitted trace, not just environment variables: verify the frame
index, payload SHA-256, per-row width, selected-token alignment and source
identity. ActionSession and Engine Chat have surface-scoped `TRACE_TOP_K`
controls that feed the lower-level `LOKAI_PHASE_B_RICH_TRACE_TOP_K` setting.
An installation requesting teacher capture must wire all relevant scopes.
Top-k and expert-routing traces alone do not prove activation-feature capture
or a trained adapter/predictor.

A reasoning-only planner result is an absent action, not an infrastructure
failure or an executable proposal. Preserve its native receipt and let the
planner's normal format-repair path request another proposal. Cancellation,
authority validation and incomplete-native-segment admission remain separate.

## Check The Packaged Runtime

From a freshly extracted full package, before downloading any weights, check
that the shipped catalog agrees with the runtime:

```powershell
python tools/validate_public_runtime.py --source-release --max-text-bytes 0 --fail-on-error
```

For an installation with downloaded model packs, omit `--source-release`.
A catalog check does not establish inference speed or permission to publish.

If the experiment needs protected ASR maps, key material, private policy
state, or user data to compile or run, the boundary is wrong. Move the generic
execution contract into the public engine and keep only deployment-specific
selection evidence private.
