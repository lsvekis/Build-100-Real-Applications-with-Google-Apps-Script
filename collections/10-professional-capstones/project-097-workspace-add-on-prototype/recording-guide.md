# Project 97 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build and document a Gmail add-on: cards, triggers, actions, the narrowest scopes, and what it takes to test and publish one.

**Learning objectives**

- Manifest and triggers
- Cards and actions
- Narrow, temporary Gmail access
- Testing, authorization and publication

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 97
- Demonstration state reset (Reset Demo)
- Required permissions explained: Run as a Gmail add-on (gmail.addons.execute).; View the open email's metadata, such as subject and sender, while the add-on is in use (gmail.addons.current.message.metadata).; See, edit, create and delete your spreadsheets (spreadsheets), to open the tracker by ID.; See your email address (userinfo.email) for the Added by column.
- Expected result verified: With the sample data the homepage card shows 3 open requests (1 high priority), newest first. Opening the email Projector in room B is broken shows a summary field filled with the subject, a priority list with Normal selected and an Add to tracker button. Adding it creates R-6 and the card changes to Already tracked. The Laptop will not charge email is already R-2, so its card shows the status and Mark done. A two-character summary is refused with a notification. In the lesson the cards are built as data and shown as JSON; nothing is shown in Gmail.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Requests lost in email. Expected: The preview paragraph.
2. **The tracker** — Show: Requests. Click: Run tab → Requests. Explain: One row per email. Expected: The sheet.
3. **The homepage card** — Show: Run onHomepage. Click: Run → onHomepage. Highlight: card 1. Explain: Built as data in the lesson. Expected: The card JSON.
4. **Open email access** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Token from the event, metadata scope. Expected: currentMessage_ highlighted.
5. **The action** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Checked, locked, once. Expected: addRequest highlighted.
6. **A bad summary** — Show: Experiment 2. Click: Experiments → Longer summaries only. Highlight: card 5. Explain: Server-side checks. Expected: The experiment.
7. **Debug** — Show: Investigation 3. Click: Debugging → The projector email is tracked twice. Highlight: card 4. Explain: Stale cards. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the add-on. Explain: Notes and assignment. Expected: The prompt with your code.

**Closing takeaway.** A small add-on with clear parts, narrow access and honest documentation is ready to test, and ready for a publishing decision.

**Optional extension.** Walk through ADDON.md: testing, every scope, and the publication steps.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build and document a Gmail add-on: cards, triggers, actions, the narrowest scopes, and what it takes to test and publish one.
- Problem: Requests arrive by email and get lost: nobody knows which emails are being handled, and copying them into a spreadsheet by hand is slow. An add-on can do it from inside Gmail, but add-ons have their own triggers, cards, authorization and publishing rules that are easy to get wrong.
- Who uses it: IT, facilities and operations teams who track requests that arrive by email, and developers preparing their first Workspace add-on.

### Architecture — Learn tab, about 3 min

- Click the Manifest stage: Gmail calls the add-on's functions.
- Click the Homepage card stage: Open requests.
- Click the Open email stage: Temporary, narrow access.
- Click the Message card stage: Tracked or not.
- Click the Card action stage: Checked, once per email.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Standalone Apps Script project (script.google.com → New project) deployed as a Google Workspace add-on for Gmail. It is not bound to the tracker spreadsheet.
- Data: Create a Google Sheet for the tracker, copy its ID from the URL, add it as TRACKER_SHEET_ID in Project Settings → Script Properties, and run setupTracker().

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the tracker and the mailbox: Open Requests and the Gmail tab, then read ADDON.md. Expected: Which emails are not tracked yet?
- Step 2 — The homepage card: Write homeCard_(). Click Check Step. Expected: Open 3, 1 high priority, three requests.
- Step 3 — The message card: Write messageCard_(). Click Check Step. Expected: The projector email gets the form; the laptop email its status.
- Step 4 — Add to tracker: Write addRequest(). Click Check Step. Expected: R-6 is added once.

### Code explanation — Code tab, about 6 min

- Card 1 The homepage card (Code.gs lines 29–37): The homepage is what people see when no email is open: a quick view of the queue.
- Card 2 Read only the open email (Code.gs lines 50–53): The narrow metadata scope is enough for subject and sender, and users see a smaller permission request.
- Card 3 Form or status (Code.gs lines 57–72): People see at once whether someone already took the email.
- Card 4 The action: checked, once, locked (Code.gs lines 80–95): Two people with the same email open, or one person clicking twice, still make one request.
- Card 5 Inputs are checked on the server (Code.gs lines 125–127): A card is only a form; the server decides what is stored.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the homepage card shows 3 open requests (1 high priority), newest first. Opening the email Projector in room B is broken shows a summary field filled with the subject, a priority list with Normal selected and an Add to tracker button. Adding it creates R-6 and the card changes to Already tracked. The Laptop will not charge email is already R-2, so its card shows the status and Mark done. A two-character summary is refused with a notification. In the lesson the cards are built as data and shown as JSON; nothing is shown in Gmail.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- The homepage card — Open requests only, newest first.
- An untracked email gets the form — Subject prefilled, Normal selected.
- Adding an email — One row; the mailbox is untouched.
- A tracked email shows its status — Mark done while open.

### Debugging — Debug tab, about 4 min

- Open The add-on shows an error. Scenario: After installing the test deployment, the homepage card shows an error instead of the requests.
- Click Run the Broken Application. Actual: Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check configuration first and say exactly what to add.

### Independent extension — Overview tab, about 2 min

- Assign to a teammate: Add an Assigned to column and a dropdown of teammates (from a Team sheet) on the tracked-email card, with an Assign button that records the choice and the time.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a standalone Apps Script project.
2. Add Code.gs, Setup.gs, Tests.gs and the manifest.
3. Create the tracker and set TRACKER_SHEET_ID, run setupTracker.
4. Deploy → Test deployments → Install for Gmail.
5. Open Gmail, authorize, add and mark a request.
6. Read ADDON.md before any publishing decision.

## Publication resources

**Video title:** Google Apps Script Capstone — Build and Document a Gmail Add-on With Card Service

**Alternative title:** Cards, Triggers, Narrow Scopes and Test Deployments: A Professional Workspace Add-on Prototype

**Thumbnail concept:** A Gmail side panel card titled Request Tracker with an Add to tracker button, text "Your first add-on".

**YouTube description:**

```text
A Google Workspace add-on prototype for Gmail, built with Card Service and documented end to end. Request Tracker shows open requests on its homepage card. When an email is open, it offers to add the email to a tracker spreadsheet with a summary and priority, or shows its status with a Mark done button if it is already tracked. Actions read the open message again with the event's access token, check inputs on the server, run under a lock and record each email once. ADDON.md explains the architecture, testing with a test deployment, every scope, and what publication would need.

In this lesson you will:
• Manifest and triggers
• Cards and actions
• Narrow, temporary Gmail access
• Testing, authorization and publication

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/97-workspace-add-on-prototype/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-097-workspace-add-on-prototype

Chapters (add timestamps after recording):
00:00 Requests lost in email
00:00 Add-on parts
00:00 The homepage card
00:00 Reading the open email
00:00 Form or status
00:00 Actions that run once
00:00 Testing and authorization
00:00 Publication requirements
00:00 Debug a duplicate
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Professional Google Workspace Add-on Prototype. Requests arrive by email and get lost: nobody knows which emails are being handled, and copying them into a spreadsheet by hand is slow. In about 12 minutes you will manifest and triggers and testing, authorization and publication. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/97-workspace-add-on-prototype/ #GoogleAppsScript #Automation
```

