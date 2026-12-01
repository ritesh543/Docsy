# Security and data handling

- The workspace processes document bytes with bundled engines locally by default. Local copies remain in the selected browser profile or the Docsy app's WebView origin. Anyone with access to the unlocked profile can access those copies.
- The XASRI AI flow asks for consent before sending excerpts. The request contains extracted text, the question, page numbers and ordinal document labels. The provider has no tools. The server verifies returned quotations against the submitted text.
- The backend stores sessions as token digests and passwords as salted scrypt hashes. Administrative routes verify the role on the server. AI responses are encrypted for a 15-minute retry window. Ledger records retain operation, cost, status and timing. Raw excerpts are absent from database records and audit entries.
- The workspace opens local PDF bytes through PDF.js with JavaScript evaluation and XFA disabled. Files are size-bounded. ZIP extraction validates bounds, decompressed size, CRC and traversal path segments. Malformed inputs can still hit browser or codec limits and should be tested on representative devices.
- The Android host restricts the native bridge to the bundled HTTPS origin and main frame. Incoming document tokens are short-lived and single-use. Shared exports use explicit Android URI grants. The build requests Internet access for optional services and delegates capture to the system camera.
- PDF redaction emits a new PDF containing only rendered pages and the burned-in area. It also strips the original attachments, interactive elements, and selectable text. Crop, blur, watermark and annotation each serve different purposes. Verify the visible output before sharing a redacted document.
- Sponsorship requests send the placement identifier and authenticated session, and the server checks plan entitlement. The payload contains no file names, document content or AI conversations.
- The implementation includes a local-development security baseline. Public rollout requires a deployment-specific threat review, device QA, credential rotation, deletion/export policy and any required billing or ad consent integration.

[Android WebView native bridge guidance](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges)
