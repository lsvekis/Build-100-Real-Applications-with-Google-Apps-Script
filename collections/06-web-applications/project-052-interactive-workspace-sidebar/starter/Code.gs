/**
 * Project 52 — Interactive Google Workspace Sidebar (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const SB = {
  sheet: "Actions",
  title: "Meeting actions",
  dateFormat: "EEE d MMM",
  maxLength: 80,
};
// Columns of Actions (0-based).
const AC = { id: 0, action: 1, owner: 2, due: 3, status: 4 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Actions")
    .addItem("Open the sidebar", "showSidebar")
    .addToUi();
}

/** Server: builds Sidebar.html from its template and shows it in the spreadsheet. */
function showSidebar() {
  // Step 5: evaluate the Sidebar template (title and maxLength) and show it with getUi().showSidebar().
  return;
}

/** Server: the contents of another HTML file, for <?!= include("SidebarCss") ?> in a template. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the sidebar: open actions (optionally for one owner), due dates as text, oldest first. */
function getOpenActions(owner) {
  // Step 2: open actions (optionally for one owner), sorted by due date, as plain items with text dates.
  return { items: [], owners: [], count: 0 };
}

/** Called from the sidebar with the form: checks it, adds the action and returns its new ID. */
function addAction(form) {
  const check = validateAction(form || {}, today_());
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const sh = sheet_();
  const id = nextId(sh.getDataRange().getValues().slice(1).map(r => r[AC.id]));
  sh.appendRow([id, check.value.action, check.value.owner, check.value.due || "", "Open"]);
  return { id: id, message: "Added " + id + ": " + check.value.action };
}

/** Called from the sidebar when a Done button is clicked. */
function completeAction(id) {
  // Step 4: find the row with this ID, refuse unknown or finished actions, then set Status to Done.
  return id;
}

/** Checks the form fields. Returns { errors: [], value: { action, owner, due } }. */
function validateAction(form, today) {
  // Step 3: check action (required, at most SB.maxLength), owner (required) and an optional yyyy-mm-dd due date that is not in the past.
  return { errors: [], value: { action: "", owner: "", due: null } };
}

/** One action as plain values the browser can receive (no Date objects). */
function toItem(r, today, tz) {
  const due = r[AC.due] instanceof Date ? r[AC.due] : null;
  return {
    id: String(r[AC.id]),
    action: String(r[AC.action]),
    owner: String(r[AC.owner]).trim(),
    due: due ? Utilities.formatDate(due, tz, SB.dateFormat) : "",
    overdue: !!due && due < today,
  };
}

/** The next free ID: one more than the highest A-number in use. */
function nextId(ids) {
  const max = ids.reduce((m, v) => {
    const x = /^A-(\d+)$/.exec(String(v).trim());
    return x ? Math.max(m, Number(x[1])) : m;
  }, 0);
  return "A-" + (max + 1);
}

function isDone(r) {
  return String(r[AC.status]).trim().toLowerCase() === "done";
}

function byDue(a, b) {
  const da = a[AC.due] instanceof Date, db = b[AC.due] instanceof Date;
  if (da && db) return a[AC.due] - b[AC.due];
  return da ? -1 : db ? 1 : 0;
}

function rows_() {
  return sheet_().getDataRange().getValues().slice(1);
}

function today_() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SB.sheet);
  if (!sh) throw new Error("Missing sheet " + SB.sheet + ". Run setupActions() first.");
  return sh;
}
