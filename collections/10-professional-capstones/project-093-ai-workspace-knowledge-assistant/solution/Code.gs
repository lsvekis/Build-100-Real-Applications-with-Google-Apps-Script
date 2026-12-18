/**
 * Project 93 — AI-Powered Workspace Knowledge Assistant.
 *
 * A question box in a sidebar answers from approved document collections
 * only. The Collections sheet lists Drive folders; only rows with Approved
 * set to Yes are indexed. Rebuild the index splits each Google Doc in those
 * folders into short passages (no AI, no cost) and leaves out passages that
 * contain instructions to an AI. For each question the three passages that
 * share the most words with it are sent to Gemini, and the answer must cite
 * only those passages; numbers must appear in what it cites. When nothing
 * matches, no request is sent and the assistant says it could not find it.
 * Every question is logged with its status and citations. Documents are only
 * read. Gemini.gs is the shared client.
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
  const template = HtmlService.createTemplateFromFile("Assistant");
  template.title = ASSIST.title;
  SpreadsheetApp.getUi().showSidebar(template.evaluate().setTitle(ASSIST.title));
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
  const top = topPassages_(question, passages);
  if (!top.length) return { status: "Not found", answer: ASSIST.notFound, sources: [] };
  const data = top.map(p => "[" + p.id + "] (" + p.document + " > " + p.section + ") " + p.text).join("\n");
  const reply = askGemini_(buildPrompt_(ASSIST.instructions + "\nQuestion: " + question, data), answerSchema(top.map(p => p.id)), "the question");
  if (!reply) return { status: "Waiting", answer: "No GEMINI_API_KEY is set, so the prompt was written to the AI Exchange sheet. Paste the answer there and ask again.", sources: [] };
  const review = reviewAnswer_(reply.data, top);
  const cited = top.filter(p => review.citations.indexOf(p.id) >= 0).map(p => ({ id: p.id, document: p.document, section: p.section, url: p.url }));
  return { status: review.status, answer: review.answer, sources: cited };
}

/** The passages that share the most words with the question; flagged passages are never used. */
function topPassages_(question, passages) {
  const terms = String(question).toLowerCase().split(/[^a-z0-9-]+/).filter((t, i, all) => t.length >= 3 && ASSIST.stop.indexOf(t) < 0 && all.indexOf(t) === i);
  return passages
    .filter(p => !p.flag)
    .map((p, i) => ({ p: p, order: i, score: terms.filter(t => (p.section + " " + p.text).toLowerCase().indexOf(t) >= 0).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, ASSIST.topK)
    .map(x => x.p);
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
  if (!data.found) return { status: "Not found", answer: ASSIST.notFound, citations: [] };
  if (!data.citations.length) return { status: "Check", answer: data.answer + " (No passage was cited: check this answer.)", citations: [] };
  const cited = top.filter(p => data.citations.indexOf(p.id) >= 0).map(p => p.text).join(" ");
  const missing = (data.answer.match(/\d+(?:[.,:]\d+)?/g) || []).filter(n => cited.indexOf(n) < 0);
  if (missing.length) return { status: "Check", answer: data.answer + " (" + missing.join(", ") + " is not in the cited passages: check this answer.)", citations: data.citations };
  return { status: "Answered", answer: data.answer, citations: data.citations };
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Knowledge Assistant")
    .addItem("Open the assistant", "showAssistant")
    .addItem("Rebuild the index", "rebuildIndex")
    .addToUi();
}
