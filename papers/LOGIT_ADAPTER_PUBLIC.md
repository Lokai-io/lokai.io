# What we know about logit adapters

Evidence review | 20 December 2026

A logit adapter changes the scores a model assigns to possible next tokens.
It is an optional adjustment at inference time, not a second model doing the
task or a replacement for faster execution. A useful experiment starts with
a specific task and a reversible way to run it with the adapter off and on.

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
