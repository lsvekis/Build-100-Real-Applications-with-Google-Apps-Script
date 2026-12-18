# Project 02 — Smart Spreadsheet Data Cleaner

Clean a messy contact list: trim stray spaces, normalize capitalization, drop blank rows and flag missing required values, writing a Clean Data sheet and a Cleaning Report while the original sheet stays untouched.

## Architecture

- **Cleaning rules** — All rules live in one object at the top of the file. (input: CLEAN_CONFIG; output: Sheet names and column rules)
- **Read Raw Data** — Headers are trimmed so " Name " still matches the Name rule. (input: Raw Data sheet; output: headers + 5 records)
- **Remove blank rows** — Rows with nothing but empty or whitespace cells are skipped and counted. (input: Each record; output: 4 non-blank records, blankRows 1)
- **Normalize text** — Each text cell is trimmed and re-cased according to its column. (input: Non-blank records; output: Trimmed, collapsed, re-cased values)
- **Flag missing values** — Required columns that are empty after cleaning are listed. (input: Cleaned records; output: Missing column: "Email" for Linus Torvalds)
- **Clean Data and report** — Two owned output sheets are rewritten; Raw Data is untouched. (input: rows and stats; output: Clean Data 5×5, Cleaning Report 7×2, log)

## Code walkthrough

### 1. Keep cleaning rules in one place (Code.gs lines 9–16)

```javascript
const CLEAN_CONFIG = {
  sourceSheet: "Raw Data",
  outputSheet: "Clean Data",
  reportSheet: "Cleaning Report",
  required: ["Name", "Email"],
  titleCase: ["Name", "City"],
  lowerCase: ["Email"]
};
```

CLEAN_CONFIG is a plain object holding the sheet names and three lists of column headers: which columns are required, which become lower case and which become Title Case. The rest of the code never hard-codes "Email" or "City"; it looks the rules up here. Because the rules are keyed by header text, moving the City column from C to D needs no code change.

- **Why:** Cleaning rules change often. One object makes every rule visible and changeable without hunting through the logic.
- **Input:** Nothing: this runs when the script loads.
- **Output:** CLEAN_CONFIG available to every function
- **Watch out:** A header typo here ("E-mail" vs "Email") does not cause an error: the rule simply never matches. Check the report counts after changing rules.
- **Modify it:** Add "Phone" to required to flag contacts without a phone number.

### 2. Read the data and its headers (Code.gs lines 26–28)

```javascript
  const rows = source.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const result = cleanRows(headers, rows.slice(1), CLEAN_CONFIG);
```

getValues() returns all 6 rows of Raw Data. rows[0] is the header row; map(h => String(h).trim()) converts each header to a trimmed string so a header typed as " Name " still matches the rule for Name. rows.slice(1) passes the 5 data rows to cleanRows() with the headers and the config.

- **Why:** Matching rules to header names makes the cleaner work on any column order.
- **Input:** Raw Data!A1:D6
- **Output:** headers ["Name","Email","City","Phone"] and 5 records
- **Watch out:** If row 1 is a title rather than headers, no rules match and nothing is re-cased.
- **Modify it:** If your sheet has a title row, use rows[1] as headers and rows.slice(2) as records.

### 3. Remove blank rows (Code.gs lines 53–55)

```javascript
    if (record.every(value => String(value).trim() === "")) {
      stats.blankRows++;
      continue;
```

Array.every() asks: is this true for every cell? String(value).trim() === "" is true for an empty cell and for a cell containing only spaces. When every cell in the row passes, the row is blank: blankRows goes up by one and continue skips to the next record, so the row never reaches the output.

- **Why:** Blank rows break counts, lookups and charts. Removing them is the most common cleaning step.
- **Input:** ["", "", "", ""] (row 4 of the sample)
- **Output:** Skipped, blankRows = 1
- **Watch out:** String(value) turns 0 into "0", which is not blank, so a row with a zero is kept. That is usually what you want.
- **Modify it:** Also skip rows whose Name and Email are both empty, even if other cells have values.

### 4. Normalize every text cell (Code.gs lines 58–69)

```javascript
    const clean = record.map((value, i) => {
      if (typeof value !== "string") {
        return value;
      }
      const text = value.trim().replace(/\s+/g, " ");
      if (text !== value) stats.trimmed++;

      let cased = text;
      if (config.lowerCase.includes(headers[i])) cased = text.toLowerCase();
      if (config.titleCase.includes(headers[i])) cased = toTitleCase(text);
      if (cased !== text) stats.recased++;
      return cased;
```

map() builds a new row from the old one. Non-strings (numbers, dates) are returned unchanged. For text, trim() removes the ends and replace(/\s+/g, " ") collapses internal runs of whitespace; if that changed anything, trimmed is counted. Then headers[i] picks the rule: Email is lower-cased, Name and City are title-cased, and any change is counted as recased. "  ada lovelace " becomes "Ada Lovelace" (1 trim, 1 re-case).

