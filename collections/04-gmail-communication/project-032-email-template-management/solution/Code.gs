/**
 * Project 32 — Email Template Management Application
 * Keeps reusable email templates in a sheet and checks them before use:
 *   auditTemplates()       lists each template's variables and problems in Template Audit
 *   previewTemplate()      fills the chosen template for one contact in Template Preview
 *   createTemplateDraft()  creates one Gmail draft from a ready template and logs it
 * Variables such as {{first_name}} are defined in the Variables sheet with a
 * source column, a default and a format. This script never sends email.
 */
const TEMPLATE_CONFIG = {
  templatesSheet: "Templates",
  variablesSheet: "Variables",
  contactsSheet: "Contacts",
  settingsSheet: "Template Settings",
  auditSheet: "Template Audit",
  previewSheet: "Template Preview",
  logSheet: "Template Log",
  auditHeaders: ["Template", "Category", "Status", "Variables", "Issues", "Ready"],
  logHeaders: ["Time", "Template", "To", "Subject", "Draft ID"],
  formats: ["text", "first word", "date", "upper"],
  dateFormat: "MMMM d, yyyy",
  stampFormat: "yyyy-MM-dd HH:mm"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Templates")
    .addItem("Audit templates", "auditTemplates")
    .addItem("Preview for one contact", "previewTemplate")
    .addItem("Create draft for one contact", "createTemplateDraft")
    .addToUi();
}

/** Writes one audit row per template: variables used, problems found and whether it is ready. */
function auditTemplates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const vars = readVariables(table_(ss, TEMPLATE_CONFIG.variablesSheet));
  const templates = readTemplates(table_(ss, TEMPLATE_CONFIG.templatesSheet));
  const rows = [TEMPLATE_CONFIG.auditHeaders];
  let ready = 0;
  templates.forEach(t => {
    const issues = auditTemplate(t, vars, templates);
    const ok = t.status === "Active" && issues.length === 0;
    if (ok) ready++;
    rows.push([t.name, t.category, t.status, findVariables(t.subject + "\n" + t.body).join(", "), issues.join("; "), ok ? "Yes" : "No"]);
  });
  write_(ss, TEMPLATE_CONFIG.auditSheet, rows);
  console.log("Audited " + templates.length + " templates: " + ready + " ready, " + (templates.length - ready) + " not ready.");
  return ready;
}

/** Fills the template named in Template Settings for the contact named there; Gmail is not touched. */
function previewTemplate() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const job = readJob_(ss);
  const rows = [["Field", "Value"], ["Template", job.template.name], ["To", job.contact.Email], ["Subject", job.subject.text], ["Body", job.body.text], ["Defaults used", job.defaults.join(", ")], ["Issues", job.issues.join("; ")]];
  write_(ss, TEMPLATE_CONFIG.previewSheet, rows);
  console.log("Preview of " + job.template.name + " for " + job.contact.Email + (job.issues.length ? " · not ready: " + job.issues.join("; ") : " · ready") + ". No draft was created.");
}

/** Creates one draft from a ready template for one contact, unless the log already has it. */
function createTemplateDraft() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const job = readJob_(ss);
  if (job.issues.length) throw new Error("Template " + job.template.name + " is not ready: " + job.issues.join("; "));
  let log = ss.getSheetByName(TEMPLATE_CONFIG.logSheet);
  if (!log) {
    log = ss.insertSheet(TEMPLATE_CONFIG.logSheet);
    log.appendRow(TEMPLATE_CONFIG.logHeaders);
  }
  const email = String(job.contact.Email).toLowerCase();
  const earlier = log.getDataRange().getValues().slice(1).find(r => r[1] === job.template.name && String(r[2]).toLowerCase() === email);
  if (earlier) {
    console.log("Already drafted " + job.template.name + " for " + email + ": draft " + earlier[4] + ". Nothing new was created.");
    return earlier[4];
  }
  const draft = GmailApp.createDraft(job.contact.Email, job.subject.text, job.body.text);
  log.appendRow([Utilities.formatDate(new Date(), job.tz, TEMPLATE_CONFIG.stampFormat), job.template.name, job.contact.Email, job.subject.text, draft.getId()]);
  console.log("Draft " + draft.getId() + " created from " + job.template.name + " for " + job.contact.Email + ". Nothing was sent.");
  return draft.getId();
}

/** Every distinct variable name used in the text, in order of first use. */
function findVariables(text) {
  const names = [];
  String(text).replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (m, name) => {
    if (names.indexOf(name) < 0) names.push(name);
    return m;
  });
  return names;
}

