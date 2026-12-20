# Insurance phase 1 — offline synthetic prototype
This directory is an isolated demo, not part of the live app and not an integration with any insurer. Do not enter real data. No network calls, file inputs, credentials, storage or live orders. The UI simulates identity review and per-adult authorization; the provider and hand-off are local state only. Child records are intentionally excluded from ordering. The mortgage contract is a pure offline request/response model, based on public Banta documentation; no actual endpoint is called.

Run from this directory:
- `python -m http.server 8879` then visit http://localhost:8879/
- `node --test model.test.mjs banta-contract.test.mjs` (Node only)
- `node --test ocr-smoke.test.mjs` (requires Python/Pillow, Tesseract eng, DejaVuSans font; synthesizes non-document text blocks, discards images)
- `node browser-smoke.cjs` with Playwright/Chromium installed, server running; optional DEMO_URL/CHROMIUM_PATH. This browser test was prepared but could not run in the execution environment (Chromium executable absent).

OCR smoke: clear text recognized; rotated image misread digits and dates; blur yielded no text; crop lost fields; conflicting transcriptions flagged. All evaluated as unverified. No Hebrew image-language pack or real ID samples used. Transcript parser is label-based; it is not a real Hebrew ID OCR engine or issuer validation. The UI uses separate synthetic scenarios, not the OCR engine.

Contract documentation: https://docs.banta.co.il/reference/createLead.md and https://docs.banta.co.il/llms.txt. The API is live-only; verify a dedicated test organization, side effects, attachments and consent before any request. The fake telephone in the offline fixture is intentionally not intended for dialing or live use. No endpoint or fields are asserted for Polywizz.
