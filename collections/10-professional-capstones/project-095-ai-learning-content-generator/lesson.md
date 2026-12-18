# Project 95 — AI-Assisted Learning Content Generator

A lesson studio in Google Sheets. Each Requests row asks for a lesson: topic, audience, minutes and two to five objectives. Gemini drafts an outline, worked examples, a quiz and resources to look up; code checks that the minutes add up, that every objective is quizzed, that no question repeats a choice and that no links were invented, then writes a draft Doc marked as not approved. A reviewer writes Approve or Revise with a note: approved lessons go to the Library once, and sent-back lessons are drafted again with the note.

## Architecture

- **Check the request** — Nothing is sent for a bad request. (input: Requests row; output: A request that can be met)
- **Ask for a lesson** — Schema sized to the objectives. (input: Topic, audience, minutes, objectives; output: Lesson JSON)
- **Check the lesson** — Totals, coverage, duplicates, links. (input: Lesson JSON; output: Problems or none)
- **Write the draft** — Marked as not approved. (input: A lesson that fits; output: DRAFT Doc)
- **Review** — Each version recorded once. (input: Approve or Revise; output: Library or a new version)

## Code walkthrough

### 1. Check the request first (Code.gs lines 83–92)

```javascript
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
```

A topic, whole minutes from 10 to 90 and two to five objectives are required. A request for a new version must carry the reviewer's note.

- **Why:** A request that cannot be met costs money and produces a draft nobody can use. Checking first means L-3 is never sent.
- **Input:** L-3: 120 minutes
- **Output:** Check: Minutes must be a whole number from 10 to 90
- **Watch out:** Sending first and checking later pays for drafts that will be rejected.
- **Modify it:** Allow longer lessons with STUDIO.maxMinutes.

### 2. Ask for a lesson (Code.gs lines 62–79)

```javascript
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
```

The request is fenced as data, with the reviewer's note for a new version. The schema limits objective numbers to the request. A failure, a missing pasted answer or a lesson with problems becomes a status; only a lesson that fits becomes a Doc.

- **Why:** Every outcome is visible in the sheet, and nothing half-checked is written.
- **Input:** L-1: 30 minutes, three objectives
- **Output:** Ready for review, DRAFT L-1 v1
- **Watch out:** Dropping the reviewer note would draft the same lesson again.
- **Modify it:** Add a reading level to the request (Exercise 5).

### 3. What the schema cannot check (Code.gs lines 116–128)

```javascript
function lessonProblems_(lesson, minutes, count) {
  const out = [];
  const total = lesson.outline.reduce((s, x) => s + x.minutes, 0);
  if (total !== minutes) out.push("the outline adds up to " + total + " minutes, not " + minutes);
  for (let k = 1; k <= count; k++) {
    if (!lesson.quiz.some(q => q.objective === k)) out.push("objective " + k + " has no quiz question");
  }
  lesson.quiz.forEach((q, k) => {
    const seen = q.choices.map(c => c.trim().toLowerCase());
    if (seen.some((c, j) => seen.indexOf(c) !== j)) out.push("question " + (k + 1) + " repeats a choice");
  });
  const texts = lesson.resources.map(x => x.title).concat(lesson.examples.map(x => x.text));
  if (texts.some(t => /https?:\/\/|www\./i.test(t))) out.push("links are not accepted; resources are titles to look up");
```

The outline minutes must add up to the request; every objective needs at least one question; no question may repeat a choice; resources and examples may not contain links.

- **Why:** A schema checks shapes, not sums or coverage. Links invented by a model may not exist, so resources are titles a person looks up.
- **Input:** L-2: outline 10 + 15 for a 20-minute lesson
- **Output:** Check: the outline adds up to 25 minutes, not 20
- **Watch out:** Missing the www. pattern lets links like www.example.com through (Exercise 4).
- **Modify it:** Change L-2 to 25 minutes (Experiment 1).

### 4. A draft that says it is a draft (Code.gs lines 133–148)

