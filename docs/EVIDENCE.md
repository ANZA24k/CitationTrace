# Live verification evidence

Verified on stable Studionet, chain **61999**, using the existing GenLayer
Studio built-in account **0xcD72fA5B6A496d84B4A10bCFF31D3B7c12346a9e**.
Normal (Full Consensus) was selected; leader-only execution was not used.

**Contract:** [0xDDe7Fb5fa4fB31ee6d08FBCA3C2C6e0fA7Fc5648](https://explorer-studio.genlayer.com/address/0xDDe7Fb5fa4fB31ee6d08FBCA3C2C6e0fA7Fc5648)

## Successful finalized transactions

| Action | Explorer evidence |
| --- | --- |
| Deploy | [0xaf4e4906…](https://explorer-studio.genlayer.com/tx/0xaf4e4906709da1024303ddd0592e9698ea5402290a96211b98ec833617c04295) |
| Create immutable claim | [0xe871321a…](https://explorer-studio.genlayer.com/tx/0xe871321a446547960699226ac616991568b94a02d8f26ee758cf799451befa1e) |
| Lock evidence | [0xde8ddbcb…](https://explorer-studio.genlayer.com/tx/0xde8ddbcbb30f06262a5efb47101bb1f3e76a01f949668fb85fe59827b9b0c342) |
| Semantic consensus review | [0xacebd7a7…](https://explorer-studio.genlayer.com/tx/0xacebd7a75546831a15c48d1774328bba8abea39a5cdf228d145473029a02c63c) |
| Challenge | [0x3a8d6ea0…](https://explorer-studio.genlayer.com/tx/0x3a8d6ea09e9538317c817701e83a9863938531684e253a77985707c87a604641) |
| State decoding correction | [0x12b9d310…](https://explorer-studio.genlayer.com/tx/0x12b9d3103be9f7b877f1f5b87f5d9e922a793b3b431b3a0659b7f23bce720456) |
| Fresh adjudication | [0xc7137b67…](https://explorer-studio.genlayer.com/tx/0xc7137b672828540997f4e9aca684d1044b87f57aeaee7b25bfcfec31f9d835af) |

The SDK independently retrieved every transaction and checked finality plus
successful execution for contract calls. The protocol code-upgrade transaction
is FINALIZED/MAJORITY_AGREE and reports NOT_VOTED rather than a contract execution
receipt; its effect was verified by retrieving and comparing the deployed code. `evidence/transactions.json` records the status, execution
result, consensus result and leader/validator receipt summaries.

## Case 0

Claim: “Misinterpretations of statistical tests remain widespread in scientific
literature.” Reference: PMID **27209009**, DOI **10.1007/s10654-016-0149-3**.

Both the initial semantic review and fresh challenge adjudication finalized as
**SUPPORTED**, with exact quotations from the authority abstract. The challenge
asked the reviewers to recheck scope and avoid inferring that every statistical
result is false. Five hash-linked case events preserve both review receipts.
The source's two linked comment records remain visible in the audit record.

- Source SHA-256: `d1ddcadcab891047e2f1f23c3d1d1279021617ee577de97235da5efef2e19d8b`
- Canonical source bytes: **2090**
- Initial decision hash: `b834ee3318085d23b733d606eb9d761476f7bdadf3ebc61e78a26119433571e1`
- Adjudication decision hash: `6fa3b8cdabfea196c5f2ef1a1c9e345604f4fa2619e3509b84febcf1e725b0ff`
- Deployed Python source SHA-256: `618083630c6f0a62c06ddeab9b2047c370b1389c943e6c8ed73687be1556fa06`

`getContractCode` returned byte-for-byte the final local source.
`evidence/contract-schema.json` was retrieved from the deployed contract.
`evidence/receipt-0.json` holds the finalized case plus complete event history.

```sh
node scripts/verify-receipt.mjs evidence/receipt-0.json
```

## Automated validation

- **36 contract tests** passed using actual GenVM SDK direct mode and storage,
  with controlled web/LLM fixtures.
- **11 JavaScript tests** passed for canonical hash parity, reference identity,
  wallet account requests/rejection, transaction execution/finality and tampered
  receipt detection.
- GenVM lint: **passed, three checks**.
- Vite production build: **passed**.

Coverage includes all four outcomes, independent validator disagreement,
fabricated/empty quotations, malformed model output, wrong identifiers, changed
source bytes, indexed correction/retraction signals, duplicate JSON keys,
nonfinite numbers, byte counts, authorization, replay/state guards, challenge
limits and large Unicode/notice state remaining readable.

## Browser validation

The real website retrieved Europe PMC metadata and computed the same locked
hash. It read case 0 from finalized contract state, verified the five-event hash
chain, displayed the grounded adjudication result, prepared an exact Studio
call using the existing account's public address, and tracked the real
adjudication transaction to FINALIZED. No simulated verdict was shown as live.

The real lifecycle used the Studio built-in wallet. EIP-1193 request/rejection
logic was tested automatically; an actual MetaMask extension signing session was
not available and is not claimed. No video or public social post was published.

Studionet finality is development-network finality. If the network resets,
exports and recorded explorer evidence remain useful, but a redeployment and
new live verification will be required.
