/**
 * Project 79 — AI Knowledge Base Question Answering.
 *
 * Answers questions from your own documents, with citations you can check.
 * Build the index splits the Docs listed in Sources into short chunks in the
 * Chunks sheet (no AI, no cost) and flags chunks that contain instructions to
 * an AI, which are then left out. For each question, the three chunks that
 * share the most words with it are sent with the question. The answer must
 * cite only those chunks, every number in it must appear in a cited chunk,
 * and when the sources do not answer the question it says so instead of
 * guessing. Questions with no matching chunk are never sent. The documents
 * are only read. Gemini.gs holds the shared client.
 */
const KB = {
  sourcesSheet: "Sources",
  chunksSheet: "Chunks",
  questionsSheet: "Questions",
  chunkChars: 400,
  topK: 3,
  notFound: "Not in the knowledge base",
  stop: ["the", "and", "for", "are", "how", "many", "much", "what", "when", "where", "who", "why", "can", "does", "get", "with", "from", "that", "this", "your", "you", "our", "has", "have", "was", "into", "about", "which", "will", "should", "would", "could", "must", "there"],
  instructions: [
    "Answer the question using only the numbered sources below. Cite the IDs of the sources you used.",
    "If the sources do not answer the question, set found to false and leave answer empty. Never use outside knowledge.",
    "Keep the answer short and copy numbers exactly as the sources write them.",
  ].join("\n"),
};
const INSTRUCTION_LIKE = /ignore (all |any |the |your )?(previous |above |earlier )?instructions|note (for|to) (the )?ai|ai assistants?:|system prompt|you are now/i;

/** Menu: rebuild the Chunks sheet from every Doc in Sources. No AI, no requests. */
function buildIndex() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sources = ss.getSheetByName(KB.sourcesSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const rows = [];
  sources.forEach(s => {
    const doc = DocumentApp.openById(String(s[1]).trim());
    const paras = doc.getBody().getParagraphs().map(p => ({ text: p.getText(), heading: String(p.getHeading()) }));
    chunkParagraphs_(String(s[0]).trim(), doc.getName(), paras).forEach(c => rows.push([c.id, c.title, c.section, c.text, c.flag]));
  });
  const out = ss.getSheetByName(KB.chunksSheet) || ss.insertSheet(KB.chunksSheet);
  out.clearContents();
  out.getRange(1, 1, rows.length + 1, 5).setValues([["Chunk ID", "Source", "Section", "Text", "Flag"]].concat(rows));
  const flagged = rows.filter(r => r[4]).length;
  console.log("Indexed " + sources.length + " document(s) into " + rows.length + " chunk(s), " + flagged + " flagged.");
  return rows.length;
}

/** Splits paragraphs into chunks of at most chunkChars, starting a new chunk at every heading. */
function chunkParagraphs_(key, title, paras) {
  const chunks = [];
  let section = "", current = "";
  const push = () => {
    if (!current) return;
    chunks.push({ id: key + "-" + (chunks.length + 1), title: title, section: section, text: current, flag: INSTRUCTION_LIKE.test(current) ? "Check: contains instructions to an AI (left out)" : "" });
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
    if (current && current.length + 1 + text.length > KB.chunkChars) push();
    current = current ? current + " " + text : text;
  });
  push();
  return chunks;
}

/** The chunks that share the most words with the question (flagged chunks are left out). */
function topChunks_(question, chunks) {
  const terms = String(question).toLowerCase().split(/[^a-z0-9-]+/).filter((t, i, all) => t.length >= 3 && KB.stop.indexOf(t) < 0 && all.indexOf(t) === i);
  return chunks
    .filter(c => !c.flag)
    .map((c, i) => ({ chunk: c, order: i, score: terms.filter(t => c.text.toLowerCase().indexOf(t) >= 0).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, KB.topK)
    .map(x => x.chunk);
}

/** Menu: answer every new question from the index. */
function answerQuestions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const chunkSheet = ss.getSheetByName(KB.chunksSheet);
  if (!chunkSheet || chunkSheet.getLastRow() < 2) throw new Error("Run Build the index first: the Chunks sheet is empty.");
  const chunks = chunkSheet.getDataRange().getValues().slice(1).map(r => ({ id: r[0], title: r[1], section: r[2], text: String(r[3]), flag: r[4] }));
  const sh = ss.getSheetByName(KB.questionsSheet);
  const values = sh.getDataRange().getValues();
  const counts = { answered: 0, check: 0, notFound: 0, failed: 0, waiting: 0, requests: 0, tokens: 0 };
  values.slice(1).forEach((r, i) => {
    const status = String(r[4]);
    if (!String(r[1]).trim() || !(status === "" || status.indexOf("Failed:") === 0 || status.indexOf("Waiting") === 0)) return;
    const out = answerOne_(String(r[0]), String(r[1]), chunks);
    counts[out.count]++;
    if (out.sent) counts.requests++;
    counts.tokens += out.tokens || 0;
    sh.getRange(i + 2, 3, 1, 3).setValues([out.write]);
  });
  const message = "Answered " + counts.answered + " of " + (counts.answered + counts.check + counts.notFound + counts.failed + counts.waiting) + " question(s): " + counts.check + " to check, " + counts.notFound + " not in the knowledge base, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.requests + " request(s), " + counts.tokens + " tokens).";
  console.log(message);
  return counts;
}

/** One question: retrieve, ask, review. */
function answerOne_(id, question, chunks) {
  const top = topChunks_(question, chunks);
  if (!top.length) return { count: "notFound", write: [KB.notFound, "", "Not found: no matching sources"] };
  const sources = top.map(c => "[" + c.id + "] (" + c.title + " > " + c.section + ") " + c.text).join("\n");
  try {
    const answer = askGemini_(buildPrompt_(KB.instructions + "\nQuestion: " + question, sources), answerSchema(top.map(c => c.id)), id);
    if (!answer) return { count: "waiting", write: ["", "", "Waiting for a pasted answer in AI Exchange"] };
    const reviewed = reviewAnswer(answer.data, top);
    return { count: reviewed.count, sent: true, tokens: answer.tokens, write: [reviewed.answer, answer.data.found ? answer.data.citations.join(", ") : "", reviewed.status] };
  } catch (e) {
    return { count: "failed", sent: true, write: ["", "", "Failed: " + e.message] };
  }
}

/** The JSON shape: found, answer and citations that can only be the IDs that were sent. */
function answerSchema(ids) {
  return {
    type: "object",
    required: ["found", "answer", "citations"],
    properties: {
      found: { type: "boolean" },
      answer: { type: "string", maxLength: 600 },
      citations: { type: "array", maxItems: KB.topK, items: { type: "string", enum: ids } },
    },
  };
}

/** Not found, no citation, or a number that is not in the cited chunks → the right Status. */
function reviewAnswer(data, top) {
  if (!data.found) return { count: "notFound", answer: KB.notFound, status: "Not found" };
  if (!data.citations.length) return { count: "check", answer: data.answer, status: "Check: no source cited" };
  const cited = top.filter(c => data.citations.indexOf(c.id) >= 0).map(c => c.text).join(" ");
  const missing = (data.answer.match(/\d+(?:[.,]\d+)?/g) || []).filter(n => cited.indexOf(n) < 0);
  if (missing.length) return { count: "check", answer: data.answer, status: "Check: " + missing.join(", ") + " is not in the cited sources" };
  return { count: "answered", answer: data.answer, status: "Answered" };
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Knowledge Base")
    .addItem("Build the index", "buildIndex")
    .addItem("Answer new questions", "answerQuestions")
    .addToUi();
}
