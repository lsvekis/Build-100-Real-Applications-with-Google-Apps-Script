# Project 44 — Guided exercises

## 1. Read the dashboard (understand)

**Objective:** Follow the numbers from answers to categories.

**Instructions:** Use the trace, the dashboard sheets and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Build the dashboard.
2. Look at the pace question.
3. How many answered the venue question?

<details><summary>Solution</summary>

2.75; 2 (so it is flagged); Apps Script (5 of 7).

**Why:** Every number has a source you can find.

</details>

## 2. Stricter thresholds (modify)

**Objective:** Change the status rules in the configuration.

**Instructions:** Make Good start at 3.95 by changing SURVEY_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Content (3.94) becomes Needs attention.

**Hints:**

1. Look at the top of Code.gs.
2. good.
3. 3.95.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  good: 3.5,
```

with:

```javascript
  good: 3.95,
```

**Why:** Thresholds are a policy decision; keep them in one place.

</details>

## 3. The spread of one scale (build)

**Objective:** Write a report function.

**Instructions:** Add scaleSpread(title). For The pace was right it logs: 1: 1, 2: 2, 3: 3, 4: 2, 5: 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 1: 1, 2: 2, 3: 3, 4: 2, 5: 0

**Hints:**

1. Reuse readSettings() and collectAnswers().
2. Loop from q.lower to q.upper.
3. Compare Number(v) with each point.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function statusFor(average, n, minResponses) {
```

with:

```javascript
/** Logs how many answers each point of one scale question received. */
function scaleSpread(title) {
  const form = FormApp.openById(readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SURVEY_CONFIG.settingsSheet).getDataRange().getValues()).formId);
  const q = collectAnswers(form).questions[title || "The pace was right"];
  const counts = [];
  for (let p = q.lower; p <= q.upper; p++) counts.push(p + ": " + q.values.filter(v => Number(v) === p).length);
  console.log(counts.join(", "));
  return counts;
}

function statusFor(average, n, minResponses) {
```

**Why:** A distribution shows what an average hides.

</details>

## 4. Test the blank filter (test)

**Objective:** Protect questionStats() with a test.

**Instructions:** Add a test: answers "5", "" and "3" give an average of 4. Verify runs your tests on the real code and on a version that keeps blanks.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use the scale() helper in runAllTests.
2. questionStats(m("X"), scale([5, "", 3])).average.
3. Expect 4.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("blank answers are not responses"
```

with:

```javascript
    test_("blank answers do not lower the average", () => {
      assertEqual_(questionStats(m("X"), scale([5, "", 3])).average, 4);
    }),
    test_("blank answers are not responses"
```

**Why:** The blank filter is one line that decides whether optional questions are fair.

</details>

## 5. Name the weakest question (extend)

**Objective:** Add a column to the category summary.

**Instructions:** Add a "Weakest Question" header after Status. For scored categories write the scale question with the lowest average; otherwise leave it blank.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Delivery's weakest question is The pace was right.

**Hints:**

1. Add the header to categoryHeaders.
2. In categorySummary(), sort the category's scale questions by average.
3. Add c.weakest to the row in buildSurveyDashboard().

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Average", "Top-2 %", "Status"],
```

with:

```javascript
"Average", "Top-2 %", "Status", "Weakest Question"],
```

In `Code.gs` replace:

```javascript
cats.map(c => [c.category, c.questions, c.n, c.average, c.top2, c.status])
```

with:

```javascript
cats.map(c => [c.category, c.questions, c.n, c.average, c.top2, c.status, c.weakest || ""])
```

In `Code.gs` replace:

```javascript
    return { category: category, questions: list.length, n: scores.length, average: average,
```

with:

```javascript
    const weakest = list.filter(s => s.scores.length).sort((a, b) => a.average - b.average)[0].question;
    return { weakest: weakest, category: category, questions: list.length, n: scores.length, average: average,
```

**Why:** A category status is more useful with the question to fix first.

</details>

## Debugging investigations

### A question went missing

Someone shortened the pace question in the form to Pace. The next dashboard shows a Missing row and Delivery suddenly looks strong.

**Expected:** Delivery 3.44, Needs attention

**Actual:** Ran without an error, but the pace row says Missing / Not found in the form, Delivery shows 4.13 Strong and the log lists Pace as not on the map.

**Symptoms:**

- A Missing row
- A category improved overnight
- The log lists an unmapped question

**Hints:**

1. Look at the Forms tab: what is the question called?
2. Compare it with the Question Map.
3. Questions are matched by exact title.

<details><summary>Cause and fix</summary>

The question was renamed in the form, so its title no longer matches the Question Map

The Question Map is the contract between the form and the dashboard. When a title changes, update the map, not the code.

**Prevention:** Check the log's Not on the map list after every edit to the form.

</details>

### Venue looks terrible

After a refactor the venue question shows an average of 0.63 and 8 responses, although only two people answered it.

**Expected:** Venue: 2 responses, 2.5

**Actual:** Ran without an error, but every question shows 8 responses and the venue average is 0.63.

**Symptoms:**

- An optional question scores very low
- Response counts are all 8
- Checkbox counts look right

**Hints:**

1. What does Number("") return?
2. Which answers does the new line keep?
3. Compare with the original filter.

<details><summary>Cause and fix</summary>

The new line pads every question to 8 answers with blanks and no longer drops them, so blanks become 0

Missing is not zero. Dropping blanks before any calculation keeps optional questions fair.

**Prevention:** Keep the blank-answer test in Tests.gs.

</details>

### Everything is in the top box

After a change the top-2 percentage is 100 for every scale question, even the pace question with many 2s and 3s.

**Expected:** Pace top-2: 25 %

**Actual:** Ran without an error, but every Top-2 % is 100 or close to it.

**Symptoms:**

- Top-2 % is 100 almost everywhere
- Averages are right
- Statuses did not change

**Hints:**

1. On a 1–5 scale, which scores are in the top 2?
2. Work out upper - topBox * 3.
3. Compare with the original topCount().

<details><summary>Cause and fix</summary>

The cut-off became 5 - 6 = -1, so every score is above it

Top-2 means scores above upper - 2, so 4 and 5 on a 1–5 scale.

**Prevention:** Keep the top-2 test in Tests.gs and check one value by hand.

</details>

## Experiments

1. **Lower the bar** — Set Survey Settings!B3 to 2. Predict: Minimum Responses becomes 2. What is Venue's status? Expected: Venue is judged on two answers: 2.5, Needs attention.
2. **Move a question** — Set Question Map!B5 to Content. Predict: "Questions were answered well" moves to Content. What is Content's status? Expected: Content pools 24 answers (4.00, Strong); Delivery is the pace question alone (2.75).
3. **Map the comments** — Add Other comments → Comments to the Question Map. Predict: Other comments is mapped to a Comments category. Is Comments scored? Expected: A Text row with 4 responses; Comments is Not scored and nothing is left off the map.
4. **One enthusiastic response** — Add a response with 5 for every scale. Predict: A ninth person answers 5 to everything, venue included. Which category is now lowest? Expected: Venue now has 3 answers (3.33) and is judged: it is the lowest.
5. **A very high bar** — Set Survey Settings!B3 to 20. Predict: Minimum Responses becomes 20. Does the log name a lowest category? Expected: Every scored category is Too few responses; no lowest is named.
