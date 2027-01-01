# Lokai measured performance

These records describe Lokai's own runs. They are not upstream model scores.
The full machine-readable table is [performance.json](performance.json).

## Prefill and decode

Prefill (tok/s) = new input tokens divided by prompt processing time in seconds.
Decode (tok/s) = output tokens divided by decode time in seconds.
Neither includes installation, activation, network, tools, review or the full request wall.
Rates can include model thinking tokens, not only visible answer text.
Each timed step in the single-token runs produces one token, which may be a
stop token. The first token may come from prefill. Some reports instead count
all generated IDs over decode time, including that first token. See the row notes.
The owner-reported phone readout is not retroactively given this instrumentation.

Qwen4's 35B A3B label means about 35 billion total parameters with about 3 billion
active per token in its mixture-of-experts architecture. It is not a dense 35B
model. Input cells show new input concisely; context-state details distinguish
appended input, reused rows and retained session size.

Tool-work rows for Qwen4 aggregate native work in a completed engineering turn.
For example, the 55,028 input tokens were processed over 22 calls with retained
context, not as one 55,028-token cold prompt. The 1,790 timed decode tokens ran
inside a 102.711-second task that also used tools. The later turn took 15.852 seconds.

Bonsai's 4,076-input row uses the median of five matched candidate runs.
Each timed 242 output tokens. Larger Bonsai rows use one complete first request
in a three-turn retained session. The 260,523-input answer missed a job ID;
it was recovered in a follow-up. No MTP was used for those runs.

Flash Next used the native mixed-precision source-derived pack. The 32,768-input
warm request generated 1,261 tokens. The model binary is identified in the JSON.
Do not compare this warm run with a cold setup time.

The 247,486-token Flash Next row is a separate test in the installed private
workspace, not a model included in the desktop downloads. The request used no
prior context. The model found orders 108, 7,591 and 15,218 in a 15,300-order
manifest. It correctly reported 19 boxes total and 7 left after the first trip.
Prefill took 200.43 seconds. Decode covered 111 of 112 output tokens in 2.65
seconds. The first token came from prefill.

The Xeon row uses a real Qwen3 4B Q8 conversation from exported source on one
24-core CPU socket and its local memory. The N100 Q4 row uses three threads.
These both completed the record-extraction task and a retained correction;
the input shapes differ.

The Radeon and GTX 960 Q4 rows use a 2,106-input farm handoff.
The next-turn answers missed a task detail. Rates are execution measurements,
not an accuracy score. The paired AMD + NVIDIA row instead uses Q8, with 19
layers on AMD and 17 on NVIDIA, FP16 KV and a system-memory host bridge.
It is a full-model layer split. Its precision and placement differ from the
single-GPU Q4 tests; those rows are not a controlled scaling comparison.

The phone row is an owner's reported on-device app readout with 647 reused
context tokens, not an instrumented benchmark. It is labeled accordingly.

## Longer chats on a 3 GB Radeon

The [portable Qwen3 runner](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-qwen3-portable-2026.12.31.3)
can use system RAM for conversation history. On the Linux tower we kept
the same Compact Q4 weights on the Radeon Tahiti and set a 2,650 MiB GPU
budget. The optional `:q8` and `:recent` modes change conversation history
precision, not model weights.

In the [complete Linux app](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-linux-2026.12.31.12),
the Radeon chat option now fits **4,096 tokens** with 16-bit history.
It keeps 29 layers of history on the card and seven in system RAM.
The installed runtime read a 3,475-token prompt at 53.2 tokens/s and
returned `PINE-729`. Asked which tree the code named, it read just 24
new tokens, reused all 3,481 prior rows and answered `PINE`. The first
reply had only six decode steps (21.5 tokens/s), not a sustained run.
Switch back to CPU for tools or up to 8,192 tokens with the same weights.

On a separate dispatch task, the same installed Radeon route read 104
tokens at 95.6 tokens/s and decoded 359 steps at 32.9 tokens/s. It kept
the three orders intact on two trips (eight crates, then six). The note
correctly specified delivery after 3 PM but omitted the number in one
summary cell. These rates exclude app startup and model loading.

