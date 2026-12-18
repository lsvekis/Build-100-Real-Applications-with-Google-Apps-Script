# Project 03 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll turn long, copy-pasted spreadsheet formulas into our own named functions, like =LINE_TOTAL(B2, C2, D2), that validate their input, work on a whole column at once and show up in autocomplete.

**Learning objectives**

- Write and document a custom function
- Validate input with clear cell errors
- Process ranges and spill results
- Understand the read-only restriction

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 03
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: Typing =LINE_TOTAL(B2, C2, D2) shows 2160 for the Laptop order; =LINE_TOTAL(B2:B5, C2:C5, D2:D5) fills four rows (2160, 1350, 120, 189.99); =INITIALS(E3) shows GH. insertToolkitExamples writes all five examples to a Toolkit sheet.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copy-pasted formulas are hard to read and to fix. Expected: The preview of =LINE_TOTAL results.
2. **Show the orders** — Show: Orders with formulas. Click: Data tab → Orders with LINE_TOTAL formulas. Explain: Column F calls a function we write in Apps Script. Expected: Totals 2160, 1350, 120, 189.99.
3. **Document the function** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: JSDoc and @customfunction make it discoverable. Expected: JSDoc highlighted.
4. **Validate and round** — Show: Card 2. Click: Next card. Highlight: card 2. Explain: Bad input throws a readable error; money is rounded to cents. Expected: lineTotal_ highlighted.
5. **Predict** — Show: Orders sheet. Explain: Ask: what is =LINE_TOTAL(1, 199.99, 5)? (189.99) Expected: Viewers predict.
6. **Ranges and spilling** — Show: Card 3 and the trace. Click: Next card, Step Through Example. Highlight: card 3. Explain: A range arrives as a 2D array; returning a 2D array fills the cells below. Expected: Row-by-row totals in the trace.
7. **Text and range helpers** — Show: Cards 4 and 5. Click: Next card twice. Highlight: card 5. Explain: PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE. Expected: Helpers highlighted.
8. **Run the examples** — Show: Run tab. Click: Run Application, Toolkit sheet. Highlight: card 6. Explain: A normal function writes formulas; the custom functions compute them. Expected: 2160, Ada Lovelace, GH, 2, 372.73.
9. **Break an input** — Show: Experiment 3. Click: Experiments → Enter an invalid quantity. Type: `three`. Explain: The error message points to the bad input. Expected: #ERROR! LINE_TOTAL needs numbers…
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Add new custom functions. Explain: Ask AI for new functions, then verify them with tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a toolkit of custom functions with documentation, validation and range support, and we've seen why they must stay read-only. Pick the formula you repeat most and turn it into your own function.

**Optional extension.** Show =lineTotal_(1,1,0) failing with #NAME? to explain private helpers.

## Complete project lesson (16 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll turn long, copy-pasted spreadsheet formulas into our own named functions, like =LINE_TOTAL(B2, C2, D2), that validate their input, work on a whole column at once and show up in autocomplete.
- Problem: The same long formulas get copied across sheets: quantity times price minus a discount, names tidied with nested TRIM and PROPER, counts with complicated conditions. They are hard to read, easy to break and impossible to fix in one place.
- Who uses it: Spreadsheet power users, analysts, finance and operations staff who want readable, reusable formulas.

### Architecture — Learn tab, about 2 min

- Click the Formula in a cell stage: Sheets evaluates the arguments and calls your function with their values.
- Click the Validate stage: Wrong types or a discount outside 0–100 stop with a message.
- Click the Calculate stage: The total is rounded to cents.
- Click the Range support stage: Ranges are processed row by row and a 2D array is returned.
- Click the Cell result stage: The value appears in the cell; the spreadsheet is never modified by the function.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Orders sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a sheet named Orders and paste the sample CSV into A1, or run setupOrdersSheet from Setup.gs. Then type =LINE_TOTAL(B2, C2, D2) into F2.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the orders: Open the Data tab and load the Orders with LINE_TOTAL formulas dataset. Expected: Orders shows 4 orders; column F shows #NAME? or blanks until the function exists.
- Step 2 — Write LINE_TOTAL: Return qty × price minus the discount, rounded to cents. Click Check Step (it recalculates the formulas). Expected: Orders!F2 shows 2160.
- Step 3 — Validate the inputs: Move the calculation into lineTotal_() and throw clear errors for non-numbers and discounts outside 0–100. Click Check Step. Expected: With the invalid dataset, F2 shows #ERROR! with "LINE_TOTAL needs numbers…" and F3 with "Discount must be between 0 and 100."
- Step 4 — Support ranges: If qty is an array, return one [total] per row. Click Check Step. Expected: H2:H5 shows 2160, 1350, 120, 189.99 from one formula.
- Step 5 — Add the text helpers: Add PROPER_NAME and INITIALS. Click Check Step (it types =PROPER_NAME(E2) and =INITIALS(E3) into G2 and G3). Expected: G2 shows Ada Lovelace and G3 shows GH.
- Step 6 — Finish the toolkit: Add COUNT_ABOVE, WEIGHTED_AVERAGE and insertToolkitExamples (complete source). Run insertToolkitExamples with Check Step. Expected: The Toolkit sheet shows all five examples with results.

