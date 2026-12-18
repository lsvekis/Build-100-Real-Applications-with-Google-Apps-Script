# Project 53 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build a data entry dialog that only lets correct rows into a Google Sheet.

**Learning objectives**

- Open a modal dialog from a template
- Fill a list from a sheet
- Validate on the server
- Close the dialog from the browser

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 53
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data the Expenses sheet has three claims and the Categories sheet five categories. New expense… opens a dialog titled New expense with today's date filled in. Saving with empty fields shows "Please fill in: …" without calling the server. A taxi for 120 without a receipt is refused by the server: "A receipt is required over 75." A valid claim for Ana Silva, Supplies, 64.80 becomes row 5, and Save and close closes the dialog.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Messy claims. Expected: The preview paragraph.
2. **The sheets** — Show: Data tab. Click: Data tab → Expenses. Explain: Claims and categories. Expected: The sheet.
3. **Open the dialog** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: showModalDialog. Expected: showEntryDialog highlighted.
4. **Use it** — Show: Run tab. Click: Run Application. Highlight: card 1. Explain: The simulated dialog appears. Expected: New expense.
5. **The category loop** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Scriptlets and escaping. Expected: The loop highlighted.
6. **Browser check** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Quick check, then the server. Expected: The submit handler highlighted.
7. **Server rules** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Every rule. Expected: validateExpense highlighted.
8. **Save** — Show: Run tab: the dialog. Click: Fill in a claim, Save and close. Type: `Ana Silva · Supplies · 64.80`. Highlight: card 5. Explain: Row 5 appears; the dialog closes. Expected: Row 5.
9. **Debug** — Show: Investigation 2. Click: Debugging → Every receipt is refused. Highlight: card 4. Explain: Checkbox values. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the dialog. Explain: Employee suggestions. Expected: The prompt with your code.

**Closing takeaway.** We've built a dialog that keeps a sheet clean. Next, we'll build our first web app with doGet().

**Optional extension.** Show the larger dataset: repeated categories and a lower-case duplicate.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a data entry dialog that only lets correct rows into a Google Sheet.
- Problem: People type expense claims straight into the sheet: dates as text, amounts with commas, categories that do not exist, missing receipts and the same lunch entered twice. Every month someone cleans it up by hand.
- Who uses it: Anyone who collects structured records in a sheet: expenses, visits, incidents, orders, time entries.

### Architecture — Learn tab, about 2 min

- Click the Open the dialog stage: Template values from the sheet and DE.
- Click the Categories from a sheet stage: Escaped with <?= ?>.
- Click the Quick browser check stage: Convenience only.
- Click the Server validation stage: Every rule, every time.
- Click the Duplicates and save stage: Then reset or close.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Expenses sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupExpenses() once: it creates the Categories sheet (five categories) and an empty Expenses sheet.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the sheets: Open the Data tab: Expenses and Categories. Open Dialog.html in the Code tab. Expected: Which claims needed a receipt?
- Step 2 — Validate on the server: Write validateExpense(). Click Check Step: it submits a good form and an empty one. Expected: Row 5 is added; the empty form is refused with five messages.
- Step 3 — Refuse duplicates: Write findDuplicate(). Click Check Step: it submits Ben's team lunch again. Expected: The duplicate of row 3 is refused.
- Step 4 — Open the dialog: Write showEntryDialog(). Click Check Step, then Run Application and fill in the dialog above the grid. Expected: A dialog titled New expense.

### Code explanation — Code tab, about 5 min

- Card 1 Open a modal dialog (Code.gs lines 29–37): The form is prepared with live values, so the browser never has to ask for them.
- Card 2 A select list from the sheet (Dialog.html lines 16–18): The sheet owner can change categories without touching the code.
- Card 3 Browser check, then the server (Dialog.html lines 54–72): Quick feedback for obvious mistakes, and one path for everything the server decides.
- Card 4 Every rule on the server (Code.gs lines 67–95): The sheet only receives rows that follow the rules, whoever sends them.
- Card 5 Refuse duplicates, then save (Code.gs lines 54–63): Double entries are the most common mistake in shared sheets.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Expenses sheet has three claims and the Categories sheet five categories. New expense… opens a dialog titled New expense with today's date filled in. Saving with empty fields shows "Please fill in: …" without calling the server. A taxi for 120 without a receipt is refused by the server: "A receipt is required over 75." A valid claim for Ana Silva, Supplies, 64.80 becomes row 5, and Save and close closes the dialog.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- The dialog opens from the template — Template, size, title.
- A good form becomes one clean row — Tidied and appended.
- The receipt rule is enforced on the server — Dependent rule.
- Categories must come from the list — Allowed values.

### Debugging — Debug tab, about 3 min

- Open Bold text in the category list. Scenario: Someone typed "Tools <b>new</b>" into Categories. Since a change to Dialog.html, the dialog shows a bold "new" in the list, and the page source contains the tag itself.
- Click Run the Broken Application. Actual: <option>Tools <b>new</b></option>: text from the sheet became HTML.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Search templates for <?!= and check each one prints only your own files.

### Independent extension — Overview tab, about 1 min

- Edit the selected claim: Add a menu item Edit selected claim: the dialog opens with the values of the selected row, and updateExpense(row, form) validates and writes them back.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Add Dialog and DialogCss as HTML files.
5. Run setupExpenses and reload.
6. Open Expenses → New expense….
7. Try an empty form, a missing receipt and a valid claim.
8. Check the Expenses sheet.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Validated Data Entry Dialog for Google Sheets

**Alternative title:** Keep a Google Sheet Clean with an HTML Form Dialog

**Thumbnail concept:** A Google Sheet behind a New expense dialog with a red message "A receipt is required over 75."

**YouTube description:**

```text
A modal data entry dialog for an Expenses sheet. Dialog.html is a form whose category list comes from a Categories sheet through a template. The browser checks for empty fields as a convenience; the server checks every rule again (dates, allowed categories, amounts, receipts, duplicates) before appending one clean row. Save and add another keeps the dialog open; Save and close closes it with google.script.host.close().

In this lesson you will:
• Open a modal dialog from a template
• Fill a list from a sheet
• Validate on the server
• Close the dialog from the browser

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/53-spreadsheet-data-entry-dialog/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-053-spreadsheet-data-entry-dialog

Chapters (add timestamps after recording):
00:00 Messy claims
00:00 Modal dialogs
00:00 Lists from a sheet
00:00 Browser checks
00:00 Server validation
00:00 Duplicates
00:00 Closing the dialog
00:00 Debug the checkbox
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Spreadsheet Data Entry Dialog. People type expense claims straight into the sheet: dates as text, amounts with commas, categories that do not exist, missing receipts and the same lunch entered twice. In about 10 minutes you will open a modal dialog from a template and close the dialog from the browser. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/53-spreadsheet-data-entry-dialog/ #GoogleAppsScript #Automation
```