| Portable setting | History layers on GPU / in RAM | Rows retained after two turns | Prefill tok/s | Short reply tok/s |
| --- | --- | ---: | ---: | ---: |
| `4096:q8` | 36 / 0 | 3,658 | 82.8 | 30.3 |
| `8192:q8` | 28 / 8 | 7,508 | 41.3 | 17.4 |

Both runs retrieved a code from before a long stretch of repeated words
and identified its tree in a follow-up without rereading the first turn.
These are short-answer rates from the extracted ZIP, not sustained decode
or a general quality benchmark. The same 8K request with 16-bit history
did not finish within 450 seconds. More system RAM adds capacity, not
necessarily speed.

On a separate dispatch task with 285 unrelated orders, the 4K reply ran
out of space. The 8K run finished, then reused 4,402 rows to recover the
gate and delivery time. It also incorrectly treated the arrival restriction
as a restriction on departure time. Remembering facts does not guarantee
correct planning.

**When accuracy matters, start with 16-bit history.** We also ran the same
short truck question through the native workspace module on that Radeon.
With 16-bit history, the 4K and 8K plans reproduced the original 2K
answer token for token: two trips of six and eight crates. With eight-bit
history, both sizes proposed putting eleven crates on a ten-crate truck.
The model weights and input were unchanged. This example shows why
compressed history is optional, not a measurement of overall accuracy.

**A middle ground for small cards.** The portable runner's experimental
`:recent` option reads the current and previous 128-token pages at 16 bits
and older history at 8 bits. With this strategy, the native Vulkan module
reproduced all 139 output tokens of the original truck answer at both
4K and 8K. This short example fits inside the precise part of the cache.
At 4K, all 36 layers of history fit on the card in 387 MiB. The module
read the 3,475-token prompt at 81.3 tokens/s, answered `PINE-729`, reused
3,481 rows and answered `PINE`. This is a separate native test, not a
change to the full app's default.

In the Linux portable runner, `8192:recent` used 684 MiB for history,
with 24 layers on the card and 12 in system RAM. It read 7,165 tokens
at 33.8 tokens/s, retrieved the code, and reused 7,171 rows for the
correct follow-up. Its short reply ran at 14.7 tokens/s. This was slower
than the all-eight-bit run above, which kept more layers on the card.

## DeepSeek V4.1 Flash

[Linux app 2026.12.31.12](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-linux-2026.12.31.12)
includes the runner for Model Workshop and the terminal. If you keep an
older app, the [optional Linux terminal runner](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-deepseek-linux-2026.12.31.9)
uses your existing app and weights without updating its Model Workshop.
Version .7 adds batched prompt attention with `--cuda --cuda-attention`. These
individual runs used two Xeon Platinum 8160 CPUs, 187 GiB RAM, NVMe, one RTX
3090, 40 workers, a 12 GiB GPU expert cache and the 418 GB Q4 lookup pack.
Only two lookup tables use Q4. The runner produces the first token during
prefill. Decode counts each subsequent token ID, including the final stop.

On .7, for a 378-token delivery question, warm time to first token was 24.19 and
23.81 seconds with batching, versus 29.81 and 29.51 seconds without.
After warm-up we tested on, off, off, on in one process, with fresh
conversation state each time. All four returned 9 with matching expert
routes. This measures prefill, not faster decode or first load.

Version .8 also aligns CPU and GPU rounding in the expert activation.
On a separate 380-token question, all four trials returned 9 with identical
expert routes, including after a different question and with GPU fusion
disabled for one trial. Each started with a fresh conversation. This is a
consistency check on this machine, not a guarantee across devices.

Version .9 batches prompt preparation. On a warm 380-token delivery prompt,
time to first token averaged 23.31 seconds with the change versus 25.32
seconds without it (7.9% less waiting). We tested off, on, on, off with no
physical reads recorded during prefill. All four runs produced the same
token IDs and expert routes. This measures one prompt on the machine above,
not cold loading or sustained decode. Larger tile settings did not reliably
beat the 64-row default.

