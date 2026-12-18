# Project 34 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a follow-up tracker with Google Apps Script: label a conversation in Gmail and the sheet tells you when to chase it, notices replies, and prepares the follow-up draft for you.

**Learning objectives**

- Use a label as a to-do list
- Read who wrote last
- Calculate due dates in the right time zone
- Prepare follow-up drafts once

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 34
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data a sync adds Lena's Partnership idea thread, which was labelled but not yet in the sheet, and updates every row: Ana's proposal is overdue since 12 March, George's invoice and Lena's idea are due today, Farah's workshop dates are waiting until 18 March, Ben replied on 12 March, and Emma's row stays Done. Creating drafts then prepares one follow-up for Ana and none on a second run.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Quotes go out; nobody chases. Expected: The preview paragraph.
2. **The mailbox** — Show: Gmail tab. Click: Run tab → Gmail. Explain: Labelled conversations. Expected: Threads with [Follow-up].
3. **The label** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: New threads become rows. Expected: The search highlighted.
4. **Who wrote last** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Newest message, your address. Expected: lastContact highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: who is overdue? Expected: One step per row.
6. **Sync** — Show: Run tab. Click: Function menu → Sync with Gmail → Run. Highlight: card 3. Explain: Lena added; Ana overdue. Expected: Follow-Ups updated.
7. **Drafts** — Show: Run tab. Click: Function menu → Create drafts → Run. Highlight: card 5. Explain: One draft for Ana. Expected: The Gmail tab.
8. **A reply arrives** — Show: Experiment 1. Click: Experiments → Ana replies. Highlight: card 2. Explain: Status changes itself. Expected: Replied.
9. **Debug** — Show: Investigation 2. Click: Debugging → Ben looks forgotten. Highlight: card 2. Explain: Oldest first. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the follow-up tracker. Explain: Business days and firmer nudges. Expected: The prompt with your code.

**Closing takeaway.** We've built a follow-up tracker. Next, we'll turn incoming customer inquiries into a structured tracking sheet.

**Optional extension.** Show the larger dataset: a late-evening message and a contact named "Murphy, Jo".

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a follow-up tracker with Google Apps Script: label a conversation in Gmail and the sheet tells you when to chase it, notices replies, and prepares the follow-up draft for you.
- Problem: Proposals, quotes and contract requests go out and then nothing happens. Nobody notices until a client says they were never chased, or until someone chases a client who replied two days ago. Sticky notes and memory do not scale.
- Who uses it: Sales, account management, freelancers and anyone waiting on replies from other people.

### Architecture — Learn tab, about 2 min

- Click the Labelled threads stage: The label is the to-do list.
- Click the Who wrote last stage: The newest message decides.
- Click the Due date stage: Calendar days in the sheet's time zone.
- Click the Status stage: Manual Done is kept.
- Click the Follow-up draft stage: Once per row.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Follow-Ups sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupFollowUps() once: it creates the Gmail label Follow-up and the two sheets. In Gmail, add the label to a few conversations where you are waiting for a reply.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the tracker: Open Follow-Ups and Follow-Up Settings, then the Gmail tab. Expected: Which labelled thread is not in the sheet yet?
- Step 2 — Who wrote last: Write lastContact(). Click Check Step (it runs syncFollowUps). Expected: Last Contact and Last From for every row, Lena added.
- Step 3 — Due dates and statuses: Write dueDate() and followUpStatus(). Click Check Step. Expected: 1 overdue, 2 due today, 1 waiting, 1 replied, 1 done.
- Step 4 — Follow-up drafts: Write createFollowUpDrafts(). Click Check Step (it syncs, then creates drafts). Expected: One draft for Ana, recorded in the row.
- Step 5 — Run it every morning: Click Check Step: it syncs and drafts twice. Expected: Still 6 rows and 1 draft.

### Code explanation — Code tab, about 4 min

- Card 1 The label is the list (Code.gs lines 40–43): Labelling a conversation in Gmail is the natural moment to decide it needs a follow-up; the sheet picks it up on the next sync.
- Card 2 Who wrote last (Code.gs lines 92–95): A follow-up is only needed when the ball is in the other person's court.
- Card 3 Due dates in the sheet's time zone (Code.gs lines 99–101): A message sent at 11 p.m. belongs to that day for the person who sent it, not to tomorrow in UTC.
- Card 4 Status from data, Done from people (Code.gs lines 105–110): Statuses that compute themselves stay correct; the one status a person sets is respected.
- Card 5 One draft per overdue row (Code.gs lines 78–84): The follow-up is ready when you open Gmail, but you still decide whether to send it.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data a sync adds Lena's Partnership idea thread, which was labelled but not yet in the sheet, and updates every row: Ana's proposal is overdue since 12 March, George's invoice and Lena's idea are due today, Farah's workshop dates are waiting until 18 March, Ben replied on 12 March, and Emma's row stays Done. Creating drafts then prepares one follow-up for Ana and none on a second run.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- A sync adds new threads and computes every row — Last contact, due, status.
- Syncing never changes Gmail — Read-only and idempotent.
- Overdue rows get exactly one draft — Draft-first, once.
- Done stays Done — Manual override.

### Debugging — Debug tab, about 3 min

- Open The sync will not start. Scenario: Someone typed three into Default Days and now Sync with Gmail stops.
- Click Run the Broken Application. Actual: Error: Follow-Up Settings: Default Days must be a number of days, 1 or more.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation: whole number ≥ 1.

### Independent extension — Overview tab, about 1 min

- A morning digest: Every weekday at 8 a.m. a trigger syncs and creates drafts, then writes a short Today section at the top of a Digest sheet listing overdue and due-today rows.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupFollowUps and complete the authorization.
5. Label two of your sent conversations Follow-up in Gmail.
6. Run syncFollowUps and show the rows.
7. Run createFollowUpDrafts and open Gmail Drafts.
8. Delete the practice draft.

## Publication resources

**Video title:** Google Apps Script Tutorial — Gmail Follow-Up Tracker in Google Sheets

**Alternative title:** Never Forget to Follow Up: Track Gmail Conversations with Apps Script

**Thumbnail concept:** A sheet with Overdue in red and a Gmail draft "Just following up…", text "Never forget a follow-up".

**YouTube description:**

```text
A follow-up tracker that keeps itself up to date: conversations you label Follow-up in Gmail appear in a sheet, each sync reads who wrote last and when, works out the due date from a per-row number of days, and marks rows Overdue, Due today, Waiting or Replied. For overdue rows it prepares a polite follow-up draft once. Gmail is only read, apart from the drafts.

In this lesson you will:
• Use a label as a to-do list
• Read who wrote last
• Calculate due dates in the right time zone
• Prepare follow-up drafts once

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/34-email-follow-up-tracking/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-034-email-follow-up-tracking

Chapters (add timestamps after recording):
00:00 Conversations that go quiet
00:00 A label as the list
00:00 Who wrote last
00:00 Due dates and time zones
00:00 Statuses and Done
00:00 Follow-up drafts
00:00 Running every morning
00:00 Debug oldest-first
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Email Follow-Up Tracking System. Proposals, quotes and contract requests go out and then nothing happens. In about 9 minutes you will use a label as a to-do list and prepare follow-up drafts once. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/34-email-follow-up-tracking/ #GoogleAppsScript #Automation
```

