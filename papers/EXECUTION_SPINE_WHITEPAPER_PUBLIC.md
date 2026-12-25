# When conversation history fits on an older graphics card

Lokai execution spine | Engineering report | 21 December 2026

## Abstract

We tested whether reducing the space used for conversation history could
help two older graphics cards run the same four-billion-parameter language
model. On a 3 GiB Radeon, the first response rose from 12.50 to 34.11 decode
steps per second. On a 4 GiB GeForce, it rose from 20.64 to 21.77. The
larger change occurred where the smaller history also changed what fit on
the card. The output token sequences matched across all four runs, but
the answer omitted a requested detail. This is an engineering observation,
not a product speed, accuracy or compatibility guarantee.

## What changed

A model keeps past keys and values (KV) so the next word can take earlier
text into account. If that history no longer fits next to weights and
working memory, placing some of it in system memory can be expensive.
Changing the precision of **stored history** is a different decision from
compressing weights or changing the arithmetic used to compute attention.

The execution spine separates the model's layout and graph from the
backend's device buffers and commands. In this Vulkan experiment the
Qwen3 module planned which complete layers of history would fit in the
supplied memory budgets. The backend kept the chosen buffers available for
subsequent work. We varied history storage between paged 32-bit floats
(FP32) and packed 16-bit floats (FP16). Attention calculations used FP32
in both cases. No fast half-precision or 8-bit arithmetic is implied.

For this model, a single position across 36 layers occupies 294,912 bytes
in FP32 or 147,456 in FP16. Reserving 3,584 positions takes 1,008 or 504 MiB
of KV payload respectively, before other allocations. That difference can
move an entire workload across a memory boundary. It does not double the
speed of the processor.

## Matched experiment

We used the same development executable and Qwen3 4B Instruct 2507 model
pack, with Q4_0 matrices and a tied output head, on Linux. Each card was
connected at PCIe 3.0 x8. The Radeon Tahiti had a 2,720 MiB local budget
and tile/split settings of 8/8; the GTX 960 had 3,650 MiB and 4/4. The
system-memory budget was 1,280 MiB. These are test settings, not recommended
limits for other devices.

The first request was a 2,106-token handoff. A second request added 35
tokens to 2,151 reused positions. Prompt processing includes the first
prediction. The timed generation portions covered 45 and 38 subsequent
steps. This excludes model load, verification and graph construction.
Each row is **one run** with automatic placement, not a distribution or
a test of every reserved position.

| Device | KV | Layers with local KV | Input tokens/s | Decode steps/s | Follow-up steps/s |
| --- | --- | ---: | ---: | ---: | ---: |
| Radeon Tahiti | FP32 | 19/36 | 35.20 | 12.50 | 12.17 |
| Radeon Tahiti | FP16 | 36/36 | 83.17 | 34.11 | 34.10 |
| GTX 960 | FP32 | 36/36 | 36.12 | 20.64 | 20.50 |
| GTX 960 | FP16 | 36/36 | 37.44 | 21.77 | 21.46 |

An earlier fixed-placement test, reported in the engine preview's
`HARDWARE.md`, used 18 rather than 19 local FP32 layers on the Radeon.
Its FP16 decode measurements were 34.12 and 21.76 steps/s. These are
separate observations, not extra precision on the rows above.

## What the result means

On the Radeon the change improved measured first-turn decode by a factor
of 2.73; on the GTX it was 1.05. This is consistent with avoiding accesses
to off-card history. It does not isolate transfer costs from packing,
kernel behavior, cache effects or driver variation. In particular, the
Radeon comparison changes both precision and placement. To isolate them,
hold the local layer count fixed across formats, then vary only that count
within one format. Record bytes transferred, synchronization and device
time as well as elapsed time. Repeat in alternating order.

Matching token digests on each turn show reproducibility on this example,
not correctness. The model remembered a binder identifier but left out a
pending repair. A separate 8-bit storage experiment included that detail
with different wording and lower throughput than FP16 here. We have no
basis to rank the formats by answer quality from this sample. Neither is
an approved default for other models, languages or context lengths.

