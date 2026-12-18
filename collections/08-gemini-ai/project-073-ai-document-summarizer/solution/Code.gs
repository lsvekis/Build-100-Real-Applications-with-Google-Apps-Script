/**
 * Project 73 — AI Document Summarizer.
 *
 * Summarizes the Google Docs listed in the Documents sheet: a short summary,
 * key points and action items with owners and due dates. A document is only
 * sent when its Share with AI box is ticked. Each document is one request,
 * so one failure never stops the others. A fingerprint of the text means an
 * unchanged document is never summarized twice, and owners or dates that do
 * not appear in the document are removed and reported. The documents
 * themselves are only read, never changed. Gemini.gs holds the shared client.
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
  const title = String(r[1]);
  if (r[2] !== true) return { count: "notShared", write: [title, r[2], r[3], r[4], r[5], r[6], "Not shared: tick Share with AI to summarize"] };
  let doc;
  try {
    doc = DocumentApp.openById(id);
  } catch (e) {
    return { count: "failed", write: [title, true, r[3], r[4], r[5], r[6], "Failed: cannot open this document"] };
  }
  const text = doc.getBody().getText().trim();
  const name = doc.getName();
  if (!text) return { count: "failed", write: [name, true, "", "", "", "", "Failed: the document is empty"] };
  const fingerprint = promptId_(text);
  if (fingerprint === r[6] && String(r[3]).trim()) return { count: "unchanged" };
  const shortened = text.length > SUMMARY.maxChars;
  try {
    const answer = askGemini_(buildPrompt_(SUMMARY.instructions, text.slice(0, SUMMARY.maxChars)), summarySchema(), name);
    if (!answer) return { count: "waiting", write: [name, true, r[3], r[4], r[5], r[6], "Waiting for a pasted answer in AI Exchange"] };
    const checked = checkSummary(answer.data, text);
    const notes = checked.notes.concat(shortened ? ["first " + SUMMARY.maxChars + " characters only"] : []);
    return {
      count: "summarized", tokens: answer.tokens,
      write: [name, true, checked.summary, checked.keyPoints.map(p => "• " + p).join("\n"), checked.actions.map(formatAction).join("\n"), fingerprint, "Summarized" + (notes.length ? ": " + notes.join("; ") : "")],
    };
  } catch (e) {
    return { count: "failed", write: [name, true, r[3], r[4], r[5], r[6], "Failed: " + e.message] };
  }
}

/** The JSON shape the answer must have. */
function summarySchema() {
  return {
    type: "object",
    required: ["summary", "keyPoints", "actionItems"],
    properties: {
      summary: { type: "string", maxLength: 600 },
      keyPoints: { type: "array", maxItems: SUMMARY.maxPoints, items: { type: "string", maxLength: 160 } },
      actionItems: {
        type: "array",
        maxItems: SUMMARY.maxActions,
        items: {
          type: "object",
          required: ["task", "owner", "due"],
          properties: { task: { type: "string", maxLength: 160 }, owner: { type: "string" }, due: { type: "string" } },
        },
      },
    },
  };
}

/** Removes owners and due dates that do not appear in the document and says so. */
function checkSummary(data, text) {
  const notes = [];
  const lower = text.toLowerCase();
  const actions = data.actionItems.map(a => {
    const out = { task: a.task, owner: a.owner.trim(), due: a.due.trim() };
    if (out.owner && lower.indexOf(out.owner.toLowerCase()) < 0) {
      notes.push("owner " + out.owner + " is not in the document");
      out.owner = "";
    }
    if (out.due && (!/^\d{4}-\d{2}-\d{2}$/.test(out.due) || text.indexOf(out.due) < 0)) {
      notes.push("due date " + out.due + " is not in the document");
      out.due = "";
    }
    return out;
  });
  return { summary: data.summary, keyPoints: data.keyPoints, actions, notes };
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
