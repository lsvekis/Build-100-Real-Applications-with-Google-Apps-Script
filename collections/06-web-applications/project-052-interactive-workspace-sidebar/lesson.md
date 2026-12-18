# Project 52 — Interactive Google Workspace Sidebar

A Meeting Actions sidebar inside Google Sheets. Sidebar.html is the browser side: it lists open actions with an owner filter, has a form to add an action and a Done button for each one. Every button calls a server-side Apps Script function with google.script.run, waits for the answer and updates the list. The server checks every value again, because anything sent from a browser can be changed.

## Architecture

- **Show the sidebar** — Template with scriptlets. (input: Menu click (server); output: Sidebar.html in the spreadsheet)
- **Browser-side JavaScript** — Runs in the sidebar. (input: Clicks and form fields; output: google.script.run calls)
- **List open actions** — Text dates only. (input: Actions sheet; output: Plain items)
- **Validate on the server** — Never trust the browser. (input: The form object; output: Errors or clean values)
- **Add or finish** — Then the list reloads. (input: Clean values, an ID; output: A new row or Status Done)

## Code walkthrough

### 1. Show the sidebar (Code.gs lines 24–29)

```javascript
function showSidebar() {
  const template = HtmlService.createTemplateFromFile("Sidebar");
  template.title = SB.title;
  template.maxLength = SB.maxLength;
  const html = template.evaluate().setTitle(SB.title);
  SpreadsheetApp.getUi().showSidebar(html);
```

createTemplateFromFile() reads Sidebar.html as a template. Each property set on the template (title, maxLength) becomes a variable inside its <?= ?> scriptlets. evaluate() runs them on the server and returns HtmlOutput, which showSidebar() opens next to the grid.

- **Why:** The page is prepared on the server with values from your configuration, then runs in the browser.
- **Input:** SB.title, SB.maxLength
- **Output:** A sidebar titled Meeting actions
- **Watch out:** Calling showSidebar() with the template instead of evaluate()'s result fails.
- **Modify it:** Pass today's date into the template and show it in the heading.

### 2. Call the server from the browser (Sidebar.html lines 36–40)

```javascript
      function load() {
        google.script.run
          .withSuccessHandler(render)
          .withFailureHandler(function (err) { say(err.message, true); })
          .getOpenActions(filter.value);
```

This is browser-side JavaScript inside Sidebar.html. google.script.run.getOpenActions(…) asks Apps Script to run the server function. The call returns immediately; when the server answers, render() receives the value, or the failure handler receives the error.

- **Why:** The browser cannot read the spreadsheet itself; it asks the server and waits.
- **Input:** filter.value = ""
- **Output:** render(data) is called later
- **Watch out:** Writing var data = google.script.run.getOpenActions() gets nothing useful: results only arrive in handlers.
- **Modify it:** Show "Loading…" while waiting.

### 3. Plain values for the browser (Code.gs lines 92–99)

```javascript
function toItem(r, today, tz) {
  const due = r[AC.due] instanceof Date ? r[AC.due] : null;
  return {
    id: String(r[AC.id]),
    action: String(r[AC.action]),
    owner: String(r[AC.owner]).trim(),
    due: due ? Utilities.formatDate(due, tz, SB.dateFormat) : "",
    overdue: !!due && due < today,
```

Each row becomes a small object of strings and booleans. The due date is formatted as text on the server, because Apps Script cannot send Date objects to the browser: a returned value containing a Date arrives as null.

- **Why:** The sidebar receives exactly what it needs, already formatted.
- **Input:** A-2, Date 13 Mar
- **Output:** { id: "A-2", due: "Fri 13 Mar", overdue: true }
- **Watch out:** Returning the raw row makes the whole answer null (investigation 1).
- **Modify it:** Add daysLate to each overdue item.

### 4. Validate on the server (Code.gs lines 71–88)

```javascript
function validateAction(form, today) {
  const errors = [];
  const action = String(form.action || "").trim().replace(/\s+/g, " ");
  const owner = String(form.owner || "").trim();
  if (!action) errors.push("Action is required.");
  else if (action.length > SB.maxLength) errors.push("Action must be at most " + SB.maxLength + " characters.");
  if (!owner) errors.push("Owner is required.");
  let due = null;
  const text = String(form.due || "").trim();
  if (text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!m) errors.push("Due must be a date.");
    else {
      due = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      if (due < today) errors.push("Due cannot be in the past.");
    }
  }
  return { errors: errors, value: { action: action, owner: owner, due: due } };
```

The form object arrives with the input names as keys. Every rule is checked again on the server: a required, tidied action no longer than maxLength, an owner, and an optional real date that is not in the past. All problems are collected and returned together.

- **Why:** Anyone can change browser code or call addAction directly; only server checks protect the sheet.
- **Input:** { action: "", owner: "" }
- **Output:** ["Action is required.", "Owner is required."]
- **Watch out:** Removing a check lets empty rows into the sheet (investigation 2).
- **Modify it:** Require owners from a fixed list.

### 5. Errors reach the failure handler (Code.gs lines 50–56)

```javascript
function addAction(form) {
  const check = validateAction(form || {}, today_());
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const sh = sheet_();
  const id = nextId(sh.getDataRange().getValues().slice(1).map(r => r[AC.id]));
  sh.appendRow([id, check.value.action, check.value.owner, check.value.due || "", "Open"]);
  return { id: id, message: "Added " + id + ": " + check.value.action };
```

If validation finds problems, throw new Error() stops the function; google.script.run passes that error to the sidebar's withFailureHandler, which shows its message in red. Otherwise the row is appended with the next free ID and a message is returned.

- **Why:** One clear path for success and one for failure.
- **Input:** A valid form
- **Output:** { id: "A-6", message: "Added A-6: Send minutes" }
- **Watch out:** IDs from the row count repeat after deletions (investigation 3).
- **Modify it:** Return the new item so the sidebar can add it without reloading.

## Guided build

1. **Look at the actions** — Open the Data tab and the Actions sheet. Open Sidebar.html in the Code tab. Expected: Which action is overdue? Checkpoint: The actions are loaded
2. **List open actions** — Write getOpenActions(). Click Check Step: it calls it the way the sidebar does. Expected: Four items, text dates, three owners. Checkpoint: The sidebar gets the right list
3. **Validate and add** — Write validateAction(). Click Check Step: it sends a good form and an empty one. Expected: A-6 is appended; the empty form is refused. Checkpoint: Forms are checked on the server
4. **Finish an action** — Write completeAction(). Click Check Step: it finishes A-2, then tries A-2 again. Expected: A-2 is Done; the second try is refused. Checkpoint: Actions are finished once
5. **Show the sidebar** — Write showSidebar(). Click Check Step, then Run Application and use the sidebar above the grid. Expected: A sidebar titled Meeting actions. Checkpoint: The sidebar opens

## Reflection

- Which tasks in your sheets would be easier in a panel?
- What must always be checked on the server?
- How should the sidebar tell people something went wrong?
- What should happen when two people edit at once?
- When is a sidebar better than a menu?