## One Q8 model on two cards

A separate experiment used the same Qwen3 4B Q8_0 pack and FP16 history
on the same Linux host. A single card could not hold that entire model
in our budget. Instead of reading some layers from system RAM on every
step, we kept a contiguous group of layers and their history on each card.
A two-card run copies the active hidden rows through host memory at one
boundary per prompt tile or decode step (10,240 bytes per row, read then
written). This describes the payload, not total bus traffic. The devices
execute their segments in order. This is not two requests in parallel.

| Device order | Local weight layers | Local history layers | Input tokens/s | Decode steps/s |
| --- | ---: | ---: | ---: | ---: |
| Radeon alone | 22 | 14 | 13.07 | 3.38 |
| GTX alone | 31 | 16 | 22.45 | 7.44 |
| Radeon then GTX | 21 + 15 | 21 + 15 | 50.88 | 20.46 |

All three processed 227 input tokens, made 180 more predictions after
the first and then reused 407 rows on a 40-token follow-up. Each used
1,280 reserved rows, a four-row tile and four projection splits. Device
budgets were 2,720 and 3,650 MiB. The single-card controls allowed 2,304
MiB of system storage; the pair allowed 80 MiB per card. The generated
token IDs matched for each turn. No weights were requantized. The first
answer misplaced a resolved alarm under pending work.

With 3,584 rows reserved, an eight-row tile and eight splits, the automatic
cut moved to 19 + 17. On the 2,106-token task, that order gave 50.74 input
tokens/s and 20.18 decode steps/s. Reversing card order moved the cut to
27 + 9 and yielded 41.39 and 18.76. Both missed the pump inspection after
the operator marked a different repair complete. These are single runs,
not a universal device ordering or a quality ranking of Q4 and Q8.

At 8,192 reserved rows the cut moved to 17 + 19. A longer request with
7,287 actual input tokens ran at 40.44 input tokens/s and 16.73 decode
steps/s. The follow-up reused 7,339 rows, recalled the binder ID and
listed both remaining tasks. With 32,768 requested rows the planner
reported room for just 9 + 13 layers and stopped before a full upload.
Neither the shorter miss nor the longer success establishes reliable
long-context recall.

## How to check the parts you have

From the root of a source preview containing the Vulkan module, use a
Rust toolchain and a working Vulkan driver:

```text
cargo run --release --locked --manifest-path native/lokai_model_qwen3_vulkan/Cargo.toml --example attention_check
```

The example needs no model. It checks a device calculation against a CPU
reference with corresponding storage precision. Cases include the 128-row
page boundary, a partial tile and replacing a suffix. A pass is evidence for
the arithmetic tested, not a reproduction of the whole-model timing table.
The pack, tokenizer, development host and private input are not in this
example. A separate `vulkan_chat` example in the preview accepts a matching
local pack. Its shorter chat template changes the input token count. See the [extension guide](ENGINE_EXTENSION_QUICKSTART.md) for
the public interfaces.

For a new model test, use a shareable task with a known set of facts, a
changed follow-up, and a fresh launch. Hold model and tokenizer bytes,
stop rules and input tokens constant. Record requested and actual placement,
reused rows, time to first output, sustained rate and omissions. Measure
under cold and warm conditions. A good result should survive those changes
before it can guide selection. A model's advertised context window is not
a tested allocation or a proven task length.

## Where this stops

An installed product has additional jobs: choose a permitted model, explain
an action, preserve the result and restore it. In a separate Windows CPU
rehearsal the Q8 version reopened the saved result and reused 952 positions
on a follow-up. That is evidence of a particular product workflow, not
a Vulkan installation, automatic placement qualification or a claim that
a device's in-memory KV survives a reboot.

See [selection evidence](ASR_EVIDENCE_STATUS.md) for the difference between
a control-plane check and a demonstrated improvement in task outcomes.
The [benchmark protocol](BENCHMARK_SPEC_SPEED_COHERENCE_PUBLIC.md) describes
the stronger evidence needed to compare or promote an optimization.
