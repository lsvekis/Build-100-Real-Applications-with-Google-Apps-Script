/**
 * Project 92 — Intelligent Google Workspace Search Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 4: build the Search.html template with the title and show it as a sidebar titled SEARCH.title.
  console.log("showSearch is not built yet.");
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
  // Step 2: search the allowed folder with a Drive query (trashed = false and fullText contains each word, joined with or), read each file's text with textOf_(), and return { kind: "Drive", source, title, url, evidence, score } for files whose rank_ is above 0.
  return [];
}

/** Threads with one allowed label that mention any of the words, with their evidence. */
function searchGmail_(source, terms) {
  // Step 2: search the allowed label (label:<name> {words}), join the plain bodies of each thread, and return { kind: "Gmail", source, title, url (getPermalink), evidence, score } for threads whose rank_ is above 0.
  return [];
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
  // Step 3: a word in the title counts 3, each time a word appears in the text counts 1, and the exact phrase (more than one word) adds 5.
  return 1;
}

/** The evidence: the line with the most search words, copied from the text and cut to snippetChars. */
function evidence_(text, terms) {
  // Step 3: return the line of the text with the most search words, copied as it is, cut to SEARCH.snippetChars around the first word.
  return "";
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Search")
    .addItem("Open Workspace search", "showSearch")
    .addToUi();
}
