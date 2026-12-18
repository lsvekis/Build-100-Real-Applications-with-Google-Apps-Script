/**
 * Project 51 — Interactive Google Sheets Custom Menu
 * A Task Tools menu for a task list: highlight overdue work, sort by due date,
 * mark a task done by its number, show a summary, and a Settings submenu for
 * the highlight colour. Every action confirms what it did with a toast or alert.
 */
const MENU = {
  name: "Task Tools",
  sheet: "Tasks",
  colourKey: "OVERDUE_COLOUR",
  defaultColour: "#f4c7c3",
};
// Columns of Tasks (0-based).
const TC = { id: 0, task: 1, owner: 2, due: 3, status: 4 };

/** Simple trigger: builds the menu every time the spreadsheet opens. */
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
}

/** Colours open tasks that are past their due date; clears the colour of every other row. */
function highlightOverdue() {
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues().slice(1);
  if (!rows.length) { SpreadsheetApp.getActive().toast("There are no tasks yet.", MENU.name); return 0; }
  const colour = currentColour_();
  const today = today_();
  const colours = rows.map(r => new Array(r.length).fill(isOverdue(r, today) ? colour : null));
  sh.getRange(2, 1, rows.length, rows[0].length).setBackgrounds(colours);
  const n = colours.filter(c => c[0]).length;
  SpreadsheetApp.getActive().toast(n + " overdue task(s) highlighted.", MENU.name);
  return n;
}

/** Sorts the task rows by due date, earliest first; rows without a date go last. The header stays. */
function sortByDue() {
  const sh = tasksSheet_();
  const values = sh.getDataRange().getValues();
  const rows = values.slice(1);
  if (rows.length < 2) return 0;
  rows.sort(compareDue);
  sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  SpreadsheetApp.getActive().toast("Sorted " + rows.length + " tasks by due date.", MENU.name);
  return rows.length;
}

/** Asks for a task number and marks that task Done. Returns "done", "not found", "already done" or "cancelled". */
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
}

/** Shows the number of open, overdue and done tasks, and open tasks per owner. */
function showSummary() {
  const s = summarize(tasksSheet_().getDataRange().getValues().slice(1), today_());
  const owners = Object.keys(s.byOwner).sort().map(o => o + ": " + s.byOwner[o]).join(", ");
  const text = s.open + " open (" + s.overdue + " overdue), " + s.done + " done." + (owners ? " Open by owner: " + owners + "." : "");
  SpreadsheetApp.getUi().alert("Task summary", text, SpreadsheetApp.getUi().ButtonSet.OK);
  return text;
}

/** Asks for a colour such as #ffd966 and stores it for this spreadsheet. */
function setHighlightColour() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt("Highlight colour", "A colour like #ffd966 (blank = default):", ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const colour = parseColour(answer.getResponseText());
  if (colour === null) { ui.alert("That is not a colour. Use # and six hex digits, like #ffd966."); return "invalid"; }
  PropertiesService.getDocumentProperties().setProperty(MENU.colourKey, colour);
  SpreadsheetApp.getActive().toast("Highlight colour set to " + colour + ".", MENU.name);
  return colour;
}

/** Removes the background colour from every task row. */
function clearHighlights() {
  const sh = tasksSheet_();
  const n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, sh.getLastColumn()).setBackground(null);
  SpreadsheetApp.getActive().toast("Highlights cleared.", MENU.name);
  return n;
}

/** True when a task is not done and its due date is before today. */
function isOverdue(r, today) {
  const due = r[TC.due];
  return due instanceof Date && due < today && String(r[TC.status]).trim().toLowerCase() !== "done";
}

/** Sort order for sortByDue(): dated rows by date, then rows without a date in their original order. */
function compareDue(a, b) {
  const da = a[TC.due] instanceof Date, db = b[TC.due] instanceof Date;
  if (da && db) return a[TC.due] - b[TC.due];
  if (da) return -1;
  if (db) return 1;
  return 0;
}

/** Counts { open, overdue, done, byOwner } for the rows below the header. */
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
}

/** "t3", " T-3 " and "T-03" all become "T-3". */
function normalizeId(v) {
  const m = /^t-?0*(\d+)$/i.exec(String(v).trim());
  return m ? "T-" + m[1] : String(v).trim().toUpperCase();
}

/** "#FFD966" or "ffd966" → "#ffd966"; blank → the default colour; anything else → null. */
function parseColour(text) {
  const t = String(text).trim();
  if (!t) return MENU.defaultColour;
  const m = /^#?([0-9a-f]{6})$/i.exec(t);
  return m ? "#" + m[1].toLowerCase() : null;
}

function currentColour_() {
  return PropertiesService.getDocumentProperties().getProperty(MENU.colourKey) || MENU.defaultColour;
}

function today_() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function tasksSheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(MENU.sheet);
  if (!sh) throw new Error("Missing sheet " + MENU.sheet + ". Run setupTasks() first.");
  return sh;
}
