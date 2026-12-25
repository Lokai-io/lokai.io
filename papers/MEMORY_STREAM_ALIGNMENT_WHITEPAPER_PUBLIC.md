# Memory Stream Alignment White Paper (Public)

**20 December 2026 reading note.** The new study distinguishes reusable device history within a session from a saved result reopened after restart. One does not prove the other.
See the [execution study](EXECUTION_SPINE_WHITEPAPER_PUBLIC.md). The sections below retain their original scope.

## Status (2026-10-16)
- Public release-candidate evidence summary.
- Behavior and governance contract only; private user memory and alignment implementation remain local.

## Abstract
See [`ASR_EVIDENCE_STATUS.md`](ASR_EVIDENCE_STATUS.md) for the current evidence
boundary. Continuity contracts and historical benchmarks are not a promise that
every current long-running mission or recovery path has passed qualification.

Memory Stream Alignment is Lokai's continuity and governance layer for sustained work. It keeps evidence, decisions, project state, tool results, and completion criteria available across turns without forcing a user to repeatedly tell an authorized partner to continue. The system separates evidence from authority: remembering a finding does not grant permission to act, and receiving authority does not make an unsupported claim true.

## Principles
1. Truthful speech and auditable evidence are long-term strategies.
2. A user-authorized mission continues until complete, blocked, paused, or meaningfully escalated.
3. Context limits are resource-management concerns, not reasons to discard established findings.
4. Compaction must preserve decisions, evidence provenance, unresolved questions, and the next actionable state.
5. Tools and side effects remain governed independently from model confidence.
6. Speed must not erase meaning, and governance must not become unnecessary orchestration friction.
7. Local learning remains private unless the owner explicitly opts into a scrubbed share.

## Current Product Contract
- Durable project state and GitTruth record what changed, why, and what remains.
- Phase A retrieves relevant workspace and public grounding rather than replaying an entire history into every request.
- Action sessions carry a compact observation tail, accepted actions, and completion state across native continuations and recovery.
- Models can maintain working notes and handoffs for long missions.
- Adaptive Warden control can continue, repair, expand perspectives, or stop on completion; a bounded experiment limit is not represented as mission success.
- Breadth expansion is available when independent perspectives add value, while later turns can remain focused when evidence converges.
- Binary sidecars retain rich token, top-k, native-event, and tensor-touch evidence without placing synchronous text serialization in the hot path.

## Evidence Update
Current recovery tests found and repaired a real continuity defect: a child tool result could be delivered once but omitted from later reconstruction. The repaired path preserves the complete new observation tail, keeps controller guidance separate from sealed evidence, and avoids reprocessing unchanged evidence. On the tested warm second turn this reduced processed prompt tokens and wall time materially, while preserving the evidence itself.

Current product rehearsals also prove adaptive native continuation beyond initial decode segments, same-session warm revision, deterministic external-action receipts, and clean shutdown. These results establish continuity mechanics; they do not claim that every model will autonomously solve every long engineering task.

## Privacy And Authority
Workspace memory, conversations, live workflow traces, adapters, user files, and learned preferences remain local by default. Community sharing is explicit opt-in and must carry provenance, license, content, and review evidence. The High Council, partner council, and human keyholder provide ordered review for outside contributions; ordinary first-party development uses its own release gates.

## Evaluation
Memory alignment is measured by:

- evidence survival across continuation, recovery, and compaction;
- exclusion of stale or unrelated findings;
- fewer repeated tools and redundant prompt tokens;
- useful actions and mission completion, not output volume alone;
- correct authority handling and receipted side effects;
- local privacy and explicit sharing state;
- coherent handoff after interruption or device migration.

## Conclusion
Memory Stream Alignment makes a local model more than a stateless chat surface. It provides the continuity required for a governed partner to perform useful work while preserving user control, provenance, and privacy.
