# Build, deploy and reproduce

## Local setup

Use Node.js 22 and Python 3.12+.

```sh
npm ci
python -m venv .venv
. .venv/bin/activate
pip install -r requirements-dev.txt
genvm-lint contracts/citation_trace.py
pytest -q tests/test_contract.py
npm test
npm run build
npm run dev
```

Direct tests use actual GenVM SDK types and storage with mocked web/LLM
responses. They do not pretend to prove live consensus. Network evidence is
separate in `evidence/` and `docs/EVIDENCE.md`.

## Contract deployment

1. Open https://studio.genlayer.com and select its existing built-in account.
2. Import `contracts/citation_trace.py`.
3. Select **Normal (Full Consensus)** and deploy with no constructor arguments.
4. Wait for FINALIZED and check successful execution in the transaction receipt.
5. Set the returned address in `web/public/deployment.json`. Never reuse the
   documented address for another network.
6. Load the example in the frontend and fetch the authoritative source.
7. Run `create_case`, `lock`, `review`, `challenge`, `adjudicate`, checking state
   and successful finality after each step. Hashes bind canonical JSON, not the
   pretty-printed fixture or raw HTTP body.

The existing deployed address is recorded in `web/public/deployment.json`.
A source-only correction expanded internal state decoding beyond the external
JSON input cap, preventing large Unicode manuscript/notice records from becoming
unreadable. Studio's code upgrade finalized before live adjudication. See the
upgrade transaction in `docs/EVIDENCE.md`. The code in this repository is the
final corrected version.

## Website

`npm run build` emits a static `dist/` folder. Serve it over HTTPS; it requires
no server secrets, backend database, model API key or hosted signer. The deployed
frontend uses browser RPC calls to stable Studionet and Europe PMC HTTPS API
calls for source preview. If those APIs cannot be reached, errors are shown and
no fabricated fallback result is used.

`.openai/hosting.json` identifies the hosted Site and its `dist/` output.
For another static host, publish `dist/` after building. Keep `.netlify/` ignored
if using Netlify. Source configuration contains only public contract/network
information. No wallet keys or account secrets belong in build variables.

## Wallet behavior

A browser wallet signs through EIP-1193 and genlayer-js. The frontend requests
chain 61999 and surfaces account changes, network changes, rejected signatures,
failed execution and pending finality. Studio mode uses the existing Studio
address without exporting its key. Copy the method and argument JSON into the
corresponding Studio method form; the website cannot sign as a cross-origin
Studio account. Paste the resulting hash into **Track a Studio transaction**
to monitor it, then refresh the finalized case.

The live lifecycle was executed with the Studio built-in wallet. Browser wallet
request/rejection and receipt lifecycle behavior are covered by automated tests.
A separate real MetaMask extension signing session was not available and is not
claimed as verified.

## Network compatibility

`genlayer-js@1.1.8` is pinned to the stable Studionet integration actually used
here. This is not a claim to support every current GenLayer network or fee model.
Re-profile fees, upgrade the SDK and run the complete lifecycle before targeting
a fee-charging production network. Studionet can reset and provides development
finality; preserve exported receipts and transaction links.
