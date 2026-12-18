# Project 07 — AI development prompts

Replace [CURRENT SOURCE CODE], [CURRENT DATASET], [EXECUTION ERRORS] and [TEST RESULTS] with your own material, or use the lesson's AI Prompts tab, which fills them in for you. Never paste API keys, personal data or confidential workplace data into an AI tool.

## 1. Plan grade calculator for your data (plan)

**Objective:** Turn the need into requirements, examples and acceptance criteria before any code exists.

**When to use it:** Before you build a similar tool for your own spreadsheet.

**Editable variables:** `COMPONENTS` (default: Assignments 30%, Quizzes 20%, Midterm 20%, Final 30%)

```text
I want a Google Apps Script that calculates weighted grades from a Scores sheet with Assignments 30%, Quizzes 20%, Midterm 20%, Final 30%, assigns letters and performance categories, flags blank or invalid scores, and writes a report and a class summary.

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

## 2. Explain the grade calculator code (understand)

**Objective:** Get a beginner-friendly explanation of the actual source, checked against the lesson walkthrough.

**When to use it:** When a line of the code is unclear.

**Editable variables:** `FOCUS` (default: how weights, letter bands and incomplete scores are handled)

```text
Explain this Google Apps Script to a beginner. Focus on how weights, letter bands and incomplete scores are handled.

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

## 3. Fairer grading rules (modify)

**Objective:** Direct AI to implement a new requirement while preserving existing behavior.

**When to use it:** When the course policy is more complex than fixed weights.

**Editable variables:** `FEATURES` (default: Drop each student's lowest quiz; allow EX (excused) to re-weight the remaining components; add a median to the summary)

```text
Act as a professional Google Apps Script developer. Review this application:

[CURRENT SOURCE CODE]

Sample spreadsheet data:

[CURRENT DATASET]

Add these features: Drop each student's lowest quiz; allow EX (excused) to re-weight the remaining components; add a median to the summary.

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

## 4. Debug the grade calculator (debug)

**Objective:** Investigate an error or wrong result with evidence instead of guessing.

**When to use it:** When the run throws or the output looks wrong.

**Editable variables:** `SYMPTOM` (default: A student with normal-looking scores is flagged Check scores)

```text
My Google Apps Script has a problem: A student with normal-looking scores is flagged Check scores.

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

## 5. Refactor the grade calculator for production (refactor)

**Objective:** Improve maintainability, safety and testability without changing results.

**When to use it:** Before you use it on a shared, real spreadsheet.

**Editable variables:** `CONSTRAINTS` (default: Never change the Scores sheet; the sample report and summary must stay identical; no student data leaves the spreadsheet)

```text
Refactor this Apps Script for production use.

[CURRENT SOURCE CODE]

Constraints: Never change the Scores sheet; the sample report and summary must stay identical; no student data leaves the spreadsheet.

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

