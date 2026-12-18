# Project 48 — Training Attendance and Completion Tracker

A training tracker that imports sign-ins from a Google Form into an attendance log, each response once, and builds a completion report for every learner on the roster: required sessions attended, optional sessions, assignments passed, average score, and a status of Complete, In progress, At risk or Not started with the reasons spelled out.

## Architecture

- **New sign-ins** — Each response once. (input: The form; output: Log rows)
- **Classify** — Roster and sessions decide. (input: Email, session; output: Recorded, Duplicate, Not on roster, Unknown session)
- **Combine sheets** — Recorded rows only. (input: Log, scores; output: attended and scores per learner)
- **Status rules** — Complete, At risk, Not started, In progress. (input: One learner; output: Status and notes)
- **Completion Report** — Rebuilt each run. (input: Rows; output: Report sheet)

## Code walkthrough

### 1. Each response once (Code.gs lines 38–50)

```javascript
  const known = new Set(existing.map(r => String(r[0])));
  const seen = new Set(existing.filter(r => r[4] === "Recorded").map(r => r[2] + "|" + r[3]));
  const added = [];
  FormApp.openById(settings.formId).getResponses().forEach(resp => {
    if (known.has(resp.getId())) return;
    const a = {};
    resp.getItemResponses().forEach(ir => { a[ir.getItem().getTitle()] = ir.getResponse(); });
    const email = String(a[TRAIN_CONFIG.questions.email] || "").trim().toLowerCase();
    const session = sessions.find(s => s.title === String(a[TRAIN_CONFIG.questions.session] || "").trim());
    const result = classifySignIn(email, session, roster, seen);
    added.push([resp.getId(), resp.getTimestamp(), email, session ? session.code : String(a[TRAIN_CONFIG.questions.session] || ""), result]);
  });
  if (added.length) log.getRange(log.getLastRow() + 1, 1, added.length, TRAIN_CONFIG.logHeaders.length).setValues(added);
```

Response IDs already in the log are skipped. Each new response's answers are read by title, the email is trimmed and lower-cased, and the session title is matched to a session code. All new rows are appended in one setValues() call below the last row.

- **Why:** The log is the record of who came; it must never get the same sign-in twice.
- **Input:** 10 responses, 4 in the log
- **Output:** 6 new log rows
- **Watch out:** Rebuilding the log from the form each time would lose any correction typed into it.
- **Modify it:** Ignore sign-ins more than a day after the session date.

### 2. Classify a sign-in (Code.gs lines 57–63)

```javascript
function classifySignIn(email, session, roster, seen) {
  if (!roster[email]) return "Not on roster";
  if (!session) return "Unknown session";
  const key = email + "|" + session.code;
  if (seen.has(key)) return "Duplicate";
  seen.add(key);
  return "Recorded";
```

A sign-in from someone not on the roster, or for a session title the sheet does not know, is logged but not counted. The first sign-in per person and session is Recorded; any later one is a Duplicate. seen starts with the Recorded rows already in the log.

- **Why:** Every response is kept, but only real attendance counts.
- **Input:** keiko, Formulas lab (second time)
- **Output:** Duplicate
- **Watch out:** Checking duplicates before the roster would hide that Omar is not enrolled.
- **Modify it:** Add a Wrong day result.

### 3. Combine the sheets per learner (Code.gs lines 74–78)

```javascript
  const attended = {}, scores = {};
  logSheet_(ss).getDataRange().getValues().slice(1).filter(r => r[4] === "Recorded").forEach(r => { (attended[r[2]] = attended[r[2]] || new Set()).add(r[3]); });
  sheet_(ss, TRAIN_CONFIG.scoresSheet).getDataRange().getValues().slice(1).forEach(r => {
    const email = String(r[0]).trim().toLowerCase();
    if (email && r[2] !== "") (scores[email] = scores[email] || {})[String(r[1]).trim()] = Number(r[2]);
```

Recorded log rows become a Set of session codes per email. Score rows become a map of assignment to score per email. Blank scores are not scores.

