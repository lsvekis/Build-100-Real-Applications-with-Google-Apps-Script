/**
 * Project 71 — Gemini-Powered Data Classifier (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: return { row, id, text } for rows with an ID and an empty Category (column D); squeeze spaces and shorten text longer than CLASSIFY.maxMessageChars.
  return [];
}

/** The JSON shape the answer must have; names is the list of allowed categories. */
function resultSchema(names) {
  // Step 4: describe the answer: { results: [{ id, category (one of names), confidence 0–1, reason ≤ 200 characters }] }, all required.
  return { type: "object", required: ["results"] };
}

/** One result per message sent; a missing answer or low confidence means Review. */
function matchResults(todo, results) {
  // Step 3: one result per message sent, matched by id; a missing answer → "Review: no answer"; confidence below CLASSIFY.reviewBelow → "Review", otherwise "Ready".
  return todo.map(m => {
    const r = results.filter(x => x.id === m.id)[0] || {};
    return { row: m.row, id: m.id, category: r.category || "", confidence: r.confidence || "", reason: r.reason || "", status: "Ready" };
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
