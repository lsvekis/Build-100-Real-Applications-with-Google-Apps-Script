/**
 * Project 58 — Searchable Document Resource Portal (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const RP = {
  title: "Resource portal",
  sheet: "Resources",
  managersSheet: "Managers",
  dateFormat: "d MMM yyyy",
  allowedLinks: ["https://docs.google.com/", "https://drive.google.com/"],
  weights: { title: 3, topic: 2, summary: 1 },
};
// Columns of Resources (0-based).
const RC = { id: 0, title: 1, type: 2, audience: 3, topic: 4, url: 5, status: 6, updated: 7, summary: 8 };

/** Runs when someone opens the web app. ?q=… and ?type=… start with a search. */
function doGet(e) {
  const p = (e && e.parameter) || {};
  const template = HtmlService.createTemplateFromFile("Portal");
  template.title = RP.title;
  template.q = String(p.q || "").trim();
  template.type = String(p.type || "").trim();
  return template.evaluate()
    .setTitle(RP.title)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("PortalJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the page: the resources this person may see that match the search, best matches first. */
function searchResources(query, type) {
  const email = Session.getActiveUser().getEmail();
  const role = roleFor(email, managers_());
  const tz = Session.getScriptTimeZone();
  const visible = rows_().filter(r => isVisible(r, role));
  const words = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const wanted = String(type || "").trim().toLowerCase();
  const items = visible
    .filter(r => !wanted || String(r[RC.type]).trim().toLowerCase() === wanted)
    .map(r => ({ r: r, score: scoreResource(r, words) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || String(a.r[RC.title]).localeCompare(String(b.r[RC.title])))
    .map(x => toItem(x.r, tz));
  const types = Array.from(new Set(visible.map(r => String(r[RC.type]).trim()).filter(Boolean))).sort();
  return { items: items, shown: items.length, total: visible.length, types: types, role: role };
}

/** "manager" when the email is in the Managers list (any capitals); otherwise "staff". */
function roleFor(email, managers) {
  const e = String(email || "").trim().toLowerCase();
  return e && managers.indexOf(e) >= 0 ? "manager" : "staff";
}

/** Only Approved resources, and Managers resources only for managers. */
function isVisible(r, role) {
  // Step 2: true only for Status Approved (any capitals, trimmed) and Audience "All staff",
  // or Audience "Managers" when role is "manager".
  return true;
}

/** Relevance: every word must appear; title matches count most. No words = 1 (everything matches). */
function scoreResource(r, words) {
  // Step 3: no words → 1. Otherwise add RP.weights.title, .topic and .summary for each word found there;
  // a word found nowhere makes the score 0.
  return 1;
}

/** The link only when it starts with an allowed address; otherwise "". */
function safeUrl(url) {
  // Step 4: the trimmed link only when it starts with one of RP.allowedLinks; otherwise "".
  return String(url || "");
}

/** One resource as plain values for the browser. */
function toItem(r, tz) {
  return {
    id: String(r[RC.id]).trim(),
    title: String(r[RC.title]).trim(),
    type: String(r[RC.type]).trim(),
    topic: String(r[RC.topic]).trim(),
    summary: String(r[RC.summary]).trim(),
    url: safeUrl(r[RC.url]),
    updated: r[RC.updated] instanceof Date ? Utilities.formatDate(r[RC.updated], tz, RP.dateFormat) : "",
  };
}

function managers_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(RP.managersSheet);
  if (!sh) return [];
  return sh.getDataRange().getValues().slice(1).map(r => String(r[0]).trim().toLowerCase()).filter(Boolean);
}

function rows_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(RP.sheet);
  if (!sh) throw new Error("Missing sheet " + RP.sheet + ". Run setupResources() first.");
  return sh.getDataRange().getValues().slice(1).filter(r => String(r[RC.id]).trim() && String(r[RC.title]).trim());
}
