# Security and trust model

CitationTrace is a Studionet research integrity aid. It makes an auditable,
source-scoped assessment rather than an assertion about misconduct or truth.
Do not submit confidential manuscripts: contract input, excerpts, reasons and
receipts are public.

## Boundaries

- Source URL is constructed from a 1–9 digit PMID and a fixed EMBL-EBI HTTPS
  origin. Callers cannot supply arbitrary network destinations or file paths.
  GenVM web transport handles HTTP; the application does not follow caller URLs.
  The frontend rejects redirects; GenVM's transport may follow service redirects.
- PMID, MED origin and normalized DOI must agree on exactly one result.
- Raw authority responses are capped at 48 KB after retrieval. The normalized
  committed record is capped at 32 KB. These are processing/storage caps, not a
  promise that the transport downloads no additional bytes before enforcing them.
- SHA-256 and byte length bind canonical JSON containing the source identifiers,
  title, abstract, retraction flag, publication types and sorted linked notices.
  Transport fields, author affiliations and unrelated metadata are excluded.
- All semantic input is untrusted. The model receives explicit instruction
  isolation. No model output becomes executable code or network input.
- SUPPORT and CONTRADICT require an exact substantive quote. This proves quote
  presence, not logical validity. Independent validators rerun reasoning and
  must agree on stance. The validator does not rubber-stamp the leader's prose.
- Two model attempts per node. Persistent malformed output records INCONCLUSIVE
  when nodes agree on unavailability; validator disagreement may prevent the
  transaction from completing. It is never silently changed to a passing result.
- Any indexed retraction, erratum, correction or expression-of-concern signal
  causes INCONCLUSIVE pending full-text editorial review. A missing signal does
  not prove absence of a notice. Europe PMC indexing can lag publishers.
- Only owner locks; only owner/designated reviewer challenges; review and
  adjudication are permissionless in their allowed states. No payment/escrow.
- One initial review and at most two challenges per case; every event and review
  is hash-linked. A challenge cannot change the claim, context or source identity.
- Browser wallet signs each write; no private keys are collected or persisted.
  Studio address mode prepares calls but cannot sign as the Studio account.
- UI renders manuscript, abstract, model explanations and reasons as escaped
  text. Receipt exports contain public data only.

## Remaining risks

Correlated model errors, prompt injection, selective manuscript context,
abstract omissions, inconsistent indexing and unavailable web/LLM infrastructure
remain possible. SUPPORTED is only about the submitted claim and abstract, and
UNSUPPORTED is not a claim about the full paper. Full text, figures, supplements
and publications without PMID+DOI are outside v1 scope. The publisher is the
final authority on corrections; human review remains necessary.

Report vulnerabilities privately through the repository owner's GitHub contact
before publishing an exploit. Include the affected commit and reproducible steps.

## Development deployment governance

The Studionet deployment was created with Studio, which exposes deployer code
upgrades. An internal state-decoding correction was applied and its transaction
is recorded. Evidence hashes protect the reviewed payload and historic receipt
contents; they do not prove the deployer can never change future contract
behavior. Review the recorded source hash and on-chain code. A production
version should specify upgrade governance or a protocol-supported immutable
code deployment, rather than inheriting development assumptions.
