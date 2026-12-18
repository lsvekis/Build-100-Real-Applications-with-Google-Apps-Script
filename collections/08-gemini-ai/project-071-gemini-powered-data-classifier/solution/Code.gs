/**
 * Project 71 — Gemini-Powered Data Classifier.
 *
 * Gives every new message in the Messages sheet one category from the
 * Categories sheet, with a confidence and a short reason. New messages are
 * sent together in one request (cheaper than one request each), the answer
 * is checked before anything is written, and low-confidence results are
 * marked Review so a person decides. Messages that already have a category
 * are never sent again. Gemini.gs holds the shared client.
 */
const CLASSIFY = {
  sheet: "Messages",
  categoriesSheet: "Categories",
  batchSize: 20,
  maxMessageChars: 1000,
  reviewBelow: 0.7,
  instructions: [
    "You classify customer messages for a small business.",
    "Give each message exactly one category from this list:",
    "{{CATEGORIES}}",
    "Add a confidence from 0 to 1 and a reason of at most 20 words that quotes the message.",
    "Return one result for every message ID.",
  ].join("\n"),
};

/** Menu: classify every message that has no category yet. */
function classifyMessages() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const categories = readCategories(ss.getSheetByName(CLASSIFY.categoriesSheet).getDataRange().getValues());
  const sh = ss.getSheetByName(CLASSIFY.sheet);
  const values = sh.getDataRange().getValues();
  const pending = pendingMessages(values);
  const skipped = pending.filter(m => !m.text);
  const todo = pending.filter(m => m.text).slice(0, CLASSIFY.batchSize);
  skipped.forEach(m => sh.getRange(m.row, 7).setValue("Skipped: no text"));
  values.forEach((r, i) => { if (skipped.some(m => m.row === i + 1)) r[6] = "Skipped: no text"; });
  if (!todo.length) {
    console.log("Nothing to classify: every message has a category.");
    return 0;
  }
  const prompt = buildPrompt_(classifyInstructions(categories), todo.map(m => m.id + ": " + m.text).join("\n"));
  const answer = askGemini_(prompt, resultSchema(categories.map(c => c.name)), "classify " + todo.length + " message(s)");
  if (!answer) {
    console.log("Waiting for a pasted answer: open AI Exchange, paste the JSON answer into Response, then run again.");
    return 0;
  }
  const results = matchResults(todo, answer.data.results);
  const block = values.slice(1).map(r => r.slice(3, 7));
  results.forEach(r => { block[r.row - 2] = [r.category, r.confidence, r.reason, r.status]; });
  sh.getRange(2, 4, block.length, 4).setValues(block);
  const review = results.filter(r => r.status !== "Ready").length;
  console.log("Classified " + results.length + " message(s): " + (results.length - review) + " ready, " + review + " to review (" + answer.tokens + " tokens, " + answer.source + ").");
  return results.length;
}

/** Category | Description rows → [{ name, description }]; at least two, no repeats. */
function readCategories(values) {
  const list = values.slice(1).filter(r => String(r[0]).trim()).map(r => ({ name: String(r[0]).trim(), description: String(r[1]).trim() }));
  if (list.length < 2) throw new Error("Categories: add at least two categories.");
  const seen = {};
  list.forEach(c => {
    if (seen[c.name.toLowerCase()]) throw new Error("Categories: " + c.name + " appears twice.");
    seen[c.name.toLowerCase()] = true;
  });
  return list;
}

/** The instructions with the category list filled in. */
function classifyInstructions(categories) {
  const lines = categories.map(c => "- " + c.name + (c.description ? ": " + c.description : ""));
  return CLASSIFY.instructions.replace("{{CATEGORIES}}", lines.join("\n"));
}

/** Rows with an ID and no category yet: { row, id, text }. Long messages are shortened. */
function pendingMessages(values) {
  const out = [];
  values.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim();
    if (!id || String(r[3]).trim()) return;
    let text = String(r[2]).replace(/\s+/g, " ").trim();
    if (text.length > CLASSIFY.maxMessageChars) text = text.slice(0, CLASSIFY.maxMessageChars) + "…";
    out.push({ row: i + 2, id, text });
  });
  return out;
}

/** The JSON shape the answer must have; names is the list of allowed categories. */
function resultSchema(names) {
  return {
    type: "object",
    required: ["results"],
    properties: {
      results: {
        type: "array",
        items: {
          type: "object",
          required: ["id", "category", "confidence", "reason"],
          properties: {
            id: { type: "string" },
            category: { type: "string", enum: names },
            confidence: { type: "number", minimum: 0, maximum: 1 },
            reason: { type: "string", maxLength: 200 },
          },
        },
      },
    },
  };
}

/** One result per message sent; a missing answer or low confidence means Review. */
function matchResults(todo, results) {
  const byId = {};
  results.forEach(r => { if (!byId[r.id]) byId[r.id] = r; });
  return todo.map(m => {
    const r = byId[m.id];
    if (!r) return { row: m.row, id: m.id, category: "", confidence: "", reason: "", status: "Review: no answer" };
    const status = r.confidence < CLASSIFY.reviewBelow ? "Review" : "Ready";
    return { row: m.row, id: m.id, category: r.category, confidence: r.confidence, reason: r.reason, status };
  });
}

/** Menu: clear rows marked Review so the next run classifies them again. */
function clearReviewRows() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CLASSIFY.sheet);
  const values = sh.getDataRange().getValues();
  let cleared = 0;
  values.slice(1).forEach((r, i) => {
    if (String(r[6]).indexOf("Review") === 0) {
      sh.getRange(i + 2, 4, 1, 4).setValues([["", "", "", ""]]);
      cleared++;
    }
  });
  console.log("Cleared " + cleared + " row(s) for another try.");
  return cleared;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Classifier")
    .addItem("Classify new messages", "classifyMessages")
    .addItem("Clear rows marked Review", "clearReviewRows")
    .addToUi();
}
