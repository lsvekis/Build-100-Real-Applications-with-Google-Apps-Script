/**
 * Project 86 — Content Publishing Workflow (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const FLOW = {
  contentSheet: "Content",
  historySheet: "History",
  settingsSheet: "Settings",
  stages: ["Idea", "Accepted", "Drafting", "In review", "Approved", "Published"],
};
// Content columns (0-based).
const KC = { id: 0, title: 1, author: 2, email: 3, stage: 4, ready: 5, docId: 6, decision: 7, comments: 8, url: 9, note: 10 };

/** Adds the Publishing menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Publishing")
    .addItem("Advance items", "advanceAll")
    .addItem("Stage summary", "stageSummary")
    .addToUi();
}

/** Menu: moves each item at most one stage, when a person's decision allows it. */
function advanceAll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Someone else is advancing items; try again in a minute.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const ctx = { settings: readSettings_(ss), n: { docs: 0, review: 0, back: 0, approved: 0, published: 0, check: 0, errors: 0, drafts: 0 } };
    const sh = ss.getSheetByName(FLOW.contentSheet);
    const history = ss.getSheetByName(FLOW.historySheet);
    const rows = sh.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!String(r[KC.id]).trim()) continue;
      let out;
      try {
        out = advance_(r, ctx);
      } catch (e) {
        out = { note: "Error: " + e.message };
        ctx.n.errors++;
      }
      if (!out) continue;
      if (out.to) {
        history.appendRow([new Date(), r[KC.id], out.from, out.to, out.detail || ""]);
        r[KC.stage] = out.to;
      }
      r[KC.note] = out.note || "";
      sh.getRange(i + 1, 1, 1, r.length).setValues([r]);
    }
    const n = ctx.n;
    const text = "Advanced items: " + n.docs + " doc(s) created, " + n.review + " sent for review, " + n.back + " back to drafting, " + n.approved + " approved, " + n.published + " published; " + n.check + " to check, " + n.errors + " error(s). " + n.drafts + " draft email(s) prepared; nothing was sent or published.";
    console.log(text);
    return n;
  } finally {
    lock.releaseLock();
  }
}

/** One step for one item, or null when it waits for a person. Changes r in place. */
function advance_(r, ctx) {
  const stage = String(r[KC.stage]).trim();
  if (stage === "Idea" || stage === "Published") return null;
  if (!String(r[KC.title]).trim()) { ctx.n.check++; return { note: "Check: title missing" }; }
  if (stage === "Accepted") return fromAccepted_(r, ctx);
  if (stage === "Drafting") return fromDrafting_(r, ctx);
  if (stage === "In review") return fromReview_(r, ctx);
  if (stage === "Approved") return fromApproved_(r, ctx);
  ctx.n.check++;
  return { note: "Check: unknown stage " + stage };
}

/** Accepted → Drafting: a copy of the template in the Drafts folder, reused if a run stopped half-way. */
function fromAccepted_(r, ctx) {
  // Step 2: name = "<ID> <Title>". Reuse a file with that name in the Drafts folder, otherwise copy the template there and replace {{TITLE}} and {{AUTHOR}}. Write the Doc ID and return { from: "Accepted", to: "Drafting", detail, note }.
  return { note: "Creating drafts is not built yet" };
}

/** Drafting → In review: only when the author says Ready and the draft passes the checks. */
function fromDrafting_(r, ctx) {
  // Step 3: wait unless Ready is Yes; check the draft with draftProblem_(); prepare a review draft email to the reviewer and move to In review.
  return null;
}

/** The reason a draft is not ready, or "" when it is. */
function draftProblem_(text, minWords) {
  const words = String(text).split(/\s+/).filter(Boolean).length;
  if (words < minWords) return words + " words; at least " + minWords + " needed";
  if (/\bTODO\b/.test(text)) return "remove TODO notes";
  return "";
}

/** In review → Approved or back to Drafting, following the reviewer's decision. */
function fromReview_(r, ctx) {
  // Step 4: Approved → Approved; Changes requested → draft to the author with the comments, clear Ready and Decision, back to Drafting; anything else → Check decision.
  return null;
}

/** Approved → Published: when a person has published it and pasted the URL, prepare the announcement draft. */
function fromApproved_(r, ctx) {
  // Step 4: once a https:// Published URL is pasted, prepare the announcement draft and move to Published.
  return null;
}

/** Menu: items per stage in the log. */
function stageSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FLOW.contentSheet).getDataRange().getValues().slice(1).filter(r => String(r[KC.id]).trim());
  const text = "Stages: " + FLOW.stages.map(s => s + " " + rows.filter(r => r[KC.stage] === s).length).join(" · ");
  console.log(text);
  return text;
}

/** Settings: folder, template, reviewer, announcement address and minimum words. */
function readSettings_(ss) {
  const s = {};
  ss.getSheetByName(FLOW.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = String(r[1]).trim(); });
  ["Drafts Folder ID", "Template Doc ID", "Reviewer Email", "Announce To"].forEach(k => {
    if (!s[k]) throw new Error("Missing setting: " + k + ". Nothing was changed.");
  });
  return { draftsFolderId: s["Drafts Folder ID"], templateId: s["Template Doc ID"], reviewer: s["Reviewer Email"], announceTo: s["Announce To"], minWords: Number(s["Minimum words"]) || 50 };
}
