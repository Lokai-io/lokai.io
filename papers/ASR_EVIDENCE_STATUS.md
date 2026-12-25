# ASR Evidence Status

## Scope

ASR is a control plane, not just a retrieval tool. Its intended contract spans
grounding, capability selection, model/runtime composition, hardware placement,
authority and key verification, and work continuity. Those responsibilities need
separate evidence. A working search does not prove every control-plane claim.

This note describes the evidence boundary as of 2026-12-22. It does not publish
private implementation details or approve a public release.

## What Has Been Exercised

- The installed product can execute its admitted knowledge-search read contract
  and return local corpus excerpts, sources, and receipts without model inference.
  The same capability is available to users through Local search and to models
  through the tool interface.
- The search API requires authentication. Fixture tests also exercise denied
  hardware authority, unavailable substrates, missing capabilities, exact query
  binding, and private-field filtering. These are specific behavior checks, not
  a comprehensive security audit.
- Authorization, key lifecycle, governed execution, and action-session tests
  exercise control boundaries independently of retrieval quality. They do not
  establish that those boundaries require a particular retrieval method.
- A small matched, model-graded pilot compared production grounding with no
  grounding: one paired improvement and four ties across five cases. This is
  preliminary outcome evidence, not statistical or general superiority.
- Browser and desktop-shell checks demonstrate specific working interfaces.
  A successful source build, a worker record, or a temporary diagnostic tunnel
  does not prove a consumer installer or automatic fleet enrollment.

## What The Router Changes

Local search, choosing an execution plan and granting permission are different
decisions. A useful match can inform the answer or suggest a capability. It
does not grant that capability. A model can use web tools only when they are
available and allowed in this deployment. A local lookup is not itself a web
search. Similarly, finding a tensor in a routing index does not show that the
engine skipped any computation. Check runtime receipts for actual execution.

We ran a private, repeated comparison of three routing choices for the same
20 tasks on each of two model maps. Each task was run twice per choice. These
are ranking results, not answer quality or inference throughput.

| Change from the baseline | Dense Qwen 27B | Binary Bonsai 27B |
| --- | ---: | ---: |
| Geometry alone changed the first choice | 0/20 | 0/20 |
| Geometry alone changed top-five membership | 6/20 | 4/20 |
| Full scoring changed the first choice | 8/20 | 6/20 |
| Full scoring changed top-five membership | 13/20 | 12/20 |

The repeated choices agreed. Configured preferences can affect ranking even
when results are deterministic. Warm median time in this pilot rose from
about 13 ms for the baseline to about 26 ms for full scoring. First calls
including admission took seconds, not milliseconds. These are separate from
the time spent reading a prompt, generating text or completing an action.

A second set of 20 tasks checked whether searching fewer candidates preserved
the full ranking. At a budget of 128 out of 851 entries, top-five overlap was
98/100 for Qwen and 80/100 for Bonsai. Examining all entries restored exact
order, but was slower than the direct exhaustive comparison. No approximate
default follows from these trials. The next useful comparison is whether
users complete more tasks correctly under matched time and access budgets.

## What Changed A Real Answer

We asked the same binary Bonsai 27B model for a driver note and a 450 to
600 word training guide, then asked about the delivery instructions and changed
one order. The synthetic manifests mixed three relevant rows with hundreds or
thousands of other bookings. The expected total was 14 crates, split 10 and 4,
then 16 after the change.

| First request | Raw model | Same request plus checked rows and arithmetic | Governed controller |
| --- | --- | --- | --- |
| 3,904 tokens before additions | Claimed 11 crates in one load and ran out of output | Correct split and a full guide | Correct split and a full guide |
| 57,579 tokens before additions | Selected unrelated orders and reported 6 crates | Correct split but omitted the guide | Correct split but too little training material |

