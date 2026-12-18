/**
 * Project 59 — Project Request Submission and Tracking Portal (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const RQ = {
  title: "Request portal",
  sheet: "Requests",
  categories: ["Facilities", "IT", "HR"],
  priorities: ["Low", "Normal", "High"],
  doneStatuses: ["done", "cancelled"],
  maxOpen: 3,
  maxTitle: 80,
  maxDetails: 1000,
  dateFormat: "d MMM yyyy",
  lockMs: 10000,
};
// Columns of Requests (0-based). Assignee and Notes are internal.
const QC = { id: 0, submitted: 1, requester: 2, title: 3, category: 4, priority: 5, details: 6, status: 7, assignee: 8, notes: 9, updated: 10 };

/** Runs when someone opens the web app. */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile("Requests");
  template.title = RQ.title;
  template.categories = RQ.categories;
  template.priorities = RQ.priorities;
  template.maxTitle = RQ.maxTitle;
  return template.evaluate()
    .setTitle(RQ.title)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("RequestsJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the page: the visitor's own requests (public columns only), newest first. */
function getMyRequests() {
  const email = currentUser_();
  const tz = Session.getScriptTimeZone();
  const mine = rows_().filter(r => isOwner(r, email)).sort(bySubmitted).map(r => toPublic(r, tz));
  const done = mine.filter(it => isDoneStatus(it.status)).length;
  return { user: email, items: mine, open: mine.length - done, done: done };
}

/** Called from the page: one of the visitor's requests with its details. Other people's look "not found". */
function getRequest(id) {
  const email = currentUser_();
  const r = rows_().find(row => String(row[QC.id]).trim() === String(id || "").trim() && isOwner(row, email));
  if (!r) throw new Error("Request " + id + " was not found.");
  const item = toPublic(r, Session.getScriptTimeZone());
  item.details = String(r[QC.details]).trim();
  return item;
}

/** Called from the page with the form: validates, checks the open-request limit and appends a New request. */
function submitRequest(form) {
  // Step 4: currentUser_(), validateRequest(), then under a script lock refuse when this person already has
  // RQ.maxOpen open requests, and append [id, now, email, title, category, priority, details, "New", "", "", now].
  return { id: "", message: "" };
}

/** Checks the form. Returns { errors: [], value: { title, category, priority, details } }. */
function validateRequest(form) {
  const errors = [];
  const title = String(form.title || "").trim().replace(/\s+/g, " ");
  const category = String(form.category || "").trim();
  const priority = String(form.priority || "").trim() || "Normal";
  const details = String(form.details || "").trim();
  if (!title) errors.push("Title is required.");
  else if (title.length > RQ.maxTitle) errors.push("Title must be at most " + RQ.maxTitle + " characters.");
  if (RQ.categories.indexOf(category) < 0) errors.push("Choose a category from the list.");
  if (RQ.priorities.indexOf(priority) < 0) errors.push("Choose a priority from the list.");
  if (details.length > RQ.maxDetails) errors.push("Details must be at most " + RQ.maxDetails + " characters.");
  if (priority === "High" && !details) errors.push("Explain why the request is urgent.");
  return { errors: errors, value: { title: title, category: category, priority: priority, details: details } };
}

/** True when the request was submitted by this email (any capitals and spaces). */
function isOwner(r, email) {
  // Step 2: true when the Requester cell (trimmed, lower case, not empty) equals the email (trimmed, lower case).
  return true;
}

function isDoneStatus(status) {
  return RQ.doneStatuses.indexOf(String(status).trim().toLowerCase()) >= 0;
}

/** Only the columns a requester may see, as text. Never the assignee or internal notes. */
function toPublic(r, tz) {
  // Step 3: only id, title, category, priority, status ("New" when empty), submitted and updated (dates as
  // RQ.dateFormat text). Never the requester, details, assignee or internal notes.
  return { id: String(r[QC.id]).trim() };
}

function bySubmitted(a, b) {
  const ta = a[QC.submitted] instanceof Date ? a[QC.submitted].getTime() : 0;
  const tb = b[QC.submitted] instanceof Date ? b[QC.submitted].getTime() : 0;
  return tb - ta;
}

/** The next free ID: one more than the highest Q-number in use. */
function nextId(ids) {
  const max = ids.reduce((m, v) => {
    const x = /^Q-(\d+)$/.exec(String(v).trim());
    return x ? Math.max(m, Number(x[1])) : m;
  }, 0);
  return "Q-" + (max + 1);
}

/** The visitor's email. Without one we cannot tell whose requests are whose, so we stop. */
function currentUser_() {
  const email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
  if (!email) throw new Error("Please sign in with your organization account to use this portal.");
  return email;
}

function rows_() {
  return sheet_().getDataRange().getValues().slice(1).filter(r => String(r[QC.id]).trim());
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(RQ.sheet);
  if (!sh) throw new Error("Missing sheet " + RQ.sheet + ". Run setupRequests() first.");
  return sh;
}
