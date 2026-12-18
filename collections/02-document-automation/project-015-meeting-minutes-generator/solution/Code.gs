/**
 * Project 15 — Meeting Minutes Generator
 * Turns structured notes into formatted Google Docs minutes. Each note is
 * classified as discussion, decision or action (from the Type column or an
 * "Action:" / "Decision:" prefix). The minutes get bulleted discussion notes,
 * numbered decisions and an action-item table sorted by due date. New action
 * items are also appended to the Action Items sheet so they can be tracked.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const meetings = readTable_(ss, MIN_CONFIG.meetingsSheet);
  const cols = findColumns(meetings[0], MIN_CONFIG.meetingColumns, MIN_CONFIG.meetingsSheet);
  const notesByMeeting = groupNotes(readTable_(ss, MIN_CONFIG.notesSheet));

  const out = [];
  const newActions = [];
  const counts = { created: 0, skipped: 0, done: 0 };
  for (let i = 1; i < meetings.length; i++) {
    const row = meetings[i];
    const keep = [row[cols.Status], row[cols["Minutes URL"]]];
    if (row.every(v => v === "")) { out.push(keep); continue; }
    if (row[cols.Status] === MIN_CONFIG.doneStatus) { counts.done++; out.push(keep); continue; }

    const id = String(row[cols["Meeting ID"]]).trim();
    const date = row[cols.Date];
    const notes = notesByMeeting.get(id) || [];
    if (!id || !(date instanceof Date) || !notes.length) {
      counts.skipped++;
      out.push(["Skipped: " + (!id ? "missing meeting ID" : !(date instanceof Date) ? "invalid date" : "no notes"), ""]);
      continue;
    }
    const meeting = {
      id, date, title: String(row[cols.Title]).trim() || id,
      attendees: String(row[cols.Attendees]).split(/[,;]/).map(s => s.trim()).filter(Boolean)
    };
    const doc = buildMinutes_(meeting, notes, tz);
    sortActions(notes.filter(n => n.type === "action"))
      .forEach(a => newActions.push([id, a.text, a.owner, a.due || "", "Open"]));
    counts.created++;
    out.push([MIN_CONFIG.doneStatus, doc.getUrl()]);
  }

  if (out.length) {
    ss.getSheetByName(MIN_CONFIG.meetingsSheet).getRange(2, cols.Status + 1, out.length, 2).setValues(out);
  }
  if (newActions.length) {
    const sheet = getOrCreateSheet_(ss, MIN_CONFIG.actionsSheet, MIN_CONFIG.actionHeaders);
    sheet.getRange(sheet.getLastRow() + 1, 1, newActions.length, MIN_CONFIG.actionHeaders.length).setValues(newActions);
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done + " · " + newActions.length + " action items");
  return counts;
}

/**
 * Works out what kind of note this is. The Type column wins; otherwise an
 * "Action:" or "Decision:" prefix decides; anything else is discussion.
 * The prefix is removed from the text.
 */
function classifyNote(type, text) {
  const given = String(type).trim().toLowerCase();
  let body = String(text).trim();
  const prefix = /^(action|decision)\s*:\s*/i.exec(body);
  if (prefix) {
    body = body.slice(prefix[0].length);
  }
  const kind = ["action", "decision", "discussion"].indexOf(given) >= 0 ? given : prefix ? prefix[1].toLowerCase() : "discussion";
  return { type: kind, text: body };
}

/** Notes sheet → Map { "M-101" → [{ type, text, owner, due }] } in sheet order. Empty notes are ignored. */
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
}

/** Earliest due date first; actions without a due date go last, in their original order. */
function sortActions(actions) {
  return actions.slice().sort((a, b) => {
    if (!a.due || !b.due) return (a.due ? 0 : 1) - (b.due ? 0 : 1);
    return a.due - b.due;
  });
}

/** Builds the minutes document in code: title, details, three sections and the action table. */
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
}

/** A heading followed by one list item per note, or a sentence when there are none. */
function addSection_(body, title, notes, glyph, emptyText) {
  body.appendParagraph(title).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  if (!notes.length) {
    body.appendParagraph(emptyText);
    return;
  }
  notes.forEach(n => body.appendListItem(n.text).setGlyphType(glyph));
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
