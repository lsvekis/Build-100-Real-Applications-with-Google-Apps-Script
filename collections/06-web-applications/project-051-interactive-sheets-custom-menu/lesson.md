# Project 51 — Interactive Google Sheets Custom Menu

A Task Tools menu for a shared task list. onOpen() adds it every time the spreadsheet opens: highlight overdue tasks, sort by due date, mark a task done by its number, show a summary, and a Settings submenu to change the highlight colour or clear it. Each item confirms what it did with a toast or an alert.

## Architecture

- **Build the menu** — onOpen() simple trigger. (input: The spreadsheet opens; output: Task Tools menu)
- **Find overdue tasks** — Date before today and not done. (input: Task rows, today; output: true or false per row)
- **Colour rows** — One write. (input: One colour per cell; output: Highlighted rows)
- **Ask and confirm** — OK, Cancel, not found. (input: A task number; output: Status Done or an alert)
- **Summarize** — Counts per owner. (input: Task rows; output: An alert)

## Code walkthrough

### 1. The menu (Code.gs lines 17–28)

```javascript
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu(MENU.name)
    .addItem("Highlight overdue tasks", "highlightOverdue")
    .addItem("Sort by due date", "sortByDue")
    .addItem("Mark a task done…", "markTaskDone")
    .addSeparator()
    .addItem("Show summary", "showSummary")
    .addSubMenu(ui.createMenu("Settings")
      .addItem("Set highlight colour…", "setHighlightColour")
      .addItem("Clear highlights", "clearHighlights"))
    .addToUi();
```

onOpen() is a simple trigger, so Google runs it whenever an editor opens the spreadsheet. Each addItem() pairs a caption with the name of a top-level function as a string. addSeparator() draws a line, and addSubMenu() nests a second menu built the same way.

- **Why:** People use the tools from the spreadsheet itself, without opening the script editor.
- **Input:** The spreadsheet opens
- **Output:** Task Tools ▸ … ▸ Settings ▸ …
- **Watch out:** A misspelt function name only fails when someone clicks the item (investigation 3).
- **Modify it:** Add an item for a new function.

### 2. Is it overdue? (Code.gs lines 104–106)

```javascript
function isOverdue(r, today) {
  const due = r[TC.due];
  return due instanceof Date && due < today && String(r[TC.status]).trim().toLowerCase() !== "done";
```

A task is overdue when its Due cell holds a real date before today's midnight and its status is not done, whatever its capitals or spaces. A due date typed as text is not a Date, so it never counts.

- **Why:** One small rule used by both the highlight and the summary.
- **Input:** Due 13 Mar, Open, today 16 Mar
- **Output:** true
- **Watch out:** Comparing with new Date() instead of today's midnight would make tasks due today look overdue in the afternoon.
- **Modify it:** Treat tasks due within two days as at risk.

### 3. Colour in one write (Code.gs lines 38–39)

```javascript
  const colours = rows.map(r => new Array(r.length).fill(isOverdue(r, today) ? colour : null));
  sh.getRange(2, 1, rows.length, rows[0].length).setBackgrounds(colours);
```

A grid of colours the same size as the data is built in memory: the highlight colour for every cell of an overdue row and null (no colour) for the rest. One setBackgrounds() call writes it.

- **Why:** One write is fast, and null clears old highlights, so the result is always current.
- **Input:** 7 rows
- **Output:** 3 coloured rows, 4 cleared
- **Watch out:** Only colouring overdue rows would leave yesterday's colours on tasks that are now done.
- **Modify it:** Use a different colour for tasks without an owner.

### 4. Ask, check and confirm (Code.gs lines 58–70)

```javascript
function markTaskDone() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt("Mark a task done", "Task number (for example T-3):", ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const id = normalizeId(answer.getResponseText());
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues();
  const i = rows.findIndex((r, k) => k > 0 && normalizeId(r[TC.id]) === id);
  if (i < 0) { ui.alert("No task " + (id || "(blank)") + " was found. Check the Task # column."); return "not found"; }
  if (String(rows[i][TC.status]).trim().toLowerCase() === "done") { ui.alert(id + " is already done."); return "already done"; }
  sh.getRange(i + 1, TC.status + 1).setValue("Done");
  SpreadsheetApp.getActive().toast(id + " marked done: " + rows[i][TC.task], MENU.name);
  return "done";
```

The prompt has OK and Cancel. Cancel ends quietly. The answer is normalized, so t3, T-3 and T-03 all find T-3. A missing or already finished task gets an alert that says why; otherwise Status becomes Done and a toast confirms it.

- **Why:** Every path gives feedback, so people trust the menu.
- **Input:** T-3
- **Output:** Status Done; toast
- **Watch out:** Starting findIndex at the header row would let someone "finish" the header.
- **Modify it:** Ask for confirmation with ButtonSet.YES_NO first.

### 5. The summary (Code.gs lines 119–129)

```javascript
function summarize(rows, today) {
  const s = { open: 0, overdue: 0, done: 0, byOwner: {} };
  rows.forEach(r => {
    if (!String(r[TC.task]).trim()) return;
    if (String(r[TC.status]).trim().toLowerCase() === "done") { s.done++; return; }
    s.open++;
    if (isOverdue(r, today)) s.overdue++;
    const owner = String(r[TC.owner]).trim() || "(nobody)";
    s.byOwner[owner] = (s.byOwner[owner] || 0) + 1;
  });
  return s;
```

Each row with a task is counted as done or open; open ones are also checked for overdue and added to their owner's count. A blank owner is shown as (nobody).

- **Why:** A quick overview without building a pivot table.
- **Input:** 7 tasks
- **Output:** 6 open (3 overdue), 1 done
- **Watch out:** Counting empty rows would inflate the totals.
- **Modify it:** Add the number of tasks due this week.

## Guided build

1. **Look at the tasks** — Open the Data tab and the Tasks sheet. Expected: Which tasks are overdue on Monday 16 March? Checkpoint: The task list is loaded
2. **Find overdue tasks** — Write isOverdue(). Click Check Step: it runs highlightOverdue. Expected: Three rows light red, the others cleared. Checkpoint: Overdue rows are highlighted
3. **Sort by due date** — Write compareDue(). Click Check Step: it runs sortByDue. Expected: T-7 first, T-5 last, header kept. Checkpoint: Rows are sorted
4. **The summary** — Write summarize(). Click Check Step: it runs showSummary. Expected: 6 open (3 overdue), 1 done. Checkpoint: The summary is right
5. **Build the menu** — Write onOpen(). Click Check Step: it runs onOpen, then answers the Mark a task done prompt with t3, T-99 and Cancel. Expected: Task Tools with six items; T-3 is Done; T-99 is not found; Cancel changes nothing. Checkpoint: The menu and its prompts work

## Reflection

- Which chores in your spreadsheets are repeated every day?
- Which actions should ask for confirmation?
- What feedback would you want after each click?
- When is conditional formatting better than a menu action?
- Who should see the menu, and who should not edit the script?

