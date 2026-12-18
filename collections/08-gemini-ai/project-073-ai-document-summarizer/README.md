# Project 73 — AI Document Summarizer

A summarizer for the Google Docs listed in a sheet: a short summary, key points and action items with owners and due dates. A document is only read and sent when its Share with AI box is ticked. Each document is its own request, so one failure never stops the others; a fingerprint of the text means unchanged documents are never summarized twice; and owners or dates the model wrote that do not appear in the document are removed and reported. The documents themselves are never changed.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/73-ai-document-summarizer/

## Application overview

**Problem.** Meeting notes and project briefs pile up in Drive. People skim them, miss the action items, and nobody is sure who agreed to what.

**Who uses it.** Teams that keep notes, briefs and reports in Google Docs.

**Value.** A one-glance summary and a checked list of actions next to each document, with consent per document and no surprise costs.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 25 min complete

## Learning objectives

- Read a Google Doc's text with DocumentApp and send it only with explicit consent.
- Ask for a summary, key points and action items in one schema.
- Check generated owners and dates against the source text.
- Isolate failures per document and record the reason in the sheet.
- Use a text fingerprint so unchanged documents cost nothing.
- Limit how much text is sent and say when a document was shortened.

## Required services

- Gemini API
- DocumentApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Consent, reading, fingerprints, checks and writing
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates the sheet and a practice Doc
- `solution/appsscript.json` — Manifest: scopes (including Docs) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupSummarizer() for a practice Doc, or put your own Document IDs (from each Doc's address) in column A and tick Share with AI only where allowed.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Document IDs in column A of Documents (the long ID in each Doc's address).
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **summarizeDocuments (or AI Summaries → Summarize shared documents after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Ticked rows get a summary, key points, action items and a Status; unticked rows say Not shared; a second run summarizes 0 documents.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads the listed documents (Setup creates one practice Doc).

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Documents**

```csv
Document ID,Title,Share with AI,Summary,Key points,Action items,Fingerprint,Status
virtual-doc-meeting,Team meeting notes — 12 March,true,,,,,
virtual-doc-brief,Website refresh brief,true,,,,,
virtual-doc-contract,Supplier contract draft,false,,,,,
```

**Team meeting notes — 12 March** (Google Docs template (simulated), `data/sample-team-meeting-notes-12-march.txt`)

```text
Team meeting, 12 March 2026
Present: Ana Silva, Ben Okafor, Keiko Tanaka.
We reviewed the first-quarter budget. Spending on travel is 15% over plan, and the new booking tool saved about four hours a week.
Decisions: travel requests above 500 dollars now need approval from Keiko Tanaka. The spring training will run in April.
Ana Silva will send the updated budget by 2026-03-20.
Ben Okafor will book the training room for April.
Someone should check whether the printer contract renews automatically.
```

**Website refresh brief** (Google Docs template (simulated), `data/sample-website-refresh-brief.txt`)

```text
Website refresh brief
Goal: make it easier for customers to find prices and book a call.
Keiko Tanaka leads the project. Page drafts are due on 2026-04-10 and the new site launches on 2026-05-04.
Scope: home page, pricing page and booking form. The blog is out of scope.
Risks: the booking form depends on the calendar integration, which has not been tested.
```

**Supplier contract draft** (Google Docs template (simulated), `data/sample-supplier-contract-draft.txt`)

```text
Supplier contract draft
Confidential: prices and terms under negotiation with Contoso Supplies.
```

## Expected output

**Documents after summarizeDocuments** (`summarizeDocuments()` on the sample data)

```csv
Document ID,Title,Share with AI,Summary,Key points,Action items,Fingerprint,Status
virtual-doc-meeting,Team meeting notes — 12 March,true,"The team reviewed the first-quarter budget: travel is 15% over plan and the new booking tool saves about four hours a week. Travel requests above 500 dollars now need approval, and spring training runs in April.","• Travel spending is 15% over plan.
• The booking tool saves about four hours a week.
• Travel above 500 dollars needs Keiko Tanaka's approval.","Send the updated budget — Ana Silva (2026-03-20)
Book the training room for April — Ben Okafor
Check whether the printer contract renews automatically",Pd183557c,Summarized: owner Dana Roy is not in the document
virtual-doc-brief,Website refresh brief,true,Keiko Tanaka leads a website refresh that makes prices and booking easier to find. Drafts are due 2026-04-10 and the site launches 2026-05-04; the blog is out of scope.,"• Scope: home page, pricing page and booking form.
• The blog is out of scope.
• Risk: the calendar integration behind the booking form is untested.","Prepare the page drafts — Keiko Tanaka (2026-04-10)
Test the calendar integration",P75f825b7,Summarized: due date 2026-04-15 is not in the document
virtual-doc-contract,Supplier contract draft,false,,,,,Not shared: tick Share with AI to summarize
```

Execution log:

```
Summarized 2 document(s), 0 unchanged, 1 not shared, 0 failed (859 tokens).
```

**Execution log of summarizeDocuments** (`summarizeDocuments()` on the sample data)

Execution log:

```
Summarized 2 document(s), 0 unchanged, 1 not shared, 0 failed (859 tokens).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is summarized with consent — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header, not in the log — locally verified in the academy simulator
- One bad answer fails one row — locally verified in the academy simulator
- Larger: unchanged, wrong ID and a long document — locally verified in the academy simulator
- Forgetting fingerprints sends again — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real documents — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each document's text fingerprint is stored; unchanged documents are skipped, so a second run sends nothing. Forget fingerprints forces new summaries.
- **data is missing:** Rows without an ID are ignored; unticked rows are never opened; empty documents and wrong IDs get a Failed status; long documents are shortened and the Status says so.
- **a service fails:** Each document is handled separately: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that row Failed and keeps its previous summary.
- **permissions:** The current spreadsheet, Google Docs (to open the listed documents; nothing is edited) and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Writes columns B–H of Documents and AI Exchange in paste mode. Setup creates one practice Doc. Sends the text of ticked documents to the AI service you use.
- **recovery:** Fix the ID, consent or key and run again; failed rows are retried on the next run because their fingerprint was not updated.

## Exercises

See `exercises/README.md`: Read the summaries; Three key points; Count the actions; Test invented dates; Too short to summarize.

## AI prompts

See `prompts/README.md`: Plan ai document summarizer for your data; Explain the ai document summarizer code; Grow the summarizer; Debug the ai document summarizer; Refactor the ai document summarizer for production.

## Troubleshooting

- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear columns D–H of Documents, delete AI Exchange and the practice Doc, and remove your key from Script Properties when done.

## Extension idea

**A weekly action digest.** Collect the action items from every summarized document into a Google Doc each Monday, grouped by owner, with a link to each source document.

- Only Summarized rows are included.
- Owners without a name go under 'Unassigned'.
- One digest per week; running twice does not create a second.

## Official documentation

- [DocumentApp](https://developers.google.com/apps-script/reference/document/document-app)
- [Body](https://developers.google.com/apps-script/reference/document/body)
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
