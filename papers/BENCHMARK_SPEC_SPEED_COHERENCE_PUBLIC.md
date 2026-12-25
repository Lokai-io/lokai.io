# Public Benchmark Spec: Speed + Coherence

## Status (2026-12-20)
- Measurement protocol for public engineering reports, not a license grant.
- Report performance without hiding output quality, determinism or costs.

See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md) for a worked example. Short fixtures below are
component diagnostics. For a product claim, also run a complete task with
a follow-up, a restart, and an independently checked result. Separate
reserved capacity, actual input, reused positions and new tokens. Time
load, first visible output, sustained generation and task completion
separately. Record actual hardware placement, history precision, and the
model, tokenizer, module and build identities for both runs.

## Why this exists
Most benchmarks only publish throughput (`tok/s`) and latency.  
This spec requires **speed + output stability** so optimization claims are defensible.

## Claim Rules
- Do not claim “faster” unless parity/coherence gates pass.
- Do not claim “same quality” without output checks.
- Publish failed runs and mismatches with the same visibility as successful runs.

## Standard Test Lanes
Run each lane with fixed prompts, fixed seeds/settings, and fixed hardware.

1. **Latency lane**
   - `prompt_batch=1`
   - `steps=16` (or fixed token target)
   - Greedy decode (`temperature=0`, `top_k=1`)
2. **Throughput lane**
   - `prompt_batch=8` or `16`
   - `steps=8`
   - Same decode settings as latency lane
3. **Teacher / top-k lane**
   - Fixed `top_k`
   - Capture top-k artifacts with deterministic settings

## Required Metrics (publish all)
1. **Throughput**: aggregate `tok/s`
2. **Latency**: p50/p95 token latency
3. **Stability**: parity match rate (`token_ids`, and top-k artifacts when enabled)
4. **Quality guardrail**: coherence regression rate on locked prompts
5. **Resource profile**: GPU util avg/p95/max, VRAM max, CPU utilization

## Acceptance Gates for Optimizations
An optimization is accepted only if:
- Parity is exact for required artifacts:
  - Greedy lane: `token_ids`
  - Teacher lane: `token_ids` + `logits_topk` (+ `logits_topk_steps` when captured)
- Target lane speed improves by at least the configured threshold (recommended: `>=10%`)
- No material regression in non-target lane (recommended guardrail: `<5%` loss)

## Run Discipline
- Change **one performance seam at a time**.
- Keep prompts/model/settings/hardware fixed across A/B.
- Run at least 3 repetitions and report median + dispersion.
- Separate warm and cold runs; label both.

## Artifact Pack (minimum)
For each A/B run, publish:
- Run metadata (`model`, quant, device, env toggles, prompt file hash)
- Timing profile (`prepare`, `prefill`, `decode_core`, `output`, `total`)
- Hardware samples (`*.hardware.jsonl` or equivalent)
- Output artifact (`out.jsonl`)
- Parity report (`match=true/false`, mismatch details)

## Reporting Template
Use this exact summary block:

```text
Benchmark: <name>
Lane: <latency|throughput|teacher>
Model/Quant: <id>
Hardware: <cpu, gpu, ram>
Baseline: tok/s=<...>, total_ms=<...>, output_ms=<...>
Candidate: tok/s=<...>, total_ms=<...>, output_ms=<...>
Parity: <MATCH|MISMATCH> (<artifacts checked>)
Decision: <ACCEPT|REJECT>
Notes: <bottleneck moved from X to Y>
```

## Anti-Gaming Rules
- No prompt cherry-picking after seeing results.
- No hidden environment changes between A/B.
- No dropping failed runs from published summary.
- No metric substitution (example: replacing token latency with request latency) without explicit label.

## Suggested Public Language
- “Optimization accepted with exact parity on required artifacts.”
- “Speedup measured on locked benchmark lanes with reproducible metadata.”
- “Current bottleneck moved from `<X>` to `<Y>` based on profile traces.”