The raw comparison also used a second engine with the same source weights and
prompt token IDs. It made the same two counting errors. The selected rows added
318 and 321 prompt tokens respectively. The controller used additional context,
kept the job and gate instructions through the follow-up, and returned the
revised total in both cases. A separate ordering experiment restored a longer
guide but contradicted the gate time. The delivery check now catches that
specific contradiction on replay.

This was a private native and controller test, not an installer or UI test.
Checking the source records helped with totals and revisions. This test
does not show whether automatic routing improved the answer. It used one
fixed model, disabled general text retrieval, and calculated the evidence
directly from the source rows. All answers required model inference.
The test is small and does not establish reliability on other tasks.

## What Remains Unproven

The full eight-part comparison plan has not been completed as a successful,
reproducible suite. Its reconciliation distinguishes executed comparisons,
partial evidence, source inspection, and missing experiments. Source inspection
alone is not execution evidence.

Historical inference-free answer-synthesis benchmarks remain historical evidence
until replayed against the current installation with useful, checkable outputs.
Returning retrieved excerpts is not the same claim as completing an arbitrary
mission without a model.

Controlled source-delivery tests distinguish corpus-backed legacy rendering,
inline selected evidence, and the product search entry point. Novel source facts
must change the output when the facts change. The source-only search renderer
shares the legacy text composer without enabling its unrelated canned-response
or chat-memory paths. This closes an input/path mismatch; it does not establish
that ASR performs general reasoning. The ordinary legacy
renderer still contains other response mechanisms and must not be graded as if
every answer came from shard reasoning.

Model-context transport and its progress display also need separate checks.
The actual grounding producers use `selected` and `selection_status`; a display
that reads only `items` and `grounding_selection_status` can report zero sources
even when source text reached the model. Tests now cover both producer shapes,
source-count accuracy, and actual source text in the executor's grounded prompt.

Broad claims of superior reasoning, latency, energy efficiency, or outcomes
require matched tasks and simpler baselines with the same admitted information
and authority. Report cold/warm state, retrieval coverage, execution failures,
and end-to-end costs rather than attributing every improvement to ASR.
Model-graded outcomes should be distinguishable from independent human review.

Governance claims also require adversarial and negative authorization testing.
Receipts demonstrate what a particular trusted runtime recorded; they do not
make modified software on an attacker-controlled host intrinsically unmodifiable.

## Replaying The Older Path

The benchmark harness now has an explicit `phase_a_stream` mode. It enables
Stream Infer routing while keeping Phase B disabled. The `stream_only` preset
does not exercise that same path, and ordinary `stream_infer` enables Phase B.
For legacy text composition, set `LOKAI_WEAVER=1` as well; its current core API
default is off. Council activation is a separate setting, and all nine prompts
in the current `hard_council` set are below the default 240-character council
threshold. A suite name is not evidence that a branch executed.

Guarded development replays have reached Stream Infer, shard routing, Weaver,
and council variants together. This establishes reachability, not the exact
historical configuration, semantic quality, or causal value of tensor data.
The lite renderer also has template paths. Inspect branch traces and use fresh
counterfactuals and ablations before attributing useful output to routing
or tensor computation. Instrument or block neural/remote execution
entry points when claiming a no-forward run; an environment flag alone is not
proof. Diagnostic overrides are not production defaults or installed behavior.
Use the harness's `--session-seed` option for matched answer comparisons;
uncontrolled session variation can change phrasing and answer hashes without
establishing a change in reasoning quality.

## Publication Boundary

The engine's inspectable, extensible source and the protected ASR implementation
are separate publication boundaries. The applicable freeware terms remain in
effect; this note does not relicense the project. Implementation details,
deployment credentials, and private corpora are not evidence for public claims.

Architecture whitepapers describe contracts and design as well as implemented
behavior. Cite qualified, identity-bound measurements for empirical claims and
keep proposed capabilities labeled as proposals. Public submission, release
signing, and publication remain separate owner-authorized actions.
