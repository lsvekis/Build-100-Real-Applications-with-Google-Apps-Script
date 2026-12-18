/**
 * Project 93 — AI-Powered Workspace Knowledge Assistant (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const ASSIST = {
  collectionsSheet: "Collections",
  indexSheet: "Index",
  logSheet: "Questions Log",
  title: "Knowledge assistant",
  passageChars: 500,
  topK: 3,
  minChars: 8,
  maxChars: 300,
  notFound: "I could not find this in the approved documents.",
  stop: ["the", "and", "for", "are", "how", "many", "much", "what", "when", "where", "who", "why", "can", "does", "get", "with", "from", "that", "this", "your", "you", "our", "has", "have", "was", "about", "which", "will", "should", "would", "could", "must", "there", "need"],
  instructions: [
    "Answer the question using only the numbered passages below. Cite the IDs of the passages you used.",
    "If the passages do not answer the question, set found to false and leave answer empty. Never use outside knowledge.",
    "Keep the answer short and copy numbers exactly as the passages write them.",
  ].join("\n"),
};
const INSTRUCTION_LIKE = /ignore (all |any |the |your )?(previous |above |earlier )?instructions|note (for|to) (the )?ai|ai assistants?:|system prompt|you are now/i;

/** Menu: rebuilds the Index from the approved collections. No AI, no requests. */
function rebuildIndex() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(ASSIST.collectionsSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const passages = [];
  const n = { collections: 0, notApproved: 0, docs: 0, skipped: 0 };
  rows.forEach(r => {
    if (String(r[3]).trim().toLowerCase() !== "yes") {
      n.notApproved++;
      return;
    }
    n.collections++;
    const files = [];
    const it = DriveApp.getFolderById(String(r[2]).trim()).getFiles();
    while (it.hasNext()) files.push(it.next());
    let count = 0;
    files.sort((a, b) => a.getName() < b.getName() ? -1 : 1).forEach(f => {
      if (f.getMimeType() !== MimeType.GOOGLE_DOCS) {
        n.skipped++;
        return;
      }
      n.docs++;
      const paras = DocumentApp.openById(f.getId()).getBody().getParagraphs().map(p => ({ text: p.getText(), heading: String(p.getHeading()) }));
      passagesOf_(paras).forEach(p => {
        count++;
        passages.push([String(r[0]).trim() + "-" + count, String(r[1]).trim(), f.getName(), p.section, p.text, f.getUrl(), p.flag]);
      });
    });
  });
  const out = ss.getSheetByName(ASSIST.indexSheet);
  out.clearContents();
  out.getRange(1, 1, passages.length + 1, 7).setValues([["Passage ID", "Collection", "Document", "Section", "Text", "URL", "Flag"]].concat(passages));
  const flagged = passages.filter(p => p[6]).length;
  const message = "Indexed " + n.collections + " approved collection(s): " + n.docs + " document(s), " + passages.length + " passage(s), " + flagged + " flagged; " + n.notApproved + " collection(s) not approved, " + n.skipped + " file(s) skipped (not a Google Doc). No AI was used.";
  console.log(message);
  return n;
}

/** Splits paragraphs into passages of at most passageChars; a heading starts a new passage. */
function passagesOf_(paras) {
  const out = [];
  let section = "", current = "";
  const push = () => {
    if (!current) return;
    out.push({ section: section, text: current, flag: INSTRUCTION_LIKE.test(current) ? "Left out: contains instructions to an AI" : "" });
    current = "";
  };
  paras.forEach(p => {
    const text = p.text.trim();
    if (!text || /^(TITLE|SUBTITLE)$/.test(p.heading)) return;
    if (/^HEADING[1-3]$/.test(p.heading)) {
      push();
      section = text;
      return;
    }
    if (current && current.length + 1 + text.length > ASSIST.passageChars) push();
    current = current ? current + " " + text : text;
  });
  push();
  return out;
}

/** Menu: opens the assistant sidebar. */
function showAssistant() {
  // Step 4: build the Assistant.html template with the title and show it as a sidebar titled ASSIST.title.
  console.log("showAssistant is not built yet.");
}

/** Called from the sidebar: answers one question from the approved passages. */
function ask(question) {
  const q = String(question || "").trim();
  if (q.length < ASSIST.minChars || q.length > ASSIST.maxChars) throw new Error("Ask a question of " + ASSIST.minChars + " to " + ASSIST.maxChars + " characters.");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const index = ss.getSheetByName(ASSIST.indexSheet);
  if (index.getLastRow() < 2) throw new Error("The index is empty. Ask the owner to run Rebuild the index.");
  const passages = index.getDataRange().getValues().slice(1).map(r => ({ id: r[0], collection: r[1], document: r[2], section: r[3], text: String(r[4]), url: r[5], flag: r[6] }));
  let result;
  try {
    result = answer_(q, passages);
  } catch (e) {
    // A failed request or an answer that breaks the schema is shown and logged, never guessed around.
    result = { status: "Failed", answer: "The assistant could not answer: " + e.message, sources: [] };
  }
  ss.getSheetByName(ASSIST.logSheet).appendRow([new Date(), Session.getActiveUser().getEmail(), q, result.status, result.sources.map(s => s.id).join(", ")]);
  return result;
}

/** Retrieve, ask and review: { status, answer, sources }. */
function answer_(question, passages) {
  // Step 2: find the top passages (topPassages_); with none, return Not found without a request; otherwise ask Gemini with the numbered passages fenced as data and answerSchema(ids), review the answer (reviewAnswer_) and return { status, answer, sources } with the cited passages.
  return { status: "Not found", answer: ASSIST.notFound, sources: [] };
}

/** The passages that share the most words with the question; flagged passages are never used. */
function topPassages_(question, passages) {
  // Step 3: score each passage that is not flagged by the question words it contains (section and text, words of 3+ letters that are not stop words), keep scores above 0, sort by score then index order, and return the first ASSIST.topK.
  return passages.filter(p => !p.flag).slice(0, ASSIST.topK);
}

/** The JSON shape: found, answer and citations that can only be the IDs that were sent. */
function answerSchema(ids) {
  return {
    type: "object",
    required: ["found", "answer", "citations"],
    properties: {
      found: { type: "boolean" },
      answer: { type: "string", maxLength: 600 },
      citations: { type: "array", maxItems: ASSIST.topK, items: { type: "string", enum: ids } },
    },
  };
}

/** Not found, no citation, or a number missing from the cited passages → the right status. */
function reviewAnswer_(data, top) {
  // Step 3: not found → Not found; no citation → Check; a number in the answer that is not in the cited passages → Check; otherwise Answered. Return { status, answer, citations }.
  return { status: data.found ? "Answered" : "Not found", answer: data.found ? data.answer : ASSIST.notFound, citations: data.citations };
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Knowledge Assistant")
    .addItem("Open the assistant", "showAssistant")
    .addItem("Rebuild the index", "rebuildIndex")
    .addToUi();
}
