# Project 51 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll add a custom menu to Google Sheets with Apps Script, so anyone can highlight, sort and update tasks with one click.

**Learning objectives**

- Build a menu in onOpen()
- Connect items to functions
- Ask for input and confirm
- Colour and sort rows

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 51
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- Expected result verified: With the sample data the Tasks sheet has seven tasks. After onOpen() the Task Tools menu appears. Highlight overdue tasks colours T-1, T-3 and T-7 light red and says "3 overdue task(s) highlighted." Sort by due date puts T-7 first and T-5 (no date) last. Mark a task done… asks for a number such as T-3. Show summary says "6 open (3 overdue), 1 done." with open tasks per owner.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Daily chores. Expected: The preview paragraph.
2. **The tasks** — Show: Data tab. Click: Data tab → Tasks. Explain: Seven tasks. Expected: The sheet.
3. **The menu code** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Captions and function names. Expected: onOpen highlighted.
4. **Build the menu** — Show: Run tab. Click: Function menu → onOpen → Run. Highlight: card 1. Explain: Task Tools appears. Expected: The menu above the grid.
5. **Overdue rule** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Before today, not done. Expected: isOverdue highlighted.
6. **Highlight** — Show: Run tab. Click: Run Application. Highlight: card 3. Explain: Three red rows. Expected: The toast.
7. **Ask for input** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: OK, Cancel, not found. Expected: markTaskDone highlighted.
8. **An experiment** — Show: Experiment 2. Click: Experiments → The room was due earlier. Highlight: card 2. Explain: Dates decide. Expected: Four rows.
9. **Debug** — Show: Investigation 3. Click: Debugging → Script function not found. Highlight: card 1. Explain: Names are text. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the menu. Explain: More tools. Expected: The prompt with your code.

**Closing takeaway.** We've built a custom menu. Next, we'll open an HTML sidebar that talks to the script.

**Optional extension.** Show the larger dataset: a due date typed as text is never overdue.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll add a custom menu to Google Sheets with Apps Script, so anyone can highlight, sort and update tasks with one click.
- Problem: A team keeps its tasks in a sheet, but the same chores are done by hand every day: scanning for late items, re-sorting rows, finding a task to tick off and counting what is left. People also forget which filter or colour rule to use.
- Who uses it: Anyone who shares a spreadsheet with people who should not need to open the script editor: team leads, coordinators, teachers and office staff.

### Architecture — Learn tab, about 2 min

- Click the Build the menu stage: onOpen() simple trigger.
- Click the Find overdue tasks stage: Date before today and not done.
- Click the Colour rows stage: One write.
- Click the Ask and confirm stage: OK, Cancel, not found.
- Click the Summarize stage: Counts per owner.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Tasks sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupTasks() once: it creates a Tasks sheet with five practice tasks.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the tasks: Open the Data tab and the Tasks sheet. Expected: Which tasks are overdue on Monday 16 March?
- Step 2 — Find overdue tasks: Write isOverdue(). Click Check Step: it runs highlightOverdue. Expected: Three rows light red, the others cleared.
- Step 3 — Sort by due date: Write compareDue(). Click Check Step: it runs sortByDue. Expected: T-7 first, T-5 last, header kept.
- Step 4 — The summary: Write summarize(). Click Check Step: it runs showSummary. Expected: 6 open (3 overdue), 1 done.
- Step 5 — Build the menu: Write onOpen(). Click Check Step: it runs onOpen, then answers the Mark a task done prompt with t3, T-99 and Cancel. Expected: Task Tools with six items; T-3 is Done; T-99 is not found; Cancel changes nothing.

### Code explanation — Code tab, about 4 min

- Card 1 The menu (Code.gs lines 17–28): People use the tools from the spreadsheet itself, without opening the script editor.
- Card 2 Is it overdue? (Code.gs lines 104–106): One small rule used by both the highlight and the summary.
- Card 3 Colour in one write (Code.gs lines 38–39): One write is fast, and null clears old highlights, so the result is always current.
- Card 4 Ask, check and confirm (Code.gs lines 58–70): Every path gives feedback, so people trust the menu.
- Card 5 The summary (Code.gs lines 119–129): A quick overview without building a pivot table.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Tasks sheet has seven tasks. After onOpen() the Task Tools menu appears. Highlight overdue tasks colours T-1, T-3 and T-7 light red and says "3 overdue task(s) highlighted." Sort by due date puts T-7 first and T-5 (no date) last. Mark a task done… asks for a number such as T-3. Show summary says "6 open (3 overdue), 1 done." with open tasks per owner.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Overdue tasks are highlighted and others cleared — One write.
- Sorting keeps the header and puts blanks last — Header stays.
- The summary alert — Counts per owner.
- Marking the same task twice says it is already done — A second run says so.

### Debugging — Debug tab, about 2 min

- Open An overdue task stays white. Scenario: Someone typed T-1's due date as 13/03/2026. It is clearly overdue, but Highlight overdue tasks skips it.
- Click Run the Broken Application. Actual: Ran without an error, but the toast says 2 overdue task(s) and T-1 is white.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add date validation to the Due column.

### Independent extension — Overview tab, about 1 min

- Archive finished tasks: Add Archive done tasks to the menu: after a YES_NO confirmation, move every Done row to an Archive sheet (created if missing) and remove it from Tasks, from the bottom up.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupTasks.
5. Reload the spreadsheet.
6. Use Task Tools.
7. Try Cancel in a prompt.
8. Remove the menu if not needed.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Custom Menu in Google Sheets

**Alternative title:** Add One-Click Task Tools to Google Sheets with Apps Script

**Thumbnail concept:** A Google Sheet with an open Task Tools menu and red overdue rows, text "Your own menu".

**YouTube description:**

```text
A Task Tools menu for a shared task list. onOpen() adds it every time the spreadsheet opens: highlight overdue tasks, sort by due date, mark a task done by its number, show a summary, and a Settings submenu to change the highlight colour or clear it. Each item confirms what it did with a toast or an alert.

In this lesson you will:
• Build a menu in onOpen()
• Connect items to functions
• Ask for input and confirm
• Colour and sort rows

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/51-interactive-sheets-custom-menu/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-051-interactive-sheets-custom-menu

Chapters (add timestamps after recording):
00:00 Daily chores
00:00 onOpen and simple triggers
00:00 Menu items and submenus
00:00 Finding overdue tasks
00:00 Colouring in one write
00:00 Sorting rows
00:00 Prompts and alerts
00:00 Debug a missing function
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Interactive Google Sheets Custom Menu. A team keeps its tasks in a sheet, but the same chores are done by hand every day: scanning for late items, re-sorting rows, finding a task to tick off and counting what is left. In about 8 minutes you will build a menu in onOpen() and colour and sort rows. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/51-interactive-sheets-custom-menu/ #GoogleAppsScript #Automation
```

