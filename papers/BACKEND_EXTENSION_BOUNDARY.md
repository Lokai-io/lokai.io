# Backend Extension Boundary

Status: public-facing candidate contract.
Updated: 2026-11-25.

Lokai publishes the modular engine source and accepts hardware/backend work
through a stable public contract. The extension boundary is a manifest and
receipt contract: contributors describe hardware capability, compiled module
hashes, and canary evidence; the host runtime decides whether that module
can be loaded on a specific machine.

Engine scheduling, model math, quantization, kernels, and backend execution are
public extension surfaces. Proprietary control-plane implementations and
deployment secret material remain on the other side of the sealed contract and
are not required to build an engine module.

## Public Surface

- Sanitized hardware capability probe.
- Backend extension manifest.
- Compiled module hash, size, and target metadata.
- Public policy handle requested from `public_runtime/catalog/engine_policy_registry.json`.
- Public benchmark, fallback, and quality receipts.
- Optional community review packet created only after explicit user opt-in.
- Exact public extension source-tree SHA256 and accepted source transport (`governed_community_bundle`, optional
  `git_pull_request`, or `signed_source_bundle`).
- Versioned session ABI types from `native/lokai_runtime_abi`.
- Versioned host-memory primitive-provider ABI types, reference F32 linear providers, and a packed-weight/F32-I/O
  provider built from the public quant modules.
- A file-exact, Rust-1.75-compatible Vulkan Q1/Q8 SwiGLU FFN provider with reviewed WGSL, bounded precompiled SPIR-V,
  persistent packed-source sessions, and the same stable primitive ABI used by the qualified host.

## Host Boundary

These are never required in a public contribution packet:

- Company-internal implementation or release-authoring source.
- A contributor may publish the source for their own extension through the public SDK boundary; the evidence manifest
  binds that reviewed tree by SHA256 without embedding it.
- Secrets, credentials, or host-local paths.
- Model weights unless redistribution rights and model-pack gates explicitly allow that exact artifact.

## Promotion Rule

A backend extension starts as `candidate_untrusted`. It can only move toward
runtime default use after the manifest validates, compiled artifacts are
hash-bound, hardware gates pass, canaries prove no silent fallback, and quality
or output-integrity receipts match the target task class.

Every compiled extension exports `lokai_runtime_module_v1`. Rust builders use
`native/lokai_runtime_abi`; other native toolchains use
`native/lokai_runtime_abi/include/lokai_runtime_abi.h`. The host opens one
governed native session after Phase A seals the execution contract. The module
owns its full token loop and returns module-owned output and receipt buffers
that remain valid until the host calls `release_result`. A module cannot grant
itself tools, change autonomy, replace Phase A selection, or request a Python
callback inside the token/block/projection hot path.

A module that claims live Warden/repair control must also export the optional
`lokai_runtime_cancel_session_v1` extension. The hash-first loader refuses that
capability claim when the symbol is absent. The extension is epoch-bound,
session-scoped, independently callable from a control thread, and does not
change the stable `LokaiRuntimeModuleV1` structure used by legacy modules. Its
implementation must be thread-safe with concurrent execution; cancellation
reasons are bounded to `4096` bytes.

Community modules remain sandboxed and untrusted even when their ABI is valid.
Only a separately signed, hash-bound, hardware-qualified artifact can become an
in-process module.

## Contribution Transport And Trust States

GitHub is an optional source-review transport, not an account requirement or the trust boundary. The primary product
path is a governed community bundle created by Lokai with anonymous attribution or an optional public alias. A
contributor may alternatively open a pull request containing only public extension code, tests, build files, and
documentation, or provide a separately signed source bundle. In every case, the community packet binds:

- the exact extension source-tree SHA256;
- the reproducible toolchain/build recipe and dependency lock;
- the resulting compiled module SHA256;
- the ABI/conformance receipt;
- the sanitized hardware profile and device/driver identity;
- exact output-integrity, fallback, wall-time, and resource receipts;
- contributor opt-in, provenance, license, and signature evidence.

The source PR and evidence packet are reviewed together. Merging source does not make its binary trusted. The enforced
state progression is `candidate_untrusted` -> `source_reviewed` -> `reproducible_build_passed` ->
`abi_conformance_passed` -> `contributor_hardware_evidenced` -> `independently_reproduced` -> `trusted_opt_in` ->
`default_eligible`. No stage is inferred from a later stage, and contributor hardware evidence is never self-promoting.

An accepted anonymous bundle can be materialized into the public Git repository by the maintainer release service under
a neutral community identity while preserving the packet hash and optional alias in provenance. The contributor does
not need a GitHub account. Transport metadata must not become public attribution, and the receiver should retain only
the bounded abuse/security records declared by its privacy policy.

