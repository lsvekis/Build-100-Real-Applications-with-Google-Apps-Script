# Project 53 — AI development prompts

Replace [CURRENT SOURCE CODE], [CURRENT DATASET], [EXECUTION ERRORS] and [TEST RESULTS] with your own material, or use the lesson's AI Prompts tab, which fills them in for you. Never paste API keys, personal data or confidential workplace data into an AI tool.

## 1. Plan google sheets data entry dialog for your data (plan)

**Objective:** Turn the need into requirements, examples and acceptance criteria before any code exists.

**When to use it:** Before you build a similar tool for your own spreadsheet.

**Editable variables:** `WHAT` (default: site visit reports)

```text
I want a Google Apps Script modal dialog for entering site visit reports into a sheet: a template-built form with select lists from a settings sheet, a quick browser check, complete server-side validation, duplicate detection, Save and add another, and Save and close with google.script.host.close().

Before writing any code, help me plan it:
1. List the requirements, including how blank, invalid and unexpected values are handled.
2. Show a small example input table and the exact output table it should produce.
3. Name the Apps Script services and methods needed and why each is needed.
4. Describe the processing stages from input to output.
5. Write 5 acceptance criteria I can check by hand.
```

**Expected deliverables:**

- Requirements list
- Example input and output tables
- Services and methods with reasons
- Processing stages
- Five acceptance criteria

**Verify before you trust it:**

- Every method named exists in the official Apps Script reference.
- The plan says what happens to invalid input and when the input sheet is missing.
- The example output can be worked out by hand from the example input.

**Follow-up prompt:** Turn each acceptance criterion into a test case with input rows and expected output.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 2. Explain the google sheets data entry dialog code (understand)

**Objective:** Get a beginner-friendly explanation of the actual source, checked against the lesson walkthrough.

**When to use it:** When a line of the code is unclear.

**Editable variables:** `FOCUS` (default: which checks run in the browser and which on the server, how the template builds the form, and how the dialog closes)

```text
Explain this Google Apps Script to a beginner. Focus on which checks run in the browser and which on the server, how the template builds the form, and how the dialog closes.

[CURRENT SOURCE CODE]

For each section explain what it does, what data goes in, what comes out and which Apps Script or JavaScript feature it uses. Use this sample data to show the actual values at each step:

[CURRENT DATASET]
```

**Expected deliverables:**

- Section-by-section explanation
- Actual values for the sample data at each step
- The one line most likely to break and why

**Verify before you trust it:**

- The values match what the lesson's Step Through Example shows.
- No method is described that is not in the code.
- Ask a follow-up about any step that skips over a line.

**Follow-up prompt:** Ask it to quiz you with three prediction questions about this code, then check your answers by running the lesson.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 3. Grow the dialog (modify)

**Objective:** Direct AI to implement a new requirement while preserving existing behavior.

**When to use it:** When people ask for faster entry.

**Editable variables:** `FEATURES` (default: Employee suggestions; confirming a real duplicate; a comma as decimal separator)

```text
Act as a professional Google Apps Script developer. Review this application:

[CURRENT SOURCE CODE]

Sample spreadsheet data:

[CURRENT DATASET]

Add these features: Employee suggestions; confirming a real duplicate; a comma as decimal separator. Keep every rule on the server, print sheet values with <?= ?>, and keep the configuration in DE.

Before writing code:
1. Explain the required changes.
2. Identify which functions change.
3. Keep every existing output identical for the sample data.
4. Show the complete updated code.
5. Give the expected output for the sample data so I can verify it.
```

**Expected deliverables:**

- Change plan
- Complete updated code
- Expected output for the sample data
- A new test for the new behavior

**Verify before you trust it:**

- Run the lesson tests: all existing tests still pass.
- The new output matches the expected values it gave you.
- It did not add services or permissions you did not ask for.

**Follow-up prompt:** Ask for a test in Tests.gs that fails on the old code and passes on the new code.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 4. Debug the google sheets data entry dialog (debug)

**Objective:** Investigate an error or wrong result with evidence instead of guessing.

**When to use it:** When the run throws or the output looks wrong.

**Editable variables:** `SYMPTOM` (default: Every claim over 75 is refused even with the receipt box ticked)

```text
My Google Apps Script has a problem: Every claim over 75 is refused even with the receipt box ticked.

Code:
[CURRENT SOURCE CODE]

Data:
[CURRENT DATASET]

Execution errors and log:
[EXECUTION ERRORS]

Do not rewrite the whole program. First list the possible causes ranked by likelihood with the evidence for each, then tell me exactly what to log or check to confirm the cause. Then propose the smallest fix and a test case that would have caught it.
```

**Expected deliverables:**

- Ranked causes with evidence
- What to log to confirm
- Smallest fix
- Regression test

**Verify before you trust it:**

- The fix changes as little as possible.
- The regression test fails before the fix and passes after it.
- The explanation matches the actual error text.

**Follow-up prompt:** Ask how to make the error message itself clearer for the next person who sees it.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 5. Refactor the google sheets data entry dialog for production (refactor)

**Objective:** Improve maintainability, safety and testability without changing results.

**When to use it:** Before you use it on a shared, real spreadsheet.

**Editable variables:** `CONSTRAINTS` (default: Dialog.html is browser code; Code.gs is server code; <?= ?> for data; all rules validated on the server; duplicates refused; no Date objects returned to the browser)

```text
Refactor this Apps Script for production use.

[CURRENT SOURCE CODE]

Constraints: Dialog.html is browser code; Code.gs is server code; <?= ?> for data; all rules validated on the server; duplicates refused; no Date objects returned to the browser.

Goals: keep configuration in one constant object; keep pure calculation functions separate from spreadsheet reads and writes so they can be unit tested; report skipped or invalid rows; never change cells the script does not own; keep one getValues() and one setValues() per sheet; add clear error messages.

Return the refactored code, a list of every behavior change (there should be none for valid data), and unit tests for the pure functions.
```

**Expected deliverables:**

- Refactored code
- List of behavior changes
- Unit tests

**Verify before you trust it:**

- Outputs for the sample data are identical before and after.
- All lesson tests pass.
- No new permissions or services were added.

**Follow-up prompt:** Ask which part of the refactored code is still hardest to test, and why.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

