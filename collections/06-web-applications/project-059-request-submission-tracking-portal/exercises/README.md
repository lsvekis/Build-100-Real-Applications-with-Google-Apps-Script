# Project 59 — Guided exercises

## 1. Who is asking? (understand)

**Objective:** Explain identity and ownership.

**Instructions:** Read Code.gs and RequestsJs.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Does the page send an email?
2. Which function decides ownership?
3. What does getRequest() say for other people's IDs?

<details><summary>Solution</summary>

No; isOwner; Request Q-2 was not found.

**Why:** Identity and ownership are decided on the server only.

</details>

## 2. Two open requests (modify)

**Objective:** Change a limit through configuration.

**Instructions:** Allow at most 2 open requests per person by changing RQ only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** learner's next request is refused.

**Hints:**

1. Look at the top of Code.gs.
2. maxOpen.
3. 2.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxOpen: 3,
```

with:

```javascript
  maxOpen: 2,
```

**Why:** Limits belong in configuration.

</details>

## 3. My status counts (build)

**Objective:** Write an owner-aware server function.

**Instructions:** Add getMyStatusCounts(): an object with the number of the visitor's requests per status (an empty status counts as New). learner gets { Done: 1, "In progress": 1, New: 1 }.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Three statuses with 1 each.

**Hints:**

1. Start with currentUser_().
2. Filter with isOwner().
3. counts[s] = (counts[s] || 0) + 1.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the page: one of the visitor's requests with its details. Other people's look "not found". */
```

with:

```javascript
/** Called from the page: how many of the visitor's requests have each status. */
function getMyStatusCounts() {
  const email = currentUser_();
  const counts = {};
  rows_().filter(r => isOwner(r, email)).forEach(r => {
    const s = String(r[QC.status]).trim() || "New";
    counts[s] = (counts[s] || 0) + 1;
  });
  return counts;
}

/** Called from the page: one of the visitor's requests with its details. Other people's look "not found". */
```

**Why:** Every function that reads requests starts with the visitor and isOwner().

</details>

## 4. Test the details limit (test)

**Objective:** Protect a rule with a test.

**Instructions:** Add a test: details longer than RQ.maxDetails give "Details must be at most 1000 characters." Verify runs your tests on the real code and on a version without that check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. new Array(RQ.maxDetails + 2).join("x").
2. Give a title and a category so only one error remains.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("High priority needs details"
```

with:

```javascript
    test_("long details are refused", () => {
      assertEqual_(validateRequest({ title: "x", category: "IT", details: new Array(RQ.maxDetails + 2).join("x") }).errors, ["Details must be at most " + RQ.maxDetails + " characters."]);
    }),
    test_("High priority needs details"
```

**Why:** Limits on free text protect the sheet.

</details>

## 5. Cancel my request (extend)

**Objective:** Add an owner-only action.

**Instructions:** Add cancelRequest(id): the owner may cancel their own New request (Status Cancelled, Updated now). Other people's IDs are "not found"; requests already being worked on give "Only new requests can be cancelled."

**Starting point:** the complete solution with the `sample` data

**Expected result:** Q-4 becomes Cancelled; Q-2 and Q-3 are refused.

**Hints:**

1. Copy the owner lookup from getRequest().
2. An empty status counts as New.
3. Write Status and Updated.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Checks the form. Returns { errors: [], value: { title, category, priority, details } }. */
```

with:

```javascript
/** Called from the page: the requester cancels one of their own New requests. */
function cancelRequest(id) {
  const email = currentUser_();
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[QC.id]).trim() === String(id || "").trim() && isOwner(r, email));
  if (i < 0) throw new Error("Request " + id + " was not found.");
  if ((String(values[i][QC.status]).trim() || "New").toLowerCase() !== "new") throw new Error("Only new requests can be cancelled.");
  sh.getRange(i + 1, QC.status + 1).setValue("Cancelled");
  sh.getRange(i + 1, QC.updated + 1).setValue(new Date());
  return id + " is cancelled.";
}

/** Checks the form. Returns { errors: [], value: { title, category, priority, details } }. */
```

**Why:** Every action checks ownership again on the server.

</details>

## Debugging investigations

### Everyone's requests

After a "simplification" of getMyRequests(), learner@example.com sees Ben's VPN request and Dana's payslip question.

**Expected:** Only Q-4, Q-3 and Q-1

**Actual:** All five requests, including VPN access and Payslip question.

**Symptoms:**

- Other people's requests appear
- Internal notes are still hidden
- No error

**Hints:**

1. Which function decides ownership?
2. Is it still called in getMyRequests()?
3. Compare with the solution.

<details><summary>Cause and fix</summary>

The isOwner() filter was removed, so every row is returned

Row-level access must be applied in every function that reads data.

**Prevention:** Keep a test that loads the list as two different users.

</details>

### Internal notes on the page

A developer added the notes to the public view "to help requesters". Now learner can read "Ordered; budget code 4410." in the browser console.

**Expected:** No internal notes

**Actual:** Each item has notes, such as "Ordered; budget code 4410."

**Symptoms:**

- The page looks the same
- The network response contains notes
- Only since the change to toPublic()

**Hints:**

1. Look at the returned value, not the page.
2. Which fields does toPublic() copy?
3. Is notes meant for requesters?

<details><summary>Cause and fix</summary>

toPublic() now copies the internal notes column, so it is sent to the browser even if the page does not show it

What the page does not show can still be read in the response. Send only public fields.

**Prevention:** Keep the test that checks the exact keys of the public view.

</details>

### My parking permit is missing

Q-4 was stored as "LEARNER@example.com " by an old form. Since a change to isOwner(), learner no longer sees it.

**Expected:** Q-4 Parking permit in the list

**Actual:** Only Q-3 and Q-1.

**Symptoms:**

- Only rows with capitals in the email
- Other rows are fine
- No error

**Hints:**

1. How is the visitor's email prepared?
2. How is the Requester cell prepared now?
3. LEARNER vs learner.

<details><summary>Cause and fix</summary>

The Requester cell is no longer lower-cased, so LEARNER@example.com never equals learner@example.com

Normalize both sides of identity comparisons.

**Prevention:** Keep the ownership test with a capitalized email.

</details>

## Experiments

1. **The monitor arrives** — Set Requests!H4 to Done. Predict: Q-3's Status becomes Done. What does the summary say? Expected: "open":1,"done":2
2. **A request changes hands** — Set Requests!C5 to ana@example.com. Predict: Q-4's Requester becomes ana@example.com. Does learner still see it? Expected: Parking permit disappears.
3. **A Finance category** — Add "Finance" to RQ.categories. Predict: "Finance" is added to RQ.categories. Where does it appear? Expected: <option>Finance</option>
4. **Another title** — Set RQ.title to "Help desk". Predict: RQ.title becomes "Help desk". What is the heading? Expected: Help desk.
5. **ISO dates** — Set RQ.dateFormat to "yyyy-MM-dd". Predict: RQ.dateFormat becomes "yyyy-MM-dd". How does Q-4's Submitted read? Expected: "submitted":"2026-03-13"
