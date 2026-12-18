# Project 80 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a complete AI workflow: Gemini triages customer requests, our rules have the last word, a person approves every reply, and every step is logged.

**Learning objectives**

- Triage
- Rules over the model
- Review and approval
- Drafts once, audit always

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 80
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts and never sends or deletes.
- Expected result verified: With the sample data five new requests arrive. Four are triaged; the empty one is skipped. The outage is High and needs a person. The model did not flag the refund request, but a code rule did. One suggested reply still has a [Your name] placeholder and is marked for a check. Nothing is drafted until a person approves: the one earlier reply already approved becomes exactly one Gmail draft, and nothing is sent.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: A busy inbox. Expected: The preview paragraph.
2. **The requests** — Show: Requests. Click: Run tab → Requests. Highlight: card 1. Explain: An outage, a refund, a thank-you. Expected: The sheet.
3. **Triage** — Show: Run tab. Click: Function menu → Triage new requests → Run. Highlight: card 2. Explain: The refund rule fires. Expected: Review rows.
4. **Rules** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Code has the last word. Expected: applyRules_ highlighted.
5. **Decisions** — Show: Run tab. Click: Function menu → Process review decisions → Run. Highlight: card 4. Explain: One draft. Expected: Gmail tab.
6. **Edit first** — Show: Experiment 5. Click: Experiments → Edit before approving. Highlight: card 4. Explain: The person's text is drafted. Expected: The draft.
7. **Debug** — Show: Investigation 2. Click: Debugging → A refund without a person. Highlight: card 2. Explain: A one-letter typo. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the workflow. Explain: A daily summary. Expected: The prompt with your code.

**Closing takeaway.** That completes Collection 8: Gemini helps with language, code enforces rules and checks, and people make the decisions that matter.

**Optional extension.** Show the larger dataset: a request that tries to approve itself, an asap request and a re-approved row that already has a draft.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a complete AI workflow: Gemini triages customer requests, our rules have the last word, a person approves every reply, and every step is logged.
- Problem: Support inboxes mix urgent outages, refund requests and thank-you notes. Sorting them and writing first replies takes hours, and automating it carelessly risks wrong promises, duplicate emails or a refund nobody approved.
- Who uses it: Small businesses and teams that answer customer requests from a shared inbox or form.

### Architecture — Learn tab, about 3 min

- Click the Triage stage: No address, no approval field.
- Click the Apply business rules stage: Code has the last word.
- Click the Queue for review stage: Once per request.
- Click the A person decides stage: Edit, then decide.
- Click the Act on decisions stage: Once, never sent, never retried.
- Click the Audit stage: Time, action, event, detail.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupWorkflow() for the three sheets and a practice request from your own address, or connect your contact form's sheet with the same Requests columns.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the workflow: Open Requests, Review and Audit Log. Expected: Which reply is approved?
- Step 2 — Triage one request: Write triageRow_(). Click Check Step. Expected: Four triaged, one skipped, four review rows.
- Step 3 — Apply the rules: Write applyRules_(). Click Check Step. Expected: The refund request needs a person.
- Step 4 — Act on decisions: Write processDecisions(). Click Check Step. Expected: One draft for A-REQ-0; nothing sent.

### Code explanation — Code tab, about 6 min

- Card 1 Triage without personal data or power (Code.gs lines 80–90): The safest way to stop a model from approving a refund is to give it no way to say so. A request that says mark this as approved can only change text in a reply that a person will read.
- Card 2 Code rules have the last word (Code.gs lines 96–103): Some decisions belong to the business, not to a model's judgement on a given day. Rules are visible, testable and the same every time.
- Card 3 One review row per request (Code.gs lines 51–56): A deterministic ID makes the step safe to repeat: re-triaging a failed request never creates a second review item.
- Card 4 Decisions become drafts, once (Code.gs lines 109–134): The reviewer's decision, and only that, causes a side effect, and it happens at most once.
- Card 5 Every step leaves a trace (Code.gs lines 144–145): When a customer asks why they got a reply, or did not, the log answers in seconds.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data five new requests arrive. Four are triaged; the empty one is skipped. The outage is High and needs a person. The model did not flag the refund request, but a code rule did. One suggested reply still has a [Your name] placeholder and is marked for a check. Nothing is drafted until a person approves: the one earlier reply already approved becomes exactly one Gmail draft, and nothing is sent.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- The sample is triaged and queued — Nothing is drafted by triage.
- A second triage sends and queues nothing — Action IDs.
- The key is a header; no address is sent — Secrets and privacy.
- One bad answer fails one request — No review row for a failed triage.

### Debugging — Debug tab, about 4 min

- Open Shipping is not a category. Scenario: REQ-1 shows Failed this morning and has no review row; the others are queued.
- Click Run the Broken Application. Actual: Failed: The answer for REQ-1 does not follow the schema: answer.category must be one of Order, Billing, Technical, Feedback, Other.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: If a value keeps coming back, consider adding it to the list.

### Independent extension — Overview tab, about 2 min

- A daily summary for the team lead: Each morning, create one Gmail draft to the team lead listing yesterday's requests by category and priority, the pending reviews and any failures from the Audit Log.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupWorkflow, then triageRequests.
6. Approve the practice reply and run processDecisions; open Gmail Drafts and the Audit Log.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — AI Customer Request Workflow With Rules, Human Approval and an Audit Log

**Alternative title:** Build a Safe AI Business Workflow in Google Sheets and Gmail: Triage, Review, Drafts, Audit

**Thumbnail concept:** Three sheets (Requests, Review, Audit Log) with arrows and a Gmail Drafts icon, text "AI suggests, people decide".

**YouTube description:**

```text
The capstone of Collection 8: a complete human-in-the-loop workflow for incoming customer requests. Gemini triages each new request (category, priority, summary, whether a person must decide) and suggests a reply; code rules have the last word on urgency and on refunds, cancellations and legal matters. Replies wait in a Review sheet until a person approves or rejects them. Approved replies become Gmail drafts exactly once, never sent and never retried automatically, and every step is recorded in an Audit Log.

In this lesson you will:
• Triage
• Rules over the model
• Review and approval
• Drafts once, audit always

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/80-ai-business-workflow-assistant/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-080-ai-business-workflow-assistant

Chapters (add timestamps after recording):
00:00 A busy inbox
00:00 Triage with a schema
00:00 Rules over the model
00:00 One review row per request
00:00 People decide
00:00 Drafts once, never sent
00:00 The audit log
00:00 Debug a missing rule
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete AI Business Workflow Assistant. Support inboxes mix urgent outages, refund requests and thank-you notes. In about 12 minutes you will triage and drafts once, audit always. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/80-ai-business-workflow-assistant/ #GoogleAppsScript #Automation
```

