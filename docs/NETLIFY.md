# Publish the ready build on Netlify

The provided **CitationTrace-Netlify.zip** contains the production website, with
`index.html` at the ZIP root. It already points to the verified Studionet
contract and opens finalized case 0. It contains no secrets or signer keys.

1. Open https://app.netlify.com/drop while signed in to your own Netlify account.
2. Upload the ZIP. If Drop asks for a folder, extract it and upload the folder
   containing `index.html` and `assets/` directly.
3. Open the generated site URL. No build command or environment variable is
   needed for this prebuilt ZIP.
4. Confirm case 0 loads, its two reviews and five events are verified, and
   **Verify live source hash** still matches Europe PMC.
5. Send the published URL back for final browser verification.

For Git-based deployment from the repository instead, set build command
`npm run build` and publish directory `dist`. Use Node 22. A manual ZIP upload
is a snapshot; future GitHub pushes do not automatically update it unless you
connect continuous deployment.

Studio mode prepares exact calls for the Studio account. It does not connect
across origins to its private signer. Browser wallets use EIP-1193 signing;
all scientific judgments remain on GenLayer, not inside the static build.