## Hardware We Do Not Own

Lack of local hardware does not require rejecting useful source or taking the contributor's word as truth. After static
review, reproducible build, ABI conformance, sandbox checks, and source/artifact identity binding, the module may merge
only as `experimental_disabled_by_default`. Its manifest grants no Phase-A authority and the normal runtime cannot
select it without explicit experimental opt-in.

Trusted opt-in requires at least two distinct hardware reproductions, including one maintainer-controlled machine,
approved partner lab, or separately obtained test device. Receipts must bind device/driver identity, source tree,
artifact, model/shape, outputs, fallbacks, and wall time. Default eligibility additionally requires supported-shape
quality and performance gates, rollback/removal proof, signed release custody, and final project release approval. Until
those gates pass, the code can be present and useful to its author without being represented as trusted Lokai support.

## Execution Assurance Is Not Interchangeable

A backend extension, an ABI-valid module, and an executor wrapped by Phase A
are not automatically the full Lokai trusted runtime. Phase A can govern an
external executor's inputs, route, authority, cancellation, retries, and
post-generation review. It cannot recover internal visibility or intervention
surfaces that the external engine does not expose.

Full Lokai execution requires a verified native USE composition with:

- native Warden token-level observation, termination, and repair control;
- top-k trace and tensor-touch evidence;
- MLF source and model-body lifecycle ownership;
- exact source, payload, device, scheduler, and synchronization receipts;
- native device token/state ownership without an opaque per-token boundary.

An external engine such as a separately operated inference server may be an
opt-in `external_opaque_compatibility_only` lane. It must be labeled as reduced
assurance, may not silently replace a native USE route, and may not enter a
public default under the name `full_lokai_trusted_runtime`. The compatibility
lane can be useful for migration, comparison, or unsupported models, but it is
not equivalent to USE plus Warden.

A native backend extension can become one component of the full runtime after
verification and promotion. Its manifest cannot independently claim that the
complete system boundary has been satisfied.

`tools/probe_runtime_module_abi.py` refuses to load an artifact until its
expected SHA256 matches. Its optional smoke mode proves ABI and buffer-lifetime
behavior for a locally trusted candidate; it does not grant trust or promote
the module. It also reports whether the artifact claims the complete glass-box
capability mask. That claim remains unverified and never self-promotes trust.

Hash-first loading is an artifact-identity guarantee, not a permanent lock to
one Lokai-built binary. A source or toolchain change produces a new artifact
identity and invalidates evidence bound to the prior bytes. When the model,
backend, quantization, hardware, ABI, and request shape still fit the qualified
policy but only an artifact identity changed, the policy controller keeps the
last-known-good fallback and emits a
`lokai.runtime_policy_requalification_request.v1` candidate. The handoff
contains the current and previously qualified hashes plus the ABI, parity,
performance, hardware-envelope, qualification-reseal, and registry-reseal
gates. It grants no execution authority. A local developer or Lokai can run
those gates and seal the new exact hash without modifying the stable ABI or
pretending that old measurements apply to new bytes. Model, backend, shape, or
hardware mismatches remain ordinary rejections rather than requalification
candidates.

`tools/probe_primitive_module_abi.py` applies the same hash-first rule to the
separate `lokai_primitive_module_v1` entry point. Its smoke proof executes one
exact host-memory F32 linear projection using caller-owned buffers and a full
create/execute/release/destroy lifecycle. The declared backend can be CPU,
CUDA, Vulkan, DirectML, or XPU. The public CUDA example owns a private CUDA
context behind that host boundary; CUDA-device and Vulkan-buffer sharing remain
reserved, unqualified contracts.

`--smoke-vulkan-q1-ffn` exercises the complete host-staged Q1/Q8 Vulkan FFN
provider twice. It independently checks gate/up projection, SwiGLU, Q8
activation, down projection, numerical error, output identity, and reuse of the
same content-addressed packed sources on the second call. The provider owns its
Vulkan resources and one completion boundary internally; it does not expose a
raw Vulkan queue or claim a zero-copy host contract.

The public execution-plan tool can also author a shape-bound host-staged CUDA
F32 projection plan. The runtime loader independently validates that plan's
buffers, node, budgets, epochs, backend, and identities against a host-issued
device lease before launching the exact hash-bound provider. This joins the
public plan and primitive contracts while the runtime scheduler retains device
ownership.

## User Experience

