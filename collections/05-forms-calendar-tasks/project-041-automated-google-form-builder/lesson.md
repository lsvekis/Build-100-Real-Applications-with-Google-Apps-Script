# Project 41 — Automated Google Form Builder

A form factory in a spreadsheet: each row of a Questions sheet becomes a Google Forms question, with its type, choices, scale, help text and required flag. Every row is checked and explained first; the form is built only when all of them pass, and its ID is written back so it is built exactly once.

## Architecture

- **Settings and questions** — One object per row, blank rows skipped. (input: Form Settings, Questions; output: Question objects)
- **Item types** — A lookup object. (input: "Multiple choice"; output: MULTIPLE_CHOICE)
- **Check every row** — Explained in Form Preview. (input: Questions; output: Problems per row)
- **Build once** — The ID stops a second form. (input: Checked questions; output: A form, its ID in the sheet)

## Code walkthrough

### 1. Every row is checked (Code.gs lines 109–130)

```javascript
function checkAll(questions) {
  const seen = {};
  return questions.map(q => {
    const kind = normalizeType(q.typeText);
    const out = Object.assign({}, q, { kind, choices: [], problems: [] });
    if (!q.title) out.problems.push("Question is empty");
    if (!kind) out.problems.push("Unknown type \"" + q.typeText + "\"");
    const key = q.title.toLowerCase();
    if (q.title && seen[key]) out.problems.push("Same question as row " + seen[key]);
    if (q.title) seen[key] = seen[key] || q.row;
    if (["MULTIPLE_CHOICE", "CHECKBOX", "LIST"].indexOf(kind) >= 0) {
      out.choices = parseChoices(q.choicesText);
      if (out.choices.length < 2) out.problems.push("Needs at least 2 choices");
      const dup = out.choices.find((c, i) => out.choices.findIndex(x => x.toLowerCase() === c.toLowerCase()) !== i);
      if (dup) out.problems.push("Choice \"" + dup + "\" is listed twice");
    }
    if (kind === "SCALE") {
      const b = parseScale(q.choicesText);
      if (!b) out.problems.push("Scale must look like 1-5 (from 0 or 1, up to 3 to 10)");
      else { out.lower = b.lower; out.upper = b.upper; out.choices = [b.lower + "-" + b.upper]; }
    }
    return out;
```

Each question gets its item type, its choices and a list of problems: an empty question, an unknown type, the same question twice, fewer than two choices, a repeated choice or a scale Forms does not allow. Problems are collected, not thrown, so the preview can show all of them at once.

- **Why:** People fix a sheet faster when they see every problem in one place.
- **Input:** Dropdown with Monday; Tuesday; monday
- **Output:** Choice "monday" is listed twice
- **Watch out:** Throwing at the first problem hides the others until the next run.
- **Modify it:** Reject questions longer than 200 characters.

### 2. Words become item types (Code.gs lines 135–136)

```javascript
function normalizeType(text) {
  return FORM_CONFIG.types[String(text).trim().toLowerCase().replace(/\s+/g, " ")] || "";
```

The Type cell is trimmed, lower-cased and its inner spaces collapsed, then looked up in FORM_CONFIG.types. Anything that is not in the table becomes "", which checkAll() reports as an unknown type.

- **Why:** People type "multiple choice", "Multiple Choice" or "Multiple  choice"; all should work.
- **Input:** "  linear   SCALE "
- **Output:** "SCALE"
- **Watch out:** A switch on the exact text would fail on every spelling variant.
- **Modify it:** Accept Rating as another word for a linear scale (exercise 2).

### 3. Scales Forms allows (Code.gs lines 145–150)

```javascript
function parseScale(text) {
  const m = /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(String(text).trim() || FORM_CONFIG.defaultScale);
  if (!m) return null;
  const lower = Number(m[1]), upper = Number(m[2]);
  if ((lower !== 0 && lower !== 1) || upper < 3 || upper > 10) return null;
  return { lower, upper };
```

The Choices cell of a linear scale must look like 1-5. The lower bound must be 0 or 1 and the upper 3 to 10, which are the limits of ScaleItem.setBounds(). A blank cell uses the default 1-5.

- **Why:** Checking the limits first gives a clear message instead of an error halfway through building.
- **Input:** "1-12"
- **Output:** null (reported as a problem)
- **Watch out:** Without the check, the form would be half built when setBounds() fails.
- **Modify it:** Allow labels such as 1-5 (Poor-Excellent).

