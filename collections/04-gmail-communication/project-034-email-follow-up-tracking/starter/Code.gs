/**
 * Project 34 — Email Follow-Up Tracking System (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const FOLLOW_CONFIG = {
  sheet: "Follow-Ups",
  settingsSheet: "Follow-Up Settings",
  headers: ["Contact", "Email", "Topic", "Thread ID", "Last Contact", "Last From", "Follow-Up Days", "Due", "Status", "Follow-Up Draft"],
  stampFormat: "yyyy-mm-dd hh:mm",
  dueFormat: "yyyy-mm-dd"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Follow-Ups")
    .addItem("Sync with Gmail", "syncFollowUps")
    .addItem("Create drafts for overdue", "createFollowUpDrafts")
    .addToUi();
}

/** Adds new labelled threads, then updates Last Contact, Last From, Due and Status for every row. */
function syncFollowUps() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(table_(ss, FOLLOW_CONFIG.settingsSheet));
  const sheet = ss.getSheetByName(FOLLOW_CONFIG.sheet);
  if (!sheet) throw new Error("Missing sheet: " + FOLLOW_CONFIG.sheet);
  const values = sheet.getDataRange().getValues();
  checkHeaders_(values[0]);
  const rows = values.slice(1).filter(r => r.some(v => v !== ""));
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  const tz = ss.getSpreadsheetTimeZone();
  const today = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
  const known = {};
  rows.forEach(r => { known[r[3]] = true; });
  let added = 0;
  GmailApp.search("label:\"" + settings.label + "\"").forEach(thread => {
    if (known[thread.getId()]) return;
    rows.push(newRow(thread, me, settings.defaultDays));
    added++;
  });
  rows.forEach(r => {
    const thread = r[3] ? GmailApp.getThreadById(String(r[3])) : null;
    if (!thread) {
      r[8] = "Thread not found";
      return;
    }
    const last = lastContact(thread, me);
    r[4] = last.date;
    r[5] = last.fromMe ? "Me" : "Contact";
    r[7] = dueDate(last.date, Number(r[6]) || settings.defaultDays, tz);
    r[8] = followUpStatus(r[8], last.fromMe, Utilities.formatDate(r[7], tz, "yyyy-MM-dd"), today);
  });
  if (rows.length) {
    sheet.getRange(2, 1, rows.length, FOLLOW_CONFIG.headers.length).setValues(rows);
    sheet.getRange(2, 5, rows.length, 1).setNumberFormat(FOLLOW_CONFIG.stampFormat);
    sheet.getRange(2, 8, rows.length, 1).setNumberFormat(FOLLOW_CONFIG.dueFormat);
  }
  const counts = {};
  rows.forEach(r => { counts[r[8]] = (counts[r[8]] || 0) + 1; });
  const order = ["Overdue", "Due today", "Waiting", "Replied", "Done", "Thread not found"];
  console.log("Tracked " + rows.length + " follow-ups: " + order.filter(s => counts[s]).map(s => counts[s] + " " + s.toLowerCase()).join(", ") + " · " + added + " new thread(s) added. Gmail was not changed.");
  return counts;
}

/** Creates one follow-up draft for each Overdue row that has none yet. */
function createFollowUpDrafts() {
  // Step 4: create one follow-up draft for each Overdue row without one.
}

/** The newest message in the thread and whether you sent it. */
function lastContact(thread, me) {
  // Step 2: return the newest message's date and whether you sent it.
  return { date: new Date(), fromMe: true };
}

/** The day the follow-up is due: the last contact's calendar day plus the days, at midnight. */
function dueDate(lastDate, days, tz) {
  // Step 3: the last contact's calendar day plus the days, at midnight.
  return new Date(lastDate);
}

/** Done stays Done; a reply from the contact wins; otherwise the due day decides. */
function followUpStatus(current, fromMe, due, today) {
  // Step 3: Done, Replied, Overdue, Due today or Waiting.
  return current;
}

/** A row for a labelled thread that is not in the sheet yet. */
function newRow(thread, me, days) {
  const msgs = thread.getMessages();
  const mine = msgs.find(m => emailOf(m.getFrom()) === me) || msgs[0];
  const to = emailOf(mine.getFrom()) === me ? firstRecipient(mine.getTo()) : mine.getFrom();
  return [nameOf(to), emailOf(to), thread.getFirstMessageSubject(), thread.getId(), "", "", days, "", "", ""];
}

function followUpText(template, r) {
  return String(template).replace(/\{\{First Name\}\}/g, String(r[0]).trim().split(/\s+/)[0]).replace(/\{\{Topic\}\}/g, String(r[2]));
}

/** The first address in a To list; commas inside "quoted names" do not split. */
function firstRecipient(list) {
  return /^\s*(?:"[^"]*"\s*)?[^,]*/.exec(String(list))[0].trim();
}

function emailOf(s) {
  const m = /<([^>]+)>/.exec(String(s));
  return (m ? m[1] : String(s)).trim().toLowerCase();
}

function nameOf(s) {
  const m = /^\s*"?([^"<]+?)"?\s*</.exec(String(s));
  return m ? m[1] : emailOf(s).split("@")[0];
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (r[0] !== "") map[String(r[0]).trim()] = r[1]; });
  const label = String(map.Label || "").trim();
  if (!label) throw new Error(FOLLOW_CONFIG.settingsSheet + ": Label is empty.");
  const days = Number(map["Default Days"]);
  if (!(days >= 1)) throw new Error(FOLLOW_CONFIG.settingsSheet + ": Default Days must be a number of days, 1 or more.");
  return { label: label, defaultDays: Math.floor(days), message: String(map.Message || "Hi {{First Name}},\n\nJust following up on {{Topic}}.") };
}

function checkHeaders_(headers) {
  FOLLOW_CONFIG.headers.forEach((h, i) => {
    if (String(headers[i]).trim() !== h) throw new Error(FOLLOW_CONFIG.sheet + ": column " + (i + 1) + " must be " + h + ".");
  });
}

function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues();
}
