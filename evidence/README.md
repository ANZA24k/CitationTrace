# Evidence provenance

`authority-statistics.json` is a Europe PMC REST core response for PMID 27209009,
DOI 10.1007/s10654-016-0149-3, retrieved during implementation on 2026-11-28.
The paper is Greenland et al., *Statistical tests, P values, confidence intervals,
and power: a guide to misinterpretations*, European Journal of Epidemiology
(2016). Its abstract is used as an authoritative research-methods example.

`normalized-statistics.json` contains only the source fields that CitationTrace
commits. Canonical byte length: **2090**. SHA-256:
`d1ddcadcab891047e2f1f23c3d1d1279021617ee577de97235da5efef2e19d8b`.
Pretty-printed files have a different byte length and are not themselves the
canonical hashing payload.

`authority-correction.json` is a real Europe PMC core response for PMID 16060722,
DOI 10.1371/journal.pmed.0020124, *Why most published research findings are false*
(Ioannidis, 2005). It includes an `Erratum in` link. It illustrates why a seemingly
relevant abstract must not bypass available correction metadata.

Publication text and bibliographic records retain their original attribution
and rights. Consult publisher/Europe PMC reuse terms before redistributing large
collections. These small fixtures are used to verify source normalization and
metadata handling; they are not presented as newly authored content.

Live source URLs are reproducible with `scripts/prepare-source.mjs`. Europe PMC
can update records; later source hashes may differ. A changed hash is a reason
to challenge/review a fresh snapshot, never to change an old receipt.

`receipt-0.json` is an exported finalized case/event history. Verify it with
`node scripts/verify-receipt.mjs`. Transaction summaries and explorer links are
listed in `docs/EVIDENCE.md`. The source file and ABI/schema retrieved directly
from the deployed contract are included for source parity inspection.
