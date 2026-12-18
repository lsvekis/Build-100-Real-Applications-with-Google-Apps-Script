# Project 14 — Guided exercises

## 1. Read the onboarding generator (understand)

**Objective:** Follow the generator for the sample data.

**Instructions:** Use the trace, the Drive tree and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the ✓ rows in the trace.
2. Look at ONB_CONFIG.remoteSection.
3. Which Body method adds list items?

<details><summary>Solution</summary>

3; Remote setup; Body.insertListItem().

**Why:** The trace mirrors the department lookup and the location rule.

</details>

## 2. Name packs with the department (modify)

**Objective:** Change the document name.

**Instructions:** Name each pack "Onboarding - <Name> (<Department>)".

**Starting point:** the complete solution with the `sample` data

**Expected result:** Onboarding - Ben Okafor (Sales).

**Hints:**

1. The name is set in createOnboardingDoc_().
2. fields.Department holds the department.
3. " (" + fields.Department + ")"

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
template.makeCopy("Onboarding - " + fields.Name, folder)
```

with:

```javascript
template.makeCopy("Onboarding - " + fields.Name + " (" + fields.Department + ")", folder)
```

**Why:** Names that include the department sort and search better in Drive.

</details>

## 3. Add the work location (build)

**Objective:** Add a field.

**Instructions:** Provide {{Location}} with the employee's Location. Verify adds "Location: {{Location}}" to the template and checks Ben's pack.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Location: Toronto Office.

**Hints:**

1. fields is built in generateOnboardingDocs().
2. Add Location after Buddy.
3. String(row[cols.Location]).trim()

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
Buddy: dept.buddy,
```

with:

```javascript
Buddy: dept.buddy, Location: String(row[cols.Location]).trim(),
```

**Why:** Any column can become a field.

</details>

## 4. Test checklists on separate lines (test)

**Objective:** Protect the line-break separator with a unit test.

**Instructions:** Add a test: checklistItems("Laptop\nBadge; Handbook") returns ["Laptop", "Badge", "Handbook"]. Verify runs your tests on the real code and on a version that only splits on semicolons.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the semicolon-only version fails.

**Hints:**

