# Project 42 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll turn Google Form responses into checked, numbered results with Apps Script, every response exactly once, on a menu click or on every submission.

**Learning objectives**

- Read responses by column name
- Check rules from a sheet
- Process each response once
- Handle a form-submit event

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 42
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data seven equipment requests are in Form Responses 1 and Ana's was processed last week. Processing the rest gives Luis and Maya a reference and Accepted, and flags four for review: Ben needs his headsets in two days, Farah wrote from an outside address, George asked for a tablet, which is not on the list, and Keiko asked for twelve licences when the limit is ten. Running it again adds nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Responses read by hand. Expected: The preview paragraph.
2. **The responses** — Show: Form Responses 1. Click: Run tab → Form Responses 1. Explain: Seven requests. Expected: The sheet Forms writes.
3. **Columns by name** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Headers, not positions. Expected: fromRow highlighted.
4. **The rules** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Every reason. Expected: validateResponse highlighted.
5. **Process** — Show: Run tab. Click: Function menu → Process the new responses → Run. Highlight: card 2. Explain: Six new, one skipped. Expected: Processing Results.
6. **Once only** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Keys in a Set. Expected: The done set highlighted.
7. **One submission** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: e.namedValues. Expected: handleFormSubmit highlighted.
8. **Tablets are allowed** — Show: Experiment 2. Click: Experiments → Tablets are allowed. Highlight: card 3. Explain: Rules are data. Expected: George accepted.
9. **Debug** — Show: Investigation 2. Click: Debugging → Duplicates on every run. Highlight: card 2. Explain: Read the column you wrote. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the request desk. Explain: More rules. Expected: The prompt with your code.

**Closing takeaway.** We've built a request desk behind a form. Next, we'll manage event registrations with capacity, a waiting list and confirmations.

**Optional extension.** Show the larger dataset: a lower-case request type and a row without a timestamp.

## Complete project lesson (21 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn Google Form responses into checked, numbered results with Apps Script, every response exactly once, on a menu click or on every submission.
- Problem: Form responses pile up in a sheet and someone reads each one, guessing whether it is complete and allowed. Requests with impossible dates or unknown items slip through, and nobody can say which responses were already handled.
- Who uses it: IT, facilities and operations teams, office managers, anyone who collects requests with Google Forms.

### Architecture — Learn tab, about 2 min

- Click the Responses by name stage: Columns found by header.
- Click the Already processed? stage: One result per response.
- Click the Check the rules stage: Every reason.
- Click the Number and write stage: References continue.
- Click the One submission stage: Same checks, live.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Form Responses 1 sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with .
- Data: Link your form to this spreadsheet (in the form: Responses → Link to Sheets) so that Form Responses 1 exists, then run setupRequests() for the rules. Without a form, setupRequests() also creates two practice responses.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the responses: Open Form Responses 1, Processing Rules and Processing Results. Expected: Whose response was already processed?
- Step 2 — Read and record: Write fromRow() and processNewResponses(). Click Check Step: every new response is recorded (rules come next). Expected: Six new rows, all Accepted for now, REQ-0002 to REQ-0007.
- Step 3 — Check the rules: Write validateResponse(). Click Check Step. Expected: Four need review, each with its reason.
- Step 4 — One submission: Write handleFormSubmit(e). Click Check Step: it passes a sample event object. Expected: REQ-0002 Omar Haddad: Accepted
- Step 5 — Run it again: Click Check Step: it processes twice. Expected: Still eight rows.

### Code explanation — Code tab, about 4 min

- Card 1 Columns by name (Code.gs lines 91–102): Forms adds a column for every new question; positions are not stable, names are.
- Card 2 Each response once (Code.gs lines 33–42): A key from the data survives sorting and filtering the sheet; a row number does not.
- Card 3 Every rule, every reason (Code.gs lines 107–116): The person reviewing sees every reason at once, and the rules live in a sheet, not in the code.
- Card 4 References continue (Code.gs lines 131–132): People quote references in emails; they must never repeat.
- Card 5 One submission at a time (Code.gs lines 52–64): Requesters get a reference within seconds, and the menu can still catch up if the trigger was off.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data seven equipment requests are in Form Responses 1 and Ana's was processed last week. Processing the rest gives Luis and Maya a reference and Accepted, and flags four for review: Ben needs his headsets in two days, Farah wrote from an outside address, George asked for a tablet, which is not on the list, and Keiko asked for twelve licences when the limit is ten. Running it again adds nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- New responses get results and references — Rules and references.
- Processing twice adds nothing — Idempotent.
- The responses sheet is never changed — Read only.
- A missing column stops the run — Fail fast.

### Debugging — Debug tab, about 2 min

- Open The processor stops. Scenario: Someone renamed a question in the form, and Process new responses now stops with an error.
- Click Run the Broken Application. Actual: Error: Form Responses 1: missing column Needed By.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep question titles stable, or update RESP_CONFIG.columns when you rename one.

### Independent extension — Overview tab, about 1 min

- Tell the requester: After processing, prepare a Gmail draft to each requester with their reference and result; accepted requests get a confirmation, flagged ones the list of problems. Never send.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a form with the seven questions and link it to a Google Sheet.
2. Open Extensions → Apps Script in the sheet.
3. Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.
4. Run setupRequests and complete the authorization.
5. Submit two answers and run processNewResponses.
6. Run installSubmitTrigger and submit again.
7. Check Processing Results.
8. Remove the trigger and the practice form.

## Publication resources

**Video title:** Google Apps Script Tutorial — Validate and Process Google Form Responses

**Alternative title:** Check Google Form Responses Against Rules with Apps Script

**Thumbnail concept:** A form response sheet with green Accepted and orange Needs review tags and REQ numbers, text "Every response, once".

**YouTube description:**

```text
A request desk behind a Google Form: every answer in the linked responses sheet is checked against rules you keep in a sheet (allowed request types, a quantity limit, an email domain and a minimum lead time), and each response gets exactly one result row with a reference number, Accepted or Needs review, and the reasons. A form-submit handler does the same for each new response as it arrives.

In this lesson you will:
• Read responses by column name
• Check rules from a sheet
• Process each response once
• Handle a form-submit event

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/42-form-response-processing/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-042-form-response-processing

Chapters (add timestamps after recording):
00:00 Responses read by hand
00:00 Columns by name
00:00 Rules in a sheet
00:00 Every reason
00:00 Keys and references
00:00 The form-submit event
00:00 Run it again
00:00 Debug the duplicates
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Form Response Processing Application. Form responses pile up in a sheet and someone reads each one, guessing whether it is complete and allowed. In about 9 minutes you will read responses by column name and handle a form-submit event. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/42-form-response-processing/ #GoogleAppsScript #Automation
```

