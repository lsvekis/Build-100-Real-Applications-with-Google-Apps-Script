# Project 89 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build a job you can leave running: one trigger, one run at a time, small batches, careful retries and a log of every step.

**Learning objectives**

- Lock and pause
- Steps that stop on failure
- Retry safe reads
- Once-a-day drafts

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 89
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data, one run collects four of the five new order emails (oldest first; the fifth waits for the next run), marks a question without an amount for checking, summarizes 15 March as 4 orders and $1424.15, and prepares one digest draft for ops@northwind.example. The Runs log gets three rows. A second run collects the last email and does not prepare a second digest.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Unattended failures. Expected: The preview paragraph.
2. **The job** — Show: Runs. Click: Run tab → Runs. Highlight: card 2. Explain: One row per step. Expected: The sheet.
3. **Run now** — Show: Run tab. Click: Function menu → Run now → Run. Highlight: card 1. Explain: Three steps. Expected: Runs.
4. **Batches** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Four per run. Expected: collect_ highlighted.
5. **Retries** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Transient only. Expected: withRetry_ highlighted.
6. **The digest** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: Once a day. Expected: digest_ highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → Two digests this morning. Highlight: card 4. Explain: Never retry writes. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the scheduled job. Explain: Alerts. Expected: The prompt with your code.

**Closing takeaway.** Retry what is safe, do the rest once, and write down every step.

**Optional extension.** Show the larger dataset: two copies of the trigger, cleaned up by one install.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this lesson we'll build a job you can leave running: one trigger, one run at a time, small batches, careful retries and a log of every step.
- Problem: Scheduled scripts fail in ways interactive ones do not: two runs overlap, a trigger is installed twice, a brief Google outage stops the night's work, a retry sends the same message twice, or one run tries to do too much and times out.
- Who uses it: Developers and operations staff who run unattended Apps Script automations for a team.

### Architecture — Learn tab, about 3 min

- Click the One run, not paused stage: Skipped or paused runs say so.
- Click the Steps in order stage: Stop at the first failure.
- Click the Collect a batch stage: Oldest first, 4 per run.
- Click the Retry safe reads stage: 1 s, 2 s, then give up.
- Click the Once-a-day draft stage: Never retried.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Orders sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.
- Data: Run setupAutomation(): it creates Settings (with you as manager and Paused = Yes), Orders and Runs. Label a test email orders with a subject like Order #1001 - 2 items - $25.00.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the job: Open Settings, Orders, Runs and the Gmail tab. Expected: Is the job paused?
- Step 2 — Retries: Write withRetry_(). Click Check Step. Expected: A flaky search succeeds on attempt 3.
- Step 3 — The daily digest: Write digest_(). Click Check Step. Expected: run-20260316-0900 finished: collect, summarize, digest.
- Step 4 — Exactly one trigger: Write installTrigger(). Click Check Step. Expected: One hourly trigger, extras removed.

### Code explanation — Code tab, about 6 min

- Card 1 One run at a time, and a pause switch (Code.gs lines 38–52): Operators need a safe way to stop a job, and a slow run must never overlap the next one.
- Card 2 Steps in order, stop at the first failure (Code.gs lines 53–62): Later steps depend on earlier ones; a digest built from a failed collection would be wrong.
- Card 3 A batch, oldest first (Code.gs lines 73–81): A backlog after a weekend must not make one run hit the execution time limit; small batches finish and the next run continues.
- Card 4 Retry only what is safe and transient (Code.gs lines 127–136): Brief outages are common and a search can safely be repeated. Bad IDs or missing permissions will never succeed, so retrying them only wastes time.
- Card 5 A once-a-day draft, never retried (Code.gs lines 111–122): Something that creates or sends must happen once; the next run is the retry, after a person can see the failure in Runs.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, one run collects four of the five new order emails (oldest first; the fifth waits for the next run), marks a question without an amount for checking, summarizes 15 March as 4 orders and $1424.15, and prepares one digest draft for ops@northwind.example. The Runs log gets three rows. A second run collects the last email and does not prepare a second digest.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 9 local tests should pass.
- One full run — Three steps.
- The digest draft — Gmail is read; one draft.
- A second run continues and repeats nothing — Batch continues; digest once.
- Transient errors are retried, then reported — Three attempts, then the run stops.

### Debugging — Debug tab, about 4 min

- Open Nothing runs since Friday. Scenario: The Runs sheet has no new rows since someone edited Settings, and the trigger's executions all failed.
- Click Run the Broken Application. Actual: Manager Email on the Settings sheet is not a valid address. Nothing was done.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Validate settings and watch the Runs sheet (Project 88).

### Independent extension — Overview tab, about 2 min

- An alert after repeated failures: When the same step has failed in three runs in a row, prepare one alert draft to the manager naming the step and the last error.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupAutomation and label a test email orders.
5. Set Paused to No, Run now, then install the trigger.

## Publication resources

**Video title:** Google Apps Script Scheduled Jobs — Triggers, LockService, Batches, Safe Retries with Backoff and a Run Log

**Alternative title:** Build a Reliable Hourly Apps Script Job: One Trigger, One Run, Careful Retries

**Thumbnail concept:** A clock, a lock and a Runs sheet with Attempts 3; text "Retry reads, not writes".

**YouTube description:**

```text
A scheduled job that coordinates Gmail, Sheets, Script Properties, LockService and a time-driven trigger. Every hour it collects new order emails into an Orders sheet, summarizes orders per day and, once a day after 8:00, prepares a digest draft for the manager. It is built to be left alone: exactly one trigger, one run at a time, a pause switch, a batch limit per run, a Runs log with attempts, and a retry policy that retries only safe reads with growing waits. A step that creates something is tried once and resumed on the next run. Nothing is sent.

In this lesson you will:
• Lock and pause
• Steps that stop on failure
• Retry safe reads
• Once-a-day drafts

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/89-scheduled-multi-service-automation/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-089-scheduled-multi-service-automation

Chapters (add timestamps after recording):
00:00 Unattended failures
00:00 Lock and pause
00:00 Steps in order
00:00 Batches
00:00 Retry with backoff
00:00 Once-a-day draft
00:00 One trigger
00:00 Debug double digests
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Scheduled Multi-Service Automation System. Scheduled scripts fail in ways interactive ones do not: two runs overlap, a trigger is installed twice, a brief Google outage stops the night's work, a retry sends the same message twice, or one run tries to do too much and times out.. In about 10 minutes you will lock and pause and once-a-day drafts. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/89-scheduled-multi-service-automation/ #GoogleAppsScript #Automation
```

