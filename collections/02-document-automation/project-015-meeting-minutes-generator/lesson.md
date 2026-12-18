# Project 15 — Meeting Minutes Generator

Turn structured meeting notes in a sheet into formatted Google Docs minutes: classify each note as discussion, decision or action, build bulleted and numbered sections and an action-item table sorted by due date, and append every new action item to a tracking sheet.

## Architecture

- **Meetings and notes** — Notes link to meetings by ID. (input: Meetings, Notes; output: Notes grouped by Meeting ID)
- **Classify** — Type first, then prefix, then discussion. (input: Type, Text; output: { type, text })
- **Sort actions** — A comparator decides the order. (input: Actions with due dates; output: Earliest first, undated last)
- **Build the minutes** — The whole structure is built in code. (input: Meeting and notes; output: A new Google Doc)
- **Track actions** — Append below what is already there. (input: New actions; output: Rows appended to Action Items)

## Code walkthrough

### 1. Classify a note (Code.gs lines 74–82)

```javascript
function classifyNote(type, text) {
  const given = String(type).trim().toLowerCase();
  let body = String(text).trim();
  const prefix = /^(action|decision)\s*:\s*/i.exec(body);
  if (prefix) {
    body = body.slice(prefix[0].length);
  }
  const kind = ["action", "decision", "discussion"].indexOf(given) >= 0 ? given : prefix ? prefix[1].toLowerCase() : "discussion";
  return { type: kind, text: body };
```

The regular expression looks for "action" or "decision" at the very start of the text, followed by a colon and optional spaces; the i flag ignores letter case. If it matches, the prefix is cut off. The kind is chosen in order: a valid Type column value, then the prefix, then "discussion".

- **Why:** People type notes quickly. Accepting a column or a prefix lets both styles work and keeps the text clean.
- **Input:** type "", text "Action: Book the demo room"
- **Output:** { type: "action", text: "Book the demo room" }
- **Watch out:** Without the i flag, "action:" in lower case stays discussion.
- **Modify it:** Add an "Info:" prefix that maps to discussion.

### 2. Group notes by meeting (Code.gs lines 86–98)

```javascript
function groupNotes(values) {
  const cols = findColumns(values[0], MIN_CONFIG.noteColumns, MIN_CONFIG.notesSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const id = String(row[cols["Meeting ID"]]).trim();
    const note = classifyNote(row[cols.Type], row[cols.Text]);
    if (!id || !note.text) return;
    note.owner = String(row[cols.Owner]).trim() || MIN_CONFIG.unassigned;
    note.due = row[cols.Due] instanceof Date ? row[cols.Due] : null;
    if (!map.has(id)) map.set(id, []);
    map.get(id).push(note);
  });
  return map;
```

Each note is classified, and empty ones are dropped. Owner falls back to Unassigned; Due is kept only if it is a real date. Notes are collected in a Map keyed by the trimmed Meeting ID, so " M-104 " and "M-104" are the same meeting. Order within a meeting is the sheet order.

- **Why:** One pass over Notes gives every meeting its notes, instead of searching the sheet once per meeting.
- **Input:** 9 note rows
- **Output:** Map { "M-101" → 5 notes, "M-102" → 4 notes }
- **Watch out:** A typo in Meeting ID creates a separate group that no meeting uses (investigation 1).
- **Modify it:** Report Note rows whose Meeting ID is not in Meetings.

### 3. Undated actions last (Code.gs lines 102–105)

```javascript
function sortActions(actions) {
  return actions.slice().sort((a, b) => {
    if (!a.due || !b.due) return (a.due ? 0 : 1) - (b.due ? 0 : 1);
    return a.due - b.due;
```

sort() calls the comparator with two actions. If either has no due date, (a.due ? 0 : 1) − (b.due ? 0 : 1) puts the dated one first (or keeps the order when both are undated). Otherwise subtracting dates gives milliseconds: negative puts a first. slice() sorts a copy so the caller's array is unchanged.

- **Why:** The most urgent action should be the first row people see.
- **Input:** [no date, Mar 20, Mar 19]
- **Output:** [Mar 19, Mar 20, no date]
- **Watch out:** null − date is a negative number, so without the first line undated actions come first (investigation 2).
- **Modify it:** Break ties on the same date by owner name.

### 4. Build the document in code (Code.gs lines 110–134)

