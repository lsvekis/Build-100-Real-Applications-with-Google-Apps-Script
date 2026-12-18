/**
 * Project 36 — Email Attachment Processing Workflow
 * Saves email attachments into Drive folders in two steps:
 *   planAttachments()           lists every attachment in matching emails with
 *                               a target folder from the rules, or the reason
 *                               it is skipped. Nothing is saved.
 *   saveApprovedAttachments()   saves the rows marked Yes into their folders
 *                               and records them in Attachment Log.
 * Gmail is only read. Nothing is sent, deleted, moved or shared.
 */
const ATTACH_CONFIG = {
  planSheet: "Attachment Plan",
  logSheet: "Attachment Log",
  settingsSheet: "Attachment Settings",
  rulesSheet: "Attachment Rules",
  planHeaders: ["Approve?", "Received", "From", "File", "Size KB", "Folder", "Folder ID", "Save As", "Status", "Message ID", "Part", "Hash"],
  logHeaders: ["Saved At", "File", "Folder", "File ID", "Message ID", "Hash"],
  dateFormat: "yyyy-MM-dd"
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Attachments")
    .addItem("Plan attachments", "planAttachments")
    .addItem("Save approved to Drive", "saveApprovedAttachments")
    .addToUi();
}

/** Lists attachments with a proposed folder or a reason to skip. Changes nothing in Gmail or Drive. */
function planAttachments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const settings = readSettings(table_(ss, ATTACH_CONFIG.settingsSheet));
  const rules = resolveFolders_(readRules(table_(ss, ATTACH_CONFIG.rulesSheet)));
  const saved = savedHashes_(ss);
  const keep = earlierApprovals_(ss);
  const items = [];
  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {
    thread.getMessages().forEach(msg => {
      msg.getAttachments({ includeInlineImages: false }).forEach((att, i) => items.push({ msg, att, part: i + 1 }));
    });
  });
  items.sort((a, b) => a.msg.getDate() - b.msg.getDate() || a.part - b.part);
  const seen = {};
  const rows = items.map(it => {
    const name = it.att.getName();
    const hash = it.att.getHash();
    const kb = Math.round(it.att.getSize() / 1024);
    const ext = extensionOf(name);
    const rule = matchRule(name, ext, rules);
    let status = "Proposed";
    if (settings.allowed.indexOf(ext) < 0) status = "Skipped: ." + (ext || "(none)") + " is not an allowed type";
    else if (it.att.getSize() > settings.maxBytes) status = "Skipped: larger than " + settings.maxMb + " MB";
    else if (saved[hash]) status = "Skipped: already saved on " + saved[hash];
    else if (seen[hash]) status = "Skipped: same file as " + seen[hash] + " above";
    else if (!rule) status = "Skipped: no matching rule";
    if (!seen[hash]) seen[hash] = name;
    const key = it.msg.getId() + "#" + it.part;
    const approve = status === "Proposed" ? (keep[key] || "") : "";
    return [approve, it.msg.getDate(), emailOf(it.msg.getFrom()), name, kb, rule ? rule.folderName : "", rule ? rule.folderId : "", rule ? saveAsName(it.msg.getDate(), name, tz) : "", status, it.msg.getId(), it.part, hash];
  });
  writePlan_(ss, rows);
  const proposed = rows.filter(r => r[8] === "Proposed").length;
  console.log("Proposed " + proposed + " attachment(s) to save; " + (rows.length - proposed) + " skipped. Set Approve? to Yes, then run Save approved. Nothing was saved yet.");
  return proposed;
}

/** Saves the Proposed rows marked Yes into their folders and logs each file. */
function saveApprovedAttachments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const plan = ss.getSheetByName(ATTACH_CONFIG.planSheet);
  if (!plan) throw new Error("Run Plan attachments first.");
  const values = plan.getDataRange().getValues();
  const log = ss.getSheetByName(ATTACH_CONFIG.logSheet);
  const saved = savedHashes_(ss);
  let done = 0, waiting = 0, skipped = 0;
  const statuses = values.slice(1).map(r => {
    if (r[8] !== "Proposed") return [r[8]];
    if (String(r[0]).trim().toLowerCase() !== "yes") { waiting++; return [r[8]]; }
    const result = saveOne_(r, saved);
    if (result.file) {
      log.appendRow([new Date(), r[7], r[5], result.file.getId(), r[9], r[11]]);
      saved[r[11]] = "now";
      done++;
      return ["Saved"];
    }
    skipped++;
    return [result.status];
  });
  if (statuses.length) plan.getRange(2, 9, statuses.length, 1).setValues(statuses);
  console.log("Saved " + done + " attachment(s) to Drive; " + waiting + " waiting for approval; " + skipped + " skipped. Nothing was deleted and Gmail was not changed.");
  return done;
}

