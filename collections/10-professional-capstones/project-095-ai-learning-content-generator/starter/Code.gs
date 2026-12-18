/**
 * Project 95 — AI-Assisted Learning Content Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const STUDIO = {
  requestSheet: "Requests",
  librarySheet: "Library",
  auditSheet: "Audit Log",
  minMinutes: 10,
  maxMinutes: 90,
  minObjectives: 2,
  maxObjectives: 5,
  banner: "AI draft for review. Not approved for learners.",
  instructions: "You write workplace lesson drafts for a human reviewer. Use only the request below. " +
    "Write an outline whose section minutes add up exactly to the requested minutes, one worked example per objective, " +
    "a quiz with at least one question per objective (objective is the objective's number), four different choices per question, " +
    "and resources as titles to look up, never links. If there is a reviewer note, follow it. Use plain, inclusive language.",
};
// Requests columns (0-based).
const RQ = { id: 0, topic: 1, audience: 2, minutes: 3, objectives: 4, status: 5, doc: 6, version: 7, review: 8, note: 9 };

/** Menu: drafts every new, waiting, failed or sent-back request. */
function generateDrafts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(STUDIO.requestSheet);
  const rows = sh.getDataRange().getValues();
  const folder = DriveApp.getFolderById(folderId_());
  const n = { ready: 0, check: 0, waiting: 0, failed: 0, tokens: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[RQ.id]).trim() || !wantsDraft_(r[RQ.status])) continue;
    const result = draftOne_(r, folder);
    n.tokens += result.tokens || 0;
    if (result.doc) {
      sh.getRange(i + 1, RQ.status + 1, 1, 5).setValues([[result.status, result.doc, result.version, "", ""]]);
      audit_(ss, r[RQ.id], "Draft v" + result.version + " ready", (Number(r[RQ.version]) > 0 ? "Revised after: " + String(r[RQ.note]).trim() : "First draft"));
      n.ready++;
    } else {
      sh.getRange(i + 1, RQ.status + 1).setValue(result.status);
      audit_(ss, r[RQ.id], result.status.split(":")[0].split(" ")[0], result.status);
      n[result.status.indexOf("Waiting") === 0 ? "waiting" : result.status.indexOf("Failed") === 0 ? "failed" : "check"]++;
    }
  }
  console.log("Drafts: " + n.ready + " ready for review, " + n.check + " to check, " + n.waiting + " waiting, " + n.failed + " failed (" + n.tokens + " tokens). Nothing reaches learners until a reviewer approves.");
  return n;
}

/** New, sent back, waiting for a pasted answer, or failed (asking again is safe). */
function wantsDraft_(status) {
  const s = String(status).trim();
  return s === "" || s === "New" || s === "Revision requested" || s.indexOf("Waiting") === 0 || s.indexOf("Failed") === 0;
}

/** One request → { status, doc?, version?, tokens? }. */
function draftOne_(r, folder) {
  const problems = requestProblems_(r);
  if (problems.length) return { status: "Check: " + problems.join("; ") };
  const objectives = objectivesOf_(r[RQ.objectives]);
  const version = (Number(r[RQ.version]) || 0) + 1;
  const data = ["Request " + r[RQ.id], "Topic: " + String(r[RQ.topic]).trim(), "Audience: " + String(r[RQ.audience]).trim(), "Minutes: " + r[RQ.minutes], "Objectives:"]
    .concat(objectives.map((o, k) => (k + 1) + ". " + o));
  if (version > 1) data.push("Reviewer note: " + String(r[RQ.note]).trim());
  let answer;
  try {
    answer = askGemini_(buildPrompt_(STUDIO.instructions, data.join("\n")), lessonSchema(objectives.length), r[RQ.id] + " " + r[RQ.topic]);
  } catch (e) {
    return { status: "Failed: " + e.message };
  }
  if (!answer) return { status: "Waiting for the AI answer (see AI Exchange)" };
  const bad = lessonProblems_(answer.data, Number(r[RQ.minutes]), objectives.length);
  if (bad.length) return { status: "Check: " + bad.join("; "), tokens: answer.tokens };
  return { status: "Ready for review", doc: writeDraft_(folder, r, version, answer.data, objectives), version: version, tokens: answer.tokens };
}