```javascript
function buildMinutes_(meeting, notes, tz) {
  const name = "Minutes - " + meeting.title + " - " + Utilities.formatDate(meeting.date, tz, "yyyy-MM-dd");
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.getParagraphs()[0].setText(meeting.title).setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph("Date: " + Utilities.formatDate(meeting.date, tz, MIN_CONFIG.dateFormat) + " · Attendees: " + meeting.attendees.join(", "));

  addSection_(body, "Discussion", notes.filter(n => n.type === "discussion"), DocumentApp.GlyphType.BULLET, "No discussion notes.");
  addSection_(body, "Decisions", notes.filter(n => n.type === "decision"), DocumentApp.GlyphType.NUMBER, "No decisions recorded.");

  body.appendParagraph("Action items").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  const actions = sortActions(notes.filter(n => n.type === "action"));
  if (actions.length) {
    const rows = [["Action", "Owner", "Due"]].concat(actions.map(a =>
      [a.text, a.owner, a.due ? Utilities.formatDate(a.due, tz, MIN_CONFIG.dueFormat) : "No date"]));
    const table = body.appendTable(rows);
    const header = table.getRow(0);
    for (let c = 0; c < header.getNumCells(); c++) {
      header.getCell(c).setBackgroundColor(MIN_CONFIG.headerColor);
    }
  } else {
    body.appendParagraph("No action items.");
  }
  doc.saveAndClose();
  return doc;
```

DocumentApp.create() makes an empty document whose body has one empty paragraph; it becomes the TITLE. The details line follows. addSection_() adds Discussion (bullets) and Decisions (numbers). The action table is built from a 2D array: one header row and one row per sorted action; each header cell is shaded. saveAndClose() writes everything.

- **Why:** Minutes always have the same shape, so a template adds nothing; code guarantees the structure.
- **Input:** Meeting M-101 and its 5 notes
- **Output:** Minutes - Weekly Product Sync - 2026-03-16
- **Watch out:** appendTable() needs every row to be an array of strings of the same length.
- **Modify it:** Add a Next meeting line at the end.

### 5. A section with a fallback (Code.gs lines 138–144)

```javascript
function addSection_(body, title, notes, glyph, emptyText) {
  body.appendParagraph(title).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  if (!notes.length) {
    body.appendParagraph(emptyText);
    return;
  }
  notes.forEach(n => body.appendListItem(n.text).setGlyphType(glyph));
```

Each section starts with a HEADING1 paragraph. If there are no notes, a sentence such as "No decisions recorded." says so; otherwise every note becomes a list item with the given glyph.

- **Why:** An empty heading looks like a mistake; a sentence makes it clear nothing was decided.
- **Input:** "Decisions", 1 note, NUMBER
- **Output:** Heading + 1 numbered item
- **Watch out:** Passing the wrong glyph makes decisions look like discussion.
- **Modify it:** Add a Risks section with its own prefix.

### 6. Append to the tracker (Code.gs lines 61–63)

```javascript
  if (newActions.length) {
    const sheet = getOrCreateSheet_(ss, MIN_CONFIG.actionsSheet, MIN_CONFIG.actionHeaders);
    sheet.getRange(sheet.getLastRow() + 1, 1, newActions.length, MIN_CONFIG.actionHeaders.length).setValues(newActions);
```

Status and Minutes URL are written in one call. New action items are appended: getLastRow() is the last row with content, so the block starts one row below it. getOrCreateSheet_() makes the Action Items sheet with headers if it does not exist yet.

- **Why:** The tracker keeps history from earlier meetings; new items must never overwrite them.
- **Input:** 4 new actions, tracker with 1 earlier row
- **Output:** Rows 3–6 of Action Items
- **Watch out:** A fixed start row (2) overwrites earlier action items (investigation 3).
- **Modify it:** Add a Created On column to the tracker.

## Guided build

1. **Load meetings and notes** — Open the Data tab and click Load Sample Data. Expected: Meetings, Notes and Action Items sheets. Checkpoint: Data is loaded
2. **Group notes by meeting** — Read Meetings and group Notes by Meeting ID. Click Check Step. Expected: 4 meetings · notes for M-101 (5), M-102 (4). Checkpoint: Notes are grouped
3. **Classify and sort** — Write classifyNote() and sortActions(). Click Check Step. Expected: M-101: 2 discussion, 1 decision, 2 actions, with Book the demo room first. Checkpoint: Notes are classified and actions sorted
4. **Build the minutes** — Write buildMinutes_() and addSection_(). Click Check Step. Expected: Two minutes documents with lists and an action table. Checkpoint: Minutes are built
5. **Record status and track actions** — Write Status and Minutes URL and append the action items. Click Check Step (it runs twice). Expected: Four action items under the earlier one; the second run adds nothing. Checkpoint: Tracker and status are written

## Reflection

- Which categories do your own meeting notes need?
- Who should own an action that nobody volunteered for?
- How do you keep Meeting IDs consistent between sheets?
- What should happen when an action item changes after the minutes were sent?
- What should never be written in minutes?