The table below records earlier releases.

| Task and runner | First token | Timed tokens | Decode time | Decode rate |
| --- | ---: | ---: | ---: | ---: |
| Warm dispatch, .4 | 15.40 s | 313 | 58.84 s | 5.32 tok/s |
| Warm dispatch, .5 | 16.20 s | 313 | 58.02 s | 5.39 tok/s |
| Python after task switch, .5 | 14.27 s | 289 | 101.07 s | 2.86 tok/s |
| Same Python task repeated, .5 | 11.49 s | 289 | 59.02 s | 4.90 tok/s |

The dispatch runs both took about 74 seconds including the first token.
Generating a Python function and tests twice on **the same version** shows
why cache state matters: a new task may need different parts of the model.
The repeat could reuse data in memory. The process read 65.47 GB from disk
during decode after the switch, versus 3 MB on repeat. This is not a version
speedup. For each task, token IDs and expert choices matched across versions.

## Qwen4 images and long documents

[Linux 2026.12.29.6](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-linux-2026.12.29.6)
uses tiled attention to process images with Qwen4 35B A3B on NVIDIA CUDA.
We timed the previous and new encoders on the same five images on one 24 GB
RTX 3090. Each cell is one run, from native encoder execution to its receipt,
not the time to download a model or produce a written answer.

| Input | Image patches | Previous | Tiled |
| --- | ---: | ---: | ---: |
| Review controls | 5,400 | 6.206 s | 3.395 s |
| Greenhouse image | 5,400 | 6.277 s | 3.393 s |
| Inventory | 2,480 | 2.466 s | 1.894 s |
| Layout grid | 1,936 | 2.070 s | 1.747 s |
| Theater screen | 5,400 | 6.495 s | 3.493 s |

In a separate controlled run, the tiled encoder and native text runtime
processed 1,000,692 input positions, including 620 for the image. The question
required combining a dispatch code near the start of a synthetic document
with a schedule in the image. Qwen4 answered: "Finch: 11 crates, Bay D3,
pickup 08:50, dispatch code COBALT." All four fields matched.

Prompt processing took 669.565 seconds (about 1,495 positions/s). The whole
request took 715 seconds, including setup, image work and the short reply.
The document used repeated diagnostic text. This tests retrieval across a
large input, not reasoning over a million unique facts or sustained generation.

## Hardware and scope

### Dense Qwen 27B: Historical Work And Later Replay

The 660.134 and 719.91 tok/s rows remain valid historical measurements, not
the highest possible prefill speed. Both are from December 8 and use Q4_K
weights with BF16 primary KV on the 24 GB RTX 3090. The first aggregates four
tool-work calls (1,632 output tokens, 106.626 s whole task); the second is a
standalone 30,720-token submission, with 30,719 prefilled rows and the last
input held for continuation. Its 26.62 tok/s is sustained restored decode
over a 1,390-token answer to EOS. It is not a 129-token decode test.

The same day's private installed UI timing extract records 8,404 submitted
prompt rows, zero KV reuse, 7.757429 s prompt phase (1,083.349 tok/s), and
2,616 generated tokens at 32.489 tok/s. It used the installed 32K BF16 route.
This was a user question, not the later synthetic extraction fixture. KV-cold
does not imply cold model weights or cold filesystem cache. The timing extract
exports neither the question nor the answer or reasoning.

On December 25, a separate native candidate replayed synthetic job-code
extraction with Q4_K / BF16 KV, no MTP, on the same server's RTX 3090:

| Submitted Input | First Request Prefill / Decode | Same-Process Repeat Prefill / Decode | Output Tokens Per Request |
| --- | --- | --- | ---: |
| 8,192 | 1,111.89 tok/s / 33.34 tok/s | 1,133.26 tok/s / 33.20 tok/s | 129 |
| 30,720 | 995.50 tok/s / 26.95 tok/s | 991.73 tok/s / 26.81 tok/s | 129 |

