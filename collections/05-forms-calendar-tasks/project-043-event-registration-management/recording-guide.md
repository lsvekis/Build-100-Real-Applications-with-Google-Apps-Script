# Project 43 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a registration desk with Google Forms and Apps Script: seats in registration order, a waiting list that moves up, a form that closes itself, and draft emails prepared once.

**Learning objectives**

- Read form responses
- Allocate seats and a waiting list
- Close the form when full
- Prepare drafts once

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 43
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data the Spring Product Workshop has a morning session with 3 seats and a waiting list of 2, and an afternoon session with 2 seats and a waiting list of 1. Four people were added last week and Farah has since cancelled. Updating registrations adds six new responses: Keiko and Maya take the morning seats, including Farah's, Ana's second registration is a duplicate, Luis's address is invalid, Priya is first on the afternoon waiting list and Omar finds it full. Preparing drafts makes two confirmations and one waiting-list message.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Overbooked sessions. Expected: The preview paragraph.
2. **The form and sessions** — Show: Forms tab. Click: Run tab → Forms. Explain: Ten registrations. Expected: The simulated form.
3. **Only new responses** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Response IDs. Expected: The known set highlighted.
4. **Seats and waiting list** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Registration order. Expected: allocate highlighted.
5. **Update** — Show: Run tab. Click: Function menu → Update registrations → Run. Highlight: card 3. Explain: Statuses for everyone. Expected: Participants.
6. **Prepare drafts** — Show: Run tab. Click: Function menu → Prepare confirmation drafts → Run. Highlight: card 5. Explain: Three drafts. Expected: The Gmail tab.
7. **Ben cancels** — Show: Experiment 1. Click: Experiments → Ben cancels. Highlight: card 3. Explain: The waiting list moves. Expected: Priya confirmed.
8. **Close when full** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: setAcceptingResponses(false). Expected: The closing check highlighted.
9. **Debug** — Show: Investigation 2. Click: Debugging → Waiting list never moves. Highlight: card 3. Explain: Free the seat. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the registration desk. Explain: Priority seats. Expected: The prompt with your code.

**Closing takeaway.** We've built a registration desk. Next, we'll analyse survey responses and calculate statistics per category.

**Optional extension.** Show the larger dataset: a name with extra spaces and a session that does not exist.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a registration desk with Google Forms and Apps Script: seats in registration order, a waiting list that moves up, a form that closes itself, and draft emails prepared once.
- Problem: Registrations arrive faster than anyone can count seats. Sessions get overbooked, people register twice, cancellations are never passed on to the waiting list, and the form stays open long after the event is full.
- Who uses it: Event organisers, trainers, schools, community groups and HR teams running sessions with limited places.

### Architecture — Learn tab, about 2 min

- Click the New responses stage: Keyed by response ID.
- Click the Answers by title stage: Titles, not positions.
- Click the Seats and waiting list stage: Registration order.
- Click the Close when full stage: Only when everything is taken.
- Click the Drafts once stage: Never sent.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Participants sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms and Gmail drafts.
- Data: Run setupRegistration() once: it creates Registration Settings and Sessions and a practice registration form, and writes the form's ID. Or create your own form with the questions Full name, Email, Session and Dietary needs and paste its ID.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the event: Open Registration Settings, Sessions, Participants and the Forms tab. Expected: How many places are there in total?
- Step 2 — Read the new responses: Write answers(). Click Check Step (it runs syncRegistrations; seats come next). Expected: Ten rows with names, emails and sessions.
- Step 3 — Seats and waiting list: Write allocate(). Click Check Step. Expected: Confirmed, Cancelled, Duplicate, Waitlisted 1, Full …
- Step 4 — Prepare the drafts: Write draftFor() and prepareRegistrationDrafts(). Click Check Step: it updates and then prepares. Expected: Two confirmations and one waiting-list draft.
- Step 5 — Run everything again: Click Check Step: it updates and prepares twice. Expected: Still ten rows and three drafts.

### Code explanation — Code tab, about 4 min

- Card 1 Only new responses (Code.gs lines 33–41): The response ID never changes; the sheet's order can.
- Card 2 Answers by question title (Code.gs lines 112–120): Adding or reordering questions in the form does not break the script.
- Card 3 Seats, then the waiting list (Code.gs lines 77–92): Recomputing everything on each run means a cancellation automatically moves the waiting list up.
- Card 4 Close the form when everything is taken (Code.gs lines 45–47): People should not register for a place that does not exist.
- Card 5 The right draft, once (Code.gs lines 96–108): The draft columns are the memory: a second run prepares nothing new.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Spring Product Workshop has a morning session with 3 seats and a waiting list of 2, and an afternoon session with 2 seats and a waiting list of 1. Four people were added last week and Farah has since cancelled. Updating registrations adds six new responses: Keiko and Maya take the morning seats, including Farah's, Ana's second registration is a duplicate, Luis's address is invalid, Priya is first on the afternoon waiting list and Omar finds it full. Preparing drafts makes two confirmations and one waiting-list message.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Statuses follow registration order — Seats, waiting list, duplicates.
- Updating twice adds nothing — Response IDs remember; the form is unchanged.
- Drafts are prepared once — Draft columns remember.
- A wrong Form ID stops the run — Fail fast.

### Debugging — Debug tab, about 3 min

- Open Nobody gets a seat. Scenario: Someone renamed the Session question in the form to Which session?, and after the next update every new registration says Unknown session.
- Click Run the Broken Application. Actual: Ran without an error, but the six new rows have an empty Session and the status Unknown session.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Agree on question titles before the form is shared, and keep REG_CONFIG.questions next to them.

### Independent extension — Overview tab, about 1 min

- Reopen after a cancellation: When the form is closed and a cancellation frees a seat or a waiting-list place, reopen the form and log it; close it again when it fills up.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.
4. Run setupRegistration and complete the authorization.
5. Open the form link and register yourself twice.
6. Run syncRegistrations and prepareRegistrationDrafts.
7. Type Cancelled for one row and update again.
8. Delete the practice form and drafts.

## Publication resources

**Video title:** Google Apps Script Tutorial — Event Registration with Capacity and a Waiting List

**Alternative title:** Manage Google Forms Event Registrations with Apps Script

**Thumbnail concept:** A registration form beside a sheet of seats with Confirmed, Waitlisted and Full tags, text "Fair seats, automatically".

**YouTube description:**

```text
A registration desk for an event with sessions: registrations come in through a Google Form, seats are given in the order people registered, the next people go on a waiting list, and the form closes itself when every place is taken. When you mark someone Cancelled, the first person on the waiting list moves up. Confirmation and waiting-list emails are prepared as Gmail drafts, once each.

In this lesson you will:
• Read form responses
• Allocate seats and a waiting list
• Close the form when full
• Prepare drafts once

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/43-event-registration-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-043-event-registration-management

Chapters (add timestamps after recording):
00:00 Overbooked sessions
00:00 Reading the form
00:00 Answers by title
00:00 Seats in order
00:00 The waiting list
00:00 Closing the form
00:00 Drafts once
00:00 Debug the stuck waiting list
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Event Registration Management System. Registrations arrive faster than anyone can count seats. In about 9 minutes you will read form responses and prepare drafts once. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/43-event-registration-management/ #GoogleAppsScript #Automation
```

