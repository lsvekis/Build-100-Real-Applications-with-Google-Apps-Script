/**
 * Project 40 — Complete Communication Workflow System
 * A small, safe mail-merge workflow built from the Collection 4 pieces:
 *   Templates must be approved, campaigns must be approved, contacts can opt
 *   out, every message is a Gmail draft, the Outbox tracks what happened to
 *   each draft, and every action is written to the Audit Log.
 *   previewCampaigns()        shows who would get what. Creates nothing.
 *   prepareCampaignDrafts()   creates drafts for approved campaigns.
 *   trackOutbox()             reads Gmail to see which drafts were sent or
 *                             answered. Changes nothing in Gmail.
 * Nothing is ever sent by the script.
 */
const FLOW = {
  contacts: "Contacts",
  templates: "Templates",
  campaigns: "Campaigns",
  outbox: "Outbox",
  preview: "Campaign Preview",
  audit: "Audit Log",
  settings: "Workflow Settings",
  contactHeaders: ["Email", "First Name", "Last Name", "Company", "Segment", "Opted Out"],
  outboxHeaders: ["Campaign", "Email", "Name", "Subject", "Draft ID", "Status", "Prepared At", "Last Checked"]
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Communication")
    .addItem("Preview campaigns", "previewCampaigns")
    .addItem("Prepare approved drafts", "prepareCampaignDrafts")
    .addItem("Track outbox", "trackOutbox")
    .addToUi();
}

/** Writes Campaign Preview for every approved campaign. Creates nothing in Gmail. */
function previewCampaigns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const w = loadWorkflow_(ss);
  const rows = [["Campaign", "Email", "Name", "Subject", "Check"]];
  const notes = [];
  w.campaigns.filter(c => c.status === "Approved").forEach(c => {
    const problem = campaignProblem(c, w.templates, w.fields);
    if (problem) { rows.push([c.id, "", "", "", "Blocked: " + problem]); notes.push(c.id + ": " + problem); return; }
    const list = recipientsFor(c, w.templates[c.template], w.contacts, w.outboxKeys);
    list.forEach(x => rows.push([c.id, x.contact.Email, fullName(x.contact), x.subject, x.check]));
    const ready = list.filter(x => x.check === "Ready").length;
    notes.push(c.id + ": " + ready + " ready, " + (list.length - ready) + " skipped");
  });
  let sheet = ss.getSheetByName(FLOW.preview);
  if (!sheet) sheet = ss.insertSheet(FLOW.preview);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 5).setValues(rows);
  audit_(ss, "Preview", "", notes.join(" · ") || "no approved campaigns");
  console.log((notes.join(" · ") || "No approved campaigns") + ". Nothing was created.");
  return rows.length - 1;
}

/** Creates drafts for the Ready recipients of approved campaigns and records them. */
function prepareCampaignDrafts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const w = loadWorkflow_(ss);
  const outbox = ss.getSheetByName(FLOW.outbox);
  const campaignSheet = ss.getSheetByName(FLOW.campaigns);
  let made = 0, stopped = false;
  const notes = [];
  w.campaigns.filter(c => c.status === "Approved").forEach(c => {
    const problem = campaignProblem(c, w.templates, w.fields);
    if (problem) {
      notes.push(c.id + " blocked (" + problem + ")");
      audit_(ss, "Blocked", c.id, problem);
      return;
    }
    const t = w.templates[c.template];
    const ready = recipientsFor(c, t, w.contacts, w.outboxKeys).filter(x => x.check === "Ready");
    let count = 0;
    ready.forEach(x => {
      if (made >= w.maxDrafts) { stopped = true; return; }
      const draft = GmailApp.createDraft(x.contact.Email, x.subject, render(t.body, x.contact));
      outbox.appendRow([c.id, x.contact.Email, fullName(x.contact), x.subject, draft.getId(), "Prepared", new Date(), ""]);
      w.outboxKeys[c.id + "|" + x.contact.Email] = true;
      made++;
      count++;
    });
    if (count === ready.length) campaignSheet.getRange(c.row, 4).setValue("Prepared");
    notes.push(c.id + " " + count);
    audit_(ss, "Prepared drafts", c.id, count + " draft(s) for " + c.segment);
  });
  console.log("Prepared " + made + " draft(s): " + (notes.join(" · ") || "no approved campaigns") + (stopped ? " · stopped at Max Drafts Per Run (" + w.maxDrafts + "); run again for the rest" : "") + ". Nothing was sent.");
  return made;
}

/** Updates Outbox statuses from Gmail: Prepared, Sent, Replied or Draft missing. */
function trackOutbox() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(FLOW.outbox);
  if (!sheet) throw new Error("Missing sheet: " + FLOW.outbox);
  const values = sheet.getDataRange().getValues();
  checkHeaders_(values[0], FLOW.outboxHeaders, FLOW.outbox);
  const drafts = {};
  GmailApp.getDrafts().forEach(d => { drafts[d.getId()] = true; });
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  const counts = {};
  const now = new Date();
  const out = values.slice(1).map(r => {
    const status = r[5] === "Replied" ? "Replied" : outboxStatus(r, drafts, me);
    counts[status] = (counts[status] || 0) + 1;
    return [status, now];
  });
  if (out.length) sheet.getRange(2, 6, out.length, 1).setValues(out.map(x => [x[0]]));
  if (out.length) sheet.getRange(2, 8, out.length, 1).setValues(out.map(x => [x[1]]));
  const order = ["Replied", "Sent", "Prepared", "Draft missing"];
  const text = order.filter(s => counts[s]).map(s => counts[s] + " " + s.toLowerCase()).join(", ");
  audit_(ss, "Tracked", "", text || "empty outbox");
  console.log("Tracked " + out.length + " message(s): " + (text || "none") + ". Gmail was not changed.");
  return counts;
}

