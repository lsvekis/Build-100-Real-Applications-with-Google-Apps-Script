/**
 * Project 42 — Form Response Processing Application
 * Checks the answers of a Google Form (in its linked "Form Responses 1" sheet)
 * against rules, and writes one structured result per response with a reference
 * number. Each response is processed once: its key (timestamp and email) is kept
 * in Processing Results. handleFormSubmit(e) does the same for one new response
 * when the optional form-submit trigger in Triggers.gs is installed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(sheet_(ss, RESP_CONFIG.rulesSheet).getDataRange().getValues());
  const values = sheet_(ss, RESP_CONFIG.responsesSheet).getDataRange().getValues();
  const head = values[0].map(h => String(h).trim());
  RESP_CONFIG.columns.forEach(c => { if (head.indexOf(c) < 0) throw new Error(RESP_CONFIG.responsesSheet + ": missing column " + c + "."); });
  const out = resultsSheet_(ss);
  const results = out.getDataRange().getValues();
  const done = new Set(results.slice(1).map(r => String(r[0])));
  let next = nextReferenceNumber(results.slice(1).map(r => r[10]));
  const rows = [];
  let skipped = 0;
  values.slice(1).forEach(r => {
    const rec = fromRow(head, r);
    if (!rec) return;
    const key = responseKey(rec);
    if (done.has(key)) { skipped++; return; }
    done.add(key);
    rows.push(resultRow(rec, validateResponse(rec, rules), RESP_CONFIG.referencePrefix + String(next++).padStart(4, "0"), rules));
  });
  if (rows.length) out.getRange(out.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  const ok = rows.filter(r => r[8] === "Accepted").length;
  console.log("Processed " + rows.length + " new response(s): " + ok + " accepted, " + (rows.length - ok) + " need review. " + skipped + " already processed.");
  return rows.length;
}

/** Form-submit trigger target: e.namedValues holds one response as lists of text. */
function handleFormSubmit(e) {
  if (!e || !e.namedValues) throw new Error("handleFormSubmit runs from the form-submit trigger, which passes an event object. To try it by hand, run testFormSubmit().");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(sheet_(ss, RESP_CONFIG.rulesSheet).getDataRange().getValues());
  const head = RESP_CONFIG.columns;
  const rec = fromRow(head, head.map(c => (e.namedValues[c] || [""])[0]));
  if (!rec) throw new Error("The response has no timestamp.");
  const out = resultsSheet_(ss);
  const results = out.getDataRange().getValues();
  const key = responseKey(rec);
  if (results.slice(1).some(r => String(r[0]) === key)) { console.log("Already processed: " + key); return null; }
  const row = resultRow(rec, validateResponse(rec, rules), RESP_CONFIG.referencePrefix + String(nextReferenceNumber(results.slice(1).map(r => r[10]))).padStart(4, "0"), rules);
  out.appendRow(row);
  console.log(row[10] + " " + row[2] + ": " + row[8] + (row[9] ? " (" + row[9] + ")" : ""));
  return row[10];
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
  const get = name => r[head.indexOf(name)];
  const received = parseFormDate(get("Timestamp"));
  if (!received) return null;
  return {
    received,
    email: String(get("Email Address")).trim().toLowerCase(),
    name: String(get("Full Name")).trim().replace(/\s+/g, " "),
    team: String(get("Team")).trim(),
    request: String(get("Request Type")).trim(),
    quantity: String(get("Quantity")).trim(),
    neededBy: parseFormDate(get("Needed By")),
  };
}

/** Every rule the response breaks, in a fixed order. An empty list means accepted. */
function validateResponse(rec, rules) {
  const problems = [];
  if (!rec.name) problems.push("Name is missing");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.email)) problems.push("Email is not valid");
  else if (rules.domain && !rec.email.endsWith("@" + rules.domain)) problems.push("Email must end with @" + rules.domain);
  if (!canonicalType(rec.request, rules.types)) problems.push("Unknown request type \"" + rec.request + "\"");
  const q = Number(rec.quantity);
  if (!/^\d+$/.test(rec.quantity) || q < 1 || q > rules.maxQuantity) problems.push("Quantity must be a whole number from 1 to " + rules.maxQuantity);
  if (!rec.neededBy) problems.push("Needed By must be a date");
  else if (daysBetween(rec.received, rec.neededBy) < rules.leadDays) problems.push("Needed By is less than " + rules.leadDays + " days after the request");
  return problems;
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
