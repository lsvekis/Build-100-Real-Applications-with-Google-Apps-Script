# Project 64 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll track exchange rates in Google Sheets with Apps Script, without ever recording the same rate twice.

**Learning objectives**

- Latest and range requests
- Duplicate-free history
- Summaries
- One daily trigger

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 64
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data, Record latest rates asks for CAD against USD, EUR and GBP and adds three rows dated 2026-03-13 (the lesson's clock is Monday morning, before Monday's rates are published, so Friday's are the latest). Running it again adds nothing. Backfill history fetches 9–13 March in one request; Build summary shows USD up 0.39%.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: No record of past rates. Expected: The preview paragraph.
2. **Settings** — Show: FX Settings. Click: Run tab → FX Settings. Highlight: card 1. Explain: Codes. Expected: Base and symbols.
3. **Record** — Show: Run tab. Click: Function menu → Record latest rates → Run. Highlight: card 2. Explain: Friday's rates on Monday. Expected: Rate History.
4. **Again** — Show: Run tab. Click: Run again. Highlight: card 3. Explain: Nothing new. Expected: 3 already recorded.
5. **Keys** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: date|base|currency. Expected: appendNew_ highlighted.
6. **Backfill and summary** — Show: Run tab. Click: Backfill history, then Build summary. Highlight: card 5. Explain: +0.39%. Expected: Rate Summary.
7. **Trigger** — Show: Triggers tab. Click: Install daily trigger, then Run tab → Requests · Triggers. Highlight: card 4. Explain: One trigger. Expected: every 1 day at about 12:00.
8. **Debug** — Show: Investigation 2. Click: Debugging → Friday three times. Highlight: card 3. Explain: A filter that keeps everything. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the tracker. Explain: Alerts and limits. Expected: The prompt with your code.

**Closing takeaway.** Our history now grows by itself, safely. Next, we'll inspect public web pages politely.

**Optional extension.** Show the larger dataset: existing history is respected.

## Complete project lesson (23 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll track exchange rates in Google Sheets with Apps Script, without ever recording the same rate twice.
- Problem: A small business invoices in several currencies and looks up rates on a website when it needs them. There is no record of past rates, and nobody can say how much a rate moved this week.
- Who uses it: Small businesses, finance and operations staff, and teachers who want real economic data in a sheet.

### Architecture — Learn tab, about 2 min

- Click the Read the settings stage: Codes checked before any request.
- Click the Latest or range stage: /latest or /start..end.
- Click the Only new rows stage: date|base|currency keys.
- Click the Summary and schedule stage: Latest, change, low, high.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the FX Settings sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupFx() once, then change Backfill Start and End to last week's dates.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the settings: Open FX Settings and the Requests tab. Expected: Which currencies are tracked?
- Step 2 — Rates to rows: Write ratesToRows(). Click Check Step: it runs recordRates. Expected: Three rows dated 2026-03-13.
- Step 3 — No duplicates: Finish appendNew_(). Click Check Step: it runs recordRates twice. Expected: Still three rows; the log says 3 already recorded.
- Step 4 — Summary and trigger: Write changePercent() and installDailyTrigger(). Click Check Step. Expected: USD +0.39%; one trigger.

### Code explanation — Code tab, about 5 min

- Card 1 Currency codes checked first (Code.gs lines 79–92): A typo such as EURO would otherwise cost a request and give an error from the API that is harder to read.
- Card 2 Latest rates (Code.gs lines 24–29): Using the response's own date instead of today's date keeps the history true.
- Card 3 No duplicates (Code.gs lines 105–116): Triggers, retries and people clicking twice all run the same code again. A key makes every run safe to repeat.
- Card 4 Exactly one trigger (Code.gs lines 130–136): Each extra trigger means another run and another request. Checking first keeps it to one.
- Card 5 Change since the previous day (Code.gs lines 54–66): People want to know how much a rate moved, not just what it is.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Record latest rates asks for CAD against USD, EUR and GBP and adds three rows dated 2026-03-13 (the lesson's clock is Monday morning, before Monday's rates are published, so Friday's are the latest). Running it again adds nothing. Backfill history fetches 9–13 March in one request; Build summary shows USD up 0.39%.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Latest rates are recorded — Three rows.
- Running twice adds nothing — Idempotent.
- Backfill and summary — One range request.
- A bad code stops before any request — Fail fast.

### Debugging — Debug tab, about 3 min

- Open EURO is refused. Scenario: Someone added the euro to Symbols by name. Now nothing is recorded.
- Click Run the Broken Application. Actual: Error: FX Settings: EURO is not a three-letter currency code.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Copy codes from the API's /currencies list.

### Independent extension — Overview tab, about 1 min

- Convert invoice amounts: Add an Invoices sheet (Date | Currency | Amount) and a Converted column that uses the recorded rate for that date (or the previous working day's rate if none).
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupFx and set last week's dates.
6. Run backfillRates, recordRates and buildSummary.
7. Install the trigger, check the Triggers page, remove it.

## Publication resources

**Video title:** Google Apps Script Tutorial — Track Exchange Rates in Google Sheets (No Duplicates, Daily Trigger)

**Alternative title:** Exchange Rate History in Google Sheets with Apps Script and a Free API

**Thumbnail concept:** A rate history table and a small line chart, text "Rates, Daily".

**YouTube description:**

```text
A tracker that records daily reference exchange rates from the Frankfurter API into a Rate History sheet, without ever adding the same rate twice. It can backfill a week of history with one time-series request, build a summary with the latest rate, the change since the previous day and the low and high, and install one daily trigger so the history grows by itself. Frankfurter publishes central-bank reference rates and needs no key.

In this lesson you will:
• Latest and range requests
• Duplicate-free history
• Summaries
• One daily trigger

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/64-currency-exchange-data-tracker/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-064-currency-exchange-data-tracker

Chapters (add timestamps after recording):
00:00 No record of past rates
00:00 Reference rates
00:00 The latest endpoint
00:00 Why Friday on Monday
00:00 Keys and duplicates
00:00 Backfilling a range
00:00 The summary
00:00 One trigger
00:00 Debug duplicates
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Currency Exchange Data Tracker. A small business invoices in several currencies and looks up rates on a website when it needs them. In about 9 minutes you will latest and range requests and one daily trigger. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/64-currency-exchange-data-tracker/ #GoogleAppsScript #Automation
```