/** One Outbox row's status: a reply, a sent message, a waiting draft, or a missing draft. */
function outboxStatus(r, drafts, me) {
  const email = String(r[1]).toLowerCase();
  const threads = GmailApp.search("in:sent to:" + email + " subject:\"" + String(r[3]).replace(/"/g, "") + "\"", 0, 20);
  const thread = threads.find(t => t.getFirstMessageSubject() === r[3]);
  if (thread) {
    const replied = thread.getMessages().some(m => emailOf(m.getFrom()) === email);
    return replied ? "Replied" : "Sent";
  }
  return drafts[String(r[4])] ? "Prepared" : "Draft missing";
}

/** Why a campaign cannot be prepared, or "" when it can. */
function campaignProblem(c, templates, fields) {
  const t = templates[c.template];
  if (!t) return "template " + c.template + " does not exist";
  if (!t.approved) return "template " + c.template + " is not approved";
  if (!c.approvedBy) return "Approved By is empty";
  const unknown = placeholders(t.subject + t.body).filter(p => fields.indexOf(p) < 0);
  if (unknown.length) return "template " + c.template + " uses unknown {{" + unknown.join("}}, {{") + "}}";
  return "";
}

/** Every contact in the campaign's segment with a check: Ready or the reason it is skipped. */
function recipientsFor(c, t, contacts, outboxKeys) {
  const used = placeholders(t.subject + t.body);
  const seen = {};
  return contacts.filter(x => x.Segment === c.segment).map(x => {
    let check = "Ready";
    const missing = used.filter(p => String(x[p] === undefined ? "" : x[p]).trim() === "");
    if (String(x["Opted Out"]).trim().toLowerCase() === "yes") check = "Skipped: opted out";
    else if (!/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(x.Email)) check = "Skipped: invalid email";
    else if (outboxKeys[c.id + "|" + x.Email]) check = "Skipped: already prepared";
    else if (seen[x.Email]) check = "Skipped: duplicate contact";
    else if (missing.length) check = "Skipped: missing " + missing.join(", ");
    seen[x.Email] = true;
    return { contact: x, subject: check === "Ready" ? render(t.subject, x) : "", check };
  });
}

/** The {{Names}} used in a text, each once. */
function placeholders(text) {
  const out = [];
  String(text).replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (out.indexOf(k.trim()) < 0) out.push(k.trim()); return m; });
  return out;
}

/** Fills {{Column}} placeholders from a contact. */
function render(text, contact) {
  return String(text).replace(/\{\{([^}]+)\}\}/g, (m, k) => String(contact[k.trim()]).trim());
}

function fullName(x) {
  return (String(x["First Name"]).trim() + " " + String(x["Last Name"]).trim()).trim();
}

function emailOf(s) {
  const m = /<([^>]+)>/.exec(String(s));
  return (m ? m[1] : String(s)).trim().toLowerCase();
}

/** Appends one row to the Audit Log: when, who, what, which campaign, details. */
function audit_(ss, action, campaign, details) {
  ss.getSheetByName(FLOW.audit).appendRow([new Date(), Session.getEffectiveUser().getEmail(), action, campaign, details]);
}

/** Reads and checks every sheet the workflow needs. */
function loadWorkflow_(ss) {
  ["contacts", "templates", "campaigns", "outbox", "audit", "settings"].forEach(k => { if (!ss.getSheetByName(FLOW[k])) throw new Error("Missing sheet: " + FLOW[k]); });
  const cv = ss.getSheetByName(FLOW.contacts).getDataRange().getValues();
  checkHeaders_(cv[0].slice(0, FLOW.contactHeaders.length), FLOW.contactHeaders, FLOW.contacts);
  const fields = cv[0].map(h => String(h).trim());
  const contacts = cv.slice(1).filter(r => r.some(v => v !== "")).map(r => {
    const x = {};
    fields.forEach((h, i) => { x[h] = String(r[i]).trim(); });
    x.Email = x.Email.toLowerCase();
    return x;
  });
  const templates = {};
  table_(ss, FLOW.templates).forEach(r => { templates[String(r[0]).trim()] = { subject: String(r[1]), body: String(r[2]), approved: String(r[3]).trim().toLowerCase() === "yes" }; });
  const campaigns = ss.getSheetByName(FLOW.campaigns).getDataRange().getValues().slice(1).map((r, i) => ({ id: String(r[0]).trim(), template: String(r[1]).trim(), segment: String(r[2]).trim(), status: String(r[3]).trim(), approvedBy: String(r[4]).trim(), row: i + 2 })).filter(c => c.id);
  const ov = ss.getSheetByName(FLOW.outbox).getDataRange().getValues();
  checkHeaders_(ov[0], FLOW.outboxHeaders, FLOW.outbox);
  const outboxKeys = {};
  ov.slice(1).forEach(r => { outboxKeys[String(r[0]).trim() + "|" + String(r[1]).trim().toLowerCase()] = true; });
  const map = {};
  table_(ss, FLOW.settings).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const maxDrafts = map["Max Drafts Per Run"] === undefined || map["Max Drafts Per Run"] === "" ? 20 : Number(map["Max Drafts Per Run"]);
  if (!(maxDrafts >= 1 && maxDrafts <= 100)) throw new Error("Workflow Settings: Max Drafts Per Run must be between 1 and 100.");
  return { contacts, templates, campaigns, outboxKeys, fields, maxDrafts };
}

function checkHeaders_(got, want, name) {
  if (got.map(h => String(h).trim()).join("|") !== want.join("|")) throw new Error(name + " headers must start with: " + want.join(", "));
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  return ss.getSheetByName(name).getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
