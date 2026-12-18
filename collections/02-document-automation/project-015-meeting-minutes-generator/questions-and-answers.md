# Project 15 — Questions and answers

## 1. Why does the Type column win over an Action: prefix?

_concept · mc_

- A) An explicit column value is a deliberate choice; the prefix is a shortcut
- B) Prefixes are not allowed
- C) The prefix is checked after the document is built
- D) Columns are faster to read

**Answer:** A) An explicit column value is a deliberate choice; the prefix is a shortcut

**Explanation:** Experiment 4 shows the precedence.

**Common misreading:** Both are valid; one must have priority.

**Related concept:** Precedence · code section `h1`

## 2. Why is the minutes document built in code instead of copied from a template?

_concept · mc_

- A) Every meeting has a different number of notes, decisions and actions, and the structure is always the same
- B) Templates cannot contain tables
- C) DocumentApp cannot copy files
- D) To avoid needing a folder

**Answer:** A) Every meeting has a different number of notes, decisions and actions, and the structure is always the same

**Explanation:** Lists and table rows depend on the data.

**Common misreading:** Templates are best when most text is fixed.

**Related concept:** Template versus code · code section `h4`

## 3. What does body.appendTable([["Action", "Owner"], ["Call", "Ana"]]) create?

_method · mc_

- A) A table with 2 rows and 2 columns at the end of the body
- B) A table with 1 row
- C) Two paragraphs
- D) A list

**Answer:** A) A table with 2 rows and 2 columns at the end of the body

**Explanation:** Each inner array is a row.

**Common misreading:** The header is just the first row.

**Related concept:** Tables · code section `h4`

## 4. Which value tells you where to append new rows?

_method · mc_

- A) sheet.getLastRow() + 1
- B) sheet.getMaxRows()
- C) 2
- D) values.length

**Answer:** A) sheet.getLastRow() + 1

**Explanation:** getLastRow() is the last row with content.

**Common misreading:** getMaxRows() counts empty rows too.

**Related concept:** Appending · code section `h6`

## 5. classifyNote("", "decision: Use the blue theme") returns which type?

_prediction · predict_

**Answer:** decision

**Explanation:** The i flag matches lower case.

**Common misreading:** Prefixes work in any letter case.

**Related concept:** Regular expressions · code section `h1`

## 6. How many rows does Action Items have (including the header) after two runs on the sample data?

_prediction · predict_

**Answer:** 6

**Explanation:** 1 header + 1 earlier + 4 new; the second run skips Created meetings.

**Common misreading:** Reruns never append twice.

**Related concept:** Idempotency · code section `h6`

## 7. Status says "Skipped: no notes" but notes exist. What do you check first?

_debugging · error_

- A) That the Meeting ID in Notes matches Meetings exactly
- B) The template
- C) The due dates
- D) The Owner column

**Answer:** A) That the Meeting ID in Notes matches Meetings exactly

**Explanation:** Notes are found by Meeting ID (investigation 1).

**Common misreading:** A missing hyphen is enough to break the link.

**Related concept:** Keys · code section `h2`

## 8. Why are action items also written to a sheet, not only to the minutes?

_architecture · mc_

- A) A sheet can be filtered, sorted and updated as actions are done
- B) Docs cannot store tables
- C) It is required by Apps Script
- D) To make the document shorter

**Answer:** A) A sheet can be filtered, sorted and updated as actions are done

**Explanation:** The document is a record; the tracker is a working list.

**Common misreading:** Minutes are read once; trackers are used every day.

**Related concept:** Record versus tracker · code section `h6`

## 9. Complete the call that numbers a list item: item.setGlyphType(DocumentApp.GlyphType.____)

_modification · complete_

**Answer:** NUMBER

**Explanation:** BULLET for bullets, NUMBER for numbers.

**Common misreading:** NUMBERED is not a glyph type.

**Related concept:** Glyphs · code section `h5`

## 10. Where else could structured notes become a formatted document with a tracker?

_transfer · short_

**Answer:** Incident reports with follow-ups, classroom observations with goals, site inspections with fixes, interview notes with next steps.

**Explanation:** Classify, format and track is a reusable pattern.

**Common misreading:** The categories change; the pattern stays.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a kind of note
- Names the categories
- Names what goes to a tracker

