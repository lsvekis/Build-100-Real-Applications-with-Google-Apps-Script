# Project 74 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll let Gemini write routine emails, check what it wrote, and keep a person in charge of every email that reaches Gmail.

**Learning objectives**

- No addresses in prompts
- Checking the text
- Approval
- Drafts once, never sent

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 74
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts and never sends or deletes.
- Expected result verified: With the sample data five requests are listed. Three get new text: two are Ready for review and one needs a check, because the model left a [Your name] placeholder and added a calendar link nobody asked for. One request is refused before any request because its To is not an email address. The fifth was already approved, so Create Gmail drafts makes exactly one draft for it. Nothing is sent.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Routine emails. Expected: The preview paragraph.
2. **The requests** — Show: Email Requests. Click: Run tab → Email Requests. Highlight: card 1. Explain: One bad address, one approved row. Expected: The sheet.
3. **Write** — Show: Run tab. Click: Function menu → Write email text → Run. Highlight: card 3. Explain: E-103 needs a check. Expected: Subjects and bodies.
4. **The checks** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Nothing new. Expected: checkEmail highlighted.
5. **Drafts** — Show: Run tab. Click: Function menu → Create Gmail drafts for Approved rows → Run. Highlight: card 4. Explain: One draft, nothing sent. Expected: The Gmail tab.
6. **Once only** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Draft ID and no retry. Expected: createApprovedDrafts highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → An email was sent. Highlight: card 4. Explain: Errors after side effects. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the assistant. Explain: Approved by. Expected: The prompt with your code.

**Closing takeaway.** Gemini writes, the code checks, a person approves and Gmail only gets drafts. Next, we'll pull structured information out of files in Drive.

**Optional extension.** Show the larger dataset: a Rewrite row, an approved row that already has a draft and an extra address in a body.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll let Gemini write routine emails, check what it wrote, and keep a person in charge of every email that reaches Gmail.
- Problem: Routine emails (thank-yous, reminders, confirmations) take time to write well, and an AI that sends email on its own could send the wrong thing to the wrong person, or send it twice.
- Who uses it: Teams that send many short, similar emails and want help writing them without giving up control.

### Architecture — Learn tab, about 3 min

- Click the Pick rows that need text stage: Reviewed and approved rows are never overwritten.
- Click the Check the request stage: Bad rows fail before any request.
- Click the Write the email stage: One request per email.
- Click the Check the text stage: Placeholders, new links and new addresses.
- Click the A person approves stage: Edit the text, then set Status to Approved.
- Click the Create drafts stage: Once per row, never sent.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Email Requests sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupEmailAssistant() for a practice request to your own address, or add your own rows: ID, To, Name, Purpose, Key points and Tone.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the requests: Open Email Requests. Expected: Which row is already approved?
- Step 2 — Write one email: Write writeRow_(). Click Check Step. Expected: Three emails written; E-104 fails without a request.
- Step 3 — Check the text: Write checkEmail(). Click Check Step. Expected: E-103 needs a check.
- Step 4 — Create approved drafts: Write createApprovedDrafts(). Click Check Step. Expected: One draft for E-105; nothing sent.

### Code explanation — Code tab, about 5 min

- Card 1 Check the request, send no address (Code.gs lines 55–61): Every field you leave out of a prompt is a field that cannot leak. The address is only needed later, by Gmail.
- Card 2 Subject and body in one schema (Code.gs lines 74–80): A fixed shape goes straight into two columns, and the limits keep emails short.
- Card 3 Nothing new: placeholders, links and addresses (Code.gs lines 86–94): A wrong payment link or an extra address in an email is a real risk. Comparing with the request is simple and catches the most harmful additions.
- Card 4 Approved rows become drafts, once (Code.gs lines 100–116): Creating a draft or sending an email is a side effect. Running twice must not make two, and an error does not prove that nothing happened.
- Card 5 Leave reviewed rows alone (Code.gs lines 50–51): People edit the Body before they approve it. Overwriting their work would waste it, and could change an approved email.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data five requests are listed. Three get new text: two are Ready for review and one needs a check, because the model left a [Your name] placeholder and added a calendar link nobody asked for. One request is refused before any request because its To is not an email address. The fifth was already approved, so Create Gmail drafts makes exactly one draft for it. Nothing is sent.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is written and checked — Three requests, one check, one failure.
- A second run sends nothing — Written rows are skipped.
- The key is a header; no address is sent — Secrets and privacy.
- One bad answer fails one row — Isolation.

### Debugging — Debug tab, about 3 min

- Open A subject that is too long. Scenario: E-101 shows Failed this morning, while E-102 and E-103 were written.
- Click Run the Broken Application. Actual: Failed: The answer for E-101 does not follow the schema: answer.subject is longer than 78 characters.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep limits in the schema and state them in the instructions too.

### Independent extension — Overview tab, about 1 min

- Approved by and Rejected: Record who approved each email and when, and let reviewers reject an email so it is never rewritten or drafted.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupEmailAssistant, then writeDrafts.
6. Approve the practice row and run createApprovedDrafts; open Gmail Drafts.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — AI Email Drafts With Human Approval (Never Auto-Send)

**Alternative title:** Write Emails With Gemini in Google Sheets, Check Them and Create Gmail Drafts Safely

**Thumbnail concept:** A sheet with email subjects, one row Check: [Your name], and a Gmail Drafts list, text "You approve, it drafts".

**YouTube description:**

```text
An email writing assistant that keeps a person in charge. Short requests in a sheet (who, why, key points, tone) become a subject and body written by Gemini, checked for placeholders, links and addresses the request did not contain. A person reads and edits each email and sets Status to Approved; only then does a second step create one Gmail draft per approved row. Nothing is ever sent, the recipient's address is never sent to the AI service, and a failed draft is never retried automatically.

In this lesson you will:
• No addresses in prompts
• Checking the text
• Approval
• Drafts once, never sent

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/74-ai-email-writing-assistant/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-074-ai-email-writing-assistant

Chapters (add timestamps after recording):
00:00 Emails nobody wants to write
00:00 No addresses in prompts
00:00 One schema
00:00 Checking the text
00:00 Review and approval
00:00 Drafts once
00:00 Never retry side effects
00:00 Debug a sent email
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Email Writing Assistant. Routine emails (thank-yous, reminders, confirmations) take time to write well, and an AI that sends email on its own could send the wrong thing to the wrong person, or send it twice.. In about 10 minutes you will no addresses in prompts and drafts once, never sent. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/74-ai-email-writing-assistant/ #GoogleAppsScript #Automation
```

