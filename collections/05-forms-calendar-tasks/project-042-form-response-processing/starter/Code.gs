/**
 * Project 42 — Form Response Processing Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const RESP_CONFIG = {
  responsesSheet: "Form Responses 1",
  rulesSheet: "Processing Rules",
  resultsSheet: "Processing Results",
  columns: ["Timestamp", "Email Address", "Full Name", "Team", "Request Type", "Quantity", "Needed By"],
  resultHeaders: ["Response Key", "Received", "Name", "Email", "Team", "Request", "Quantity", "Needed By", "Result", "Problems", "Reference"],
  referencePrefix: "REQ-",
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Requests")
    .addItem("Process new responses", "processNewResponses")
    .addToUi();
}

/** Processes every response that has no result yet. Safe to run again. */
function processNewResponses() {
  // Step 4: skip responses whose key is already in Processing Results, then write one result row per new response.
  console.log("processNewResponses is not written yet.");
}

/** Form-submit trigger target: e.namedValues holds one response as lists of text. */
function handleFormSubmit(e) {
  // Step 5: build the record from e.namedValues and append one result row, unless its key is already there.
}

/** Builds the kind of event object a form submission sends, and processes it. For practice only. */
function testFormSubmit() {
  const when = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "M/d/yyyy HH:mm:ss");
  return handleFormSubmit({ namedValues: {
    "Timestamp": [when], "Email Address": ["omar.haddad@example.com"], "Full Name": ["Omar Haddad"], "Team": ["Sales"],
    "Request Type": ["monitor"], "Quantity": ["1"], "Needed By": ["3/25/2026"],
  } });
}

/** Rules sheet → { types, maxQuantity, leadDays, domain }. */
function readRules(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = r[1]; });
  const types = String(map["Request Types"] || "").split(";").map(s => s.trim()).filter(Boolean);
  const maxQuantity = Number(map["Max Quantity"]), leadDays = Number(map["Lead Days"]);
  if (!types.length) throw new Error(RESP_CONFIG.rulesSheet + ": Request Types is empty.");
  if (!(maxQuantity >= 1)) throw new Error(RESP_CONFIG.rulesSheet + ": Max Quantity must be a number of 1 or more.");
  if (!(leadDays >= 0)) throw new Error(RESP_CONFIG.rulesSheet + ": Lead Days must be 0 or more.");
  return { types, maxQuantity, leadDays, domain: String(map["Email Domain"] || "").trim().toLowerCase().replace(/^@/, "") };
}

/** One response as an object, or null for a row without a timestamp. */
function fromRow(head, r) {
  // Step 2: read one response by column name; return null when the row has no timestamp.
  return null;
}

/** Every rule the response breaks, in a fixed order. An empty list means accepted. */
function validateResponse(rec, rules) {
  // Step 3: list every rule the response breaks (name, email, domain, type, quantity, Needed By).
  return [];
}

/** "laptop" → "Laptop" when Laptop is an allowed type; otherwise "". */
function canonicalType(text, types) {
  return types.find(t => t.toLowerCase() === String(text).trim().toLowerCase()) || "";
}

/** The same response always gives the same key: its timestamp to the second and the email. */
function responseKey(rec) {
  return Utilities.formatDate(rec.received, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss") + "|" + rec.email;
}

/** Highest number in the existing references, plus one. */
function nextReferenceNumber(refs) {
  return refs.reduce((max, ref) => { const m = /(\d+)$/.exec(String(ref)); return m ? Math.max(max, Number(m[1])) : max; }, 0) + 1;
}

/** One row of Processing Results. The request type is written the way the rules spell it. */
function resultRow(rec, problems, reference, rules) {
  return [responseKey(rec), rec.received, rec.name, rec.email, rec.team, canonicalType(rec.request, rules.types) || rec.request,
    /^\d+$/.test(rec.quantity) ? Number(rec.quantity) : rec.quantity, rec.neededBy || "", problems.length ? "Needs review" : "Accepted", problems.join("; "), reference];
}

/** Dates arrive as Date cells from the sheet, or as text such as 3/20/2026 10:15:00 or 2026-03-20 from a form event. */
function parseFormDate(v) {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = String(v).trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (m) return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
  return null;
}

/** Calendar days from a to b in the script's time zone (time of day ignored). */
function daysBetween(a, b) {
  const tz = Session.getScriptTimeZone();
  const day = d => { const p = Utilities.formatDate(d, tz, "yyyy-MM-dd").split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  return Math.round((day(b) - day(a)) / 86400000);
}

function resultsSheet_(ss) {
  let sh = ss.getSheetByName(RESP_CONFIG.resultsSheet);
  if (!sh) sh = ss.insertSheet(RESP_CONFIG.resultsSheet);
  if (sh.getLastRow() === 0) sh.appendRow(RESP_CONFIG.resultHeaders);
  return sh;
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupRequests() or link your form to this spreadsheet.");
  return sh;
}
