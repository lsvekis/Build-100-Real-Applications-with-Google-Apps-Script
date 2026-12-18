# Project 47 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll keep Google Tasks and a team's task sheet in step with Apps Script and the Tasks advanced service: create, update, complete on both sides, and a summary per owner.

**Learning objectives**

- Enable the Tasks service
- Create and patch tasks
- Pull completions
- Summarise per owner

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 47
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.
- Expected result verified: With the sample data the Team Actions list in Google Tasks has three tasks created last week. Since then Dana ticked off Send agenda in Google Tasks, the name badges moved to the 20th in the sheet, and five rows were added. Syncing pulls Dana's completion into the sheet, updates the badges' due date, creates three tasks (one already done) and explains two broken rows. The summary shows Sam with one overdue task and Dana and Keiko with tasks due this week.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Two places, one truth. Expected: The preview paragraph.
2. **Google Tasks** — Show: Tasks tab. Click: Run tab → Tasks. Explain: Three tasks, one completed. Expected: The simulated task lists.
3. **Rows to tasks** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Date-only due. Expected: rowToTask highlighted.
4. **Sync** — Show: Run tab. Click: Function menu → Sync with Google Tasks → Run. Highlight: card 2. Explain: Created, updated, pulled. Expected: Task Sheet.
5. **Pull completions** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Never reopen. Expected: The pull highlighted.
6. **Every page** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: nextPageToken. Expected: fetchTasks highlighted.
7. **Summary** — Show: Run tab. Click: Function menu → Summarize by owner → Run. Highlight: card 3. Explain: Who is overloaded. Expected: Task Summary.
8. **Sam finishes** — Show: Experiment 4. Click: Experiments → Sam finishes on his phone. Highlight: card 2. Explain: Both ways. Expected: Done = Yes.
9. **Debug** — Show: Investigation 3. Click: Debugging → An owner with no tasks. Highlight: card 3. Explain: Only synced rows. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the task system. Explain: Weekly drafts. Expected: The prompt with your code.

**Closing takeaway.** We've built a task sync with Google Tasks. Next, we'll track training attendance and completion across sessions and assignments.

**Optional extension.** Show the larger dataset: a task created by hand in Google Tasks is left alone.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll keep Google Tasks and a team's task sheet in step with Apps Script and the Tasks advanced service: create, update, complete on both sides, and a summary per owner.
- Problem: Action items live in a spreadsheet, but people tick them off in Google Tasks on their phone. The two drift apart, due dates change in one place only, and nobody can say how many tasks each person has open or overdue.
- Who uses it: Team leads, project coordinators, teachers and anyone who assigns follow-up actions from a sheet.

### Architecture — Learn tab, about 2 min

- Click the Find the list stage: By title, created only if allowed.
- Click the Every task stage: All pages, completed included.
- Click the Rows to tasks stage: Date-only due.
- Click the Create, patch, pull stage: Never delete or reopen.
- Click the Owner summary stage: Open, overdue, soon, completed.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Task Sheet sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.
- Data: Enable the Tasks service in the editor (Services → Google Tasks API → Add). Run setupTaskSheets() once: it creates Task Settings and a Task Sheet with two practice rows; the list is created by the first sync because Create List If Missing is Yes.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at both sides: Open Task Sheet and the Tasks tab. Expected: Which task was completed in Google Tasks?
- Step 2 — Rows to tasks: Write rowToTask(). Click Check Step: it runs syncTasks. Expected: Three tasks created, two errors.
- Step 3 — Patch changes and pull completions: Write changesFor(). Click Check Step. Expected: Badges updated; the agenda done in the sheet.
- Step 4 — Summarize by owner: Write ownerSummary(). Click Check Step: it syncs and summarizes. Expected: Sam has one overdue task.
- Step 5 — Sync again: Click Check Step: it syncs twice. Expected: Nothing is created twice.

### Code explanation — Code tab, about 4 min

- Card 1 A row becomes a task resource (Code.gs lines 79–92): Sending the Date object directly would turn 20 March at midnight in Toronto into 20 March 04:00 UTC, and in other zones into the wrong day.
- Card 2 Pull completions, patch only changes (Code.gs lines 47–50): People tick tasks off on their phones; the sheet should learn that instead of undoing it.
- Card 3 Counts per owner (Code.gs lines 108–122): Managers ask who is overloaded and what is late; one table answers both.
- Card 4 Every page of tasks (Code.gs lines 126–133): Lists grow; code that reads only the first page fails months later.
- Card 5 Find or create the list (Code.gs lines 137–142): A typo in the list name should not create an empty list silently.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Team Actions list in Google Tasks has three tasks created last week. Since then Dana ticked off Send agenda in Google Tasks, the name badges moved to the 20th in the sheet, and five rows were added. Syncing pulls Dana's completion into the sheet, updates the badges' due date, creates three tasks (one already done) and explains two broken rows. The summary shows Sam with one overdue task and Dana and Keiko with tasks due this week.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sync is right — Create, patch, pull, errors.
- Google Tasks ends up right — Other lists are untouched.
- Syncing twice changes nothing — IDs remember.
- A missing list stops the run — No silent new list.

### Debugging — Debug tab, about 3 min

- Open The script stops: list not found. Scenario: Someone renamed the list in Google Tasks to Team actions (small a). The next sync stops before doing anything.
- Click Run the Broken Application. Actual: Error: Task list not found: Team actions. Create it in Google Tasks or set Create List If Missing to Yes.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Store the list ID after the first run, or keep Create List If Missing at No.

### Independent extension — Overview tab, about 1 min

- A weekly summary draft: Add draftWeeklySummary(): a Gmail draft to the team lead with the owner table and the overdue tasks' titles, prepared once per week.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add the Google Tasks API under Services.
4. Paste Code.gs, Setup.gs and Tests.gs.
5. Run setupTaskSheets and syncTasks.
6. Complete a task in Google Tasks and sync again.
7. Run summarizeTasks.
8. Delete the practice list.

## Publication resources

**Video title:** Google Apps Script Tutorial — Sync a Sheet with Google Tasks

**Alternative title:** Create, Update and Summarise Google Tasks from a Sheet with Apps Script

**Thumbnail concept:** A sheet of team actions beside a phone showing Google Tasks with ticks, text "Both sides in step".

**YouTube description:**

```text
A task system that keeps a Google Tasks list in step with a team's Task Sheet through the Tasks advanced service: new rows become tasks, edited rows update their task, and a task ticked off on either side is completed on both. A summary sheet counts open, overdue and soon-due tasks for each owner. Tasks are never deleted.

In this lesson you will:
• Enable the Tasks service
• Create and patch tasks
• Pull completions
• Summarise per owner

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/47-automated-task-management-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-047-automated-task-management-system

Chapters (add timestamps after recording):
00:00 Two places for tasks
00:00 The Tasks advanced service
00:00 Rows to tasks
00:00 Date-only due dates
00:00 Patching changes
00:00 Pulling completions
00:00 Every page
00:00 The owner summary
00:00 Debug the extra owner
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Task Management System. Action items live in a spreadsheet, but people tick them off in Google Tasks on their phone. In about 9 minutes you will enable the Tasks service and summarise per owner. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/47-automated-task-management-system/ #GoogleAppsScript #Automation
```

