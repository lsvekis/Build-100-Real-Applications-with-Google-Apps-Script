# Project 02 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a Google Apps Script data cleaner that takes a messy contact list, with stray spaces, random capital letters and empty rows, and produces a clean copy plus a report of exactly what it changed, without ever touching the original.

**Learning objectives**

- Keep cleaning rules in a configuration object
- Trim, collapse and re-case text with string methods and a regular expression
- Remove blank rows and flag missing values
- Write a clean copy and an audit report

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 02
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After cleanData runs, Clean Data shows Ada Lovelace, ada@example.com, London… with the blank row removed and Linus Torvalds flagged as missing Email. The Cleaning Report counts 5 rows read, 1 blank row removed, 4 cells trimmed, 6 re-cased and 1 row with missing values.

**Recording walkthrough**

1. **Introduce the problem** — Show: The Overview tab and its preview. Click: Overview tab. Explain: Messy data from forms and exports breaks lookups and duplicate checks. Expected: The Clean Data preview and report counts.
2. **Show the messy sample** — Show: Raw Data in the virtual sheet. Click: Data tab → Raw Data. Explain: Point out the leading spaces, the double space in Grace  Hopper, HELSINKI, the blank row and the missing email. Expected: 5 messy rows.
3. **Show the rules** — Show: Card 1: CLEAN_CONFIG. Click: Code tab → card 1. Highlight: card 1. Explain: All rules in one object, keyed by header name. Expected: The config highlighted.
4. **Read the headers** — Show: Card 2. Click: Next card. Highlight: card 2. Explain: rows[0] are headers, trimmed so rules match. Expected: The read lines highlighted.
5. **Remove blank rows** — Show: Card 3. Click: Next card. Highlight: card 3. Explain: every() is true only when every cell is blank. Expected: The every() check highlighted.
6. **Normalize the text** — Show: Card 4 and the trace. Click: Next card, Step Through Example. Highlight: card 4. Explain: trim, collapse spaces with \s+, then re-case by column. Expected: "  ada lovelace " → "Ada Lovelace".
7. **Flag missing values** — Show: Card 5. Click: Next card. Highlight: card 5. Explain: Required fields that are empty are listed, the row is kept. Expected: Linus Torvalds → Email.
8. **Run the cleaner** — Show: Run tab. Click: Run Application, then Clean Data and Cleaning Report. Highlight: card 6. Explain: Two outputs, original untouched. Expected: Clean Data 4 rows; report 5, 1, 4, 6, 1, 4.
9. **Change a rule** — Show: Experiment 3. Click: Experiments tab → Make Phone a required field. Explain: A one-line config change adds a requirement. Expected: 2 rows with missing values.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Add new cleaning rules. Explain: Ask AI for duplicate removal, then verify it against the tests. Expected: The prompt with your current code and data.

**Closing takeaway.** We've built a repeatable, auditable data cleaner: the rules are in one place, every change is counted, missing values are flagged and the original data is never touched. Try adding your own rules, then use the same pattern on your real data.

**Optional extension.** Run the larger dataset and show that LONDON , london and London all become London, which Project 05's duplicate detection will rely on.

## Complete project lesson (15 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a Google Apps Script data cleaner that takes a messy contact list, with stray spaces, random capital letters and empty rows, and produces a clean copy plus a report of exactly what it changed, without ever touching the original.
- Problem: Contact lists collected from forms, exports and copy-paste are full of leading spaces, double spaces, ALL CAPS cities, mixed-case emails and empty rows. Lookups and duplicate checks fail on them, and cleaning by hand is slow and easy to get wrong.
- Who uses it: Office administrators, event organizers, sales and support staff, and anyone who receives spreadsheet data from other people.

### Architecture — Learn tab, about 2 min

- Click the Cleaning rules stage: All rules live in one object at the top of the file.
- Click the Read Raw Data stage: Headers are trimmed so " Name " still matches the Name rule.
- Click the Remove blank rows stage: Rows with nothing but empty or whitespace cells are skipped and counted.
- Click the Normalize text stage: Each text cell is trimmed and re-cased according to its column.
- Click the Flag missing values stage: Required columns that are empty after cleaning are listed.
- Click the Clean Data and report stage: Two owned output sheets are rewritten; Raw Data is untouched.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Raw Data sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a sheet named Raw Data and paste the sample CSV into A1, or run setupRawData from Setup.gs (it formats the cells as plain text so phone numbers stay as typed).

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the messy sample: Open the Data tab and click Load Sample Data. Expected: Raw Data shows a header row and 5 data rows.
- Step 2 — Connect to Raw Data: Get the Raw Data sheet and throw a clear error if it is missing. Click Check Step. Expected: The log shows Connected to Raw Data; without the sheet the run stops with "Raw Data sheet not found."
- Step 3 — Read rows and drop blank ones: Read the values, pass headers and records to cleanRows(), and in cleanRows skip rows where every cell is blank. Click Check Step. Expected: The log shows 4 rows kept.
- Step 4 — Normalize the text: Map each record: trim, collapse spaces, lower-case Email and title-case Name and City, counting changes. Click Check Step. Expected: The first cleaned row is ["Ada Lovelace","ada@example.com","London","555-0101"].
- Step 5 — Flag missing values: Add the Missing column with the empty required fields. Click Check Step. Expected: The third cleaned row ends with "Email".
- Step 6 — Write the outputs and run twice: Write Clean Data and the Cleaning Report with writeSheet_() and log the stats. Click Check Step (it runs twice). Expected: Clean Data and the Cleaning Report match the expected tables, and a second run gives the same result.