1. Copy the first test.
2. Use \n inside the string for a line break.
3. Expect three items.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an empty checklist gives no items"
```

with:

```javascript
    test_("checklist items can be on separate lines", () => {
      assertEqual_(checklistItems("Laptop\nBadge; Handbook"), ["Laptop", "Badge", "Handbook"]);
    }),
    test_("an empty checklist gives no items"
```

**Why:** People press Enter inside a cell as often as they type semicolons.

</details>

## 5. Start schedule (extend)

**Objective:** Summarize who starts when.

**Instructions:** Add writeStartSchedule(): a Start Schedule sheet with Start Date, Name, Department, Buddy and Location for every Created row, sorted by start date then name.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After generateOnboardingDocs: Dev (Mar 16), Ana and Ben (Mar 23), Cara (Mar 30).

**Hints:**

1. Filter rows whose Status is Created.
2. Look up the buddy in readDepartments().
3. Sort by a[0] - b[0], then by name.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Lists every employee whose pack is Created, by start date, in a Start Schedule sheet. */
function writeStartSchedule() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, ONB_CONFIG.employeesSheet);
  const cols = findColumns(people[0], ONB_CONFIG.employeeColumns, ONB_CONFIG.employeesSheet);
  const departments = readDepartments(readTable_(ss, ONB_CONFIG.departmentsSheet));
  const rows = people.slice(1)
    .filter(r => r[cols.Status] === ONB_CONFIG.doneStatus && r[cols["Start Date"]] instanceof Date)
    .map(r => {
      const dept = departments.get(String(r[cols.Department]).trim());
      return [r[cols["Start Date"]], String(r[cols.Name]).trim(), String(r[cols.Department]).trim(), dept ? dept.buddy : "", String(r[cols.Location]).trim()];
    })
    .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
  let sheet = ss.getSheetByName("Start Schedule");
  if (!sheet) sheet = ss.insertSheet("Start Schedule");
  sheet.clearContents();
  const out = [["Start Date", "Name", "Department", "Buddy", "Location"]].concat(rows);
  sheet.getRange(1, 1, out.length, 5).setValues(out);
}
```

**Why:** Dates subtract as numbers, so a[0] - b[0] sorts them; || breaks ties by name.

</details>

## Debugging investigations

### Ben's checklist is one long line

Sales updated their checklist. Ben's new pack shows a single numbered item containing all three tasks.

**Expected:** Three numbered items.

**Actual:** Ran without an error, but Ben's checklist has one item: "Complete CRM training, Shadow two client calls, Review the price list".

**Symptoms:**

- Only Sales packs are affected
- Engineering packs look right
- The text is all there, in one item

**Hints:**

1. Compare Departments!C2 and C3.
2. What does checklistItems() split on?
3. Use semicolons.

<details><summary>Cause and fix</summary>

The Sales checklist uses commas, but items must be separated by semicolons or line breaks

Commas are allowed inside an item, so they cannot also separate items. Clearing Status lets the pack be created again.

**Prevention:** Add a note on the Checklist header, or a data validation that warns when a checklist has commas but no semicolons.

</details>

### Office packs end early

Office staff say their pack stops after the checklist: there is no Questions section with their manager's name.

**Expected:** Only Remote setup is removed.

**Actual:** Ran without an error, but Ben's and Cara's packs end after the checklist.

**Symptoms:**

- Remote packs are complete
- Office packs lose Remote setup and Questions
- The template is fine

**Hints:**

1. Open Ben's pack in the Drive and Docs tab.
2. Read the while loop in removeSection_().
3. Where should removal stop?

<details><summary>Cause and fix</summary>

The loop does not stop at the next heading, so it removes everything to the end

A section ends where the next heading starts. The loop must test for it.

**Prevention:** Compare the whole document text in a test (t2), not just one line.

</details>

### The checklist is upside down

Engineers complain that their first task is "Pair with your buddy" and the last one is "Set up your laptop".

**Expected:** Items in the order of the sheet.

**Actual:** Ran without an error, but every checklist is in reverse order.

**Symptoms:**

- All departments are affected
- Every item is there
- Numbering starts at the last item

**Hints:**

1. Compare the pack with Departments!C2.
2. Where is each item inserted?
3. Each new item should go after the previous one.

<details><summary>Cause and fix</summary>

Every item is inserted at the same index, so each pushes the previous ones down

Inserting at a fixed index places each new element before the earlier ones. index + n keeps the order.

**Prevention:** Test the order of the list, not just its length (test t3).

</details>

## Experiments

1. **Ana moves to the office** — Set Employees!G2 to Toronto Office. Predict: Change Ana's Location to Toronto Office. Does her pack still have Remote setup? Expected: Ana's pack has no Remote setup section.
2. **Add a checklist item** — Append "; Meet the support team" to Departments!C3. Predict: Add "Meet the support team" to the Sales checklist. How many numbered items does Ben's pack have? Expected: Four numbered items, the new one last.
3. **Ship earlier** — Set ONB_CONFIG.shipDaysBefore to 10. Predict: Set shipDaysBefore to 10. Which date appears in Ana's pack? Expected: by Friday, March 13, 2026.
4. **Rename the section heading** — Change the template heading Remote setup to Working from home. Predict: Rename the template heading to "Working from home" but leave ONB_CONFIG alone. What does Ben's pack contain? Expected: Ben's pack keeps the section, because no heading called Remote setup is found.
5. **Add the Finance department** — Append Finance | Noor Ali | Meet the controller; Read the expense policy. Predict: Add Finance to Departments. What happens to Eve? Expected: Onboarding - Eve Martin with two numbered items and Remote setup.
