/**
 * Project 73 — AI Document Summarizer (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const SUMMARY = {
  sheet: "Documents",
  maxChars: 6000,
  maxPoints: 5,
  maxActions: 8,
  instructions: [
    "Summarize the document below for a busy colleague.",
    "summary: at most 3 sentences. keyPoints: at most 5 short points.",
    "actionItems: only tasks the document asks someone to do. owner is a name written in the document, or an empty string.",
    "due is a date written in the document in yyyy-mm-dd form, or an empty string. Do not invent names or dates.",
  ].join("\n"),
};

/** Menu: summarize every shared document that is new or has changed. */
function summarizeDocuments() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SUMMARY.sheet);
  const values = sh.getDataRange().getValues();
  const counts = { summarized: 0, unchanged: 0, notShared: 0, waiting: 0, failed: 0, tokens: 0 };
  values.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim();
    if (!id) return;
    const out = summarizeRow_(id, r);
    counts[out.count]++;
    counts.tokens += out.tokens || 0;
    if (out.write) sh.getRange(i + 2, 2, 1, 7).setValues([out.write]);
  });
  const message = "Summarized " + counts.summarized + " document(s), " + counts.unchanged + " unchanged, " + counts.notShared + " not shared, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens).";
  console.log(message);
  return counts;
}

/** One row: what to count and, when something changed, columns B–H to write. */
function summarizeRow_(id, r) {
  // Step 2: skip rows whose Share with AI box (column C) is not ticked; open the document; skip it when promptId_(text) equals the stored fingerprint (column G); otherwise ask Gemini and return the new columns B–H. Catch errors so one document cannot stop the others.
  return { count: "notShared" };
}

/** The JSON shape the answer must have. */
function summarySchema() {
  // Step 4: summary (≤ 600 characters), keyPoints (≤ SUMMARY.maxPoints strings), actionItems (≤ SUMMARY.maxActions objects with task, owner, due); all required.
  return { type: "object" };
}

/** Removes owners and due dates that do not appear in the document and says so. */
function checkSummary(data, text) {
  // Step 3: remove owners that do not appear in the document and due dates that are not yyyy-mm-dd or not in the document; explain each removal in notes.
  return { summary: data.summary, keyPoints: data.keyPoints, actions: data.actionItems, notes: [] };
}

/** "Send the budget — Ana Silva (2026-03-20)". */
function formatAction(a) {
  return a.task + (a.owner ? " — " + a.owner : "") + (a.due ? " (" + a.due + ")" : "");
}

/** Menu: forget every fingerprint so all shared documents are summarized again. */
function summarizeAllAgain() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SUMMARY.sheet);
  const rows = sh.getLastRow() - 1;
  if (rows > 0) sh.getRange(2, 7, rows, 1).clearContent();
  console.log("Cleared " + Math.max(rows, 0) + " fingerprint(s); run Summarize shared documents next.");
  return Math.max(rows, 0);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Summaries")
    .addItem("Summarize shared documents", "summarizeDocuments")
    .addItem("Forget fingerprints (summarize all again)", "summarizeAllAgain")
    .addToUi();
}
