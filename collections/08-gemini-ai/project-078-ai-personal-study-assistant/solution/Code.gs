/**
 * Project 78 — AI Personal Study Assistant.
 *
 * Turns your study notes (one Google Doc, one heading per topic) into
 * multiple-choice practice questions. Each question must quote the sentence
 * of your notes it is based on; questions whose quote is not in the notes,
 * whose choices repeat or that duplicate an earlier question are rejected,
 * not shown. You answer in the sheet, and the code marks your answers and
 * keeps a score per topic. Unchanged topics cost nothing; changed notes are
 * reported, and old questions are never deleted for you. The notes Doc is
 * only read. Gemini.gs holds the shared client.
 */
const STUDY = {
  docProperty: "STUDY_DOC_ID",
  topicsSheet: "Topics",
  questionsSheet: "Questions",
  scoreSheet: "Score",
  perTopic: 3,
  instructions: [
    "Write multiple-choice practice questions about the topic below, using only the notes given.",
    "Each question has exactly 4 different choices and one correct answer (answer is its index, 0 to 3).",
    "sourceQuote is the exact sentence from the notes that proves the answer. explanation says why in one sentence.",
    "Do not ask about anything the notes do not say.",
  ].join("\n"),
};
const LETTERS = ["A", "B", "C", "D"];

/** Menu: make questions for every new topic in the notes. */
function makeQuestions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const docId = PropertiesService.getScriptProperties().getProperty(STUDY.docProperty);
  if (!docId) throw new Error("Add " + STUDY.docProperty + " in Script Properties: the ID of your notes Doc.");
  const sections = readSections_(DocumentApp.openById(docId).getBody());
  const topics = sheet_(ss, STUDY.topicsSheet, ["Topic", "Fingerprint", "Questions", "Status"]);
  const questions = sheet_(ss, STUDY.questionsSheet, ["Topic", "Question", "A", "B", "C", "D", "Correct", "Explanation", "Source", "My answer", "Result"]);
  const known = {};
  topics.getDataRange().getValues().slice(1).forEach((r, i) => { known[r[0]] = { row: i + 2, fingerprint: r[1] }; });
  const asked = questions.getDataRange().getValues().slice(1).map(r => norm_(r[1]));
  const counts = { made: 0, rejected: 0, unchanged: 0, changed: 0, waiting: 0, failed: 0, tokens: 0 };
  sections.forEach(s => {
    const fingerprint = promptId_(s.text);
    const k = known[s.topic];
    if (k && k.fingerprint === fingerprint) {
      counts.unchanged++;
      return;
    }
    if (k && k.fingerprint) {
      counts.changed++;
      topics.getRange(k.row, 4).setValue("Notes changed: delete this topic's old questions if you want, then clear its Fingerprint to make new ones");
      return;
    }
    const row = k ? k.row : topics.getLastRow() + 1;
    try {
      const answer = askGemini_(buildPrompt_(STUDY.instructions + "\nTopic: " + s.topic, s.text), questionSchema(), s.topic);
      if (!answer) {
        counts.waiting++;
        topics.getRange(row, 1, 1, 4).setValues([[s.topic, "", 0, "Waiting for a pasted answer in AI Exchange"]]);
        return;
      }
      counts.tokens += answer.tokens;
      const kept = [], reasons = [];
      answer.data.questions.forEach(q => {
        const why = checkQuestion(q, s.text, asked);
        if (why) {
          reasons.push(why);
          return;
        }
        asked.push(norm_(q.question));
        kept.push([s.topic, q.question].concat(q.choices, [LETTERS[q.answer], q.explanation, q.sourceQuote, "", ""]));
      });
      if (kept.length) questions.getRange(questions.getLastRow() + 1, 1, kept.length, 11).setValues(kept);
      counts.made += kept.length;
      counts.rejected += reasons.length;
      topics.getRange(row, 1, 1, 4).setValues([[s.topic, fingerprint, kept.length, kept.length + " question(s)" + (reasons.length ? "; rejected: " + reasons.join("; ") : "")]]);
    } catch (e) {
      counts.failed++;
      topics.getRange(row, 1, 1, 4).setValues([[s.topic, "", 0, "Failed: " + e.message]]);
    }
  });
  const message = "Made " + counts.made + " question(s) for " + sections.length + " topic(s): " + counts.rejected + " rejected, " + counts.unchanged + " unchanged, " + counts.changed + " changed" + (counts.failed ? ", " + counts.failed + " failed" : "") + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens).";
  console.log(message);
  return counts;
}