```javascript
function writeDraft_(folder, r, version, lesson, objectives) {
  const name = "DRAFT " + r[RQ.id] + " v" + version + " " + String(r[RQ.topic]).trim();
  const found = folder.getFilesByName(name);
  let doc;
  if (found.hasNext()) {
    doc = DocumentApp.openById(found.next().getId());
    doc.getBody().clear();
  } else {
    doc = DocumentApp.create(name);
    DriveApp.getFileById(doc.getId()).moveTo(folder);
  }
  const H = DocumentApp.ParagraphHeading;
  const body = doc.getBody();
  body.appendParagraph(lesson.title).setHeading(H.TITLE);
  body.appendParagraph(STUDIO.banner);
  body.appendParagraph("For " + String(r[RQ.audience]).trim() + ", " + r[RQ.minutes] + " minutes. Version " + version + ".");
```

The Doc is named DRAFT <id> v<version> <topic>. A file with that name left by a stopped run is cleared and reused; otherwise a new Doc is created and moved into the drafts folder. The title is followed by the not-approved banner.

- **Why:** Anyone who opens the Doc sees at once that it has not been reviewed, and versions never overwrite each other.
- **Input:** L-1 version 1
- **Output:** DRAFT L-1 v1 Spreadsheet formulas basics
- **Watch out:** A draft without the banner can be mistaken for an approved lesson.
- **Modify it:** Change the banner wording (Exercise 2).

### 5. Approve once, revise with a note (Code.gs lines 172–210)

```javascript
function applyReviews() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Reviews are being applied by another run. Nothing was changed.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(STUDIO.requestSheet);
    const rows = sh.getDataRange().getValues();
    const lib = ss.getSheetByName(STUDIO.librarySheet);
    const recorded = lib.getDataRange().getValues().slice(1).map(x => x[1] + " v" + x[4]);
    const me = Session.getActiveUser().getEmail();
    const n = { approved: 0, revise: 0, check: 0 };
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (String(r[RQ.status]).trim() !== "Ready for review") continue;
      const review = String(r[RQ.review]).trim();
      const key = r[RQ.id] + " v" + r[RQ.version];
      if (review === "Approve") {
        if (recorded.indexOf(key) < 0) {
          const file = DriveApp.getFileById(String(r[RQ.doc]));
          const doc = DocumentApp.openById(file.getId());
          doc.getBody().replaceText(escapeRegex_(STUDIO.banner), "Approved by " + me + " on " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMMM yyyy") + ".");
          doc.saveAndClose();
          file.setName(file.getName().replace(/^DRAFT /, ""));
          lib.appendRow([new Date(), r[RQ.id], file.getName(), file.getUrl(), r[RQ.version], me]);
          recorded.push(key);
        }
        sh.getRange(i + 1, RQ.status + 1).setValue("Approved");
        audit_(ss, r[RQ.id], "Approved", key + " by " + me);
        n.approved++;
      } else if (review === "Revise") {
        if (!String(r[RQ.note]).trim()) {
          audit_(ss, r[RQ.id], "Check", "Revise needs a reviewer note");
          n.check++;
          continue;
        }
        sh.getRange(i + 1, RQ.status + 1).setValue("Revision requested");
```

Under a lock, each Ready for review row is read. Approve replaces the banner with who approved it and when, removes DRAFT from the name and adds a Library row unless that request and version are already there. Revise needs a note and sends the row back.

- **Why:** The Library only holds reviewed lessons, each once, even if a run stopped halfway; a Revise without a note would only produce the same draft again.
- **Input:** L-4 Approve, L-5 Revise with a note
- **Output:** Reviews: 1 approved, 1 sent back, 0 to check (Revise needs a reviewer note). Nothing was shared or published.
- **Watch out:** Without the recorded check, a second run after a stop adds the lesson twice (Investigation 3).
- **Modify it:** Approve L-5 instead (Experiment 5).

## Guided build

1. **Look at the requests** — Open Requests and the Drive tab. Expected: Which request can never be met? Checkpoint: The sheets are loaded
2. **Write the draft Doc** — Write writeDraft_(). Click Check Step. Expected: DRAFT L-1 v1 appears with the banner. Checkpoint: A draft Doc is written
3. **Check the lesson** — Write lessonProblems_(). Click Check Step. Expected: L-2 is marked: 25 minutes, not 20. Checkpoint: Lessons are checked
4. **Apply reviews** — Write applyReviews(). Click Check Step, then run it twice. Expected: L-4 in the Library once; L-5 sent back. Checkpoint: Reviews are applied once

## Reflection

- Which lessons in your work could start as an AI draft?
- Who should review them?
- Which mistakes could your code catch?
- What would you never let a model decide in a lesson?
- How would you collect feedback from learners?

