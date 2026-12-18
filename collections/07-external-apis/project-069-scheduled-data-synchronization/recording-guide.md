# Project 69 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll keep a Google Sheet in step with an API every hour, without duplicates, without losing history, and without breaking when the API has a bad moment.

**Learning objectives**

- Match by id
- Retries and backoff
- Locks
- One trigger

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 69
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data the sheet holds yesterday's eight todos. Sync now finds two new todos, one that is now done and one that disappeared: it adds two rows, updates one, marks one Removed and leaves six alone. Running it again changes nothing. When the API first answers 503 and then 200, the log says attempts: 2.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Daily copy and paste. Expected: The preview paragraph.
2. **Yesterday** — Show: Todos. Click: Run tab → Todos. Explain: Eight rows. Expected: The sheet.
3. **Sync** — Show: Run tab. Click: Function menu → Sync now → Run. Highlight: card 2. Explain: 2 new, 1 updated, 1 removed. Expected: Todos.
4. **Plan by id** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Upsert and soft delete. Expected: planSync highlighted.
5. **Again** — Show: Run tab. Click: Run again. Highlight: card 2. Explain: Nothing changes. Expected: 0 new.
6. **Retries** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: 429 and 5xx only. Expected: fetchWithRetry_ highlighted.
7. **A busy server** — Show: Experiment 1. Click: Experiments → A busy server. Highlight: card 3. Explain: attempts: 2. Expected: Same result.
8. **Debug** — Show: Investigation 3. Click: Debugging → Everything changed at 09:00. Highlight: card 2. Explain: History lost. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the sync. Explain: Restores and alerts. Expected: The prompt with your code.

**Closing takeaway.** Our sync runs safely on a schedule. Next, we'll bring everything together into one integration platform.

**Optional extension.** Show the larger dataset: a first sync after a 503 with Retry-After.

## Complete project lesson (26 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll keep a Google Sheet in step with an API every hour, without duplicates, without losing history, and without breaking when the API has a bad moment.
- Problem: A team pastes an export from an online tool into a sheet every morning. Old rows are duplicated or lost, nobody knows what changed, and a failed export leaves a half-empty sheet.
- Who uses it: Developers who keep a sheet in step with a system of record on a schedule.

### Architecture — Learn tab, about 3 min

- Click the Lock and fetch stage: One run at a time; retries for temporary failures.
- Click the Validate the list stage: Ids are numbers and unique.
- Click the Plan by id stage: Insert, update, mark removed.
- Click the Apply, log, schedule stage: One write; one trigger.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Todos sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: None: the first syncNow() creates Todos.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at yesterday's sheet: Open Todos and the Requests tab. Expected: Which todo is gone from today's list?
- Step 2 — Plan by id: Write planSync(). Click Check Step. Expected: 2 new, 1 updated, 6 unchanged, 1 removed.
- Step 3 — Retry politely: Finish fetchWithRetry_(). Click Check Step: the API answers 503 once. Expected: attempts: 2, after a 2-second pause.
- Step 4 — One hourly trigger: Write installHourlySync(). Click Check Step: it installs twice. Expected: One trigger every hour.

### Code explanation — Code tab, about 5 min

- Card 1 Validate everything first (Code.gs lines 52–58): A sync matches by id. A missing or repeated id would make it update the wrong row or add duplicates.
- Card 2 Plan by id (Code.gs lines 64–95): Planning in memory and writing once is fast, easy to test and leaves no half-written sheet.
- Card 3 Retry only what can succeed (Code.gs lines 104–118): Temporary failures are normal for scheduled jobs; retrying them politely turns most failures into successes.
- Card 4 One sync at a time (Code.gs lines 26–33): Two overlapping syncs could both add the same new record.
- Card 5 Write once, log, remember (Code.gs lines 38–42): The log shows the history of a job that nobody watches; lastSync lets other scripts check freshness.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the sheet holds yesterday's eight todos. Sync now finds two new todos, one that is now done and one that disappeared: it adds two rows, updates one, marks one Removed and leaves six alone. Running it again changes nothing. When the API first answers 503 and then 200, the log says attempts: 2.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample sync is right — Insert, update, remove, leave alone.
- A second sync changes nothing — Idempotent.
- The run is logged and remembered — Observability.
- Duplicate ids change nothing — Validate first.

### Debugging — Debug tab, about 3 min

- Open Todo 3 twice. Scenario: This morning the sync stopped with an error, and the sheet still shows yesterday's data.
- Click Run the Broken Application. Actual: Error: The source sent id 3 twice. Nothing was changed.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Alert someone when the sync fails (Project 70).

### Independent extension — Overview tab, about 1 min

- Only what changed since: Many APIs accept a 'modified since' parameter. Use lastSync to ask only for records changed since the last successful sync (with a fictional or your own API that documents such a parameter), and merge them with the same planSync().
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Tests.gs.
4. Paste the manifest.
5. Run syncNow twice and allow access.
6. Install the hourly trigger, check the Triggers page, then remove it.

## Publication resources

**Video title:** Google Apps Script Tutorial — Scheduled API Sync to Google Sheets (No Duplicates, Retries, Locks)

**Alternative title:** Keep a Sheet in Sync with an API Every Hour: Upsert by ID, Backoff and LockService

**Thumbnail concept:** A sheet with new, updated and removed rows highlighted, a clock icon, text "Hourly sync".

**YouTube description:**

```text
A synchronization that is safe to run every hour from a trigger. It fetches a list from an API and brings the Todos sheet up to date by id: new records are added, changed records are updated in place, and records that disappeared are marked Removed instead of being deleted. A script lock prevents overlapping runs, 429 and 5xx answers are retried with growing pauses (or the server's Retry-After), and every run is recorded in a Sync Log. One menu item installs exactly one hourly trigger.

In this lesson you will:
• Match by id
• Retries and backoff
• Locks
• One trigger

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/69-scheduled-data-synchronization/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-069-scheduled-data-synchronization

Chapters (add timestamps after recording):
00:00 Copy and paste every day
00:00 Match by id
00:00 New, changed, removed
00:00 Plan then write
00:00 Retry what can succeed
00:00 Retry-After
00:00 One run at a time
00:00 One trigger
00:00 Debug lost history
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Scheduled Data Synchronization Application. A team pastes an export from an online tool into a sheet every morning. In about 10 minutes you will match by id and one trigger. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/69-scheduled-data-synchronization/ #GoogleAppsScript #Automation
```