- **Why:** Each learner's evidence is gathered once, then judged by learnerStatus().
- **Input:** Log and Scores
- **Output:** attended["ana…"] = {S1, S2, S3}; scores["ana…"] = { Quiz 1: 92, Project: 85 }
- **Watch out:** Counting Duplicate rows would let one person attend twice.
- **Modify it:** Keep the best score when an assignment is submitted twice.

### 4. The status rules (Code.gs lines 98–125)

```javascript
function learnerStatus(attended, scores, sessions, assignments, passScore, today) {
  const required = sessions.filter(s => s.required);
  const missed = required.filter(s => s.date < today && !attended.has(s.code));
  const notes = [];
  if (missed.length) notes.push("Missed " + missed.map(s => s.title).join(", "));
  let passed = 0;
  const done = [];
  assignments.forEach(a => {
    const score = scores[a.name];
    if (score === undefined) {
      if (a.due < today) notes.push(a.name + " overdue");
      else notes.push(a.name + " due " + Utilities.formatDate(a.due, Session.getScriptTimeZone(), TRAIN_CONFIG.dateFormat));
      return;
    }
    done.push(score);
    if (score >= passScore) passed++;
    else notes.push(a.name + " score " + score + " is below " + passScore);
  });
  const reqCount = required.filter(s => attended.has(s.code)).length;
  const optional = sessions.filter(s => !s.required && attended.has(s.code)).length;
  const average = done.length ? Math.round(10 * done.reduce((x, y) => x + y, 0) / done.length) / 10 : "";
  const atRisk = missed.length || notes.some(n => / overdue$| is below /.test(n));
  let status;
  if (reqCount === required.length && passed === assignments.length) status = "Complete";
  else if (atRisk) status = "At risk";
  else if (!attended.size && !done.length) status = "Not started";
  else status = "In progress";
  return { required: reqCount + " of " + required.length, optional: optional, passed: passed + " of " + assignments.length, average: average, status: status, notes: status === "Complete" ? "" : notes.join("; ") };
```

Required sessions in the past that were not attended are missed. Each assignment is passed, below the pass mark, overdue (no score and due before today) or simply due later. Complete needs every required session and every assignment passed; any missed session, low score or overdue assignment is At risk; no activity at all is Not started; anything else is In progress.

- **Why:** The order matters: a learner can be both active and at risk, and the report should say at risk.
- **Input:** Ben: Kick-off only, Quiz 1 64
- **Output:** At risk: Missed Formulas lab; Quiz 1 score 64 is below 70; Project due 20 Mar
- **Watch out:** Treating a future assignment as missing would put everyone at risk.
- **Modify it:** Add a Needs review status for scores within 5 points of the pass mark.

### 5. Rebuild the report (Code.gs lines 87–91)

```javascript
  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);
  if (!sh) sh = ss.insertSheet(TRAIN_CONFIG.reportSheet);
  sh.clearContents();
  sh.getRange(1, 1, rows.length + 1, TRAIN_CONFIG.reportHeaders.length).setValues([TRAIN_CONFIG.reportHeaders].concat(rows));
  sh.setFrozenRows(1);
```

The report is cleared and written again with headers and one row per learner, in roster order.

- **Why:** The report is derived from the log and scores; the log is the record.
- **Input:** 5 rows
- **Output:** Completion Report
- **Watch out:** Notes typed into the report are lost on the next run.
- **Modify it:** Sort the report with At risk first.

## Guided build

1. **Look at the programme** — Open Roster, Sessions, Assignments, Scores, Attendance Log and the Forms tab. Expected: Which sessions are required? Checkpoint: The programme is loaded
2. **Classify sign-ins** — Write classifySignIn(). Click Check Step: it runs importSignIns. Expected: Four recorded, one duplicate, one not on roster. Checkpoint: Sign-ins are imported and classified
3. **Status rules** — Write learnerStatus(). Click Check Step: it builds the report, which imports first. Expected: Two Complete, one In progress, two At risk. Checkpoint: The report is right
4. **Run everything again** — Click Check Step: it imports and then builds the report twice. Expected: No new log rows; the same report. Checkpoint: Repeated runs change nothing

## Reflection

- How do you track attendance today?
- What should count as complete in your programme?
- Who acts when someone is at risk?
- Should late sign-ins count?
- What would learners like to see about their own progress?