Non-technical users should not need to understand this boundary. The product
surface should show a simple hardware capability state, available acceleration
lanes, and whether a community/share packet is private, review-ready, submitted,
or promoted. Advanced users can inspect the manifest and receipts when they want
to contribute backend support.

## What Exists Today

| Surface | Available now | Remaining integration |
| --- | --- | --- |
| Native session ABI | Rust types, matching C header, hash-first lifecycle probe, and epoch-bound cross-thread cancellation extension | A qualified model/backend implementation and its host admission |
| Primitive provider ABI | Rust/C types, independent CPU and CUDA C providers, backend-aware hash-first probes, host-integrated F32 linear canary, request-owned real-model F32 projection binding, and a complete public Vulkan Q1/Q8 SwiGLU FFN provider | Zero-copy GPU buffer/synchronization contracts, additional qtypes/primitives, full-model bindings, and multi-device performance qualification |
| Hardware contribution | Sanitized manifest, artifact hashes, one-command local runtime-module workbench, structural model execution-plan SDK, bounded host-staged CUDA plan/lease admission, opt-in review packet import | Device-buffer/zero-copy lease binding and performance-qualified model-hotpath providers |
| Model packs | Public GGUF/safetensors inventory and exact-byte MLF authoring, source registry, installer, artifact validation, exact N-gram conditional-memory addressing, all packed quant decoders needed by the current Qwen3.8 proof pack, generic packed projection dispatch, a stable-ABI reference provider, and the reviewed Qwen4Exp architecture reference crate | Additional architecture-family bindings, accelerated providers, and full-model Hugging Face F32 reference qualification |
| Workflow plugins | Capability contracts, input schemas, provider integration and action receipts | A unified builder that packages a deployment without private user state |
| Workflow/logit adapters | Public contribution rules and model-bound artifact contracts | A complete public training/evaluation/export workflow |

The ABI fixture is an echo implementation, not inference. Passing it proves
that a separately compiled module can create a session, execute, return owned
results, release them, acknowledge an epoch-bound cancellation request, and
reject later work on that cancelled session. It does not show that a new GPU or
model is supported.
The public SDK now includes source-weight authoring for GGUF and safetensors: a
contributor can inventory or convert exact tensor bytes into MLF, emit a stable
tensor map, and bind the complete pack identity through the public SDK. The
reviewed Qwen4Exp architecture binding is now present,
but additional families, device-hotpath primitives, and complete reference
qualification remain incomplete, so this is still not a universal
model-development kit. A module does not automatically inherit every existing
engine optimization.

The public source also includes `native/lokai_conditional_memory`, a small
dependency-free Rust reference for exact EOS-aware N-gram addressing and
bounded row gathering. It includes the public Qwen4Exp address formula and a
real-pack probe for Qwen3.8-Flash-Next. This is model arithmetic from the
upstream architecture and remains independent of Phase A policy selection. The crate proves cached
context equivalence and byte-identical memory/file gathering, but it does not
select residency, prefetch, hardware placement, trust, or production routes.
Those decisions remain governed by the host and require separate qualification.

`native/lokai_quant_iq4_nl` provides the matching dependency-free packed-row
decoder. Its synthetic tests pass on Windows and Linux, and real Qwen3.8 Flash
Next PLE rows decode to byte-identical F32 output versus the independent
`gguf` implementation at both 48-row and 2,048-row proof shapes. This qualifies
the storage-format primitive only. It does not qualify Qwen4Exp architecture
math, logits, generated tokens, useful output, or a trusted runtime route;
those remain bound to the Hugging Face F32 reference ladder.

The public source closure now also includes the reusable `native/lokai_quant_*`
crates for plain F32/F16/BF16, Q2_0, Q3_K, Q4_K, Q5_K, Q6_K, IQ4_NL, IQ4_XS,
Q4_0, Q5_0, and Q8_0 storage. `native/lokai_quant_dispatch` exposes those
implementations through one fail-closed `PackedMatrix` descriptor instead of
requiring an architecture crate to own a format-specific call for every tensor.
`native/lokai_quant_dispatch_module` carries the same operation across the
stable primitive ABI as `lokai.packed.linear.cpu.v1`, with caller-owned F32
input/output buffers, no dense-weight materialization, and an optional output
SHA256 receipt.

The qualified host loaded the exact hash-bound Linux provider and reproduced
the scalar reference exactly on real Qwen3.8 Q6_K, Q4_0, Q5_0, and Q8_0
samples. It rejected both a forged storage descriptor and a tampered execution
contract before execution. This proves the public extension path is usable for
packed model arithmetic through the stable contract. The provider
remains an untrusted CPU reference: contributors may replace its internals with
qualified hardware-specific execution, but no provider inherits model trust,
production routing, or host authority automatically.