/** The notes as [{ topic, text }]: one section per heading, text joined by new lines. */
function readSections_(body) {
  const sections = [];
  body.getParagraphs().forEach(p => {
    const text = p.getText().trim();
    const heading = String(p.getHeading());
    if (/^HEADING[12]$/.test(heading)) {
      if (text) sections.push({ topic: text, lines: [] });
    } else if (text && sections.length) {
      sections[sections.length - 1].lines.push(text);
    }
  });
  return sections.filter(s => s.lines.length).map(s => ({ topic: s.topic, text: s.lines.join("\n") }));
}

/** The JSON shape of one topic's questions. */
function questionSchema() {
  return {
    type: "object",
    required: ["questions"],
    properties: {
      questions: {
        type: "array",
        maxItems: STUDY.perTopic,
        items: {
          type: "object",
          required: ["question", "choices", "answer", "explanation", "sourceQuote"],
          properties: {
            question: { type: "string", maxLength: 200 },
            choices: { type: "array", minItems: 4, maxItems: 4, items: { type: "string", maxLength: 100 } },
            answer: { type: "integer", minimum: 0, maximum: 3 },
            explanation: { type: "string", maxLength: 300 },
            sourceQuote: { type: "string", maxLength: 300 },
          },
        },
      },
    },
  };
}

/** Why a question cannot be used, or "" when it can. */
function checkQuestion(q, notes, asked) {
  const choices = q.choices.map(norm_);
  if (choices.filter((c, i) => choices.indexOf(c) === i).length !== 4) return "choices repeat in \"" + q.question + "\"";
  if (norm_(notes).indexOf(norm_(q.sourceQuote)) < 0) return "quote not in the notes for \"" + q.question + "\"";
  if (asked.indexOf(norm_(q.question)) >= 0) return "duplicate question \"" + q.question + "\"";
  return "";
}

/** Lower case, single spaces, no full stop at the end. */
function norm_(s) {
  return String(s).toLowerCase().replace(/\s+/g, " ").trim().replace(/\.$/, "");
}

/** Menu: mark the answers in My answer and update the Score sheet (code, not AI). */
function scoreQuiz() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(STUDY.questionsSheet);
  const values = sh.getDataRange().getValues();
  const per = {};
  let answered = 0, correct = 0;
  values.slice(1).forEach((r, i) => {
    const mine = String(r[9]).trim().toUpperCase();
    if (!mine) return;
    let result;
    if (LETTERS.indexOf(mine) < 0) result = "Use A, B, C or D";
    else {
      const ok = mine === r[6];
      result = ok ? "Correct" : "Wrong: the answer is " + r[6];
      if (!per[r[0]]) per[r[0]] = { answered: 0, correct: 0 };
      per[r[0]].answered++;
      answered++;
      if (ok) {
        per[r[0]].correct++;
        correct++;
      }
    }
    sh.getRange(i + 2, 11).setValue(result);
  });
  const table = Object.keys(per).sort().map(t => [t, per[t].answered, per[t].correct, Math.round(100 * per[t].correct / per[t].answered)]);
  const out = sheet_(ss, STUDY.scoreSheet, ["Topic", "Answered", "Correct", "Score %"]);
  out.clearContents();
  out.getRange(1, 1, table.length + 1, 4).setValues([["Topic", "Answered", "Correct", "Score %"]].concat(table));
  console.log("Answered " + answered + " of " + (values.length - 1) + ": " + correct + " correct" + (answered ? " (" + Math.round(100 * correct / answered) + "%)" : "") + ".");
  return table;
}

/** A sheet by name, created with a header when missing. */
function sheet_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, header.length).setValues([header]);
  }
  return sh;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Study")
    .addItem("Make questions for new topics", "makeQuestions")
    .addItem("Mark my answers", "scoreQuiz")
    .addToUi();
}
