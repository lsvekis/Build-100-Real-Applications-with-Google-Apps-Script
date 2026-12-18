# Project 01 — AI development prompts

Replace [CURRENT SOURCE CODE], [CURRENT DATASET], [EXECUTION ERRORS] and [TEST RESULTS] with your own material, or use the lesson's AI Prompts tab, which fills them in for you. Never paste API keys, personal data or confidential workplace data into an AI tool.

## 1. Plan a sales dashboard for your data (plan)

**Objective:** Turn a vague reporting need into requirements and acceptance criteria before any code is written.

**When to use it:** Before you build a similar report for your own spreadsheet.

**Editable variables:** `COLUMNS` (default: Product, Region, Sales), `GROUP_BY` (default: Region), `OUTPUT_SHEET` (default: Dashboard)

```text
I want a Google Apps Script that summarizes a sheet with the columns Product, Region, Sales by Region and writes the result to a sheet called Dashboard.

Before writing any code, help me plan it:
1. List the requirements, including how invalid rows (blank cells, text amounts) should be handled.
2. Describe the inputs and outputs, with a small example table for each.
3. Name the Apps Script services and methods needed, and explain why each is needed.
4. Describe the processing stages (read, validate, group, write).
5. Write 5 acceptance criteria I can check by hand.
```

**Expected deliverables:**

- Requirements list
- Input and output example tables
- Services and methods with reasons
- Processing stages
- Five acceptance criteria

**Verify before you trust it:**

- Every method named exists in the official Apps Script reference.
- The plan says what happens to invalid rows and when the input sheet is missing.
- The example output totals add up.

**Follow-up prompt:** Turn acceptance criteria 1–5 into test cases with input rows and expected output rows.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 2. Explain the dashboard code line by line (understand)

**Objective:** Get a beginner-friendly explanation of the actual source, checked against the lesson's walkthrough.

**When to use it:** When a line of buildSalesDashboard() is unclear.

**Editable variables:** `FOCUS` (default: the for...of loop and the Map)

```text
Explain this Google Apps Script to a beginner. Focus on the for...of loop and the Map.

[CURRENT SOURCE CODE]

For each section explain: what it does, what data goes in, what comes out, and which Apps Script or JavaScript feature it uses. Use this sample data to show the actual values at each step:

[CURRENT DATASET]
```

**Expected deliverables:**

- Section-by-section explanation
- Actual values for the sample data at each step

**Verify before you trust it:**

- The explanation says East totals 1350 and West 650 for the sample data.
- It says getSheetByName returns null (not an error) for a missing sheet.
- Compare with the Code tab walkthrough cards.

**Follow-up prompt:** Now quiz me with three questions about this code and tell me if my answers are right.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 3. Extend the dashboard with more metrics (modify)

**Objective:** Direct AI to implement a new requirement while preserving existing behavior.

**When to use it:** When you want averages, counts or product totals.

**Editable variables:** `METRICS` (default: Total sales; Number of valid transactions; Average sale; Highest sale; Total sales by product; Total sales by region)

```text
Act as a professional Google Apps Script developer. Review this sales dashboard application:

[CURRENT SOURCE CODE]

Sample spreadsheet data:

[CURRENT DATASET]

The application currently calculates total sales by region. Extend it to calculate: Total sales; Number of valid transactions; Average sale; Highest sale; Total sales by product; Total sales by region.

Before writing code:
1. Explain the required changes.
2. Identify the affected functions.
3. Define the expected output worksheets.
4. Explain how invalid data should be handled.
5. Create acceptance criteria.

Then provide complete Apps Script source code, an explanation of each modification, sample data, expected results, at least five test cases, installation instructions and performance considerations. Use documented Apps Script methods, avoid unnecessary service calls, preserve unrelated spreadsheet data and do not invent API methods.
```

**Expected deliverables:**

- Change plan
- Complete source
- Expected results for the sample data
- Five or more test cases

**Verify before you trust it:**

- For the sample data: total 2000, 4 transactions, average 500, highest 1200.
- Run it in the Laboratory and compare with these values before trusting it.
- Check every method name in the official reference.

**Follow-up prompt:** One of your test cases failed with this output: [TEST RESULTS]. Explain the cause and fix only that part.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 4. Debug and test the dashboard (debug)

**Objective:** Investigate an error or wrong total with evidence instead of guessing.

**When to use it:** When the dashboard throws or the totals look wrong.

**Editable variables:** `SYMPTOM` (default: The grand total is lower than expected)

```text
My Google Apps Script sales dashboard has a problem: The grand total is lower than expected.

Code:
[CURRENT SOURCE CODE]

Data:
[CURRENT DATASET]

Execution errors and log:
[EXECUTION ERRORS]

Do not rewrite the whole program. First list the possible causes ranked by likelihood and the evidence for each, then tell me exactly what to log or check to confirm the cause. Then propose the smallest fix and a test case that would have caught it.
```

**Expected deliverables:**

- Ranked possible causes with evidence
- What to check to confirm
- Minimal fix
- A regression test case

**Verify before you trust it:**

- The proposed fix changes as few lines as possible.
- The new test fails on the broken code and passes on the fixed code.
- processed matches the number of valid rows.

**Follow-up prompt:** Write that regression test in the style of Tests.gs (test_ and assertEqual_).

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

## 5. Refactor for production (refactor)

**Objective:** Improve maintainability, safety and testability without changing results.

**When to use it:** Before you use the dashboard on a shared, real spreadsheet.

**Editable variables:** `CONSTRAINTS` (default: Do not clear cells the script did not write; keep results identical for the sample data)

```text
Refactor this Apps Script for production use.

[CURRENT SOURCE CODE]

Constraints: Do not clear cells the script did not write; keep results identical for the sample data.

Goals: move configuration (sheet names, columns) into a constant object; separate the pure calculation from spreadsheet reads and writes so it can be unit tested; report skipped rows; avoid clearContents() on the whole sheet; keep one getValues() and one setValues() call. Explain each change and its benefit, and list anything that changes behavior.

Current test results:
[TEST RESULTS]
```

**Expected deliverables:**

- Refactored source
- List of changes and benefits
- Behavior changes, if any
- Unit tests for the pure function

**Verify before you trust it:**

- Results for the sample data are unchanged (East 1350, West 650, total 2000).
- Compare with SafeDashboard.gs in this lesson.
- Run the provided tests after refactoring.

**Follow-up prompt:** Compare your refactor with SafeDashboard.gs from the lesson and list the differences.

**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.

