# CitationTrace

**Research citation integrity verification with authoritative evidence and
independent GenLayer reasoning.**

A valid reference identifier does not establish that a cited source supports a
manuscript claim. CitationTrace binds a claim to an exact publication abstract,
checks PMID/DOI identity and source integrity, and records an auditable semantic
assessment on GenLayer.

[Website](https://citationtrace.mohamedansaf222.chatgpt.site) · [Contract explorer](https://explorer-studio.genlayer.com/address/0xDDe7Fb5fa4fB31ee6d08FBCA3C2C6e0fA7Fc5648) · [Live evidence](docs/EVIDENCE.md) · [Submission notes](docs/SUBMISSION.md)

## What works

- Responsive website with live finalized contract reads and source inspection.
- Deterministic PMID + DOI matching against authoritative Europe PMC core data.
- Immutable manuscript/claim/context and canonical SHA-256/byte-bound source
  snapshots, including linked comment/correction and retraction metadata.
- Independent leader/validator semantic assessment with literal quote grounding.
- Complete create → lock → review → challenge → adjudicate lifecycle.
- Append-only hash-linked events and decision receipts, locally verified exports.
- EIP-1193 wallet transaction preparation/signing and resumable finality tracking.
- Studio address mode with explicit signing handoff and transaction monitoring.
- Adversarial direct SDK tests, browser helper tests, GenVM lint and build CI.

## Verdicts and scope

| Verdict | Meaning |
| --- | --- |
| SUPPORTED | Every material part of the claim follows from the available abstract |
| MISREPRESENTED | Affirmative contradiction or material distortion of meaning/scope |
| UNSUPPORTED | The available abstract does not establish the claim |
| INCONCLUSIVE | Evidence, source status or reasoning is insufficient |

**v1 is deliberately abstract-scoped.** It does not claim full-paper support
verification, misconduct detection, exhaustive correction searches or scientific
truth. Publications must have a matching PMID and DOI. Retraction, erratum,
correction or expression-of-concern metadata stops a positive verdict and calls
for full-text editorial review. Ordinary linked comments are shown separately.

## Try it

Read **case 0** without a wallet. Inspect the immutable claim, exact evidence
commitment, initial verdict, challenge and adjudication in the event history.

To create a review:

1. Load example input or enter a manuscript excerpt and its exact cited claim.
2. Enter PMID and normalized DOI; fetch and inspect the authoritative abstract.
3. Connect a browser wallet, or enter the public address of your Studio wallet.
4. Create the immutable case; after successful finality, open the correct case ID.
5. Lock its current source, then request a consensus review.
6. The owner/designated reviewer can challenge twice. Adjudication appends a
   fresh review; earlier verdicts remain readable.

Each wallet call previews its exact method/arguments. Studio mode never imports
keys: it prepares a call to execute in Studio. Paste the Studio transaction hash
back into the website to monitor execution and finality.

## Develop

```sh
npm ci
npm test
npm run build
npm run dev
```

For contract tests and lint:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
pytest -q tests/test_contract.py
genvm-lint contracts/citation_trace.py
```

Prepare a current source commitment:

```sh
node scripts/prepare-source.mjs 27209009 10.1007/s10654-016-0149-3
node scripts/verify-receipt.mjs evidence/receipt-0.json
```

Use Node 22 and Python 3.12+. See [deployment instructions](docs/DEPLOYMENT.md)
for the exact network and wallet verification limits.

## Why GenLayer is central

Identifier matching and hashes cannot determine whether a claim preserves a
source's uncertainty, scope, population or causal meaning. Independent
validators perform that semantic assessment on the same committed evidence.
A custom Equivalence Principle validator reruns the reasoning and requires
stance agreement. Invalid quotations, unavailable evidence and indexed adverse
notices cannot turn into a positive verdict. Network disagreement can prevent
completion; the frontend distinguishes this from a finalized successful review.

## Documentation

- [Architecture, canonicalization and state machine](docs/ARCHITECTURE.md)
- [Security model and remaining risks](SECURITY.md)
- [Deployment and reproducibility](docs/DEPLOYMENT.md)
- [Live transactions and verification evidence](docs/EVIDENCE.md)
- [Project submission notes](docs/SUBMISSION.md)
- [Publish the ready build on Netlify](docs/NETLIFY.md)
- [Data provenance](evidence/README.md)

Reference material: [GenLayer Equivalence Principle](https://docs.genlayer.com/developers/intelligent-contracts/equivalence-principle),
[contract SDK](https://docs.genlayer.com/api-references/genlayer-js/contracts),
[network documentation](https://docs.genlayer.com/developers/networks), and
[Europe PMC web services](https://europepmc.org/RestfulWebService).

The software is MIT licensed. Publication records retain their original rights.
