# Project 39 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build an event mailroom with Google Apps Script: invitations, confirmations and reminders prepared as Gmail drafts from one participant sheet, each exactly once.

**Learning objectives**

- Decide the next message per person
- Count calendar days
- Fill templates safely
- Prepare each message once

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 39
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the workshop is on Wednesday 18 March, two days from now, and RSVPs close on 17 March. Farah and Priya get invitations, Ben just confirmed and gets a confirmation that also counts as his reminder, and Ana, who confirmed earlier, gets a reminder. George is waiting to reply, Keiko declined, Maya has everything, and Luis's address is not valid, so a note is added to his row instead of a draft.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Three rounds of emails. Expected: The preview paragraph.
2. **The participants** — Show: Participants. Click: Run tab → Participants. Explain: Statuses and draft columns. Expected: 8 rows.
3. **One decision** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Every row gets a reason. Expected: decide highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: who gets what? Expected: One step per person.
5. **Preview** — Show: Run tab. Click: Function menu → Preview → Run. Highlight: card 2. Explain: Four messages due. Expected: Event Preview.
6. **Calendar days** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Two days, not 1.6. Expected: daysBetween highlighted.
7. **Prepare** — Show: Run tab. Click: Function menu → Prepare drafts → Run. Highlight: card 5. Explain: IDs in the rows. Expected: The Gmail tab.
8. **George says yes** — Show: Experiment 1. Click: Experiments → George says yes. Highlight: card 2. Explain: Status drives the message. Expected: A confirmation.
9. **Debug** — Show: Investigation 3. Click: Debugging → Two emails for Ben. Highlight: card 5. Explain: Write the state. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the event manager. Explain: Waitlist and thank-you. Expected: The prompt with your code.

**Closing takeaway.** We've built an event mailroom. Next, we'll combine templates, contacts, approvals, tracking and an audit log in one communication workflow.

**Optional extension.** Show the larger dataset: a blank row and a name with extra spaces.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an event mailroom with Google Apps Script: invitations, confirmations and reminders prepared as Gmail drafts from one participant sheet, each exactly once.
- Problem: Workshops and meetings need three rounds of emails. Doing them by hand means some people are never invited, some get two reminders, and the RSVP date in the email does not match the sheet.
- Who uses it: Event organisers, trainers, community managers and office managers.

### Architecture — Learn tab, about 2 min

- Click the Event and templates stage: Fail fast on bad settings.
- Click the Next message stage: One decision with a reason.
- Click the Days left stage: Calendar days.
- Click the Fill the template stage: Placeholders from one object.
- Click the Draft and record stage: Each message once.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Participants sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupEvent() once: it creates the three sheets with a practice event two weeks away and you as the only participant. Replace them with your own event and people when you are ready.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the event: Open Event, Participants and Event Templates. Expected: How many days until the workshop?
- Step 2 — Decide the next message: Write decide(). Click Check Step (it runs previewEventDrafts). Expected: Reminder, Confirmation, Invitation, then nothing for four, then Invitation.
- Step 3 — Fill the templates: Write fillTemplate() and whenText(). Click Check Step. Expected: Subjects with the event name, the date and in 2 days.
- Step 4 — Prepare the drafts: Write prepareEventDrafts(). Click Check Step. Expected: Four drafts, IDs in the rows, a note for Luis.
- Step 5 — Run it every morning: Click Check Step: it prepares twice. Expected: Still 4 drafts.

### Code explanation — Code tab, about 4 min

- Card 1 Templates are checked first (Code.gs lines 163–174): A typo like {{Room}} would otherwise appear in dozens of emails.
- Card 2 One decision per person (Code.gs lines 72–86): A single function that explains itself can be shown in the preview and tested on its own.
- Card 3 Calendar days (Code.gs lines 102–104): Monday 9 a.m. to Wednesday is two days for people, not 1.6.
- Card 4 Fill from one object (Code.gs lines 90–91): One values object per participant keeps subjects and bodies consistent.
- Card 5 Each message once (Code.gs lines 62–64): The row remembers what was prepared; the next run picks up exactly where this one stopped.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the workshop is on Wednesday 18 March, two days from now, and RSVPs close on 17 March. Farah and Priya get invitations, Ben just confirmed and gets a confirmation that also counts as his reminder, and Ana, who confirmed earlier, gets a reminder. George is waiting to reply, Keiko declined, Maya has everything, and Luis's address is not valid, so a note is added to his row instead of a draft.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview explains every participant — Read-only preview.
- Drafts are prepared and recorded — Each message type.
- Running again prepares nothing new — Idempotent, and the note is not repeated.
- A past event stops the run — No reminders for last week's event.

### Debugging — Debug tab, about 3 min

- Open Nothing is prepared. Scenario: Someone edited the reminder text and now both menu items stop with an error.
- Click Run the Broken Application. Actual: Error: Event Templates: Reminder uses {{Room}}, which is not a known placeholder. Use one of: First Name, Name, Event, Date, Time, Location, RSVP By, Organizer, When.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: List the placeholders next to the templates sheet.

### Independent extension — Overview tab, about 1 min

- Thank you and follow-up: Add a Thank You template and column. The day after the event, confirmed participants get a thank-you draft with a link from the Event sheet; nobody gets it twice.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupEvent and complete the authorization.
5. Run previewEventDrafts and read the reasons.
6. Run prepareEventDrafts and open Gmail Drafts.
7. Set your Status to Confirmed and prepare again.
8. Delete the practice drafts.

## Publication resources

**Video title:** Google Apps Script Tutorial — Event Invitations, Confirmations and Reminders as Gmail Drafts

**Alternative title:** Manage Event Emails from Google Sheets with Apps Script

**Thumbnail concept:** Three Gmail draft cards labelled Invitation, Confirmation and Reminder next to a participant sheet, text "Every message, once".

**YouTube description:**

```text
An event mailroom in a spreadsheet: each participant's status and the drafts already prepared decide which email is due next, an invitation, a confirmation or a reminder, written from templates with the event's details. Every draft ID is recorded in the participant's row, so each person gets each message once. Nothing is ever sent.

In this lesson you will:
• Decide the next message per person
• Count calendar days
• Fill templates safely
• Prepare each message once

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/39-event-communication-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-039-event-communication-management

Chapters (add timestamps after recording):
00:00 Three rounds of emails
00:00 Status and draft columns
00:00 One decision per person
00:00 Calendar days
00:00 Safe templates
00:00 Prepare and record
00:00 Every morning
00:00 Debug the double reminder
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Event Communication Management Application. Workshops and meetings need three rounds of emails. In about 9 minutes you will decide the next message per person and prepare each message once. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/39-event-communication-management/ #GoogleAppsScript #Automation
```

