# Project 33 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a Gmail analytics dashboard in Google Apps Script that answers how many customers wrote and how fast we replied, using metadata only and without changing a single email.

**Learning objectives**

- Search Gmail from a setting
- Read metadata, not message text
- Measure first reply times
- Build a refreshable dashboard

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 33
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the search label:support newer_than:30d finds 7 customer threads with 12 messages (an old February thread and a newsletter are left out). Four are answered with an average first reply of 7.5 hours, three are waiting, two include attachments, Thursday is the busiest day and lakeside.example wrote most. The log ends with Gmail was not changed.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: An hour of scrolling every Monday. Expected: The preview paragraph.
2. **The mailbox** — Show: Gmail tab. Click: Run tab → Gmail. Explain: Nine fictional threads. Expected: The thread list.
3. **The search** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: A Gmail search from a sheet. Expected: search() highlighted.
4. **Metadata** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Never the text. Expected: threadRow highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: which threads are waiting? Expected: One step per thread.
6. **Refresh** — Show: Run tab. Click: Function menu → Refresh dashboard → Run. Highlight: card 5. Explain: 7 threads, 7.5 hours. Expected: Email Metrics.
7. **The details** — Show: Thread Data. Click: Thread Data tab. Highlight: card 3. Explain: One row per thread. Expected: Thread Data.
8. **Change the period** — Show: Experiment 2. Click: Experiments → A longer period. Highlight: card 1. Explain: One setting. Expected: 8 threads.
9. **Debug** — Show: Investigation 2. Click: Debugging → Replies that are not replies. Highlight: card 3. Explain: A thank-you is not a reply. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the analytics. Explain: Business hours and paging. Expected: The prompt with your code.

**Closing takeaway.** We've built a read-only Gmail dashboard. Next, we'll track follow-ups so no customer waits too long.

**Optional extension.** Show the larger dataset: an announcement by the team that is left out.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a Gmail analytics dashboard in Google Apps Script that answers how many customers wrote and how fast we replied, using metadata only and without changing a single email.
- Problem: The support lead is asked every Monday how many customers wrote last month, how fast the team answered and who is still waiting. The answer takes an hour of scrolling, and it is a guess. Exporting the mailbox to a tool would copy private message text out of Gmail.
- Who uses it: Support leads, office managers and anyone responsible for a shared or busy inbox.

### Architecture — Learn tab, about 2 min

- Click the Settings and search stage: The query is data.
- Click the Metadata per thread stage: Never the text.
- Click the First reply stage: The team's first later message.
- Click the Group stage: Counts with tie-breakers.
- Click the Dashboard stage: Rebuilt on every refresh.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Analytics Settings sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupAnalytics() once: it creates Analytics Settings with the query in:inbox newer_than:30d and your own domain as Team Domain. Change the Query to the label your team uses.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the mailbox: Open the Gmail tab on the Run tab and Analytics Settings in the Data tab. Expected: Which thread will the search leave out because of its date?
- Step 2 — One row per thread: Write threadRow(): the first customer message, the first team reply, and the metadata. Click Check Step. Expected: Thread Data with 7 rows; nothing changed in Gmail.
- Step 3 — Count senders: Write senderCounts(): threads per domain, most first, ties alphabetical. Click Check Step. Expected: lakeside.example first with 3.
- Step 4 — Build the metrics: Write summarize(). Click Check Step. Expected: Average first reply 7.5 hours; Thursday is busiest.
- Step 5 — Safe to refresh: Click Check Step: it refreshes twice, checks the mailbox is unchanged and tries a small Max Threads. Expected: Same numbers twice; Max Threads 3 stops early and says so.

### Code explanation — Code tab, about 4 min

- Card 1 The search is a setting (Code.gs lines 31–33): Changing the period or label is a sheet edit, and the query can be tried in Gmail first.
- Card 2 Metadata, never message text (Code.gs lines 48–57): The dashboard can be shared with people who should see volumes and times but not what customers wrote.
- Card 3 The first reply (Code.gs lines 53–54): First reply time is what customers feel; the customer's own follow-ups must not count.
- Card 4 Grouping with tie-breakers (Code.gs lines 82–85): A dashboard whose order changes on every refresh looks broken even when the numbers are right.
- Card 5 Metrics from rows (Code.gs lines 61–78): Deriving every number from the same rows means the dashboard and the detail sheet always agree.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the search label:support newer_than:30d finds 7 customer threads with 12 messages (an old February thread and a newsletter are left out). Four are answered with an average first reply of 7.5 hours, three are waiting, two include attachments, Thursday is the busiest day and lakeside.example wrote most. The log ends with Gmail was not changed.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Thread Data has one metadata row per customer thread — Search, rows and order.
- Metrics and senders are correct — The dashboard.
- The mailbox is never changed — Read-only.
- An empty query stops the run — Fail fast.

### Debugging — Debug tab, about 3 min

- Open The dashboard will not refresh. Scenario: After someone tidied Analytics Settings, Refresh dashboard stops at once.
- Click Run the Broken Application. Actual: Error: Analytics Settings: Query is empty. Use a Gmail search such as label:support newer_than:30d.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Protect the settings range.

### Independent extension — Overview tab, about 1 min

- A weekly trend: Keep a Trend sheet with one row per week (threads, answered, average first reply), added by a weekly trigger, so the team sees whether it is getting faster.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupAnalytics and complete the authorization.
5. Change the Query to a label you use.
6. Run analyzeMailbox and show Email Metrics.
7. Type the same query into Gmail and compare the count.
8. Show that nothing in Gmail changed.

## Publication resources

**Video title:** Google Apps Script Tutorial — Gmail Analytics Dashboard in Google Sheets

**Alternative title:** Measure Email Volume and Reply Times with Apps Script (Read-Only)

**Thumbnail concept:** A dashboard with Threads 7, Answered 4, Avg reply 7.5 h, text "How fast do we reply?".

**YouTube description:**

```text
A read-only dashboard for a shared support mailbox: a Gmail search chosen in a settings sheet selects the threads, and the script records only metadata (who wrote, when, how many messages, attachments and whether the team has replied) to report volume, first reply times, the busiest weekday and the senders who write most. It never reads message text and never changes the mailbox.

In this lesson you will:
• Search Gmail from a setting
• Read metadata, not message text
• Measure first reply times
• Build a refreshable dashboard

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/33-gmail-email-analytics-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-033-gmail-email-analytics-dashboard

Chapters (add timestamps after recording):
00:00 Why metadata only
00:00 The search setting
00:00 One row per thread
00:00 Finding the first reply
00:00 Counting senders
00:00 Building the metrics
00:00 Refreshing safely
00:00 Debug a reply that isn't
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Gmail Email Analytics Dashboard. The support lead is asked every Monday how many customers wrote last month, how fast the team answered and who is still waiting. In about 9 minutes you will search Gmail from a setting and build a refreshable dashboard. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/33-gmail-email-analytics-dashboard/ #GoogleAppsScript #Automation
```