The public Vulkan provider in `native/lokai_vulkan_q1_provider` is a stronger
backend example than a single projection wrapper. It owns gate/up, SwiGLU, Q8
activation quantization, down projection, command submission, completion, and
packed-source reuse as one session. Its normal build depends only on the public
source closure and runtime contract. A clean NUC candidate executed the
deterministic four-row FFN fixture at normalized RMS `2.66e-7` and proved that
the second call reused the loaded sources.

The same reviewed source closure compiled on the tower with Rust `1.75.0` and
passed on a GTX 960, Radeon Tahiti, and Intel Haswell GPU. Those drivers support
the required integer-dot operation but report packed signed dot as not
accelerated. Lokai therefore admits the semantic operation, records the false
acceleration property, and ranks a truly accelerated device first when one is
available. The tiny warm fixture measured about `0.17 ms`, `2.92 ms`, and
`2.62 ms` respectively. These are ABI/numerical/lifecycle measurements, not
full-model quality, throughput, or default-route promotion claims.

The public `tools/probe_primitive_module_abi.py --smoke-packed` path lets an
extension author perform the same ABI-level conformance check independently. It
uses a deterministic Q8_0 fixture and requires exact F32
output, an exact output SHA256, and a packed-provider receipt. The reference
DLL and `.so` passed on Windows and Linux. The public probe establishes
interoperability only; host admission and promotion remain separate.

## What Model Optimization Means Today

A contributor can optimize a model today by implementing a complete native
session module. That module may use the public model pack, upstream architecture
specification, MLF metadata, its own kernels, and its own token-loop lifecycle.
Lokai can hash, inspect, sandbox, qualify, and govern that module at the session
boundary through the public runtime contract.

A contributor can now implement and independently qualify a bounded primitive
provider against stable tensor role, shape, stride, storage-format, memory-domain,
access, device-identity, lifecycle, and receipt fields. The qualified transport
contracts now include both host-memory F32 linear and packed-weight/F32-I/O
linear projection. A provider may perform either operation on an accelerator it
owns privately, as the public CUDA Driver API example does, without receiving
host-owned scheduler state or device handles.

The qualification runtime has also proven that this ABI can enforce a
role-specific mixed-storage contract for packed Q1 weights with F32 input and
output across x86-64 and AArch64. That proof does not make Q1 part of
the public SDK yet; its model binding, full-model parity gate, performance gate,
and distribution posture remain unpromoted.

A runtime host adapter now loads an exact hash-bound provider, enforces module,
primitive, backend, storage, memory-domain, access, and execution-contract
policy, copies its receipt before release, and supports either strict rejection
or an explicitly receipted built-in fallback. Both public Rust and independent
C providers passed this boundary with exact F32 baseline parity.

A contributor can now replace one bounded host-memory F32 projection primitive
inside Lokai's model hot path. The provider is loaded once per request
and admitted only for exact module, primitive, semantic-role, source-qtype,
model-config, tensor-map, canonical-shard-root, and artifact identities. The
reference provider completed 884 attention-output projections in a full-depth
Gemma 3 1B request with exact token, text, and ordered top-k parity. It was
slower than the built-in route, so the contract is qualified but the reference
provider is not performance-promoted.

The public contract keeps execution-island plans, tensor-touch state, Phase-A
selection, and unrestricted scheduler services under runtime-host ownership. A
new Q4 projection, Vulkan attention implementation, or model-family FFN binding
therefore cannot yet automatically inherit the built-in gas-pedal path.

The public release builder continues to block `native/lokai_model_*` source as
a class, with one file-exact reviewed exception for
`native/lokai_model_qwen4_exp_core`. That crate exposes bounded Qwen4Exp PLE,
linear-attention, indexed full-attention, packed projection, router, selected
expert, shared-expert, and deterministic scatter math. It does not expose
storage lookup, hardware placement, cache policy, prefetch, Phase-A routing,
trust, or scheduler ownership. New files in that crate and every
other model-family crate remain denied until separately reviewed and added by
exact path.

The public optimization layer now provides a structural execution-plan IR. The
remaining executable device layer must provide:

- Host-integrated architecture bindings for attention, normalization, FFN/MoE, state, output,
  and multimodal components.
- Performance-qualified qtype and fused-primitive implementations against the
  public exact numeric contracts.
- Backend-safe device-buffer and synchronization binding without Python calls
  in the hot path.
- Enforcement of the declared scratch, source, transfer, and completion semantics.
- Standard tensor/top-k parity, quality, fallback, and wall-time receipts.
- A public reference implementation and profiler for the stable execution
  contract.

