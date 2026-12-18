# Project 78 — Guided exercises

## 1. Read one run (understand)

**Objective:** Explain what happened.

**Instructions:** Run Make questions for new topics, read Topics, Questions and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the rows in Questions.
2. Read the Status of Photosynthesis.
3. Count the requests.

<details><summary>Solution</summary>

7; Why do leaves look green?; 3.

**Why:** Checks in action.

</details>

## 2. Better distractors (modify)

**Objective:** Edit the prompt.

**Instructions:** Add the line Make the wrong choices believable. to the end of STUDY.instructions.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Every request contains the new line.

**Hints:**

1. instructions is an array of lines.
2. Add one string at the end.
3. Keep the full stop.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    "Do not ask about anything the notes do not say.",
```

with:

```javascript
    "Do not ask about anything the notes do not say.",
    "Make the wrong choices believable.",
```

**Why:** The prepared answers do not change; a real model would.

</details>

## 3. List the topics (build)

**Objective:** Read the Topics sheet.

**Instructions:** Add topicList(): after the sample run it logs 3 topic(s): Photosynthesis (2), Cell respiration (2), The water cycle (3).

**Starting point:** the complete solution with the `sample` data

**Expected result:** 3 topic(s): Photosynthesis (2), Cell respiration (2), The water cycle (3)

**Hints:**

1. Topics columns A and C.
2. map() each row to text.
3. join(", ").

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** A sheet by name, created
```

with:

```javascript
/** Logs each topic with its number of questions. */
function topicList() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STUDY.topicsSheet).getDataRange().getValues().slice(1);
  const text = rows.length + " topic(s): " + rows.map(r => r[0] + " (" + r[2] + ")").join(", ");
  console.log(text);
  return text;
}

/** A sheet by name, created
```

**Why:** A quick overview of your question bank.

</details>

## 4. Test reworded case (test)

**Objective:** Protect the duplicate check.

**Instructions:** Add a test: WHERE does  photosynthesis happen? is a duplicate of where does photosynthesis happen?. Verify runs your tests on the real code and on a version that compares the raw text.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. The asked list holds normalized questions.
2. checkQuestion(q(four, "It uses light energy.", "WHERE does  photosynthesis happen?"), notes, [norm_("Where does photosynthesis happen?")]).
3. Expect the duplicate reason.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("quotes match without case
```

with:

```javascript
    test_("a duplicate in other case and spacing is found", () => {
      assertEqual_(checkQuestion(q(four, "It uses light energy.", "WHERE does  photosynthesis happen?"), notes, [norm_("Where does photosynthesis happen?")]), "duplicate question \"WHERE does  photosynthesis happen?\"");
    }),
    test_("quotes match without case
```

**Why:** Normalizing on both sides is what makes the comparison fair.

</details>

## 5. Point to the notes (extend)

**Objective:** Make mistakes useful.

**Instructions:** When an answer is wrong, add the source sentence: Wrong: the answer is B. See: <Source>.

**Starting point:** the complete solution with the `larger` data

**Expected result:** The wrong answer points to its sentence.

**Hints:**

1. Source is column I (index 8).
2. Change only the wrong case.
3. Keep the full stop after the letter.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      result = ok ? "Correct" : "Wrong: the answer is " + r[6];
```

with:

```javascript
      result = ok ? "Correct" : "Wrong: the answer is " + r[6] + ". See: " + r[8];
```

**Why:** The quote sends you back to your own notes.

</details>

## Debugging investigations

### An answer index of 4

Photosynthesis shows Failed this morning; the other topics have questions.

**Expected:** Photosynthesis: 2 question(s)

**Actual:** Failed: The answer for Photosynthesis does not follow the schema: answer.questions[1].answer is above 3.

**Symptoms:**

- The Requests tab shows a 200 answer
- Only one topic failed
- The message says above 3

**Hints:**

1. Read the second question's answer.
2. How many choices are there?
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model gave answer 4 for a question with choices 0 to 3; the schema refused the topic

Run again (here the prepared answer now fits). A failed topic has no fingerprint, so it is asked again.

**Prevention:** Keep minimum and maximum on every index in a schema.

</details>

### A question from nowhere

After a change, the quiz asks why leaves look green. The notes never mention it.

**Expected:** 2 question(s); rejected: quote not in the notes for "Why do leaves look green?"

**Actual:** 3 question(s) for Photosynthesis, including Why do leaves look green?

**Symptoms:**

- Questions has 8 rows
- The Source of one question is not in the Doc
- Only repeated choices are still rejected

**Hints:**

1. Search the Doc for the Source text.
2. Which check compares the quote with the notes?
3. Read checkQuestion() line by line.

<details><summary>Cause and fix</summary>

The quote check was removed, so questions with invented quotes are kept

The quote is only useful if the code checks it.

**Prevention:** Keep a test with a quote that is not in the notes.

</details>

### Edits are ignored

You rewrote the Cell respiration notes, but the sheet still says nothing changed.

**Expected:** 1 unchanged, 1 changed

**Actual:** 2 unchanged, 0 changed

**Symptoms:**

- Cell respiration's Status is unchanged
- Its stored fingerprint differs from the new one
- No message about changed notes

**Hints:**

1. Compare the stored Fingerprint with a new one.
2. Read the first if in the loop.
3. What is compared?

<details><summary>Cause and fix</summary>

Any known topic counts as unchanged; the fingerprints are never compared

A cache needs a real comparison, or it hides change.

**Prevention:** Test with one changed topic.

</details>

## Experiments

1. **Two questions per topic** — Change STUDY.perTopic to 2. Predict: perTopic becomes 2, but the prepared answers have 3 questions. What happens? Expected: Failed: … has more than 2 items, for each topic.
2. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. How many prompts wait in AI Exchange? Expected: One prompt per topic waits.
3. **Ask again about a topic** — Clear the Fingerprint of Cell respiration (Topics B3). Predict: Cell respiration's fingerprint is cleared. How many of its new questions are kept? Expected: Two duplicates and one with repeated choices: all rejected.
4. **Fix an answer** — Type B in My answer for the second Cell respiration question (J5). Predict: My answer maybe becomes B. What is the overall result? Expected: Answered 4 of 4: 3 correct (75%).
5. **One topic fails** — Add a prepared 503 answer for Cell respiration. Predict: Gemini answers 503 for Cell respiration every time. What happens to the other topics? Expected: Cell respiration: Failed; the others as before.
