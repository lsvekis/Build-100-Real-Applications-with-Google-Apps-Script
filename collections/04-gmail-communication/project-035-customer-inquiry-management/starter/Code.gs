/**
 * Project 35 — Customer Inquiry Management Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const INQUIRY_CONFIG = {
  sheet: "Inquiries",
  previewSheet: "Inquiry Preview",
  settingsSheet: "Inquiry Settings",
  rulesSheet: "Inquiry Rules",
  headers: ["Received", "Customer", "Email", "Subject", "Category", "Priority", "Order #", "Summary", "Status", "Owner", "Thread ID"],
  previewHeaders: ["Add?", "Received", "Customer", "Email", "Subject", "Category", "Priority", "Order #", "Summary", "Thread ID"],
  priorities: ["Low", "Normal", "High", "Urgent"],
  orderPattern: /\bORD-\d{5}\b/i,
  summaryMax: 80,
  dateFormat: "yyyy-mm-dd hh:mm"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Inquiries")
    .addItem("Preview new inquiries", "previewInquiries")
    .addItem("Add selected to tracker", "addSelectedInquiries")
    .addToUi();
}

/** Lists matching threads that are not tracked yet. Read-only for Gmail. */
function previewInquiries() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(table_(ss, INQUIRY_CONFIG.settingsSheet));
  const rules = readRules(table_(ss, INQUIRY_CONFIG.rulesSheet));
  const tracked = trackedIds_(ss);
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  let already = 0, skipped = 0;
  const rows = [];
  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {
    if (tracked[thread.getId()]) { already++; return; }
    const row = inquiryRow(thread, me, rules, settings.urgentWords);
    if (!row) { skipped++; return; }
    rows.push(row);
  });
  rows.sort((a, b) => a[1] - b[1]);
  let sheet = ss.getSheetByName(INQUIRY_CONFIG.previewSheet);
  if (!sheet) sheet = ss.insertSheet(INQUIRY_CONFIG.previewSheet);
  sheet.clearContents();
  const out = [INQUIRY_CONFIG.previewHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 2, rows.length, 1).setNumberFormat(INQUIRY_CONFIG.dateFormat);
  console.log("Previewed " + rows.length + " new inquiries (" + already + " already tracked" + (skipped ? ", " + skipped + " without a customer message" : "") + "). Change Add? to Yes or No, then run Add selected. Gmail was not changed.");
  return rows.length;
}

/** Adds the preview rows marked Yes to Inquiries and marks them Added. */
function addSelectedInquiries() {
  // Step 4: add the preview rows marked Yes to Inquiries, then mark them Added.
}

/** One preview row for a thread, or null when the customer never wrote in it. */
function inquiryRow(thread, me, rules, urgentWords) {
  const first = customerMessage(thread.getMessages(), me);
  if (!first) return null;
  const text = first.getSubject() + "\n" + first.getPlainBody();
  const kind = classify(text, rules, urgentWords);
  const add = kind.category === "Other" ? "Review" : "Yes";
  return [add, first.getDate(), nameOf(first.getFrom()), emailOf(first.getFrom()), thread.getFirstMessageSubject(), kind.category, kind.priority, orderNumber(text), firstSentence(first.getPlainBody(), INQUIRY_CONFIG.summaryMax), thread.getId()];
}

/** The first message in the thread that you did not send. */
function customerMessage(msgs, me) {
  // Step 2: return the first message that you did not send, or null.
  return null;
}

/** The first rule whose keyword appears decides the category; an urgent word raises the priority. */
function classify(text, rules, urgentWords) {
  // Step 3: the first matching rule decides; an urgent word raises the priority.
  return { category: "Other", priority: "Normal" };
}

/** An order number such as ORD-20417, in capitals, or "". */
function orderNumber(text) {
  // Step 3: find an order number such as ORD-20417.
  return "";
}

/** The first sentence of the text, shortened to max characters. */
function firstSentence(text, max) {
  // Step 3: the first sentence, shortened to max characters.
  return String(text);
}

function emailOf(s) {
  const m = /<([^>]+)>/.exec(String(s));
  return (m ? m[1] : String(s)).trim().toLowerCase();
}

function nameOf(s) {
  const m = /^\s*"?([^"<]+?)"?\s*</.exec(String(s));
  return m ? m[1] : emailOf(s);
}

function readSettings(values) {
  const map = {};
  values.forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const search = String(map["Search"] || "").trim();
  if (!search) throw new Error("Inquiry Settings: Search is empty. Example: label:Inquiries");
  const max = map["Max Threads"] === undefined || map["Max Threads"] === "" ? 50 : Number(map["Max Threads"]);
  if (!(max >= 1 && max <= 500)) throw new Error("Inquiry Settings: Max Threads must be between 1 and 500.");
  const urgentWords = String(map["Urgent Words"] || "").split(",").map(w => w.trim().toLowerCase()).filter(Boolean);
  return { search, maxThreads: Math.floor(max), urgentWords };
}

function readRules(values) {
  return values.map((r, i) => {
    const rule = { keyword: String(r[0]).trim().toLowerCase(), category: String(r[1]).trim(), priority: String(r[2]).trim() || "Normal" };
    if (!rule.keyword || !rule.category) throw new Error(INQUIRY_CONFIG.rulesSheet + " row " + (i + 2) + ": Keyword and Category are required.");
    if (INQUIRY_CONFIG.priorities.indexOf(rule.priority) < 0) throw new Error(INQUIRY_CONFIG.rulesSheet + " row " + (i + 2) + ": Priority must be " + INQUIRY_CONFIG.priorities.join(", ") + ".");
    return rule;
  });
}

/** Thread IDs that are already in Inquiries. */
function trackedIds_(ss) {
  const sheet = ss.getSheetByName(INQUIRY_CONFIG.sheet);
  if (!sheet) throw new Error("Missing sheet: " + INQUIRY_CONFIG.sheet);
  const values = sheet.getDataRange().getValues();
  if (values[0].join("|") !== INQUIRY_CONFIG.headers.join("|")) throw new Error(INQUIRY_CONFIG.sheet + " headers must be: " + INQUIRY_CONFIG.headers.join(", "));
  const ids = {};
  values.slice(1).forEach(r => { if (r[10]) ids[String(r[10])] = true; });
  return ids;
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
