# What we know about logit adapters

Evidence review | 20 December 2026. Access guide updated 27 December 2026.

A logit adapter changes the scores a model assigns to possible next tokens.
It is an optional adjustment at inference time, not a second model doing the
task or a replacement for faster execution. A useful experiment starts with
a specific task and a reversible way to run it with the adapter off and on.

## What comes with Lokai

The complete Linux app `2026.12.27.2` includes the Learning Lab,
local capture and training-cache tools, and the binary-sidecar reader. The paper
is also available at [lokai.io](https://lokai.io/papers/LOGIT_ADAPTER_PUBLIC.md).
These are included capabilities, not a paid feature unlock. Bundled papers are
versioned with their app; this online access guide records the newer installed
results without rewriting an older signed download.

**Fixed in Linux app `2026.12.27.2`:** the installed Qwen4 Learning Lab button
completed a 398-token capture with top-64 scores, exact prompt IDs, verified
native binary traces and execution lineage. That same installed capture passed
the binary teacher-cache conversion. No adapter was trained or promoted by this
check. Earlier app `2026.12.27.1` had model-selection, trace-file collection and
top-k format mismatches; its capture did not pass. The fix also carries the
current performance proof into the package so that the fast execution policy
can be selected rather than falling back to host validation.
The corresponding engine source update is described in
[Qwen4 binary trace update](https://github.com/Lokai-io/lokai-engine/blob/main/updates/QWEN4_TRACE_BINARY_UPDATE.md).
This does not affect the separately tested normal project/chat workflow.

Open **Settings > Learning Lab**, choose a ready-to-run teacher, enter a prompt,
and select **Run first row** to request a local capture. **Seal local plan** saves
a study; it does not run the whole study or train an adapter. A capture and its
files belong to that deployment, not to Lokai's publisher. They are not uploaded
to us. Deliberate private/ephemeral conversations are not learning captures.

The capture result reports its folder below `Lokai_Output/workflow_traces/`.
When the selected runtime emits the corresponding evidence, that folder contains:

| File | What it contains |
| --- | --- |
| `teacher_targets.jsonl` | Small control record: model and prompt identity, actual top-k width, eligibility and binary references. |
| `teacher_targets.jsonl.topk.bin` and `.topk.index.jsonl` | Selected-token-aligned candidate token IDs and their scores. |
| `teacher_targets.jsonl.prompt_ids.bin` | Prompt token IDs used to bind the example to its actual model input. |
| `native_execution_trace.bin`, `.index.bin`, `.manifest.json` | Native execution records and their typed index, including top-k and tensor-touch records where supported. |

Some native modules return separate binary files for each trace type instead of
putting every type in the aggregate file. Those files are under
`native_execution_trace.sidecars/`. The capture result's `native_sources` list
names the exact binary, index and manifest files, with verified identities. Use
those references with the same reader; the aggregate alone is not necessarily
the full inventory. The collector does not need to turn the payloads into JSON.

**Top-k scores are not a full vocabulary-logit dump, probabilities, hidden
reasoning, or the model's weights.** The result distinguishes the requested width
from the emitted width. A top-2 capture is not silently promoted to top-64 training
data. Tensor-touch records identify the source tensors observed by that runtime;
their presence is not proof of a complete hardware instruction trace.

You can ask a local agent to inspect these files with the included reader.
For a manual Linux check, run the following from the installed workspace,
replacing `TRACE_FOLDER` with the folder in your capture result. The bundled
interpreter avoids requiring a separate Python installation:

```sh
../Python/bin/python3 -B tools/adapter_binary_sidecar.py --bin TRACE_FOLDER/native_execution_trace.bin --index TRACE_FOLDER/native_execution_trace.index.bin --manifest TRACE_FOLDER/native_execution_trace.manifest.json
```

The same module exposes `TopKSidecarReader`, `iter_native_topk_records` and
`iter_native_tensor_touch_records` for local analysis and extension. The included
`tools/build_training_cache_from_local_learning.py` checks the captured turn and
binary identities before producing a trainer-compatible cache row.

Capture, cache creation, adapter training and adapter activation are different
steps. The current app is not a complete one-click teacher-to-student training
pipeline. The historical maintainer training scripts and private training data
are not all included in this app. Read the capture's eligibility and the selected
runtime's support instead of assuming every model emits every record type.

Binary is a storage format, not anonymization. Inspect a capture before sharing
it: token IDs, prompts, outputs and execution records can reveal private work.

## What we checked

The original May 2026 engineering notes reported three different tests:

| Observation | What it supports | What remains unknown |
| --- | --- | --- |
| Token labels and top candidates matched after a change to trace writing. | The compared collection paths preserved the checked labels. | Whether the examples teach a useful skill. |
| A four-model collection exercise used the expected output path. | Those builds could collect teacher examples under the tested settings. | Whether a different pack or vocabulary is compatible. |
| Small trials with adapters enabled produced readable text after tuning the strength for particular models. | The trial adapters could run. | Whether they beat the same models without adapters on unseen work. |

Those are historical development observations. They do not establish a
measured accuracy improvement, a particular price or a transferable adapter
for a new model. The original examples are not a public training dataset.

## A useful comparison

For example, give a smaller model the same invented delivery orders with
and without an adapter. Change quantities, deadlines and exceptions on a
held-out set. Count correct totals, missed instructions, unsupported facts
and completed tasks before looking at speed. Include cases where it should
ask a person for a missing detail.

1. Use examples you have permission to use. Separate related examples before
   training so repeated benchmarks cannot appear on both sides of the test.
2. Identify the base model, pack, tokenizer, output vocabulary, adapter
   and strength. Check compatibility explicitly. A teacher's token index
   need not mean the same thing to a student.
3. Keep the task, tools, evidence and permissions the same. Run both
   versions, including follow-ups. Report failures alongside successes,
   added memory, time to first output and sustained generation speed.
4. Switch the adapter off and verify the baseline again. Keep a change
   only if the measured benefit justifies its costs.

Training, using an adapter and sharing work are separate decisions. A
successful test does not grant permission to publish chats or model data.
See [benchmarking](BENCHMARK_SPEC_SPEED_COHERENCE_PUBLIC.md) and the
[execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md) for related methods.