### Code explanation — Code tab, about 3 min

- Card 1 Keep cleaning rules in one place (Code.gs lines 9–16): Cleaning rules change often. One object makes every rule visible and changeable without hunting through the logic.
- Card 2 Read the data and its headers (Code.gs lines 26–28): Matching rules to header names makes the cleaner work on any column order.
- Card 3 Remove blank rows (Code.gs lines 53–55): Blank rows break counts, lookups and charts. Removing them is the most common cleaning step.
- Card 4 Normalize every text cell (Code.gs lines 58–69): Consistent text is what makes later lookups, duplicate checks and grouping reliable.
- Card 5 Flag missing required values (Code.gs lines 72–74): Flagging keeps the record visible so a person can fix it. Deleting it would hide the problem.
- Card 6 Write Clean Data and the report (Code.gs lines 30–41): A separate output and a report make the cleaning reviewable and repeatable, and the original stays available for comparison.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After cleanData runs, Clean Data shows Ada Lovelace, ada@example.com, London… with the blank row removed and Linus Torvalds flagged as missing Email. The Cleaning Report counts 5 rows read, 1 blank row removed, 4 cells trimmed, 6 re-cased and 1 row with missing values.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 11 local tests should pass.
- Sample data produces the expected Clean Data — Normal input: trimming, casing, blank row removal and the Missing flag.
- Cleaning Report counts every change — The report must match what the cleaner actually did.
- Execution log contains the stats — A quick check without opening the sheets.
- Unexpected values: numbers, spaces-only cells and padded headers — Numbers pass through, a spaces-only email becomes empty and is flagged, a padded header still matches.

### Debugging — Debug tab, about 2 min

- Open Emails that will not lower-case. Scenario: Someone renamed the Email header to E-mail. The cleaner runs, but emails keep their capitals and nobody is flagged as missing an email.
- Click Run the Broken Application. Actual: Ran without an error, but Clean Data B2 is ADA@Example.com and Linus Torvalds' Missing cell is empty.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Log or report headers that match no rule, protect the header row, or list accepted aliases in the config.

### Independent extension — Overview tab, about 1 min

- Configurable cleaning rules sheet: Move the rules out of code into a Rules sheet so a non-developer can change them.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Raw Data.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select cleanData in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect the Clean Data and Cleaning Report tabs.

## Publication resources

**Video title:** Google Apps Script Tutorial — Clean Messy Spreadsheet Data Automatically (Trim, Case, Blanks)

**Alternative title:** Clean Messy Google Sheets Data with Apps Script

**Thumbnail concept:** Before/after: a messy contact list with stray spaces and CAPS on the left, a tidy Clean Data sheet and a report on the right, text "Clean it in one click".

**YouTube description:**

```text
Clean a messy contact list: trim stray spaces, normalize capitalization, drop blank rows and flag missing required values, writing a Clean Data sheet and a Cleaning Report while the original sheet stays untouched.

In this lesson you will:
• Keep cleaning rules in a configuration object
• Trim, collapse and re-case text with string methods and a regular expression
• Remove blank rows and flag missing values
• Write a clean copy and an audit report

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/02-smart-spreadsheet-data-cleaner/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-002-smart-spreadsheet-data-cleaner

Chapters (add timestamps after recording):
00:00 Messy data problems
00:00 The sample data
00:00 Rules in a config object
00:00 Read headers
00:00 Remove blank rows
00:00 Trim and re-case
00:00 Flag missing values
00:00 Write the outputs
00:00 Change a rule
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Smart Spreadsheet Data Cleaner. Contact lists collected from forms, exports and copy-paste are full of leading spaces, double spaces, ALL CAPS cities, mixed-case emails and empty rows. In about 7 minutes you will keep cleaning rules in a configuration object and write a clean copy and an audit report. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/02-smart-spreadsheet-data-cleaner/ #GoogleAppsScript #Automation
```

