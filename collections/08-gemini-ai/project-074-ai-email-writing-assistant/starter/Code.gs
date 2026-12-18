/**
 * Project 74 — AI Email Writing Assistant (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: refuse a To that is not an email address and an empty Purpose (no request); build the request text from Name, Purpose, Key points and Tone (never the address); ask Gemini with emailSchema(); return the Subject, Body and Status (Ready for review, or Check: and the issues from checkEmail). Catch errors so one row cannot stop the others.
  return { count: "skipped", write: [r[6], r[7], r[8]] };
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
  // Step 3: list placeholders ([...] or {{...}}), links and email addresses in the subject or body that do not appear in source.
  return [];
}

/** Menu: create one Gmail draft for each Approved row. Never sends, never retries. */
function createApprovedDrafts() {
  // Step 4: for each row whose Status is exactly Approved and whose Draft ID is empty, create one Gmail draft, then write Draft created and the draft ID. Never send, never retry a failed draft.
  console.log("Create drafts is not built yet.");
  return { created: 0, already: 0, failed: 0 };
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Email")
    .addItem("Write email text", "writeDrafts")
    .addItem("Create Gmail drafts for Approved rows", "createApprovedDrafts")
    .addToUi();
}
