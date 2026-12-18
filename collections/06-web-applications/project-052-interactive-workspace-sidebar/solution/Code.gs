/**
 * Project 52 — Interactive Google Workspace Sidebar
 * A Meeting Actions sidebar for the Actions sheet. The sidebar (Sidebar.html)
 * is browser-side code; it calls the server-side functions below with
 * google.script.run to list open actions, add a new one and mark one done.
 * The server checks everything again: the browser is never trusted.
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
  const template = HtmlService.createTemplateFromFile("Sidebar");
  template.title = SB.title;
  template.maxLength = SB.maxLength;
  const html = template.evaluate().setTitle(SB.title);
  SpreadsheetApp.getUi().showSidebar(html);
}

/** Server: the contents of another HTML file, for <?!= include("SidebarCss") ?> in a template. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the sidebar: open actions (optionally for one owner), due dates as text, oldest first. */
function getOpenActions(owner) {
  const today = today_();
  const tz = Session.getScriptTimeZone();
  const open = rows_().filter(r => String(r[AC.action]).trim() && !isDone(r));
  const items = open.filter(r => !owner || String(r[AC.owner]).trim() === owner)
    .sort(byDue)
    .map(r => toItem(r, today, tz));
  const owners = Array.from(new Set(open.map(r => String(r[AC.owner]).trim()).filter(Boolean))).sort();
  return { items: items, owners: owners, count: items.length };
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
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[AC.id]) === String(id));
  if (i < 0) throw new Error("Action " + id + " was not found. Reload the sidebar.");
  if (isDone(values[i])) throw new Error("Action " + id + " is already done.");
  sh.getRange(i + 1, AC.status + 1).setValue("Done");
  return id;
}

/** Checks the form fields. Returns { errors: [], value: { action, owner, due } }. */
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