Both requests at each size reached accepted EOS and matched their historical
output-token control exactly. The table displays the first request; the repeat
is included in its details and JSON, not silently selected as a best run.
Activation is outside these native phase times. This candidate is explicitly
**measured, not admitted**. Its matrix also contains a failed 61,440-token
attempt. These are not claims of an installed public dense profile, a sustained
decode improvement, a controlled speedup over the older harness, or a hardware
ceiling. No new model execution was performed for this website audit.

Public evidence identities (SHA-256; private receipts are not bundled):

- Historical product executed-call extract: `95aec19055cd6beec254cc193309e066381a0c5f835b5a2fddd8a77d32189707`.
- Historical standalone BF16 run: `8b57180940f3c891a4eabb72a34039219583bc9d2dbce6a5ae1d08588a8be973`.
- Installed UI timing extract: `a3ff1f0524a41e7d747f1706d759b727a953eeb3bec4fa693568fb1ae4a1d3a5`; original turn receipt: `20fcfbf8e6b39d06c568dd4830b4cabcd74dd31cb4be80998fd85d9575798761`.
- Native replay matrix: `58862244affb20e2819c31240a41ab0d187ff5493d99e506d6f3224cde9aabd3`.
- 8,192-token replay: `bc0c2d52a4c181c26e70f8b3aa450eeda7d53e5dfa7b93d7b57bc5822e876fc8`.
- 30,720-token replay: `0dc5dad27e631864a24383ffa34fea81eec70671312187b0e8e7ff282ae07b88`.
- Candidate model module: `e6c9e398f98b3076f78047c6fc6d495c303b290d4398a132b9fc6646de36838a`; CUDA component: `4521efd810bff8d880da27cbe5c8dd1069316cb4e594781edd400e049e5ac9ec`.

The audit did not locate a matched dense-Qwen 27B receipt establishing about
1,600 tok/s. A result at that speed needs the original timing receipt, exact
model/module/component identities, input and reused-row counts, precision,
hardware, completion status and workload before becoming another public row.
Bonsai's 1,596 tok/s and Qwen4's faster MoE results are different models and
cannot substantiate a dense-Qwen claim.

### Qwen4 Million-Token Session

