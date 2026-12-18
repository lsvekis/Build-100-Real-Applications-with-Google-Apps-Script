# Project 95 — Guided exercises

## 1. Read the run (understand)

**Objective:** Explain what was drafted and why.

**Instructions:** Run generateDrafts and read Requests, the Requests tab and the new Doc, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the Status column.
2. Count the requests in the Requests tab.
3. Read STUDIO.

<details><summary>Solution</summary>

L-1; 2 (L-1 and L-2); 90.

**Why:** Only requests that can be met are sent; only lessons that fit become Docs.

</details>

## 2. A stronger banner (modify)

**Objective:** Change how drafts are marked.

**Instructions:** Change STUDIO.banner to: DRAFT: check every fact before approving.

**Starting point:** the complete solution with the `sample` data

**Expected result:** DRAFT L-1 v1 shows the new banner.

**Hints:**

1. STUDIO.banner.
2. One string.
3. applyReviews replaces the same text.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  banner: "AI draft for review. Not approved for learners.",
```

with:

```javascript
  banner: "DRAFT: check every fact before approving.",
```

**Why:** Because approval replaces STUDIO.banner, new drafts are approved correctly (drafts made with the old banner keep it until they are revised).

</details>

## 3. List the Library (build)

**Objective:** Use the approved lessons.

**Instructions:** Add libraryReport(): after Apply reviews on the sample it logs Library: 1 approved lesson(s): L-4 v1 Giving feedback

**Starting point:** the complete solution with the `sample` data

**Expected result:** Library: 1 approved lesson(s): L-4 v1 Giving feedback

**Hints:**

1. Read Library.
2. Document is column C (index 2).
3. Join with ", ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs the approved lessons in the Library. */
function libraryReport() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STUDIO.librarySheet).getDataRange().getValues().slice(1);
  const text = "Library: " + rows.length + " approved lesson(s): " + rows.map(r => r[2]).join(", ");
  console.log(text);
  return rows.length;
}

function onOpen() {
```

**Why:** Only reviewed lessons are listed.

</details>

## 4. Test www. links (test)

**Objective:** Protect the link rule.

**Instructions:** Add a test: a resource titled www.example.com is refused. Verify runs your tests on the real code and on a version that only looks for http.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 11 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the links test.
2. Use www.example.com as the title.
3. Expect the same problem text.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("links are not accepted"
```

with:

```javascript
    test_("www. links are not accepted", () => {
      assertEqual_(lessonProblems_(lesson([30], [1], { resources: [{ title: "www.example.com", kind: "Article" }] }), 30, 1), ["links are not accepted; resources are titles to look up"]);
    }),
    test_("links are not accepted"
```

**Why:** Every pattern in a rule deserves a test.

</details>

## 5. A reading level (extend)

**Objective:** Give the model one more requirement.

**Instructions:** Add STUDIO.readingLevel = "plain English, short sentences" and send it as a line Reading level: … after Minutes.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The request for L-1 includes Reading level: plain English, short sentences.

**Hints:**

1. Add a key to STUDIO.
2. Add a line to data in draftOne_.
3. The prepared answer still matches by topic.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxObjectives: 5,
```

with:

```javascript
  maxObjectives: 5,
  readingLevel: "plain English, short sentences",
```

In `Code.gs` replace:

```javascript
"Minutes: " + r[RQ.minutes], "Objectives:"]
```

with:

```javascript
"Minutes: " + r[RQ.minutes], "Reading level: " + STUDIO.readingLevel, "Objectives:"]
```

**Why:** Requirements in the prompt guide the draft; checks in code enforce what can be checked.

</details>

## Debugging investigations

### L-1 needs checking

This morning L-1 came back as Check instead of Ready for review.

**Expected:** L-1: Ready for review

**Actual:** Check: objective 3 has no quiz question; links are not accepted; resources are titles to look up

**Symptoms:**

- Two quiz questions are about objective 2
- A resource contains https://
- No Doc was made for L-1

**Hints:**

1. Read the status text.
2. Which objective is missing from the quiz?
3. Is the code wrong, or the answer?

<details><summary>Cause and fix</summary>

The model's lesson skipped objective 3 and included a link, so the checks refused it

Set Status back to New and generate again (here the prepared answer now fits). Never fix the AI's lesson by hand in the code; the checks are doing their job.

**Prevention:** Keep the checks strict and show the reason in the status.

</details>

### The approved lesson still says DRAFT

L-4 was approved, but its Doc in the Library is still called DRAFT L-4 v1 Giving feedback.

**Expected:** Library C2: L-4 v1 Giving feedback

**Actual:** Library C2: DRAFT L-4 v1 Giving feedback

**Symptoms:**

- The banner was replaced
- The status is Approved
- The file name still starts with DRAFT

**Hints:**

1. Which call renames a file?
2. Is it still in applyReviews?
3. What name is written to the Library?

<details><summary>Cause and fix</summary>

The line that removes DRAFT from the file name is missing

Approval changes three things: the banner, the name and the Library. Check all three.

**Prevention:** Test what an approved lesson looks like, not only the status.

</details>

### L-4 is in the Library twice

Yesterday's review run stopped after recording L-4. After running Apply reviews again, the Library lists L-4 v1 twice.

**Expected:** One Library row for L-4 v1

**Actual:** Two Library rows for L-4 v1

**Symptoms:**

- L-4's status was still Ready for review
- The first row is from yesterday
- The Doc name is already without DRAFT

**Hints:**

1. What did the stopped run already do?
2. What does applyReviews read before the loop?
3. Where is it used?

<details><summary>Cause and fix</summary>

The check for a request and version already in the Library is skipped

The Library is the record of what is done. Read it first and skip what is already there.

**Prevention:** Key every recorded result by what makes it unique: here the request and the version.

</details>

## Experiments

1. **A 25-minute phishing lesson** — Set Requests D3 to 25. Predict: L-2 now asks for 25 minutes. What is its status after Generate drafts? Expected: The same answer now fits the request.
2. **Revise without a note** — Clear Requests J6. Predict: L-5's reviewer note is empty. What happens to L-5? Expected: Nothing changes for L-5; the log counts one to check.
3. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. What is L-1's status? Expected: L-1 and L-2 wait in AI Exchange; L-3 is still never sent.
4. **Gemini is busy** — Add a prepared 503 answer for L-1. Predict: Gemini answers 503 twice for L-1. What happens? Expected: One retry for L-1, then Failed; the next run asks again.
5. **Approve L-5 instead** — Set Requests I6 to Approve. Predict: L-5's Review becomes Approve. How many Library rows are there, with the header? Expected: L-4 and L-5 are in the Library.