- **Why:** Consistent text is what makes later lookups, duplicate checks and grouping reliable.
- **Input:** ["  ada lovelace ", "ADA@Example.com ", "london", "555-0101"]
- **Output:** ["Ada Lovelace", "ada@example.com", "London", "555-0101"]
- **Watch out:** Title case changes names like "McDonald" and acronyms like "USA". Apply it only where that is acceptable.
- **Modify it:** Strip everything except digits from Phone: if (headers[i] === "Phone") return text.replace(/\D/g, "");

### 5. Flag missing required values (Code.gs lines 72–74)

```javascript
    const missing = headers.filter((header, i) => config.required.includes(header) && clean[i] === "");
    if (missing.length) stats.missingRows++;
    rows.push(clean.concat(missing.join(", ")));
```

filter() keeps the headers that are required and whose cleaned value is an empty string. For Linus Torvalds that is ["Email"]. If anything is missing, missingRows is counted. The row is still kept: join(", ") turns the list into text for an extra Missing column at the end of the row ("" when nothing is missing).

- **Why:** Flagging keeps the record visible so a person can fix it. Deleting it would hide the problem.
- **Input:** clean = ["Linus Torvalds", "", "Helsinki", "555-0103"]
- **Output:** ["Linus Torvalds", "", "Helsinki", "555-0103", "Email"]
- **Watch out:** Every output row gains one column, so the header row must gain one too ("Missing"), or setValues() fails.
- **Modify it:** Add Phone to CLEAN_CONFIG.required and Margaret Hamilton is flagged as missing Phone.

### 6. Write Clean Data and the report (Code.gs lines 30–41)

```javascript
  writeSheet_(ss, CLEAN_CONFIG.outputSheet, [headers.concat("Missing")].concat(result.rows));
  writeSheet_(ss, CLEAN_CONFIG.reportSheet, [
    ["Metric", "Count"],
    ["Rows read", result.stats.rowsRead],
    ["Blank rows removed", result.stats.blankRows],
    ["Cells trimmed", result.stats.trimmed],
    ["Cells re-cased", result.stats.recased],
    ["Rows with missing values", result.stats.missingRows],
    ["Rows written", result.rows.length]
  ]);

  console.log(JSON.stringify(result.stats));
```

writeSheet_() gets or creates a sheet, clears it and writes a rectangular array in one setValues() call. Clean Data gets the headers plus "Missing" and the 4 cleaned rows. The Cleaning Report gets a Metric | Count table built from stats. The stats object is also logged as JSON. Raw Data is never written to.

- **Why:** A separate output and a report make the cleaning reviewable and repeatable, and the original stays available for comparison.
- **Input:** result.rows and result.stats
- **Output:** Clean Data A1:E5, Cleaning Report A1:B7, log {"rowsRead":5,"blankRows":1,"trimmed":4,"recased":6,"missingRows":1}
- **Watch out:** clearContents() wipes the whole output sheet. Do not type notes into Clean Data; they are replaced on the next run.
- **Modify it:** Add a ["Run at", new Date()] row to the report to record when it was cleaned.

## Guided build

1. **Load the messy sample** — Open the Data tab and click Load Sample Data. Expected: Raw Data shows a header row and 5 data rows. Checkpoint: Raw Data has a header and 5 rows
2. **Connect to Raw Data** — Get the Raw Data sheet and throw a clear error if it is missing. Click Check Step. Expected: The log shows Connected to Raw Data; without the sheet the run stops with "Raw Data sheet not found." Checkpoint: Connects and rejects a missing sheet
3. **Read rows and drop blank ones** — Read the values, pass headers and records to cleanRows(), and in cleanRows skip rows where every cell is blank. Click Check Step. Expected: The log shows 4 rows kept. Checkpoint: Keeps 4 of 5 rows
4. **Normalize the text** — Map each record: trim, collapse spaces, lower-case Email and title-case Name and City, counting changes. Click Check Step. Expected: The first cleaned row is ["Ada Lovelace","ada@example.com","London","555-0101"]. Checkpoint: First row is normalized
5. **Flag missing values** — Add the Missing column with the empty required fields. Click Check Step. Expected: The third cleaned row ends with "Email". Checkpoint: Linus Torvalds is flagged
6. **Write the outputs and run twice** — Write Clean Data and the Cleaning Report with writeSheet_() and log the stats. Click Check Step (it runs twice). Expected: Clean Data and the Cleaning Report match the expected tables, and a second run gives the same result. Checkpoint: Outputs match and Raw Data is unchanged

## Reflection

- Which of your own spreadsheets would benefit most from a repeatable cleaning step?
- Which rule here could damage real data (think about names), and how would you limit it?
- Why is flagging a missing value better than deleting the row?
- What would you add to the Cleaning Report to make a reviewer trust it?
- How would you explain to a colleague why the original sheet is never changed?

