# Project 52 — Guided exercises

## 1. Browser or server? (understand)

**Objective:** Tell browser-side from server-side code.

**Instructions:** Open Code.gs and Sidebar.html, run the sidebar, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which file has google.script.run?
2. Which function reads the sheet?
3. What does the failure handler show?

<details><summary>Solution</summary>

Sidebar.html (browser); addAction; a returned Date makes the value arrive as null.

**Why:** .html files run in the browser; .gs files run on Google's servers.

</details>

## 2. Another date format (modify)

**Objective:** Change the configuration.

**Instructions:** Send due dates like 13/03 by changing SB only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** "due":"13/03" for A-2.

**Hints:**

1. Look at the top of Code.gs.
2. dateFormat.
3. "dd/MM".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "EEE d MMM",
```

with:

```javascript
  dateFormat: "dd/MM",
```

**Why:** Formatting belongs in configuration.

</details>

## 3. A count for the heading (build)

**Objective:** Write a server function for the sidebar.

**Instructions:** Add getActionCount(): it returns { open: 4, overdue: 1 } for the sample data, using rows_(), isDone() and today_().

**Starting point:** the complete solution with the `sample` data

**Expected result:** { open: 4, overdue: 1 }

**Hints:**

1. Filter like getOpenActions().
2. Overdue: a Date before today.
3. Return plain numbers.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the sidebar with the form: checks it, adds the action and returns its new ID. */
```

with:

```javascript
/** Called from the sidebar: how many actions are open and how many are overdue. */
function getActionCount() {
  const today = today_();
  const open = rows_().filter(r => String(r[AC.action]).trim() && !isDone(r));
  return { open: open.length, overdue: open.filter(r => r[AC.due] instanceof Date && r[AC.due] < today).length };
}

/** Called from the sidebar with the form: checks it, adds the action and returns its new ID. */
```

**Why:** Small server functions feed small parts of the page.

</details>

## 4. Test the date rule (test)

**Objective:** Protect validateAction() with a test.

**Instructions:** Add a test: a due date that is not a real date pattern, such as 20/03/2026, gives "Due must be a date." Verify runs your tests on the real code and on a version without that check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. validateAction({ action: "a", owner: "b", due: "20/03/2026" }, today).errors.
2. Expect ["Due must be a date."].
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("missing fields are explained together"
```

with:

```javascript
    test_("a date in another pattern is refused", () => {
      assertEqual_(validateAction({ action: "a", owner: "b", due: "20/03/2026" }, today).errors, ["Due must be a date."]);
    }),
    test_("missing fields are explained together"
```

**Why:** Server rules deserve tests.

</details>

## 5. Only overdue (extend)

**Objective:** Add a parameter to a server function.

**Instructions:** Give getOpenActions a second parameter overdueOnly; when it is true, only overdue items are returned (A-2 for the sample).

**Starting point:** the complete solution with the `sample` data

**Expected result:** count 1 with overdueOnly = true; 4 without it.

**Hints:**

1. function getOpenActions(owner, overdueOnly).
2. Filter the items after toItem().
3. Owners stay the same.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function getOpenActions(owner) {
```

with:

```javascript
function getOpenActions(owner, overdueOnly) {
```

In `Code.gs` replace:

```javascript
    .map(r => toItem(r, today, tz));
```

with:

```javascript
    .map(r => toItem(r, today, tz))
    .filter(it => !overdueOnly || it.overdue);
```

**Why:** The browser can pass several arguments; the server decides what they mean.

</details>

## Debugging investigations

### The sidebar stays empty

After a "simplification" of toItem(), the sidebar shows nothing and the browser console says Cannot read properties of null (reading 'owners').

**Expected:** Items with text dates

**Actual:** The function runs without an error in the editor, but the sidebar's success handler receives null.

**Symptoms:**

- Works when run in the editor
- null in the browser
- Only since the change to dates

**Hints:**

1. What type is due now?
2. What can google.script.run return?
3. Run it with Run Selected Function and look at Service calls.

<details><summary>Cause and fix</summary>

The returned object now contains Date objects, and Apps Script sends null to the browser instead

Values sent to the browser must be primitives, arrays and plain objects. Format dates as text on the server.

**Prevention:** Keep the test that checks typeof it.due is "string".

</details>

### Empty rows from the sidebar

After a refactor of validateAction(), pressing Add with an empty form adds a blank row with a new ID.

**Expected:** Action is required.

**Actual:** No error appears; a row with an ID, an empty action and no owner check for the action is added.

**Symptoms:**

- Blank actions
- IDs still increase
- Long actions are still refused

**Hints:**

1. Which messages can validateAction() produce now?
2. Compare with the original.
3. Does the browser check it?

<details><summary>Cause and fix</summary>

The required-action check was removed on the server, and the form has novalidate, so nothing stops it

Browser checks are a convenience; server checks are the protection.

**Prevention:** Keep a test for every server rule.

</details>

### Two actions called A-6

A-5 was deleted last week and A-6 already exists. Adding an action creates a second A-6.

**Expected:** A-7

**Actual:** The new row gets A-6, the same ID as an existing action, so Done buttons can finish the wrong one.

**Symptoms:**

- Duplicate IDs
- Only after rows were deleted or renumbered
- The first new action looks fine

**Hints:**

1. How is the new ID built now?
2. What does nextId() do?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The ID comes from the row count instead of the highest ID in use

IDs must stay unique even after deletions; derive them from existing IDs.

**Prevention:** Keep the nextId() tests with gaps.

</details>

## Experiments

1. **Invitations sent** — Set Actions!E3 to Done. Predict: A-2 is marked Done in the sheet. How many items does the sidebar get? Expected: A-2 disappears from the list.
2. **A date for the speakers** — Set Actions!D6 to 2026-03-10. Predict: A-5 gets the due date 10 March. Which action is first now? Expected: A-5 is first and overdue.
3. **A new owner** — Append A-6 Update website, Dana. Predict: Dana gets an open action. How many owners are in the filter? Expected: Dana appears in the filter.
4. **Another title** — Set SB.title to "Team actions". Predict: SB.title becomes Team actions. What does the sidebar heading say? Expected: The template prints the new title.
5. **Longer actions** — Set SB.maxLength to 120. Predict: SB.maxLength becomes 120. What does the Action input allow? Expected: maxlength="120" in the page, and the same limit on the server.
