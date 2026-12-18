/**
 * Project 58 — Searchable Document Resource Portal
 * A web app where staff find approved documents listed in the Resources
 * sheet. Only Approved resources are ever sent to the browser; resources for
 * Managers are only sent to people listed in the Managers sheet; links are
 * only shown when they point to Google Docs or Drive. Results are ranked by
 * where the search words appear.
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
  if (String(r[RC.status]).trim().toLowerCase() !== "approved") return false;
  const audience = String(r[RC.audience]).trim().toLowerCase();
  return audience === "all staff" || (audience === "managers" && role === "manager");
}

/** Relevance: every word must appear; title matches count most. No words = 1 (everything matches). */
function scoreResource(r, words) {
  if (!words.length) return 1;
  const title = String(r[RC.title]).toLowerCase();
  const topic = String(r[RC.topic]).toLowerCase();
  const summary = String(r[RC.summary]).toLowerCase();
  let total = 0;
  for (const w of words) {
    const s = (title.indexOf(w) >= 0 ? RP.weights.title : 0) +
      (topic.indexOf(w) >= 0 ? RP.weights.topic : 0) +
      (summary.indexOf(w) >= 0 ? RP.weights.summary : 0);
    if (!s) return 0;
    total += s;
  }
  return total;
}

/** The link only when it starts with an allowed address; otherwise "". */
function safeUrl(url) {
  const u = String(url || "").trim();
  return RP.allowedLinks.some(prefix => u.indexOf(prefix) === 0) ? u : "";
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