/** What is wrong with a request before anything is sent. */
function requestProblems_(r) {
  const out = [];
  if (!String(r[RQ.topic]).trim()) out.push("add a topic");
  const m = r[RQ.minutes];
  if (typeof m !== "number" || Math.floor(m) !== m || m < STUDIO.minMinutes || m > STUDIO.maxMinutes) {
    out.push("Minutes must be a whole number from " + STUDIO.minMinutes + " to " + STUDIO.maxMinutes);
  }
  const count = objectivesOf_(r[RQ.objectives]).length;
  if (count < STUDIO.minObjectives || count > STUDIO.maxObjectives) out.push("list " + STUDIO.minObjectives + " to " + STUDIO.maxObjectives + " objectives, one per line");
  if (Number(r[RQ.version]) > 0 && !String(r[RQ.note]).trim()) out.push("a new version needs a reviewer note");
  return out;
}

function objectivesOf_(text) {
  return String(text).split("\n").map(s => s.trim()).filter(Boolean);
}

/** The JSON schema for a lesson with count objectives. */
function lessonSchema(count) {
  const str = (max) => ({ type: "string", maxLength: max });
  return {
    type: "object", required: ["title", "outline", "examples", "quiz", "resources"],
    properties: {
      title: str(80),
      outline: { type: "array", minItems: 2, maxItems: 8, items: { type: "object", required: ["heading", "minutes", "points"], properties: { heading: str(80), minutes: { type: "integer", minimum: 1, maximum: STUDIO.maxMinutes }, points: { type: "array", minItems: 1, maxItems: 5, items: str(200) } } } },
      examples: { type: "array", minItems: 1, maxItems: STUDIO.maxObjectives, items: { type: "object", required: ["objective", "text"], properties: { objective: { type: "integer", minimum: 1, maximum: count }, text: str(400) } } },
      quiz: { type: "array", minItems: count, maxItems: 10, items: { type: "object", required: ["objective", "question", "choices", "answer", "explanation"], properties: { objective: { type: "integer", minimum: 1, maximum: count }, question: str(200), choices: { type: "array", minItems: 4, maxItems: 4, items: str(100) }, answer: { type: "integer", minimum: 0, maximum: 3 }, explanation: str(300) } } },
      resources: { type: "array", maxItems: 5, items: { type: "object", required: ["title", "kind"], properties: { title: str(120), kind: { type: "string", enum: ["Article", "Video", "Book", "Course", "Internal page"] } } } },
    },
  };
}

/** Checks the schema cannot express: minutes, quiz coverage, distinct choices, no links. */
function lessonProblems_(lesson, minutes, count) {
  // Step 3: the outline minutes must add up to the requested minutes, every objective needs a quiz question, no question may repeat a choice, and resources and examples may not contain links. Return the list of problems.
  return [];
}

/** Writes the draft Doc in the folder; a file with the same name (left by a stopped run) is reused. */
function writeDraft_(folder, r, version, lesson, objectives) {
  // Step 2: reuse a file named DRAFT <id> v<version> <topic> in the folder (clear its body) or create the Doc and move it there; write the title, STUDIO.banner, the objectives, outline, examples, quiz, answer key and resources; save and return the Doc ID.
  throw new Error("writeDraft_ is not built yet.");
}

/** Menu: Approve records the lesson in the Library once; Revise with a note sends it back. */
function applyReviews() {
  // Step 4: under a script lock, for each Ready for review row: Approve → replace the banner, drop DRAFT from the name, add one Library row per request and version, status Approved; Revise with a note → Revision requested; Revise without a note → count it to check.
  console.log("applyReviews is not built yet.");
  return null;
}

function escapeRegex_(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function folderId_() {
  const id = PropertiesService.getScriptProperties().getProperty("LESSON_FOLDER_ID");
  if (!id) throw new Error("Add LESSON_FOLDER_ID in Script Properties: the ID of the folder for lesson drafts.");
  return id;
}

function audit_(ss, id, event, detail) {
  ss.getSheetByName(STUDIO.auditSheet).appendRow([new Date(), id, event, detail]);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Lesson Studio")
    .addItem("Generate drafts", "generateDrafts")
    .addItem("Apply reviews", "applyReviews")
    .addToUi();
}
