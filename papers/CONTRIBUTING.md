# Contributing to Lokai

Updated: 2026-12-20.

## How to help today

Report a bug, describe a workflow you want, or share a reproducible timing.
Include the build identifier, OS, CPU or GPU, memory, steps, expected result,
and what happened instead. For timings, separate prompt processing from
generation, and say whether this was a first run or a follow-up. Replace
private data with a small example you can share.

The [freeware license](WORKSPACE_LICENSE.txt) permits private experimentation under
its terms. We welcome feedback. We are not accepting code or documentation
for incorporation without separate contribution terms. Please keep patches
local until those terms are published. The checks below are useful now for
testing a private change.

Lokai publishes its modular inference engine, runtime contracts, model
architecture modules, quantization primitives, backend providers, examples,
and qualification tools so developers can inspect and extend the execution
path. The protected boundary is the ASR control plane: private selection
geometry, coordinates, deployment maps and predictors, policy/key material,
credentials, and user data are not engine extension dependencies.

Start with [ENGINE_EXTENSION_QUICKSTART.md](ENGINE_EXTENSION_QUICKSTART.md).
Use [BACKEND_EXTENSION_BOUNDARY.md](BACKEND_EXTENSION_BOUNDARY.md) for the
complete trust and promotion contract and
[MODEL_EXECUTION_PLAN_SDK.md](MODEL_EXECUTION_PLAN_SDK.md) for execution-plan
schemas.

## Choose A Contribution Lane

| Goal | Start here | Minimum proof |
| --- | --- | --- |
| Add or optimize a hardware backend | `native/lokai_runtime_abi`, `native/lokai_runtime_loader`, and an existing `native/lokai_backend_*` provider | ABI conformance, exact artifact identity, numerical/output parity, fallback truth, and hardware timing |
| Add a model architecture | An existing `native/lokai_model_*_core` crate and `tools/model_execution_plan.py` | tensor-role inventory, tokenizer and source identity, reference math, prefill/decode parity, and a bounded semantic canary |
| Add a quant or kernel | `native/lokai_quant_*` and the closest backend crate | scalar/reference parity, shape matrix, cold/warm timing, unsupported-shape fallback, and no hidden dequantization path |
| Build a whole-session runtime | `native/lokai_runtime_abi`, `native/lokai_runtime_core`, and `native/lokai_runtime_host` | owned session lifecycle, cancellation, Warden boundary, output/receipt lifetime, and zero Python callbacks in the hot path |
| Add a skill or plugin | `skills/`, `plugins/`, and the public capability contracts | typed inputs, bounded authority, action receipt, failure behavior, and user-visible documentation |

Do not begin by copying the compatibility monolith. It contains historical
implementations and experiments that are being decomposed into the modular
spine. New work should target a small crate or versioned ABI boundary.

## Development Loop

1. Inspect the nearest working implementation and its tests.
2. Define the model, representation, hardware, and request shapes the change
   supports. Unsupported shapes must remain explicit.
3. Build the smallest implementation that owns a complete useful boundary;
   avoid adding host callbacks inside token, layer, projection, or expert
   loops.
4. Compare identical source, model, prompt, output, and hardware identities.
5. Preserve failures and regressions as evidence instead of changing the gate.
6. Keep source, tests, build instructions, and sanitized receipts together.

Source review does not promote a runtime. A contribution begins as an
untrusted candidate and becomes selectable only after independent identity,
correctness, lifecycle, hardware, and rollback checks pass.

## Local Checks

Run the tests closest to the changed crate first:

```powershell
cargo test --manifest-path native/lokai_runtime_core/Cargo.toml --all-targets
cargo test --manifest-path native/lokai_runtime_host/Cargo.toml --all-targets
cargo test --manifest-path native/lokai_runtime_loader/Cargo.toml --all-targets
python tools/model_execution_plan.py --help
```

Use a single checkout. Run Cargo at the package root to share dependencies
in `target/`. For a first CPU extension, the workbench below builds a test
module without any weights, saves the evidence and discards its own compiler
scratch files. Reuse that checkout rather than making an install per change.

```sh
python tools/backend_extension_workbench.py --backend cpu --module-kind runtime
```

Before proposing a public release change, build a clean source stage and run
the public validators. Do not treat a dirty development checkout as the public
package.

```powershell
python tools/build_public_stack_stage.py --source-snapshot-only
python tools/validate_public_repo.py --help
python tools/validate_public_runtime.py --help
```

## Contribution Contents

Include:

- a concise description of the supported model/backend/hardware boundary;
- exact source and compiled artifact identities;
- reproducible build commands and dependency versions;
- correctness, semantic, cold/warm performance, and fallback receipts;
- known unsupported shapes and rollback behavior;
- license and provenance for every imported implementation or asset; and
- tests that fail when the claimed behavior is absent.

Never include credentials, private deployment paths, user prompts or data,
private ASR maps, routing coordinates, key packs, or internal model-training
corpora.

## Community Transport

If separate terms are published, a pull request, signed source bundle, or
governed community bundle could transport a contribution. None grants
permission to merge code or trust a binary. See
[COMMUNITY_CONTRIBUTION_GUIDE.md](COMMUNITY_CONTRIBUTION_GUIDE.md).

Lokai's purpose is to make capable local intelligence easier to own, extend,
and verify. Contributions should reduce the technical burden on users without
hiding what executed or weakening their control of the deployment.