### 4. One method per item type (Code.gs lines 159–171)

```javascript
function addQuestion_(form, q) {
  let item;
  switch (q.kind) {
    case "TEXT": item = form.addTextItem(); break;
    case "PARAGRAPH_TEXT": item = form.addParagraphTextItem(); break;
    case "MULTIPLE_CHOICE": item = form.addMultipleChoiceItem().setChoiceValues(q.choices); break;
    case "CHECKBOX": item = form.addCheckboxItem().setChoiceValues(q.choices); break;
    case "LIST": item = form.addListItem().setChoiceValues(q.choices); break;
    case "SCALE": item = form.addScaleItem().setBounds(q.lower, q.upper); break;
    case "DATE": item = form.addDateItem(); break;
    case "SECTION_HEADER": return form.addSectionHeaderItem().setTitle(q.title).setHelpText(q.help);
  }
  item.setTitle(q.title).setHelpText(q.help).setRequired(q.required);
```

Each kind maps to its FormApp method: addTextItem(), addMultipleChoiceItem().setChoiceValues(), addScaleItem().setBounds() and so on. A section header has a title and help text but cannot be required, so it returns early. Every other item gets the same title, help text and required flag.

- **Why:** The switch is the only place that knows about FormApp item classes.
- **Input:** { kind: "CHECKBOX", choices: ["Billing", "Scheduling", "Reports"] }
- **Output:** A checkbox question with three boxes
- **Watch out:** Calling setRequired() on a section header fails; it has no such method.
- **Modify it:** Add an Other option to multiple-choice questions with showOtherOption(true).

### 5. Built exactly once (Code.gs lines 50–63)

```javascript
  if (settings.formId) {
    console.log("Already built: form " + settings.formId + ". Clear Form ID in " + FORM_CONFIG.settingsSheet + " to build a new form.");
    return settings.formId;
  }
  const checked = checkAll(readQuestions(sheet_(ss, FORM_CONFIG.questionsSheet).getDataRange().getValues()));
  const bad = checked.filter(q => q.problems.length);
  if (!checked.length) throw new Error(FORM_CONFIG.questionsSheet + ": add at least one question.");
  if (bad.length) throw new Error("Fix " + bad.length + " question(s) first: " + bad.map(q => "row " + q.row + ": " + q.problems.join("; ")).join(" | "));
  const form = FormApp.create(settings.title);
  form.setDescription(settings.description);
  if (settings.confirmation) form.setConfirmationMessage(settings.confirmation);
  form.setCollectEmail(settings.collectEmail);
  checked.forEach(q => addQuestion_(form, q));
  writeSetting_(settingsSheet, "Form ID", form.getId());
```

If Form Settings already has a Form ID, the builder only logs it and stops. Otherwise every question must pass, the form is created, its description, confirmation message and email setting are applied, the items are added, and the new ID is written back.

- **Why:** The ID in the sheet is the memory that stops a second, slightly different copy.
- **Input:** Form ID: virtual-form-0001
- **Output:** Already built: form virtual-form-0001 …
- **Watch out:** Checking the questions after FormApp.create() leaves an empty form behind when a row is wrong.
- **Modify it:** Build the form closed until a person opens it (exercise 5).

## Guided build

1. **Look at the questions** — Open Form Settings and Questions. Expected: Which question has a scale? Checkpoint: Settings and questions are loaded
2. **Item types and choices** — Write normalizeType() and parseChoices(). Click Check Step (it runs previewForm). Expected: SECTION_HEADER, TEXT, MULTIPLE_CHOICE … with their choices. Checkpoint: Types and choices are right
3. **Check every row** — Write checkAll(). Click Check Step: it runs the preview on the invalid data. Expected: Six problems, one per row, and one OK. Checkpoint: Problems are explained
4. **Build the form** — Write addQuestion_() and buildForm(). Click Check Step. Expected: A form with seven items; Form ID written back. Checkpoint: The form matches the table
5. **Run it again** — Click Check Step: it builds twice. Expected: Still one form. Checkpoint: A second run builds nothing

## Reflection

- Which forms does your team rebuild by hand?
- Who should review the question table before a form is built?
- When would you want a new form instead of editing the old one?
- What makes a question hard to answer?
- Which questions should be required, and why?

