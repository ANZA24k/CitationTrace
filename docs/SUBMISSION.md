# Project submission

**Name:** CitationTrace

**Short description:** Verifies whether manuscript claims are supported by
publication abstracts using authoritative evidence and GenLayer consensus.

**Notes:** CitationTrace addresses misleading academic citations: a valid DOI
alone does not prove that a source supports a claim. Users create immutable
manuscript/claim records, cross-check PMID and DOI against Europe PMC, lock a
SHA-256/byte-bound source snapshot, and request independent GenLayer review.
Validators independently assess meaning, scope and certainty; deterministic
checks enforce identifiers, exact quotations and fail-closed handling of changed
sources or correction/retraction metadata. Results are SUPPORTED,
MISREPRESENTED, UNSUPPORTED or INCONCLUSIVE, explicitly scoped to the available
abstract. The app reads finalized contract state, prepares wallet transactions,
tracks execution/finality, supports challenges and fresh adjudication, and
exports verifiable hash-linked receipts. Use case 0 to inspect the live review
and challenge history. Full text and comprehensive notice coverage are outside
v1 scope. Source, tests, security limits and explorer evidence are included.

**Contract:** https://explorer-studio.genlayer.com/address/0xDDe7Fb5fa4fB31ee6d08FBCA3C2C6e0fA7Fc5648

**Repository:** https://github.com/ANZA24k/CitationTrace

**Reviewer walkthrough:**

1. Open the website and inspect case 0. Wallet access is not needed to read.
2. Expand manuscript context and verified event history.
3. Inspect the initial review, challenge reason and adjudication receipt.
4. Verify the live source hash and download the receipt JSON.
5. To create a case, load example input, fetch the source, connect a wallet or
   use your Studio address, then create, lock and review in sequence.

**Continued use:** Focus initially on editorial screening of abstract-level
citations, with one claim per case and repeatable reviewer exports. Future
versions can add licensed full-text adapters and publisher/Crossmark notice
coverage without silently widening the meaning of existing receipts.
