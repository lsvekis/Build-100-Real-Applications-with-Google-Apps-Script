# Project 77 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll read receipts with Gemini and then check every number in code, so a transposed digit never reaches the expense report.

**Learning objectives**

- Line items and totals
- Money in cents
- Policy in code
- Approval by a person

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 77
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data six receipts are listed. Two are ready for review. For R-102 the model wrote 175.80 but the receipt says 175.08: the arithmetic check and the printed-total check both catch it. R-104 is in euros and R-106 is dated in the future. R-105 has no text and is skipped. No receipt is approved by the script.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Typing receipts. Expected: The preview paragraph.
2. **The receipts** — Show: Receipts. Click: Run tab → Receipts. Highlight: card 1. Explain: Six receipts. Expected: The sheet.
3. **Extract** — Show: Run tab. Click: Function menu → Extract new receipts → Run. Highlight: card 2. Explain: 175.80 vs 175.08. Expected: Fields and statuses.
4. **The money** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Two checks. Expected: checkReceipt highlighted.
5. **Cents** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Why Math.round. Expected: cents_ highlighted.
6. **Approved only** — Show: Experiment 4. Click: Experiments → Reject one receipt. Highlight: card 5. Explain: People decide. Expected: The summary changes.
7. **Debug** — Show: Investigation 2. Click: Debugging → 34.30 is not 34.30. Highlight: card 4. Explain: Floating point. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the expense helper. Explain: Monthly claims. Expected: The prompt with your code.

**Closing takeaway.** The AI reads, the code checks, people approve. Next, we'll build a study assistant that only asks questions its notes can answer.

**Optional extension.** Show the larger dataset: a 1,250 conference pass, a receipt that asks to be approved and an old taxi fare.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll read receipts with Gemini and then check every number in code, so a transposed digit never reaches the expense report.
- Problem: Typing receipts into an expense sheet is slow, and mistakes in amounts or dates are easy to miss, especially when someone, or something, copies a number wrong.
- Who uses it: Small teams, finance staff and anyone who submits or checks expense claims.

### Architecture — Learn tab, about 3 min

- Click the Pick new receipts stage: Empty text is skipped.
- Click the Extract fields stage: Copy numbers, never calculate.
- Click the Check the money stage: In whole cents.
- Click the Check the policy stage: Future, old, currency, manager.
- Click the A person approves stage: Never automatic.
- Click the Summarize approved stage: Per category and currency.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Receipts sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupReceipts() for a practice receipt, or paste receipt text into column C with an ID and the submitter's name.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the receipts: Open Receipts. Expected: Which total looks different from its receipt?
- Step 2 — Extract one receipt: Write extractRow_(). Click Check Step. Expected: Five receipts extracted; R-105 skipped.
- Step 3 — Check the money and policy: Write checkReceipt(). Click Check Step. Expected: R-102, R-104 and R-106 need a check.
- Step 4 — Summarize approved receipts: Write expenseSummary(). Click Check Step. Expected: Meals and Travel totals from the three approved rows.

### Code explanation — Code tab, about 6 min

- Card 1 A receipt becomes fields (Code.gs lines 49–59): The model reads messy receipts well; the code decides whether the result can be trusted. Neither writes Approved.
- Card 2 Money in whole cents (Code.gs lines 85–90): A transposed digit is the most common extraction error. Two independent checks catch it: the arithmetic and the printed text.
- Card 3 Policy rules in code (Code.gs lines 91–95): Policy belongs in code and configuration, where it is the same for everyone and can be tested, not in a prompt.
- Card 4 Cents and money text (Code.gs lines 100–106): JavaScript numbers are binary fractions: 0.1 + 0.2 is 0.30000000000000004. Whole numbers of cents add exactly.
- Card 5 Only approved money is counted (Code.gs lines 120–133): Reports should contain money that someone has checked, not whatever the AI read.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data six receipts are listed. Two are ready for review. For R-102 the model wrote 175.80 but the receipt says 175.08: the arithmetic check and the printed-total check both catch it. R-104 is in euros and R-106 is dated in the future. R-105 has no text and is skipped. No receipt is approved by the script.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is extracted and checked — Two ready, three to check, one skipped.
- A second run sends nothing — Extracted rows are left alone.
- The key is a header, not in the log — Secrets.
- One bad answer fails one row — Isolation.

### Debugging — Debug tab, about 3 min

- Open Food is not a category. Scenario: R-101 shows Failed this morning; the other receipts were extracted.
- Click Run the Broken Application. Actual: Failed: The answer for R-101 does not follow the schema: answer.category must be one of Meals, Travel, Lodging, Office supplies, Parking, Other.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the allowed categories in the prompt as well as in the schema.

### Independent extension — Overview tab, about 1 min

- Monthly claims per person: Build a Claims sheet with one row per person and month: the number of approved receipts and their total per currency, ready to reimburse.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupReceipts, then extractReceipts.
6. Approve the practice row and run expenseSummary.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Extract Receipts Into an Expense Sheet (Checked in Cents, Never Auto-Approved)

**Alternative title:** AI Receipt Scanner for Google Sheets With Arithmetic and Policy Checks

**Thumbnail concept:** A receipt with 175.08 beside a sheet row saying 175.80 marked Check, text "Every cent checked".

**YouTube description:**

```text
An expense helper that turns receipt text into merchant, date, currency, line items, subtotal, tax, total and category, then checks the money and the policy in code: items must add up to the subtotal, subtotal plus tax must equal the total, the total must be printed on the receipt, the date must be real, not in the future and not too old, the currency must be accepted, and large amounts are marked for a manager. Amounts are compared in whole cents. Nothing is approved automatically; only rows a person approves reach the Expense Summary.

In this lesson you will:
• Line items and totals
• Money in cents
• Policy in code
• Approval by a person

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/77-ai-receipt-expense-extractor/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-077-ai-receipt-expense-extractor

Chapters (add timestamps after recording):
00:00 Typing receipts
00:00 Fields and line items
00:00 Two money checks
00:00 Whole cents
00:00 Policy rules
00:00 Approval stays human
00:00 Approved-only summary
00:00 Debug 34.30 vs 34.30
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Receipt and Expense Extractor. Typing receipts into an expense sheet is slow, and mistakes in amounts or dates are easy to miss, especially when someone, or something, copies a number wrong.. In about 10 minutes you will line items and totals and approval by a person. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/77-ai-receipt-expense-extractor/ #GoogleAppsScript #Automation
```