**Available in the [Linux app](https://lokai.io/#download).** Choose Qwen4 35B
A3B in Local models on a compatible NVIDIA system. The window holds 1,048,576
positions for text, images and the reply. With an image, 4,096 positions are
reserved for the answer. This is a capacity figure; the runs below measure
specific text workloads, not image throughput.

Qwen4 35B A3B with the native mixed-precision source-derived pack reached
1,008,611 retained rows on the RTX 3090. These records come from a source-assisted
synthetic task with 43,900 orders, not unaided recall or a single cold million-token
prompt. The first turn processed 498,102 new tokens at 2,759.1 tok/s and decoded
194 tokens at 81.73 tok/s. The second appended 509,514 tokens while reusing
498,296, at 1,995.0 tok/s prefill and 62.40 tok/s decode, retaining 1,008,124.
The next turn reused all 1,008,124 rows, appended 324, and decoded 163 tokens at
80.99 tok/s. It completed in 3.707 seconds overall and retained 1,008,611 rows.

No MTP was used. Native prompt phase for the 324-row append was about 726 ms;
the 446 tok/s rate describes only that small append, not rereading a million
tokens. Later action-scope changes re-grounded a smaller working context. This
was a private server route and does not extend the Windows CPU app's admitted
capacity. The recorded report SHA-256 is
`5ccbe1b077385dd546a838e441a8ce5f671e4ab6195978e4132e2a8cb278156e`.

### Current-Module Million-Row Native Pressure

The later public native qualification uses the current `dfad20df` Qwen4 module,
the same public mixed-Q4 source pack, unchanged precision and no MTP. On the RTX
3090 24 GB it processed **1,000,000 cold input rows** in 657.341090 seconds of
native prefill (**1,521.28 tok/s**) and generated 135 tokens in 2.437019 native
decode seconds (**55.40 tok/s**). Whole-turn wall was **690.853327 seconds**,
not the sum of just the two displayed native phases.

The workload is a repeated synthetic equipment log with supplied delivery
excerpts, followed by a retained correction. The correction reused 1,000,134
rows, appended 47 and generated another 135 tokens in 2.065287 native decode
seconds (**65.37 tok/s**), ending at 1,000,316 retained rows. Its prompt phase
took 4.325331 seconds for the small append; whole correction wall was 6.440911
seconds. That is not another cold million-token read.

This establishes physical context pressure and source-assisted retained-state
correction, not unaided million-token recall or a general reasoning score. The
public [Linux release](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-linux-2026.12.28.3)
ships the large window. The timings here come from the native benchmark.
No new model execution was performed for the website update. The older 498,102
input row at 2,759.1 tok/s is retained unchanged: a different module/workload/input
shape must not be silently replaced or treated as a controlled speed comparison.

The public qualification SHA-256 is
`f9675da34caa2336495c4666fb737aaaa7ab34470ee0e69e0fbf3221309d2cc7`;
its recorded measurement SHA-256 is
`45d3d5d45a433aa30936e29364af089852be18b7da03f53ab251e4386356319a`.
Full module, source-pack and environment identities accompany the JSON row.

### Devices

The server GPU was one RTX 3090 with 24 GB on a PCIe Gen 3 platform.
Our unit used a community driver/compute configuration; these are measurements
of that machine, not a guarantee for a stock driver or a different system.

The older tower used a Radeon Tahiti / HD 7970 / R9 280X with about 3 GB,
a GTX 960 with 4 GB and an i7-4790K host. Data movement and memory budgets
matter on that PCIe platform. Vulkan is the backend in the listed GPU tests.

**Try it on your machine.** The [portable Qwen3 4B runner](https://github.com/Lokai-io/lokai-engine/releases/tag/lokai-qwen3-portable-2026.12.31.3)
uses the same Compact Q4 and Q8 model files as the app. It can run on CPU,
use one Vulkan GPU or split a model across two cards. Request a longer
window to let a dedicated card keep some history in system RAM. Optional
eight-bit history takes less space but may change answers. This is a separate
text program, not a change to the desktop model picker.
[Setup, overrides and other model choices](https://github.com/Lokai-io/lokai-engine/blob/main/MODELS.md#portable-qwen3).

The low-power desktop was an Intel N100 mini PC on Windows. The phone was
a Moto G Stylus using local CPU execution.

The Bonsai 27B numbers above come from CUDA on the 3090. Separate tests used
the N100's integrated GPU for parts of prompt processing before CPU decode,
and ran Bonsai on the phone's ARM CPU with optional Vulkan projections.
Those experiments did not establish end-to-end zero-copy execution or a
faster GPU path on the phone. The [Bonsai CUDA source example](https://github.com/Lokai-io/lokai-engine/blob/main/HARDWARE.md#run-two-turns-on-cuda)
is not an installed chat option.

Each record has an evidence identifier when an instrumented receipt or exact
module identity is available. The receipt source was checked privately before
publication. Private prompts, keys, deployment paths and logs are not published.

## Reproducing and contributing

Download the engine source from the main page. The archive includes hardware,
build and extension instructions; model weights are separate.
The engine source release does not mean every listed runtime profile is an
automatic setting in the full workspace.

For a useful comparison include the model pack, precision, backend,
input/output lengths, cold or retained context, device and driver,
RAM/VRAM budget, module hash and the actual answer. Keep private data out
of public bug reports. Compare like-for-like and review the output.

## Engine source

[Browse the engine and contribute](https://github.com/Lokai-io/lokai-engine).
The December 24 source tree is commit
`65dbdfb8bd46aaeb76081dd36fcf01b60c8bcb6d`.
The separate engine archive checksum is
`abdffb7b340b139599b3a69ebf2c5dbf6efd1ac737b4ce56c668a17f6b2c047f`.
