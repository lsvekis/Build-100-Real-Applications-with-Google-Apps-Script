# Project 53 — Guided exercises

## 1. Browser or server? (understand)

**Objective:** Tell which side does what.

**Instructions:** Run the dialog and read Dialog.html and Code.gs, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which call closes a dialog?
2. Where are categories read?
3. Which function receives the form?

<details><summary>Solution</summary>

google.script.host.close(); Categories; submitExpense.

**Why:** The browser shows and collects; the server decides and writes.

</details>

## 2. Thirty days (modify)

**Objective:** Change a rule through configuration.

**Instructions:** Only accept claims from the last 30 days by changing DE.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A claim dated 2026-02-10 is refused.

**Hints:**

1. Look at the top of Code.gs.
2. maxAgeDays.
3. 30.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxAgeDays: 60,
```

with:

```javascript
  maxAgeDays: 30,
```

**Why:** Rules belong in configuration.

</details>

## 3. Suggest employees (build)

**Objective:** Write a server function for the dialog.

**Instructions:** Add getEmployees(): the names in the Expenses sheet, tidied, without repeats, sorted. The sample gives ["Ana Silva", "Ben Okafor", "Keiko Tanaka"].

**Starting point:** the complete solution with the `sample` data

**Expected result:** Three names.

**Hints:**

1. Use sheet_() and EC.employee.
2. Trim and collapse spaces.
3. new Set() removes repeats.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the dialog with the form: validates, refuses duplicates, appends one row. */
```

with:

```javascript
/** Called from the dialog: the employees already in the sheet, for suggestions. */
function getEmployees() {
  const names = sheet_().getDataRange().getValues().slice(1)
    .map(r => String(r[EC.employee]).trim().replace(/\s+/g, " "))
    .filter(Boolean);
  return Array.from(new Set(names)).sort();
}

/** Called from the dialog with the form: validates, refuses duplicates, appends one row. */
```

**Why:** A <datalist> in the dialog could use this list.

</details>

## 4. Test the description limit (test)

**Objective:** Protect a rule with a test.

**Instructions:** Add a test: a description longer than DE.maxDescription gives "Description must be at most 120 characters." Verify runs your tests on the real code and on a version without that check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. new Array(DE.maxDescription + 2).join("x") is one character too long.
2. Use Object.assign({}, good, { description: … }).
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an empty form lists every problem"
```

with:

```javascript
    test_("a long description is refused", () => {
      assertEqual_(validateExpense(Object.assign({}, good, { description: new Array(DE.maxDescription + 2).join("x") }), cats, today).errors, ["Description must be at most " + DE.maxDescription + " characters."]);
    }),
    test_("an empty form lists every problem"
```

**Why:** Every server rule deserves a test.

</details>

## 5. Confirm a real duplicate (extend)

**Objective:** Let people override a check on purpose.

**Instructions:** Sometimes two identical claims are real. When the form has confirmDuplicate: "yes" (a checkbox you would add to Dialog.html), submitExpense() saves the duplicate; without it, it is still refused.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With the confirmation, row 5 is Ben Okafor's second lunch.

**Hints:**

1. The check is in submitExpense().
2. form may be undefined: use (form || {}).
3. Only the condition changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (dup) throw new Error(
```

with:

```javascript
  if (dup && (form || {}).confirmDuplicate !== "yes") throw new Error(
```

**Why:** An override must be explicit and still recorded in the sheet.

</details>

## Debugging investigations

### Bold text in the category list

Someone typed "Tools <b>new</b>" into Categories. Since a change to Dialog.html, the dialog shows a bold "new" in the list, and the page source contains the tag itself.

**Expected:** Tools &lt;b&gt;new&lt;/b&gt; in the page source

**Actual:** <option>Tools <b>new</b></option>: text from the sheet became HTML.

**Symptoms:**

- Only for categories with < or &
- No error
- Started after an edit to Dialog.html

**Hints:**

1. Compare the scriptlet tags with the solution.
2. What is the difference between <?= ?> and <?!= ?>?
3. Which values are allowed to contain HTML?

<details><summary>Cause and fix</summary>

The option uses <?!= ?>, which prints without escaping, so text from the sheet is treated as HTML

Use <?= ?> for every value that comes from data. <?!= ?> is only for trusted HTML, such as an include() of your own CSS file.

**Prevention:** Search templates for <?!= and check each one prints only your own files.

</details>

### Every receipt is refused

After a cleanup of validateExpense(), every claim over 75 is refused with "A receipt is required over 75.", even when the box is ticked.

**Expected:** A ticked box is accepted

**Actual:** A receipt is required over 75. — even with the box ticked.

**Symptoms:**

- Only amounts over 75
- The box is ticked
- Small amounts still save

**Hints:**

1. Look at the checkbox's value attribute in Dialog.html.
2. What does the server compare it with?
3. An unticked box sends nothing at all.

<details><summary>Cause and fix</summary>

The checkbox sends its value "yes", but the server now compares with "on"

A ticked checkbox sends its value attribute ("on" only when it has none); an unticked one sends nothing. The browser and the server must agree.

**Prevention:** Keep the test "a receipt is required only over the limit" and add one for a ticked box.

</details>

### Duplicates get through

After findDuplicate() was "simplified", Ben's team lunch was entered three times without any warning.

**Expected:** This looks like a duplicate of row 3.

**Actual:** The claim is saved again as row 5.

**Symptoms:**

- No duplicate is ever found
- No error
- Everything else works

**Hints:**

1. What does === compare for objects?
2. Two Date objects for the same day are different objects.
3. How does sameDay() compare them?

<details><summary>Cause and fix</summary>

=== compares Date objects by identity, so two dates for the same day are never equal

Compare dates by their parts (or getTime()), never with ===.

**Prevention:** Keep the duplicate test in Tests.gs.

</details>

## Experiments

1. **A category with an ampersand** — Set Categories!A7 to Travel & Hotels. Predict: Categories gets "Travel & Hotels". How does it appear in the page source? Expected: The option is escaped and still reads Travel & Hotels.
2. **A lower receipt limit** — Set DE.receiptOver to 50. Predict: DE.receiptOver becomes 50. What does the checkbox label say? Expected: The label and the server rule both use 50.
3. **A smaller maximum** — Set DE.maxAmount to 2500. Predict: DE.maxAmount becomes 2500. What does the Amount label show? Expected: Amount (at most 2500).
4. **A new category** — Append Office furniture to Categories. Predict: Office furniture is added to Categories. Does the code need to change? Expected: Six categories.
5. **Another title** — Set DE.title to "Expense claim". Predict: DE.title becomes "Expense claim". Where does it appear? Expected: The dialog is titled Expense claim.