/** Problems with one template, as short sentences. An empty list means none. */
function auditTemplate(t, vars, all) {
  const issues = [];
  if (!t.subject) issues.push("Subject is empty");
  if (!t.body) issues.push("Body is empty");
  const text = t.subject + "\n" + t.body;
  const opens = (text.match(/\{\{/g) || []).length, closes = (text.match(/\}\}/g) || []).length;
  if (opens !== closes) issues.push("unbalanced braces");
  findVariables(text).forEach(v => { if (!vars[v]) issues.push("unknown variable {{" + v + "}}"); });
  const same = all.filter(o => o.name.toLowerCase() === t.name.toLowerCase());
  if (same.length > 1 && same[0] !== t) issues.push("duplicate name of row " + same[0].row);
  return issues;
}

/**
 * Fills variables for one contact. A variable takes its Source Column value,
 * formatted, or its Default when the cell is empty; names of defaults used are
 * collected so the preview can show them.
 */
function renderTemplate(text, contact, vars, tz) {
  const defaults = [];
  const out = String(text).replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (m, name) => {
    const v = vars[name];
    if (!v) return m;
    if (!v.column) return v.fallback;
    const value = contact[v.column];
    if (value === "" || value === undefined || value === null) {
      if (defaults.indexOf(name) < 0) defaults.push(name);
      return v.fallback;
    }
    if (v.format === "date" && value instanceof Date) return Utilities.formatDate(value, tz, TEMPLATE_CONFIG.dateFormat);
    if (v.format === "first word") return String(value).trim().split(/\s+/)[0];
    if (v.format === "upper") return String(value).toUpperCase();
    return String(value);
  });
  return { text: out, defaults: defaults };
}

/** Variables sheet → { name: { column, fallback, format } }. Unknown formats stop the run. */
function readVariables(values) {
  const c = cols_(values[0], ["Variable", "Source Column", "Default", "Format"], TEMPLATE_CONFIG.variablesSheet);
  const vars = {};
  values.slice(1).forEach((r, i) => {
    const name = String(r[c.Variable]).trim();
    if (!name) return;
    const format = String(r[c.Format] || "text").trim().toLowerCase();
    if (TEMPLATE_CONFIG.formats.indexOf(format) < 0) throw new Error(TEMPLATE_CONFIG.variablesSheet + " row " + (i + 2) + ": unknown Format \"" + r[c.Format] + "\".");
    vars[name] = { column: String(r[c["Source Column"]]).trim(), fallback: String(r[c.Default]), format: format };
  });
  return vars;
}

function readTemplates(values) {
  const c = cols_(values[0], ["Template", "Category", "Subject", "Body", "Status"], TEMPLATE_CONFIG.templatesSheet);
  return values.slice(1).map((r, i) => ({ row: i + 2, name: String(r[c.Template]).trim(), category: String(r[c.Category]).trim(), subject: String(r[c.Subject]).trim(), body: String(r[c.Body]).trim(), status: String(r[c.Status]).trim() || "Active" })).filter(t => t.name);
}

function readJob_(ss) {
  const settings = {};
  table_(ss, TEMPLATE_CONFIG.settingsSheet).slice(1).forEach(r => { settings[String(r[0]).trim()] = String(r[1]).trim(); });
  const vars = readVariables(table_(ss, TEMPLATE_CONFIG.variablesSheet));
  const templates = readTemplates(table_(ss, TEMPLATE_CONFIG.templatesSheet));
  const template = templates.find(t => t.name.toLowerCase() === String(settings.Template || "").toLowerCase());
  if (!template) throw new Error("Template not found: " + settings.Template);
  const contacts = table_(ss, TEMPLATE_CONFIG.contactsSheet);
  const ci = contacts[0].map(String).indexOf("Email");
  const row = contacts.slice(1).find(r => String(r[ci]).toLowerCase() === String(settings["Contact Email"] || "").toLowerCase());
  if (!row) throw new Error("Contact not found: " + settings["Contact Email"]);
  const contact = {};
  contacts[0].forEach((h, i) => { contact[String(h).trim()] = row[i]; });
  const tz = ss.getSpreadsheetTimeZone();
  const subject = renderTemplate(template.subject, contact, vars, tz);
  const body = renderTemplate(template.body, contact, vars, tz);
  const issues = auditTemplate(template, vars, templates);
  if (template.status !== "Active") issues.unshift("status is " + template.status);
  const defaults = subject.defaults.concat(body.defaults.filter(d => subject.defaults.indexOf(d) < 0));
  return { template: template, contact: contact, subject: subject, body: body, issues: issues, defaults: defaults, tz: tz };
}

function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues();
}

function cols_(headers, required, sheetName) {
  const c = {};
  headers.forEach((h, i) => { c[String(h).trim()] = i; });
  required.forEach(n => { if (!(n in c)) throw new Error(sheetName + ": missing column " + n); });
  return c;
}

function write_(ss, name, rows) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
}