/** Checks one approved row again and saves it, or says why not. */
function saveOne_(r, saved) {
  if (saved[r[11]]) return { status: "Skipped: already saved" };
  let msg = null;
  try { msg = GmailApp.getMessageById(String(r[9])); } catch (e) { msg = null; }
  if (!msg) return { status: "Skipped: message not found" };
  const att = msg.getAttachments({ includeInlineImages: false })[Number(r[10]) - 1];
  if (!att || att.getHash() !== r[11]) return { status: "Skipped: attachment changed, plan again" };
  let folder;
  try { folder = DriveApp.getFolderById(String(r[6])); } catch (e) { return { status: "Skipped: folder not found" }; }
  if (folder.getFilesByName(String(r[7])).hasNext()) return { status: "Skipped: name exists in folder" };
  const file = folder.createFile(att.copyBlob()).setName(String(r[7]));
  return { file };
}

/** The lower-case extension after the last dot, or "". */
function extensionOf(name) {
  const s = String(name);
  const i = s.lastIndexOf(".");
  return i > 0 ? s.slice(i + 1).toLowerCase() : "";
}

/** The first rule whose extensions include ext and whose Name Contains text is in the name. */
function matchRule(name, ext, rules) {
  const n = String(name).toLowerCase();
  return rules.find(r => r.extensions.indexOf(ext) >= 0 && (!r.contains || n.indexOf(r.contains) >= 0)) || null;
}

/** "2026-03-12 Invoice-INV-3301.pdf": the received day first, so files sort by date. */
function saveAsName(date, name, tz) {
  return Utilities.formatDate(date, tz, ATTACH_CONFIG.dateFormat) + " " + String(name).trim();
}

function emailOf(s) {
  const m = /<([^>]+)>/.exec(String(s));
  return (m ? m[1] : String(s)).trim().toLowerCase();
}

function readSettings(values) {
  const map = {};
  values.forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const search = String(map["Search"] || "").trim();
  if (!search) throw new Error("Attachment Settings: Search is empty. Example: has:attachment label:Finance");
  const maxMb = Number(map["Max Size MB"]);
  if (!(maxMb > 0)) throw new Error("Attachment Settings: Max Size MB must be a number above 0.");
  const allowed = String(map["Allowed Types"] || "").split(",").map(s => s.trim().toLowerCase().replace(/^\./, "")).filter(Boolean);
  if (!allowed.length) throw new Error("Attachment Settings: Allowed Types is empty. Example: pdf, png, jpg");
  return { search, maxMb, maxBytes: maxMb * 1024 * 1024, allowed, maxThreads: 100 };
}

function readRules(values) {
  return values.map((r, i) => {
    const rule = { extensions: String(r[0]).split(",").map(s => s.trim().toLowerCase().replace(/^\./, "")).filter(Boolean), contains: String(r[1]).trim().toLowerCase(), folderId: String(r[2]).trim(), row: i + 2 };
    if (!rule.extensions.length || !rule.folderId) throw new Error(ATTACH_CONFIG.rulesSheet + " row " + rule.row + ": Types and Folder ID are required.");
    return rule;
  });
}

/** Opens each rule's folder once, so a wrong ID stops the plan with a clear message. */
function resolveFolders_(rules) {
  return rules.map(rule => {
    try {
      rule.folderName = DriveApp.getFolderById(rule.folderId).getName();
    } catch (e) {
      throw new Error(ATTACH_CONFIG.rulesSheet + " row " + rule.row + ": folder " + rule.folderId + " was not found or you cannot open it.");
    }
    return rule;
  });
}

/** Hashes in Attachment Log, with the day each was saved. */
function savedHashes_(ss) {
  const sheet = ss.getSheetByName(ATTACH_CONFIG.logSheet);
  if (!sheet) throw new Error("Missing sheet: " + ATTACH_CONFIG.logSheet);
  const tz = ss.getSpreadsheetTimeZone();
  const out = {};
  sheet.getDataRange().getValues().slice(1).forEach(r => {
    if (r[5]) out[String(r[5])] = r[0] instanceof Date ? Utilities.formatDate(r[0], tz, ATTACH_CONFIG.dateFormat) : String(r[0]);
  });
  return out;
}

/** Approve? values from the previous plan, by message ID and part. */
function earlierApprovals_(ss) {
  const sheet = ss.getSheetByName(ATTACH_CONFIG.planSheet);
  const out = {};
  if (!sheet || sheet.getLastRow() < 2) return out;
  sheet.getDataRange().getValues().slice(1).forEach(r => { if (r[0] !== "") out[r[9] + "#" + r[10]] = r[0]; });
  return out;
}

function writePlan_(ss, rows) {
  let sheet = ss.getSheetByName(ATTACH_CONFIG.planSheet);
  if (!sheet) sheet = ss.insertSheet(ATTACH_CONFIG.planSheet);
  sheet.clearContents();
  const out = [ATTACH_CONFIG.planHeaders].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  if (rows.length) sheet.getRange(2, 2, rows.length, 1).setNumberFormat("yyyy-mm-dd hh:mm");
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
