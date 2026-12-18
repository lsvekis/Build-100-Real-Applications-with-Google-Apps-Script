/**
 * Project 79 — AI Knowledge Base Question Answering (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: go through paras; a HEADING1–3 paragraph ends the current chunk and becomes the section; other text is added to the current chunk, starting a new one when it would pass KB.chunkChars. Each chunk is { id: key-N, title, section, text, flag } with flag set when INSTRUCTION_LIKE matches.
  return [];
}

/** The chunks that share the most words with the question (flagged chunks are left out). */
function topChunks_(question, chunks) {
  // Step 3: split the question into lower-case words (3+ letters, not in KB.stop, no repeats); score each unflagged chunk by how many words it contains; keep scores above 0, highest first (ties keep chunk order); return the first KB.topK chunks.
  return [];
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
  // Step 4: found false → Not in the knowledge base / Not found; no citations → Check: no source cited; a number in the answer that is not in the cited chunks → Check: N is not in the cited sources; otherwise Answered.
  return { count: "answered", answer: data.answer, status: "Answered" };
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Knowledge Base")
    .addItem("Build the index", "buildIndex")
    .addItem("Answer new questions", "answerQuestions")
    .addToUi();
}
