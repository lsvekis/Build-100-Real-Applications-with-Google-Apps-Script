# Project 92 — Guided exercises

## 1. Read one search (understand)

**Objective:** Explain the result list.

**Instructions:** Run the application, search parental leave, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the score next to each result.
2. Look at the Sources sheet.
3. Read the Search Log.

<details><summary>Solution</summary>

14; 2; no.

**Why:** The log keeps words and counts only.

</details>

## 2. Longer evidence (modify)

**Objective:** Change a setting.

**Instructions:** Show up to 200 characters of evidence instead of 160, so a long policy line is shown whole.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The whole part-time line is the evidence.

**Hints:**

1. SEARCH.snippetChars.
2. One number.
3. evidence_ reads it.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  snippetChars: 160,
```

with:

```javascript
  snippetChars: 200,
```

**Why:** Settings live in one object.

</details>

## 3. Who searches? (build)

**Objective:** Use the log.

**Instructions:** Add searchCounts(): after two searches it logs learner@example.com 2

**Starting point:** the complete solution with the `sample` data

**Expected result:** learner@example.com 2

**Hints:**

1. Read Search Log.
2. Count by column B.
3. Sort by count.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs how many searches each user made, most first. */
function searchCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SEARCH.logSheet).getDataRange().getValues().slice(1);
  const n = {};
  rows.forEach(r => { n[r[1]] = (n[r[1]] || 0) + 1; });
  const text = Object.keys(n).sort((a, b) => n[b] - n[a]).map(u => u + " " + n[u]).join(", ");
  console.log(text);
  return text;
}

function onOpen() {
```

**Why:** A log you can count is a log you can monitor.

</details>

## 4. Test the phrase bonus (test)

**Objective:** Protect the ranking.

**Instructions:** Add a test: rank_("Notes", "parental leave", ["parental", "leave"]) is 7. Verify runs your tests on the real code and on a version without the phrase bonus.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. 1 + 1 + 5 = 7.
2. assertEqual_.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a word in the title counts 3"
```

with:

```javascript
    test_("the exact phrase adds 5", () => {
      assertEqual_(rank_("Notes", "parental leave", ["parental", "leave"]), 7);
    }),
    test_("a word in the title counts 3"
```

**Why:** Every scoring rule deserves a test.

</details>

## 5. Search one kind only (extend)

**Objective:** Let people narrow a search.

**Instructions:** Give search() a second parameter, kind ("Drive", "Gmail" or empty for both), and search only allowed sources of that kind. The sources still come from the sheet.

**Starting point:** the complete solution with the `sample` data

**Expected result:** search("parental leave", "Gmail") returns only the Contoso thread.

**Hints:**

1. Filter sources.allowed.
2. Drive folder starts with Drive.
3. Keep the default for an empty kind.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function search(query) {
```

with:

```javascript
function search(query, kind) {
```

In `Code.gs` replace:

```javascript
  sources.allowed.forEach(s => {
    const found
```

with:

```javascript
  sources.allowed.filter(s => !kind || s.kind.indexOf(kind) === 0).forEach(s => {
    const found
```

**Why:** A narrower search is still limited by the sheet.

</details>

## Debugging investigations

### Search stopped working

Since someone added a row to Sources, every search ends with an error.

**Expected:** 4 results

**Actual:** Sources: "Shared drive" is not a kind. Use Drive folder or Gmail label.

**Symptoms:**

- The error names Shared drive
- The new row is the last one
- No search runs

**Hints:**

1. Read the last Sources row.
2. Which kinds does sourcesFrom_ accept?
3. Should the search guess?

<details><summary>Cause and fix</summary>

A Sources row uses the kind Shared drive, which the search does not know, so it stops instead of guessing

Here the row is cleared. To search a folder on a shared drive, add it as a Drive folder with that folder's ID.

**Prevention:** Add a data-validation drop-down to the Kind column.

</details>

### Personal email in the results

A colleague saw an email from the Personal label in the search results, although Personal is marked No.

**Expected:** Only HR policies and Client email are searched

**Actual:** Finance and Personal are searched too

**Symptoms:**

- Allowed says No
- notAllowed is 0
- Leave plans appears

**Hints:**

1. Read the Allowed check.
2. Is No an empty cell?
3. What should count as allowed?

<details><summary>Cause and fix</summary>

The check only tests for an empty cell, so No counts as allowed

An allow list must match one exact value; anything else is not allowed.

**Prevention:** Test that No and an empty cell are both not allowed.

</details>

### A document showed a red banner in the sidebar

Searching for policy showed a strange red banner inside a result; the document contains HTML in its text.

**Expected:** The evidence is shown as text

**Actual:** The evidence is shown as HTML

**Symptoms:**

- Only one result looks wrong
- The document contains < and > characters
- The words are no longer highlighted

**Hints:**

1. How is the evidence added?
2. What does innerHTML do with tags?
3. What does highlight() use?

<details><summary>Cause and fix</summary>

The evidence is put into innerHTML, so tags in a document become real HTML in the sidebar

Text from other people is data: add it with textContent or createTextNode.

**Prevention:** Never use innerHTML with content you did not write.

</details>

## Experiments

1. **Allow Finance** — Set Sources D4 (Finance) to Yes. Predict: Finance is set to Yes. Which new result appears? Expected: Salary bands is searched and listed.
2. **Titles matter more** — Change the title weight from 3 to 5. Predict: A word in the title now counts 5. What is the PDF's score? Expected: Titles weigh more; the order can change.
3. **Fewer results** — Set SEARCH.maxResults to 2. Predict: maxResults is 2. How many results are shown? Expected: Only the two best results.
4. **Only recent files** — Add a modifiedDate condition to the Drive query. Predict: The Drive query also asks for modifiedDate > '2026-03-08'. Which Drive result disappears? Expected: The PDF (changed on 1 March) is no longer found.
5. **A common word** — Add leave to SEARCH.stopWords. Predict: "leave" is added to the common words. How many words are searched for parental leave? Expected: Only parental is searched.
