# Project 04 — Spreadsheet Data Validation System

Check a customer list against clear rules (required fields, email format, valid numbers, allowed categories and unique IDs) and write one row per problem to a Validation Report that says exactly where each problem is.

## Architecture

- **Rules** — Every rule is data at the top of the file. (input: VALIDATION_RULES, EMAIL_PATTERN; output: Checks to apply)
- **Read and check columns** — Missing required columns stop the run before any row is checked. (input: Customers sheet; output: headers + 5 records)
- **Field checks** — Each check adds { row, field, value, problem }. (input: Each record; output: Issues for required, email, number)
- **Category check** — Case-only differences get a spelling suggestion. (input: Category value; output: Inconsistent or Unknown)
- **Duplicate IDs** — The first row an ID appears on is remembered. (input: ID column; output: Duplicate of row 2)
- **Validation Report** — One row per problem; the source is untouched. (input: issues; output: Report 8×4 and the log)

## Code walkthrough

### 1. Rules as data (Code.gs lines 10–21)

```javascript
const VALIDATION_RULES = {
  sheet: "Customers",
  reportSheet: "Validation Report",
  required: ["ID", "Name", "Email"],
  emailField: "Email",
  numberFields: { Amount: { min: 0 } },
  categoryField: "Category",
  categories: ["Retail", "Wholesale", "Online"],
  uniqueField: "ID"
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

VALIDATION_RULES lists which columns are required, which column holds the email, which numeric columns have a minimum, the allowed categories and which column must be unique. EMAIL_PATTERN is a regular expression: ^ start, [^\s@]+ one or more characters that are not spaces or @, then @, more characters, a dot and more characters, $ end. So ada@example.com passes and grace@example fails (no dot after the @).

- **Why:** Rules change more often than code. Keeping them together makes the validator easy to review and adapt.
- **Input:** None (runs at load)
- **Output:** Rules available to findIssues()
- **Watch out:** A rule that names a header not in the sheet silently checks nothing; validateData guards the required columns only.
- **Modify it:** Allow a new category: categories: ["Retail", "Wholesale", "Online", "Partner"].

### 2. Read and check the columns first (Code.gs lines 31–35)

```javascript
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const missingColumns = VALIDATION_RULES.required.filter(name => !headers.includes(name));
  if (missingColumns.length) {
    throw new Error("Missing columns: " + missingColumns.join(", "));
```

After reading the table, headers is the trimmed first row. filter() keeps each required column name that headers does not include. If any are missing (for example the Email column was renamed E-mail), the script throws "Missing columns: Email" before checking a single row.

- **Why:** Without the column, every email check would read undefined and produce misleading results. A structural problem deserves a clear stop, not 500 bogus issues.
- **Input:** Customers!A1:E6
- **Output:** headers ["ID","Name","Email","Amount","Category"] or an Error
- **Watch out:** includes() is exact: "email" (lower case) would count as missing.
- **Modify it:** Also require Amount and Category columns by checking their names the same way.

### 3. Required values, email format and numbers (Code.gs lines 63–77)

```javascript
    // Required values
    rules.required.forEach(field => {
      if (String(record[col(field)]).trim() === "") add(field, "Required value is missing");
    });

    // Email format
    const email = String(record[col(rules.emailField)]).trim();
    if (email && !EMAIL_PATTERN.test(email)) add(rules.emailField, "Not a valid email address");

    // Numbers
    Object.keys(rules.numberFields).forEach(field => {
      const value = record[col(field)];
      if (value === "") return;
      if (typeof value !== "number") add(field, "Not a number");
      else if (value < rules.numberFields[field].min) add(field, "Below minimum " + rules.numberFields[field].min);
```

add() records an issue for the current row. Required fields are missing when their trimmed text is empty (row 4 has no Name). A non-empty email must pass EMAIL_PATTERN (row 3's grace@example fails). For each numeric field, blanks are skipped, text such as "n/a" is Not a number, and numbers under the minimum are reported (row 5's −50).

- **Why:** Each check is one rule, one message, one place, which makes reports clear and rules easy to add.
- **Input:** ["C003", "", "linus@example.com", "n/a", "Online"]
- **Output:** Issues: Name Required value is missing; Amount Not a number
- **Watch out:** if (!value) would wrongly treat 0 as missing; the code compares with "" instead.
- **Modify it:** Add a maximum: numberFields: { Amount: { min: 0, max: 10000 } } and an else-if for value > max.

### 4. Inconsistent versus unknown categories (Code.gs lines 81–84)

```javascript
    const category = String(record[col(rules.categoryField)]).trim();
    if (category && !rules.categories.includes(category)) {
      const match = rules.categories.find(c => c.toLowerCase() === category.toLowerCase());
      add(rules.categoryField, match ? "Inconsistent category: use " + match : "Unknown category");
```

A category is fine if the allowed list includes it exactly. Otherwise find() looks for an allowed category that matches ignoring case. "wholesale" matches Wholesale, so the issue says Inconsistent category: use Wholesale. "Partner" matches nothing and is an Unknown category.

- **Why:** The two problems need different fixes: a spelling correction versus a business decision.
- **Input:** "wholesale" / "Partner"
- **Output:** Inconsistent category: use Wholesale / Unknown category
- **Watch out:** Making the includes() check case-insensitive would hide inconsistent values (see investigation 2).
- **Modify it:** Also accept common abbreviations by adding a synonyms map: { Whsl: "Wholesale" }.

### 5. Find duplicate IDs (Code.gs lines 88–91)

```javascript
    const id = String(record[col(rules.uniqueField)]).trim();
    if (id) {
      if (seen.has(id)) add(rules.uniqueField, "Duplicate of row " + seen.get(id));
      else seen.set(id, row);
```

seen is a Map from ID to the row it first appeared on. For each non-empty ID: if the Map already has it, the row is reported as Duplicate of row (first row); otherwise the ID and row are stored. C001 is stored at row 2, so row 5's C001 is reported as Duplicate of row 2.

- **Why:** Pointing to the first occurrence tells the reviewer exactly which two rows to compare.
- **Input:** IDs C001, C002, C003, C001, C005
- **Output:** Row 5: Duplicate of row 2
- **Watch out:** Setting the ID before checking would make every row a duplicate of itself (see investigation 3).
- **Modify it:** Make IDs case-insensitive: const id = String(…).trim().toUpperCase();

### 6. Write the report and the summary (Code.gs lines 41–47)

```javascript
  const report = [["Row", "Field", "Value", "Problem"]].concat(issues.map(i => [i.row, i.field, i.value, i.problem]));
  const output = ss.getSheetByName(VALIDATION_RULES.reportSheet) || ss.insertSheet(VALIDATION_RULES.reportSheet);
  output.clearContents();
  output.getRange(1, 1, report.length, 4).setValues(report);

  const badRows = new Set(issues.map(i => i.row)).size;
  console.log(JSON.stringify({ checked: records.length, validRows: records.length - badRows, issues: issues.length }));
```

Each issue becomes a [row, field, value, problem] row under a header. The report sheet is reused or created, cleared and written in one call. new Set(issues.map(i => i.row)).size counts distinct rows with problems (4), so validRows is 5 − 4 = 1, and the log shows {"checked":5,"validRows":1,"issues":7}.

- **Why:** A report people can sort and filter is more useful than colored cells alone, and the source data stays exactly as entered.
- **Input:** 7 issues
- **Output:** Validation Report A1:D8; log {"checked":5,"validRows":1,"issues":7}
- **Watch out:** The report sheet is fully cleared each run; do not add notes to it.
- **Modify it:** Sort the report by field: issues.sort((a, b) => a.field.localeCompare(b.field) || a.row - b.row).

## Guided build

1. **Load the customers** — Open the Data tab and click Load Sample Data. Expected: Customers shows a header and 5 rows. Checkpoint: Customers has 5 records
2. **Read and check the columns** — Get the sheet, trim the headers and throw "Missing columns: …" if a required column is absent. Click Check Step. Expected: The log shows Columns OK; the Missing Email column dataset stops with Missing columns: Email. Checkpoint: Columns are checked
3. **Report missing required values** — Call findIssues(), add the required-value check, write the report and log the summary. Click Check Step. Expected: 1 issue: row 4 is missing a Name. Checkpoint: Finds the missing name
4. **Check emails and numbers** — Add the EMAIL_PATTERN test and the number checks. Click Check Step. Expected: 4 issues on 3 rows. Checkpoint: 4 issues
5. **Check categories** — Add the inconsistent/unknown category check. Click Check Step. Expected: 6 issues; wholesale and Partner are reported. Checkpoint: 6 issues
6. **Find duplicate IDs** — Add the Map of seen IDs. Click Check Step (it runs twice). Expected: The full 7-issue report, unchanged by a second run, with Customers untouched. Checkpoint: Report matches

## Reflection

- Which of your data sources would benefit from a weekly validation report?
- Which rules here would you make warnings rather than errors, and why?
- Why does pointing to the first duplicate help more than just saying "duplicate"?
- What is the risk of a validator that is more forgiving than the system it protects?
- Who should receive this report in your organization?

