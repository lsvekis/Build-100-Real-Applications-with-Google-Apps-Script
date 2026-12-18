/**
 * Project 74 — AI Email Writing Assistant.
 *
 * Writes email drafts from short requests in the Email Requests sheet and
 * keeps a person in charge of every step. Gemini only writes the subject and
 * body into the sheet; the recipient's address never leaves the sheet. The
 * text is checked for placeholders, links and addresses that the request did
 * not contain. A person reads each email, edits it if needed and sets Status
 * to Approved. Only then does a second menu item create a Gmail draft, once:
 * the Draft ID column stops a second draft, and a failed draft is never
 * retried automatically. Nothing is ever sent. Gemini.gs holds the client.
 */
const EMAIL = {
  sheet: "Email Requests",
  maxSubject: 78,
  maxBody: 1200,
  signature: "Sam Rivera, Events team",
  instructions: [
    "Write one email from the request below.",
    "Use the recipient's name in the greeting. Cover every key point and add no facts, links, prices or dates of your own.",
    "Match the requested tone. Keep it short: a subject and a plain-text body of a few short paragraphs.",
    "Sign the email as: Sam Rivera, Events team. Never use placeholders such as [Your name].",
  ].join("\n"),
};
const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Menu: write the subject and body for every new request. Nothing is sent. */
function writeDrafts() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EMAIL.sheet);
  const values = sh.getDataRange().getValues();
  const counts = { ready: 0, check: 0, failed: 0, waiting: 0, skipped: 0, tokens: 0 };
  values.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim();
    if (!id) return;
    if (!needsText_(String(r[8]).trim())) {
      counts.skipped++;
      return;
    }
    const out = writeRow_(id, r);
    counts[out.count]++;
    counts.tokens += out.tokens || 0;
    sh.getRange(i + 2, 7, 1, 3).setValues([out.write]);
  });
  const message = "Wrote " + (counts.ready + counts.check) + " email(s): " + counts.ready + " ready for review, " + counts.check + " to check, " + counts.failed + " failed, " + counts.skipped + " skipped" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens). Nothing was sent.";
  console.log(message);
  return counts;
}

/** New rows, rows marked Rewrite, rows waiting for a pasted answer and failed rows get new text. */
function needsText_(status) {
  return status === "" || status === "Rewrite" || status.indexOf("Waiting") === 0 || status.indexOf("Failed:") === 0;
}

/** One request: what to count and the Subject, Body and Status to write. */
function writeRow_(id, r) {
  const to = String(r[1]).trim(), name = String(r[2]).trim(), purpose = String(r[3]).trim(), points = String(r[4]).trim();
  if (!ADDRESS.test(to)) return { count: "failed", write: ["", "", "Failed: To is not an email address"] };
  if (!purpose) return { count: "failed", write: ["", "", "Failed: Purpose is empty"] };
  const request = "Recipient name: " + name + "\nPurpose: " + purpose + "\nKey points: " + points + "\nTone: " + (String(r[5]).trim() || "Friendly");
  try {
    const answer = askGemini_(buildPrompt_(EMAIL.instructions, request), emailSchema(), id);
    if (!answer) return { count: "waiting", write: [r[6], r[7], "Waiting for a pasted answer in AI Exchange"] };
    const issues = checkEmail(answer.data, purpose + " " + points);
    return {
      count: issues.length ? "check" : "ready", tokens: answer.tokens,
      write: [answer.data.subject, answer.data.body, issues.length ? "Check: " + issues.join("; ") : "Ready for review"],
    };
  } catch (e) {
    return { count: "failed", write: [r[6], r[7], "Failed: " + e.message] };
  }
}

/** The JSON shape the answer must have. */
function emailSchema() {
  return {
    type: "object",
    required: ["subject", "body"],
    properties: {
      subject: { type: "string", maxLength: EMAIL.maxSubject },
      body: { type: "string", maxLength: EMAIL.maxBody },
    },
  };
}

/** Lists placeholders, links and email addresses in the text that the request did not contain. */
function checkEmail(data, source) {
  const text = data.subject + "\n" + data.body;
  const issues = [];
  (text.match(/\[[^\]\n]*\]|\x7B\x7B[^\x7D\n]*\x7D\x7D/g) || []).forEach(p => issues.push("placeholder " + p));
  (text.match(/https?:\/\/[^\s)]+/g) || []).map(u => u.replace(/[.,;:]+$/, "")).forEach(u => {
    if (source.indexOf(u) < 0) issues.push("link not in the request: " + u);
  });
  (text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || []).forEach(a => {
    if (source.indexOf(a) < 0) issues.push("address not in the request: " + a);
  });
  return issues;
}

/** Menu: create one Gmail draft for each Approved row. Never sends, never retries. */
function createApprovedDrafts() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EMAIL.sheet);
  const values = sh.getDataRange().getValues();
  const counts = { created: 0, already: 0, failed: 0 };
  values.slice(1).forEach((r, i) => {
    if (String(r[8]).trim() !== "Approved") return;
    if (String(r[9]).trim()) {
      counts.already++;
      return;
    }
    try {
      const draft = GmailApp.createDraft(String(r[1]).trim(), r[6], r[7]);
      sh.getRange(i + 2, 9, 1, 2).setValues([["Draft created", draft.getId()]]);
      counts.created++;
    } catch (e) {
      // Not retried: a draft may exist even when an error came back. Check Gmail Drafts first.
      sh.getRange(i + 2, 9).setValue("Draft not created: " + e.message + ". Check Gmail Drafts, then set Approved again.");
      counts.failed++;
    }
  });
  console.log("Created " + counts.created + " Gmail draft(s), " + counts.already + " already created" + (counts.failed ? ", " + counts.failed + " failed" : "") + ". Nothing was sent: review and send them from Gmail Drafts.");
  return counts;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Email")
    .addItem("Write email text", "writeDrafts")
    .addItem("Create Gmail drafts for Approved rows", "createApprovedDrafts")
    .addToUi();
}
