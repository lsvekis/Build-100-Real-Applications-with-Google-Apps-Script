# Project 78 — AI Personal Study Assistant

A study assistant that turns your notes (one Google Doc, one heading per topic) into multiple-choice practice questions. Every question must quote the sentence of your notes that proves its answer; questions whose quote is not in the notes, whose choices repeat or that were already asked are rejected and reported. You answer in the sheet and the code marks your answers and keeps a score per topic. Unchanged topics cost nothing; when notes change you are told, and old questions are never deleted for you.

## Architecture

- **Read the notes** — One topic per heading. (input: STUDY_DOC_ID; output: Topics with text)
- **Find new topics** — Unchanged skipped; changed reported. (input: Topics sheet; output: Topics to ask about)
- **Ask for questions** — Four choices, index 0–3. (input: Topic text; output: Up to 3 questions)
- **Check each question** — Quote, choices, duplicates. (input: Question; output: Kept or rejected)
- **Mark answers** — Code compares letters. (input: My answer; output: Result and Score)

## Code walkthrough

### 1. Headings make topics (Code.gs lines 86–97)

```javascript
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
```

Paragraphs are read in order. A Heading 1 or Heading 2 starts a new topic; every other non-empty paragraph is added to the current topic. Text before the first heading (such as the title) is ignored, and topics without text are left out.

- **Why:** Your notes already have structure. Using it keeps each request small and each question tied to one topic.
- **Input:** Biology notes
- **Output:** Photosynthesis, Cell respiration, The water cycle
- **Watch out:** Sending the whole document at once mixes topics and makes the quote check weaker.
- **Modify it:** Also accept Heading 3 as a topic.

### 2. A strict question shape (Code.gs lines 101–115)

```javascript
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
```

At most three questions per topic, each with exactly four choices and an integer answer from 0 to 3, plus an explanation and the source quote.

- **Why:** An answer index of 4 or a question with three choices would break the quiz. The schema refuses them before anything is written.
- **Input:** answer: 4
- **Output:** answer.questions[1].answer is above 3
- **Watch out:** Without minItems and maxItems the A–D columns would not line up.
- **Modify it:** Ask for 2 questions per topic (Experiment 1).

### 3. Every question must stay in the notes (Code.gs lines 126–130)

```javascript
function checkQuestion(q, notes, asked) {
  const choices = q.choices.map(norm_);
  if (choices.filter((c, i) => choices.indexOf(c) === i).length !== 4) return "choices repeat in \"" + q.question + "\"";
  if (norm_(notes).indexOf(norm_(q.sourceQuote)) < 0) return "quote not in the notes for \"" + q.question + "\"";
  if (asked.indexOf(norm_(q.question)) >= 0) return "duplicate question \"" + q.question + "\"";
```

After normalizing, the four choices must be different, the source quote must be found in the topic's notes, and the question must not have been asked before. The first problem found is the reason it is rejected.

- **Why:** A practice question about something you never studied wastes time and can teach something wrong. The quote ties each question to a sentence you wrote.
- **Input:** Why do leaves look green?
- **Output:** quote not in the notes for "Why do leaves look green?"
- **Watch out:** Dropping the quote check lets questions from outside the notes in (Investigation 2).
- **Modify it:** Also reject questions longer than 150 characters.

### 4. The code marks the answers (Code.gs lines 140–164)

```javascript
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
```

Each My answer is upper-cased and compared with the Correct letter. Anything other than A to D gets a hint instead of a mark. Answered and correct counts are kept per topic and turned into whole percentages.

- **Why:** Marking is exact work. Code compares letters reliably, for free, and the same way every time.
- **Input:** My answer c for a B question
- **Output:** Wrong: the answer is B
- **Watch out:** Counting invalid entries as answered would lower the score unfairly.
- **Modify it:** Point to the source sentence when an answer is wrong (Exercise 5).

### 5. New, unchanged or changed (Code.gs lines 41–49)

```javascript
    const fingerprint = promptId_(s.text);
    const k = known[s.topic];
    if (k && k.fingerprint === fingerprint) {
      counts.unchanged++;
      return;
    }
    if (k && k.fingerprint) {
      counts.changed++;
      topics.getRange(k.row, 4).setValue("Notes changed: delete this topic's old questions if you want, then clear its Fingerprint to make new ones");
```

Each topic's text gets a fingerprint. The same fingerprint means nothing to do. A different one means you edited the notes: the topic is reported, but its old questions and your answers stay until you decide.

- **Why:** Your answers are your progress. The script must not delete them because a sentence changed.
- **Input:** Cell respiration with an older fingerprint
- **Output:** Notes changed: delete this topic's old questions if you want, then clear its Fingerprint to make new ones
- **Watch out:** Treating every known topic as unchanged hides edits (Investigation 3).
- **Modify it:** Add a menu item that archives a topic's questions to another sheet.

## Guided build

1. **Look at the notes** — Open the Drive tab and the Biology notes Doc. Expected: How many topics will there be? Checkpoint: The sheets are ready
2. **Read the topics** — Write readSections_(). Click Check Step. Expected: Three requests; every proposed question is written (no checks yet). Checkpoint: Each topic is asked about
3. **Check each question** — Write checkQuestion(). Click Check Step. Expected: Seven questions kept, two rejected. Checkpoint: Only grounded questions are kept
4. **Mark the answers** — Write scoreQuiz(). Click Check Step. Expected: Photosynthesis 50%, Cell respiration 100%. Checkpoint: Answers are marked and scored

## Reflection

- How do you study today?
- Which notes would make good questions?
- How would you check a question before trusting it?
- What does your score per topic tell you?
- When should AI not write your practice questions?

