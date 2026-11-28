# CitationTrace architecture

The product addresses citation laundering: the presence of a valid reference
identifier does not establish that the cited work supports the associated claim.
Deterministic reference checks and semantic support review are separate stages.

## Contract state machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT: create_case
    DRAFT --> LOCKED: owner locks source commitment
    LOCKED --> REVIEWED: permissionless consensus review
    REVIEWED --> CHALLENGED: owner or reviewer, max twice
    CHALLENGED --> REVIEWED: permissionless adjudication
```

Each case has a manuscript context, an exact claim substring, PMID, normalized
DOI, owner and challenge reviewer. Creation binds all semantic inputs; the draft
state only awaits its source commitment. Lock binds the source snapshot without
fetching it. Review independently retrieves and verifies the source; a bad lock
can only yield INCONCLUSIVE. Challenges can refresh the source commitment and
reason, but cannot change reference identity or manuscript text.

## Authority and canonicalization

The fixed REST core query uses EXT_ID plus SRC:MED. A normalized record contains
`pmid`, `doi`, `title`, `abstract`, `isRetracted`, sorted `publicationTypes` and
sorted `notices` (`source`, `id`, `type`, `reference`). Dates and API transport
metadata are excluded to avoid irrelevant drift. Python canonicalization is
`json.dumps(sort_keys=True,separators=(',', ':'),ensure_ascii=True)`; the browser
matches it, including DEL and UTF-16 surrogate escapes. Fixtures verify both
implementations against the same real record.

SHA-256 hashes UTF-8 canonical JSON. Byte counts refer to canonical bytes, not
HTTP transfer length or the pretty-printed fixture file. A strict Equivalence
Principle block requires validators to agree on the fetched normalized result.
Source changes, unavailable transport or malformed metadata fail closed.

## Independent semantic consensus

A separate `gl.vm.run_nondet_unsafe(leader, validator)` block asks each validator
to independently assess the same source and manuscript. It checks shape and
literal quotation grounding, then requires agreement on stance. Reason/quote
wording may differ. The submitted claim is never used as a source of authority.

| Stance | Recorded verdict | Meaning within available abstract |
| --- | --- | --- |
| SUPPORT | SUPPORTED | Every material part follows from the source |
| CONTRADICT | MISREPRESENTED | Affirmative incompatible meaning or material scope distortion |
| ABSENT | UNSUPPORTED | The abstract does not establish the claim |
| UNKNOWN | INCONCLUSIVE | Ambiguous relationship or insufficient context |

Corrections, retractions, insufficient abstracts and retrieval/model failures
also produce INCONCLUSIVE without accepting semantic support. Consensus failure
at the network level can leave a transaction unsuccessful and append no receipt.

## Receipt integrity

Events bind version, case ID, actor, sequence, previous hash, kind and payload.
Review receipts additionally bind claim hash, exact source commitment, authority
URL, scope, outcome, reason, semantic finding, notices, review index and whether
it was adjudication. `decision_hash` excludes itself. The event `hash` excludes
itself. `get_event` exposes the complete append-only log; the UI recomputes all
hashes before rendering a case as verified. Hashes establish tamper evidence,
not scientific truth.

## Frontend

Vite bundles a static application and genlayer-js 1.1.8 for stable Studionet.
Reads use `latest-final`; no hardcoded verdict appears as a live result.
EIP-1193 wallets request accounts, ensure network 61999, preview method and
arguments, request a signature, submit through `writeContract`, retain the hash,
then poll `getTransaction`. Acceptance is distinct from finality. Execution
errors, rejected signatures, interrupted monitoring and unavailable RPC reads
are surfaced. Pending transaction monitoring can resume after page reload.

Studio's signer is isolated in its own origin. Studio mode uses its public
address to prepare exact calls without importing secrets. Execution happens in
Studio, then the frontend reads finalized state and can monitor the pasted hash.
This is an explicit handoff, not an automatic cross-origin wallet connection.
