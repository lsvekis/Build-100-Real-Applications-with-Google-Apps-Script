/**
 * Project 15 — Meeting Minutes Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const MIN_CONFIG = {
  meetingsSheet: "Meetings",
  notesSheet: "Notes",
  actionsSheet: "Action Items",
  meetingColumns: ["Meeting ID", "Title", "Date", "Attendees", "Status", "Minutes URL"],
  noteColumns: ["Meeting ID", "Type", "Text", "Owner", "Due"],
  actionHeaders: ["Meeting ID", "Action", "Owner", "Due", "Status"],
  doneStatus: "Created",
  unassigned: "Unassigned",
  dateFormat: "EEEE, MMMM d, yyyy",
  dueFormat: "MMM d",
  headerColor: "#e8eaed"
};

function generateMinutes() {
  // TODO Step 2: read Meetings and group the Notes by meeting.
  // TODO Step 3: classify each note as discussion, decision or action.
  // TODO Step 4: build one minutes document per meeting.
  // TODO Step 5: write Status, Minutes URL and the new Action Items.
}

/**
 * Works out what kind of note this is. The Type column wins; otherwise an
 * "Action:" or "Decision:" prefix decides; anything else is discussion.
 * The prefix is removed from the text.
 */
function classifyNote(type, text) {
  // TODO
  return { type: "discussion", text: String(text) };
}

/** Notes sheet → Map { "M-101" → [{ type, text, owner, due }] } in sheet order. Empty notes are ignored. */
function groupNotes(values) {
  // TODO
  return new Map();
}

/** Earliest due date first; actions without a due date go last, in their original order. */
function sortActions(actions) {
  // TODO
  return actions;
}

/** Builds the minutes document in code: title, details, three sections and the action table. */
function buildMinutes_(meeting, notes, tz) {
  // TODO
  return null;
}

/** A heading followed by one list item per note, or a sentence when there are none. */
function addSection_(body, title, notes, glyph, emptyText) {
  // TODO
}

function getOrCreateSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function findColumns(headers, names, sheetName) {
  const cols = {};
  const clean = headers.map(h => String(h).trim());
  names.forEach(name => {
    const i = clean.indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + sheetName + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
