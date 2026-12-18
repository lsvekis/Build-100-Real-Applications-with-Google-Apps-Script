/**
 * Project 92 — Intelligent Google Workspace Search Application.
 *
 * One search box in a sidebar searches only the sources the Sources sheet
 * allows: Drive folders and Gmail labels. Each result shows its evidence, a
 * short passage copied from the file or email that contains the search
 * words, and results are ranked by where and how often the words appear.
 * The browser sends only the search words; which folders and labels are
 * searched is decided on the server from the sheet. Every search is logged
 * (words and number of results, not the results). Nothing is changed.
 */
const SEARCH = {
  sourcesSheet: "Sources",
  logSheet: "Search Log",
  title: "Workspace search",
  maxTerms: 5,
  maxPerSource: 20,
  maxResults: 10,
  snippetChars: 160,
  stopWords: ["the", "and", "for", "with", "from", "that", "this", "what", "how", "our", "are", "can"],
};

/** Menu: opens the search sidebar. */
function showSearch() {
  const template = HtmlService.createTemplateFromFile("Search");
  template.title = SEARCH.title;
  SpreadsheetApp.getUi().showSidebar(template.evaluate().setTitle(SEARCH.title));
}

/** Called from the sidebar: the ranked results for a query, from the allowed sources only. */
function search(query) {
  const terms = terms_(query);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sources = sourcesFrom_(ss.getSheetByName(SEARCH.sourcesSheet).getDataRange().getValues().slice(1));
  let results = [];
  sources.allowed.forEach(s => {
    const found = s.kind === "Drive folder" ? searchDrive_(s, terms) : searchGmail_(s, terms);
    results = results.concat(found);
  });
  results.sort((a, b) => b.score - a.score || (a.title < b.title ? -1 : 1));
  results = results.slice(0, SEARCH.maxResults);
  ss.getSheetByName(SEARCH.logSheet).appendRow([new Date(), Session.getActiveUser().getEmail(), terms.join(" "), results.length]);
  return { terms: terms, results: results, searched: sources.allowed.map(s => s.name), notAllowed: sources.notAllowed };
}

/** The search words: lower case, no duplicates, no short or common words, at most maxTerms. */
function terms_(query) {
  const words = String(query || "").toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/);
  const out = [];
  words.forEach(w => {
    if (w.length >= 3 && SEARCH.stopWords.indexOf(w) < 0 && out.indexOf(w) < 0) out.push(w);
  });
  if (!out.length) throw new Error("Type at least one word of three or more letters.");
  return out.slice(0, SEARCH.maxTerms);
}

/** The Sources sheet: allowed sources, and how many rows are not allowed. A wrong kind stops the search. */
function sourcesFrom_(rows) {
  const out = { allowed: [], notAllowed: 0 };
  rows.filter(r => String(r[1]).trim()).forEach(r => {
    const kind = String(r[0]).trim();
    if (kind !== "Drive folder" && kind !== "Gmail label") throw new Error("Sources: \"" + kind + "\" is not a kind. Use Drive folder or Gmail label.");
    if (String(r[3]).trim().toLowerCase() !== "yes") {
      out.notAllowed++;
      return;
    }
    out.allowed.push({ kind: kind, id: String(r[1]).trim(), name: String(r[2]).trim() || String(r[1]).trim() });
  });
  return out;
}

/** Files in one allowed folder that contain any of the words, with their evidence. */
function searchDrive_(source, terms) {
  // terms_() keeps only letters, digits and hyphens, so no quote can end the query early.
  const q = "trashed = false and (" + terms.map(t => "fullText contains '" + t + "'").join(" or ") + ")";
  const it = DriveApp.getFolderById(source.id).searchFiles(q);
  const out = [];
  while (it.hasNext() && out.length < SEARCH.maxPerSource) {
    const file = it.next();
    const text = textOf_(file);
    const score = rank_(file.getName(), text, terms);
    if (score > 0) out.push({ kind: "Drive", source: source.name, title: file.getName(), url: file.getUrl(), evidence: evidence_(text, terms), score: score });
  }
  return out;
}

/** Threads with one allowed label that mention any of the words, with their evidence. */
function searchGmail_(source, terms) {
  const label = source.id.replace(/\s+/g, "-");
  const threads = GmailApp.search("label:" + label + " {" + terms.join(" ") + "}", 0, SEARCH.maxPerSource);
  const out = [];
  threads.forEach(t => {
    const text = t.getMessages().map(m => m.getPlainBody()).join("\n");
    const score = rank_(t.getFirstMessageSubject(), text, terms);
    if (score > 0) out.push({ kind: "Gmail", source: source.name, title: t.getFirstMessageSubject(), url: t.getPermalink(), evidence: evidence_(text, terms), score: score });
  });
  return out;
}

/** The plain text of a Doc or text file; other files are matched by name only. */
function textOf_(file) {
  const mime = file.getMimeType();
  if (mime === MimeType.GOOGLE_DOCS) return DocumentApp.openById(file.getId()).getBody().getText();
  if (mime === MimeType.PLAIN_TEXT) return file.getBlob().getDataAsString();
  return "";
}

/** Score: a word in the title counts 3, each time it appears in the text counts 1, and the exact phrase adds 5. */
function rank_(title, text, terms) {
  const t = String(title).toLowerCase();
  const body = String(text).toLowerCase();
  let score = 0;
  terms.forEach(w => {
    if (t.indexOf(w) >= 0) score += 3;
    score += body.split(w).length - 1;
  });
  if (terms.length > 1 && (t + "\n" + body).indexOf(terms.join(" ")) >= 0) score += 5;
  return score;
}

/** The evidence: the line with the most search words, copied from the text and cut to snippetChars. */
function evidence_(text, terms) {
  let best = "";
  let bestHits = 0;
  String(text).split(/\n+/).forEach(line => {
    const low = line.toLowerCase();
    const hits = terms.filter(w => low.indexOf(w) >= 0).length;
    if (hits > bestHits) {
      best = line.trim();
      bestHits = hits;
    }
  });
  if (best.length <= SEARCH.snippetChars) return best;
  const at = Math.max(0, best.toLowerCase().indexOf(terms.find(w => best.toLowerCase().indexOf(w) >= 0)) - 40);
  return (at > 0 ? "…" : "") + best.slice(at, at + SEARCH.snippetChars).trim() + "…";
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Search")
    .addItem("Open Workspace search", "showSearch")
    .addToUi();
}
