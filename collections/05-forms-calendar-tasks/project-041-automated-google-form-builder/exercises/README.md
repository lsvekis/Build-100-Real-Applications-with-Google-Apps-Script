# Project 41 — Guided exercises

## 1. Read the builder (understand)

**Objective:** Follow a question from the table to the form.

**Instructions:** Use the preview, the Forms tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Check questions.
2. Look at the Type column of Form Preview.
3. What does buildForm write to Form Settings?

<details><summary>Solution</summary>

LIST; 7 (a section and six questions); buildForm() checks Form ID in Form Settings.

**Why:** Type words, items and the ID are the whole story.

</details>

## 2. Rating means scale (modify)

**Objective:** Accept another type word by changing the configuration only.

**Instructions:** Make Rating another word for a linear scale by editing FORM_CONFIG.types.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Rating row is a SCALE with no problems.

**Hints:**

1. Look at FORM_CONFIG.types.
2. Keys are lower case.
3. "rating": "SCALE".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    "checkboxes": "CHECKBOX", "dropdown": "LIST", "linear scale": "SCALE", "date": "DATE", "section": "SECTION_HEADER",
```

with:

```javascript
    "checkboxes": "CHECKBOX", "dropdown": "LIST", "linear scale": "SCALE", "date": "DATE", "section": "SECTION_HEADER",
    "rating": "SCALE",
```

**Why:** Vocabulary is configuration.

</details>

## 3. Question summary (build)

**Objective:** Write a report from the checked questions.

**Instructions:** Add questionSummary(). It logs, for the sample: 7 rows: 3 required, 3 choice questions, 0 with problems. Choice questions are multiple choice, checkboxes and dropdowns.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 rows: 3 required, 3 choice questions, 0 with problems

**Hints:**

1. checkAll(readQuestions(values)) gives you everything.
2. Count q.required, q.kind and q.problems.length.
3. Keep the exact wording.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function sheet_(ss, name) {
```

with:

```javascript
/** Logs how many rows are required, how many are choice questions and how many have problems. */
function questionSummary() {
  const rows = checkAll(readQuestions(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FORM_CONFIG.questionsSheet).getDataRange().getValues()));
  const required = rows.filter(q => q.required).length;
  const choice = rows.filter(q => ["MULTIPLE_CHOICE", "CHECKBOX", "LIST"].indexOf(q.kind) >= 0).length;
  const bad = rows.filter(q => q.problems.length).length;
  console.log(rows.length + " rows: " + required + " required, " + choice + " choice questions, " + bad + " with problems");
  return rows.length;
}

function sheet_(ss, name) {
```

**Why:** The checked questions are a small data set of their own.

</details>

## 4. Choices on separate lines (test)

**Objective:** Protect parseChoices() with a test.

**Instructions:** Add a test: parseChoices("Search\nFriend") is ["Search", "Friend"]. Verify runs your tests on the real code and on a version that only splits on semicolons.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the semicolon test.
2. Use "\n" for the new line.
3. assertEqual_(parseChoices("Search\nFriend"), ["Search", "Friend"]).

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a scale needs 0 or 1 up to 3 to 10"
```

with:

```javascript
    test_("choices can be on separate lines", () => {
      assertEqual_(parseChoices("Search\nFriend"), ["Search", "Friend"]);
    }),
    test_("a scale needs 0 or 1 up to 3 to 10"
```

**Why:** Pasting a list from a document puts each choice on its own line.

</details>

## 5. Build it closed (extend)

**Objective:** Add a setting that the builder applies.

**Instructions:** Add an Accepting Responses setting. When it is No, the new form is built closed with setAcceptingResponses(false); when it is missing or Yes, the form is open.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With No the form is closed; without the row it is open.

**Hints:**

1. Read map["Accepting Responses"] in readSettings().
2. Default to Yes when the row is missing.
3. Call form.setAcceptingResponses(false) only when it is No.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    formId: String(map["Form ID"] || "").trim(),
```

with:

```javascript
    formId: String(map["Form ID"] || "").trim(),
    accepting: !/^no$/i.test(String(map["Accepting Responses"] || "Yes").trim()),
```

In `Code.gs` replace:

```javascript
  form.setCollectEmail(settings.collectEmail);
```

with:

```javascript
  form.setCollectEmail(settings.collectEmail);
  if (!settings.accepting) form.setAcceptingResponses(false);
```

**Why:** Reviewing a form before anyone can answer it is a good habit.

</details>

## Debugging investigations

### The builder refuses to start

Someone trimmed the choices of the first multiple-choice question, and Build the form now stops with an error.

**Expected:** Built "Customer Feedback Survey" with 7 item(s): https://docs.google.com/forms/d/virtual-form-0001/edit

**Actual:** Error: Fix 1 question(s) first: row 4: Needs at least 2 choices

**Symptoms:**

- No form is created
- The error names a row
- Check questions shows the same problem

**Hints:**

1. Read the error.
2. Look at row 4 of Questions.
3. How many choices does a multiple-choice question need?

<details><summary>Cause and fix</summary>

Row 4 is a multiple-choice question with only one choice

A question with one choice is not a choice. Checking first means no half-built form is left behind.

**Prevention:** Run Check questions after every edit to the table.

</details>

### Nothing is required

After a tidy-up of isYes(), the built form has no required questions, although three rows say Yes.

**Expected:** Three required questions.

**Actual:** Ran without an error, but the form has no required questions and Form Preview says No for every row.

**Symptoms:**

- Required is No everywhere
- Lower-case yes would work
- Only the required flag is wrong

**Hints:**

1. Compare "Yes" with the list in isYes().
2. What did the tidy-up remove?
3. Case matters in indexOf().

<details><summary>Cause and fix</summary>

isYes() no longer lower-cases the cell, so "Yes" is not in the list

People type Yes, yes and YES; compare a normalized value.

**Prevention:** Keep the isYes() test with mixed case in Tests.gs.

</details>

### Two identical forms

After someone renamed a setting in the code, running Build the form twice leaves two copies of the survey in Drive.

**Expected:** One form after two runs.

**Actual:** Ran without an error twice, and there are two forms called Customer Feedback Survey and two rows in Form Log.

**Symptoms:**

- Form ID is filled after the first run
- The second run builds anyway
- Form Log has two rows

**Hints:**

1. Which label does writeSetting_() write?
2. Which label does readSettings() read?
3. Look at the capital letters.

<details><summary>Cause and fix</summary>

readSettings() reads "Form Id" but the row is called "Form ID", so formId is always empty

The memory only works if the code reads the same cell it writes.

**Prevention:** Keep the label in one constant used by both functions.

</details>

## Experiments

1. **Collect email addresses** — Set Form Settings!B5 to Yes. Predict: Set Collect Email to Yes and build. What changes in the form? Expected: The form collects email addresses; the questions are the same.
2. **One more choice** — Set Questions!C4 to Search; Friend; Social media; Event; Podcast. Predict: Add Podcast to How did you hear about us?. How many choices does the question get? Expected: Five choices.
3. **A 0–10 scale** — Set Questions!C6 to 0-10. Predict: Change the scale to 0-10. What are its bounds in the form? Expected: The scale runs from 0 to 10.
4. **The form already exists** — Set Form Settings!B6 to virtual-form-0042. Predict: Form ID already holds an ID. How many forms does Build create? Expected: Nothing is built; the log names the existing form.
5. **Make the name optional** — Set Questions!D3 to No. Predict: Set Required for Your name to No. How many required questions does the form have? Expected: Two required questions.