### Code explanation — Code tab, about 3 min

- Card 1 Document a custom function (Code.gs lines 11–18): A function people cannot find or understand will not be reused.
- Card 2 Validate, calculate and round (Code.gs lines 27–35): Clear errors at the cell tell the user exactly which input to fix, instead of silently showing a wrong number.
- Card 3 Accept ranges and spill results (Code.gs lines 21–24): One formula for a whole column is easier to maintain than a formula copied into every row.
- Card 4 Text helpers: PROPER_NAME and INITIALS (Code.gs lines 52–64): Readable names like =PROPER_NAME(E2) replace nested built-in formulas like =PROPER(TRIM(E2)).
- Card 5 Range processing: COUNT_ABOVE and WEIGHTED_AVERAGE (Code.gs lines 76–107): These replace hard-to-read SUMPRODUCT and COUNTIF combinations with named, validated functions.
- Card 6 Write example formulas (a normal function) (Code.gs lines 114–130): It shows every function working and gives users ready-made examples to copy.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: Typing =LINE_TOTAL(B2, C2, D2) shows 2160 for the Laptop order; =LINE_TOTAL(B2:B5, C2:C5, D2:D5) fills four rows (2160, 1350, 120, 189.99); =INITIALS(E3) shows GH. insertToolkitExamples writes all five examples to a Toolkit sheet.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 11 local tests should pass.
- insertToolkitExamples writes the expected Toolkit sheet — All five functions return the documented results.
- LINE_TOTAL formulas in every row — Formula evaluation with cell arguments, including rounding 189.9905 → 189.99.
- Range formula spills one total per row — 2D array return values.
- Invalid inputs show clear cell errors — Text quantity, 150% discount and blank price each fail; the valid row still works.

### Debugging — Debug tab, about 2 min

- Open #NAME? in every row. Scenario: A colleague typed the formulas by hand. Column F shows #NAME? on every order, but the code looks fine.
- Click Run the Broken Application. Actual: Every F cell shows #NAME? Unknown function: LINE_TOTALS.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use autocomplete (thanks to @customfunction) instead of typing names from memory.

### Independent extension — Overview tab, about 1 min

- Currency and date toolkit: Extend the toolkit with functions your team actually repeats: currency conversion with a rate table, business days between dates and a status label from a date.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Orders.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select insertToolkitExamples in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect the Toolkit tab and type =LIN in a cell to see autocomplete.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build Custom Functions for Google Sheets (Ranges, Errors, Autocomplete)

**Alternative title:** Write Your Own Google Sheets Functions with Apps Script

**Thumbnail concept:** A cell showing =LINE_TOTAL(B2, C2, D2) with an autocomplete popup and the result 2160, text "Your own formulas".

**YouTube description:**

```text
Build five custom spreadsheet functions you can type into any cell (LINE_TOTAL, PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE) with input validation, range support and JSDoc so they show up in autocomplete.

In this lesson you will:
• Write and document a custom function
• Validate input with clear cell errors
• Process ranges and spill results
• Understand the read-only restriction

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/03-custom-spreadsheet-function-toolkit/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-003-custom-spreadsheet-function-toolkit

Chapters (add timestamps after recording):
00:00 Copy-paste formulas
00:00 The orders data
00:00 JSDoc and @customfunction
00:00 Validate and round
00:00 Ranges and spilling
00:00 Text helpers
00:00 Range helpers
00:00 Run the examples
00:00 Errors in cells
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Custom Spreadsheet Function Toolkit. The same long formulas get copied across sheets: quantity times price minus a discount, names tidied with nested TRIM and PROPER, counts with complicated conditions. In about 7 minutes you will write and document a custom function and understand the read-only restriction. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/03-custom-spreadsheet-function-toolkit/ #GoogleAppsScript #Automation
```

