/**
 * Project 55 — Spreadsheet-Powered Contact Management Application
 * A web app for the Contacts sheet: search, add and edit contacts.
 * App.html (browser side) shows the list and the form; the server functions
 * below search, validate, refuse duplicate emails and write under a lock so
 * two people saving at the same moment cannot take the same row or ID.
 */
const CM = {
  title: "Contacts",
  sheet: "Contacts",
  maxName: 60,
  dateFormat: "d MMM yyyy",
  lockMs: 10000,
};
// Columns of Contacts (0-based).
const CC = { id: 0, name: 1, email: 2, phone: 3, company: 4, tags: 5, updated: 6 };

/** Runs when someone opens the web app. ?q=… starts with a search. */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile("App");
  template.title = CM.title;
  template.q = String((e && e.parameter && e.parameter.q) || "").trim();
  template.maxName = CM.maxName;
  return template.evaluate()
    .setTitle(CM.title)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("AppJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the page: contacts matching the search (name, email, company or tags), sorted by name. */
function listContacts(query) {
  const tz = Session.getScriptTimeZone();
  const all = rows_().filter(r => String(r[CC.id]).trim() && String(r[CC.name]).trim());
  const items = all.filter(r => matches(r, query))
    .sort((a, b) => String(a[CC.name]).trim().localeCompare(String(b[CC.name]).trim()))
    .map(r => toItem(r, tz));
  return { items: items, shown: items.length, total: all.length };
}

/** Called from the page with the form: adds a contact (no id) or updates one (with id). */
function saveContact(form) {
  const check = validateContact(form || {});
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  const lock = LockService.getScriptLock();
  lock.waitLock(CM.lockMs);
  try {
    const sh = sheet_();
    const rows = sh.getDataRange().getValues().slice(1);
    const other = rows.find(r => String(r[CC.email]).trim().toLowerCase() === v.email && String(r[CC.id]) !== v.id);
    if (other) throw new Error(v.email + " is already used by " + other[CC.id] + " " + String(other[CC.name]).trim() + ".");
    return v.id ? updateContact_(sh, rows, v) : addContact_(sh, rows, v);
  } finally {
    lock.releaseLock();
  }
}

/** Checks and tidies the form. Returns { errors: [], value: { id, name, email, phone, company, tags } }. */
function validateContact(form) {
  const errors = [];
  const name = String(form.name || "").trim().replace(/\s+/g, " ");
  const email = String(form.email || "").trim().toLowerCase();
  const phone = String(form.phone || "").trim();
  if (!name) errors.push("Name is required.");
  else if (name.length > CM.maxName) errors.push("Name must be at most " + CM.maxName + " characters.");
  if (!email) errors.push("Email is required.");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Email must look like name@example.com.");
  if (phone && (!/^[+()\d\s.-]+$/.test(phone) || phone.replace(/\D/g, "").length < 7)) errors.push("Phone must have at least 7 digits and no letters.");
  return { errors: errors, value: {
    id: String(form.id || "").trim(),
    name: name,
    email: email,
    phone: phone,
    company: String(form.company || "").trim(),
    tags: normalizeTags(form.tags),
  } };
}

/** "Client, VIP, client" → "client, vip" */
function normalizeTags(text) {
  const tags = String(text || "").split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
  return Array.from(new Set(tags)).join(", ");
}

/** True when the contact matches every word of the search (any capitals). */
function matches(r, query) {
  const words = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = [r[CC.name], r[CC.email], r[CC.company], r[CC.tags]].join(" ").toLowerCase();
  return words.every(w => text.indexOf(w) >= 0);
}

/** One contact as plain values for the browser. */
function toItem(r, tz) {
  return {
    id: String(r[CC.id]).trim(),
    name: String(r[CC.name]).trim().replace(/\s+/g, " "),
    email: String(r[CC.email]).trim(),
    phone: String(r[CC.phone]).trim(),
    company: String(r[CC.company]).trim(),
    tags: String(r[CC.tags]).trim(),
    updated: r[CC.updated] instanceof Date ? Utilities.formatDate(r[CC.updated], tz, CM.dateFormat) : "",
  };
}

/** The next free ID: one more than the highest C-number in use. */
function nextId(ids) {
  const max = ids.reduce((m, v) => {
    const x = /^C-(\d+)$/.exec(String(v).trim());
    return x ? Math.max(m, Number(x[1])) : m;
  }, 0);
  return "C-" + (max + 1);
}

function addContact_(sh, rows, v) {
  const id = nextId(rows.map(r => r[CC.id]));
  sh.appendRow([id, v.name, v.email, v.phone, v.company, v.tags, new Date()]);
  return { id: id, message: "Added " + id + ": " + v.name };
}

function updateContact_(sh, rows, v) {
  const i = rows.findIndex(r => String(r[CC.id]).trim() === v.id);
  if (i < 0) throw new Error("Contact " + v.id + " was not found. Reload the page.");
  sh.getRange(i + 2, CC.name + 1, 1, 6).setValues([[v.name, v.email, v.phone, v.company, v.tags, new Date()]]);
  return { id: v.id, message: "Updated " + v.id + ": " + v.name };
}

function rows_() {
  return sheet_().getDataRange().getValues().slice(1);
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(CM.sheet);
  if (!sh) throw new Error("Missing sheet " + CM.sheet + ". Run setupContacts() first.");
  return sh;
}
