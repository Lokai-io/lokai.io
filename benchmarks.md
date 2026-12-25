# Lokai measured performance

These records describe Lokai's own runs. They are not upstream model scores.
The full machine-readable table is [performance.json](performance.json).

## Read and write

Read = input tokens / native prefill phase time.
Write = timed generation steps / native decode phase time.
Neither includes installation, activation, network, tools, review or the full request wall.
Rates can include model thinking tokens, not only visible answer text.

Tool-work rows for Qwen4 aggregate native work in a completed engineering turn.
For example, the 55,028 input tokens were processed over 22 calls with retained
context, not as one 55,028-token cold prompt. The 1,790 timed decode steps ran
inside a 102.711-second task that also used tools. The later turn took 15.852 seconds.

Bonsai's 4,076-input row uses the median of five matched candidate runs.
Each generated 242 timed steps. Larger Bonsai rows use one complete first request
in a three-turn retained session. The 260,523-input answer missed a job ID;
it was recovered in a follow-up. No MTP was used for those runs.

Flash Next used the native mixed-precision source-derived pack. The 32,768-input
warm request generated 1,261 tokens. The model binary is identified in the JSON.
Do not compare this warm run with a cold setup time.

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

## Hardware and scope

The server GPU was one RTX 3090 with 24 GB on a PCIe Gen 3 platform.
Our unit used a community driver/compute configuration; these are measurements
of that machine, not a guarantee for a stock driver or a different system.

The older tower used a Radeon Tahiti / HD 7970 / R9 280X with about 3 GB,
a GTX 960 with 4 GB and an i7-4790K host. Data movement and memory budgets
matter on that PCIe platform. Vulkan is the backend in the listed GPU tests.

The low-power desktop was an Intel N100 mini PC on Windows. The phone was
a Moto G Stylus using local CPU execution.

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
