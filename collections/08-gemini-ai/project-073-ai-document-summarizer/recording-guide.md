# Project 73 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll summarize Google Docs with Gemini, but only the ones people agree to share, and we'll check every owner and date the AI writes.

**Learning objectives**

- Consent per document
- Fingerprints
- Checking owners and dates
- Isolation

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 73
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads the listed documents (Setup creates one practice Doc).
- Expected result verified: With the sample data three documents are listed. The meeting notes and the website brief are summarized; the model named Dana Roy as an owner, but that name is not in the notes, so it is removed and the Status says so. The supplier contract is not shared, so it is never opened. A second run sends nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Unread notes. Expected: The preview paragraph.
2. **The list** — Show: Documents. Click: Run tab → Documents. Highlight: card 1. Explain: One row is not shared. Expected: The sheet.
3. **Summarize** — Show: Run tab. Click: Function menu → Summarize shared documents → Run. Highlight: card 3. Explain: Dana Roy removed. Expected: Summaries.
4. **Consent** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Only a ticked box. Expected: summarizeRow_ highlighted.
5. **Checks** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Owners and dates from the text. Expected: checkSummary highlighted.
6. **One fails** — Show: Experiment 4. Click: Experiments → One document fails. Highlight: card 4. Explain: The other still works. Expected: Failed for one row.
7. **Debug** — Show: Investigation 2. Click: Debugging → The contract was sent. Highlight: card 1. Explain: Consent must be a yes. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the summarizer. Explain: A weekly digest. Expected: The prompt with your code.

**Closing takeaway.** Our summaries respect consent and stick to what the documents say. Next, we'll draft emails, and keep a person in charge of sending them.

**Optional extension.** Show the larger dataset: one unchanged document, one wrong ID and a long handbook.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll summarize Google Docs with Gemini, but only the ones people agree to share, and we'll check every owner and date the AI writes.
- Problem: Meeting notes and project briefs pile up in Drive. People skim them, miss the action items, and nobody is sure who agreed to what.
- Who uses it: Teams that keep notes, briefs and reports in Google Docs.

### Architecture — Learn tab, about 3 min

- Click the Check consent stage: Unticked rows are never opened.
- Click the Read and fingerprint stage: Unchanged documents are skipped.
- Click the Summarize stage: One request per document.
- Click the Check against the text stage: Owners and dates must appear in the document.
- Click the Write the row stage: Status explains everything.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Documents sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupSummarizer() for a practice Doc, or put your own Document IDs (from each Doc's address) in column A and tick Share with AI only where allowed.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the documents: Open Documents, then the Drive tab. Expected: Which document must never be sent?
- Step 2 — Summarize one row: Write summarizeRow_(). Click Check Step. Expected: Two documents summarized, one not shared.
- Step 3 — Check owners and dates: Write checkSummary(). Click Check Step. Expected: Dana Roy and 2026-04-15 are removed.
- Step 4 — Describe the answer: Write summarySchema(). Click Check Step: one answer has seven key points. Expected: The meeting row fails; the brief is still summarized.

### Code explanation — Code tab, about 5 min

- Card 1 Consent first, then read (Code.gs lines 44–57): Documents often hold confidential details. A per-document opt-in keeps people in control of what is sent, and the fingerprint keeps costs at zero for documents nobody changed.
- Card 2 Summary, points and actions in one schema (Code.gs lines 74–87): Fixed fields make the output easy to place in columns and easy to check.
- Card 3 Owners and dates must come from the text (Code.gs lines 95–106): A summary that assigns a task to the wrong person, or invents a deadline, is worse than no summary.
- Card 4 Errors stay in their row (Code.gs lines 60–69): A summary run over twenty documents should not stop because one answer broke the schema.
- Card 5 One line that says what happened (Code.gs lines 26–39): When a job runs over many documents, one clear summary line tells you at a glance whether to look closer.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data three documents are listed. The meeting notes and the website brief are summarized; the model named Dana Roy as an owner, but that name is not in the notes, so it is removed and the Status says so. The supplier contract is not shared, so it is never opened. A second run sends nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is summarized with consent — Two sent, one not.
- A second run sends nothing — Fingerprints.
- The key is a header, not in the log — Secrets.
- One bad answer fails one row — Isolation.

### Debugging — Debug tab, about 3 min

- Open Seven key points. Scenario: The meeting notes show Failed this morning, while the brief was summarized.
- Click Run the Broken Application. Actual: Failed: The answer for Team meeting notes — 12 March does not follow the schema: answer.keyPoints has more than 5 items.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the schema strict and the limits in the prompt the same as in the schema.

### Independent extension — Overview tab, about 1 min

- A weekly action digest: Collect the action items from every summarized document into a Google Doc each Monday, grouped by owner, with a link to each source document.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupSummarizer, then summarizeDocuments.
6. Open the practice Doc to confirm it did not change.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Summarize Google Docs Safely (Consent, Checks, No Repeats)

**Alternative title:** AI Summaries of Google Docs in a Sheet: Key Points and Checked Action Items

**Thumbnail concept:** A sheet with summaries next to Doc names and one row Not shared, text "Only what you allow".

**YouTube description:**

```text
A summarizer for the Google Docs listed in a sheet: a short summary, key points and action items with owners and due dates. A document is only read and sent when its Share with AI box is ticked. Each document is its own request, so one failure never stops the others; a fingerprint of the text means unchanged documents are never summarized twice; and owners or dates the model wrote that do not appear in the document are removed and reported. The documents themselves are never changed.

In this lesson you will:
• Consent per document
• Fingerprints
• Checking owners and dates
• Isolation

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/73-ai-document-summarizer/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-073-ai-document-summarizer

Chapters (add timestamps after recording):
00:00 Notes nobody reads
00:00 Consent per document
00:00 Reading Docs
00:00 One schema
00:00 Checking owners and dates
00:00 Fingerprints
00:00 Isolation
00:00 Debug a consent bug
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Document Summarizer. Meeting notes and project briefs pile up in Drive. In about 10 minutes you will consent per document and isolation. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/73-ai-document-summarizer/ #GoogleAppsScript #Automation
```