Until the remaining device contracts are implemented and qualified,
documentation and UI must label CUDA/Vulkan community providers as bounded ABI
candidates rather than claiming complete device-hotpath qualification.

Host admission is now proven for the bounded host F32 linear canary. The text
above remains applicable to GPU-device admission. Unknown native modules must
remain process-sandboxed: an in-process ABI boundary is not a memory-safety
boundary against malicious native code. Raw CUDA/Vulkan handles, queues,
streams, command buffers, or allocator ownership must not be handed to unknown
in-process providers. A future device contract must use host-owned borrowed
capabilities with bounded scratch, explicit completion epochs, and identity-
bound receipts.

Definitive host-integration receipt:
`quarantine/protected_primitive_host_external_proof_20260927/protected_primitive_host_external_qualification.json`.

Definitive real-model hotpath receipt:
`quarantine/external_primitive_model_hotpath_gemma3_bf16_kv_full26_fullvocab_s8_requestscope_20260927.json`.

## Public-Only Tower Proof

On 2026-09-27, the generated public candidate was copied to the tower with
`native/lokai_runtime_abi` and `tools/probe_runtime_module_abi.py`. The exported
fixture compiled independently with Rust `1.75.0`, loaded through ABI v1, completed the
full session lifecycle, and returned the exact fixture tokens. An intentionally
wrong artifact SHA256 failed before dynamic loading. The module remained
untrusted and non-promotable.

That experiment found and repaired two old-toolchain compatibility defects and
one packaging defect: the probe was promised but missing, public staging omitted
the missing allowlisted file silently, and unnecessary const/unsafe assumptions
did not compile on Rust `1.75.0`. Public staging now fails closed when any
explicit SDK file is absent or blocked.

Definitive receipt:
`quarantine/public_runtime_abi_tower_20260927/tower_public_runtime_abi_qualification.json`.

For a locally authored or otherwise trusted fixture:

```sh
cargo --version
python tools/backend_extension_workbench.py --extension-id example-runtime
```

That command builds the included CPU fixture offline, verifies the exact artifact
hash before loading it, exercises create/execute/release/destroy, and emits a
local `qualified_candidate_untrusted` evidence directory. It never uploads,
shares, signs, trusts, or promotes the module. To qualify an already-built
candidate for another supported backend:

```sh
python tools/backend_extension_workbench.py --backend vulkan --extension-id example-vulkan --artifact PATH_TO_MODULE
```

For a primitive provider, declare the narrower module kind explicitly:

```sh
python tools/backend_extension_workbench.py --module-kind primitive --backend cuda \
  --extension-id example-cuda-linear --artifact PATH_TO_MODULE
```

The underlying individual commands remain available for debugging:

```sh
cargo build --manifest-path native/lokai_runtime_abi/mock_module/Cargo.toml
python tools/probe_runtime_module_abi.py PATH_TO_MODULE --expected-sha256 EXPECTED_SHA256 --smoke --out abi_receipt.json
python tools/backend_extension_manifest.py --backend cpu --extension-id example-runtime --compiled-artifact PATH_TO_MODULE --receipt abi_receipt.json --out extension_manifest.json
python tools/backend_extension_manifest.py --validate extension_manifest.json --fail-on-error
```

The probe loads native code. A matching hash establishes file identity, not
permission to execute an unknown binary; it is not an operating-system sandbox.
The manifest command records receipt hashes rather than embedding raw receipts.
No sharing occurs unless the user separately selects an opt-in sharing workflow.

## Workspace Maps And Export

Workflow definitions, role/delegation relationships, model tensor shapes, and
ordinary file inventories can be public when their source content is cleared.
They use the same declared extension contracts, schemas, and receipt formats as
the rest of the public SDK.

Derived deployment indexes and numeric sidecars carry local selection state.
They are local runtime data, not public plugin content. Keep them local and
rebuild them from authorized project material on each deployment. A compiled
implementation does not encrypt the files it produces or prevent a machine
owner from inspecting local state.

The release scanner checks recognized JSON/JSONL map structures and numeric
sidecars even when renamed or nested outside the usual memory directory.
The hardware manifest builder redacts recognized map payloads, and its validator
rejects unredacted payloads anywhere in a submitted manifest. These checks
supplement provenance review; arbitrary encodings and unknown structures still
require review. Do not label an entire workspace export public-safe merely
because its engine is compiled.

A deployment plugin should carry portable workflow/role contracts, declared
capabilities and reviewed defaults. It should not carry a user's project index,
contacts, credentials, private traces, or local execution state. Local indexing
and capability admission bind that plugin to the receiving user's environment.
