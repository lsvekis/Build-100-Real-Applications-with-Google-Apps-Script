# Project 61 — External API Data Importer

An importer that calls a documented JSON API with UrlFetchApp and turns the list of records it returns into a sheet. A settings sheet names the address, the target sheet and the columns; nested fields are written as dotted paths such as address.city. The importer checks the response code and the JSON before it touches the sheet, and logs every import. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

## Architecture

- **Read the settings** — Checked before any request. (input: Import Settings; output: { url, sheet, columns })
- **Request and check** — Only a 200 with valid JSON continues. (input: Source URL; output: Parsed JSON)
- **Records to rows** — Dotted paths, empty cells for missing values. (input: List of objects; output: Table)
- **Write and log** — The sheet is replaced only after a good response. (input: Table; output: Users and Import Log)

## Code walkthrough

### 1. Settings checked first (Code.gs lines 35–45)

```javascript
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = String(r[1]).trim(); });
  const url = map["Source URL"] || "";
  if (!/^https:\/\//.test(url)) throw new Error("Import Settings: Source URL must start with https://");
  const sheet = map["Target Sheet"] || "";
  if (!sheet) throw new Error("Import Settings: Target Sheet is empty.");
  if (sheet === IMPORT.settingsSheet || sheet === IMPORT.logSheet) throw new Error("Import Settings: Target Sheet cannot be " + sheet + ".");
  const columns = (map["Columns"] || "").split(",").map(c => c.trim()).filter(Boolean);
  if (!columns.length) throw new Error("Import Settings: list at least one column, separated by commas.");
  return { url, sheet, columns, recordsPath: map["Records Path"] || "" };
```

The settings rows become an object. The address must start with https://, the target sheet must not be the settings or log sheet, and at least one column must be listed. Columns are trimmed, and empty entries from a trailing comma are dropped.

- **Why:** Checking settings before the request means a typo never costs a call to the API, and the message names the setting to fix.
- **Input:** Columns " id, name ,address.city,, "
- **Output:** ["id", "name", "address.city"]
- **Watch out:** Allowing http:// would send requests unencrypted; Apps Script also refuses some of them.
- **Modify it:** Add a Sort By setting (Exercise 5).

### 2. The request and its two checks (Code.gs lines 49–56)

```javascript
function fetchJson_(url) {
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: "application/json" } });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The API answered " + code + " for " + url + ". Nothing was imported.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The response from " + url + " is not valid JSON. Nothing was imported.");
```

UrlFetchApp.fetch() sends a GET request and asks for JSON with the Accept header. muteHttpExceptions: true means a 404 or 500 is returned to the code instead of thrown, so the function can check getResponseCode() itself. Only a 200 continues; then the text is parsed, and a parse error becomes a clear message.

- **Why:** An API can answer with an error page, a rate-limit message or maintenance HTML. Checking the code and the JSON separately tells you which one happened.
- **Input:** GET https://jsonplaceholder.typicode.com/users
- **Output:** 200 and a list of 5 users
- **Watch out:** Without muteHttpExceptions the error message includes only the first part of the response.
- **Modify it:** Log the Content-Type header with getHeaders().

### 3. Dotted paths into nested objects (Code.gs lines 68–69)

```javascript
function getPath(obj, path) {
  return path.split(".").reduce((o, key) => (o === null || o === undefined ? undefined : o[key]), obj);
```

"address.city" is split into ["address", "city"], and reduce() takes one step per part: record → record.address → record.address.city. If any step is missing or null the result is undefined instead of an error.

- **Why:** APIs nest related data. Paths let the settings sheet pick any field without new code.
- **Input:** { address: { city: "Toronto" } }, "address.city"
- **Output:** "Toronto"
- **Watch out:** o[key] on null throws; the check before it keeps the import running (Investigation 2).
- **Modify it:** Support array indexes such as tags.0.

### 4. Records become a table (Code.gs lines 73–81)

```javascript
function toTable(records, columns) {
  const rows = records.slice(0, IMPORT.maxRecords).map(rec => columns.map(c => cellValue(getPath(rec, c))));
  return [columns].concat(rows);
}

/** Sheet-friendly values: missing values become empty cells, objects and lists become JSON text. */
function cellValue(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
```

The header row is the list of column paths. Each record becomes one row by reading every path, and cellValue() turns missing values into empty cells and objects or lists into JSON text. At most maxRecords rows are written.

- **Why:** A sheet can only hold plain values; a cell that says “object Object” helps nobody.
- **Input:** { id: 8, company: null }
- **Output:** [8, ""]
- **Watch out:** 0 and false are real values and must not become empty.
- **Modify it:** Write the header with friendly names instead of paths.

### 5. Write only after a good response (Code.gs lines 20–28)

```javascript
function importData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(ss.getSheetByName(IMPORT.settingsSheet).getDataRange().getValues());
  const data = fetchJson_(settings.url);
  const records = recordsAt(data, settings.recordsPath);
  const table = toTable(records, settings.columns);
  writeTable_(ss, settings.sheet, table);
  const rows = table.length - 1;
  logImport_(ss, settings, rows);
```

The order matters: settings, request, records, table, and only then the sheet is cleared and rewritten. If anything before writeTable_() throws, the old data stays. The log row records when the data was fetched and from where.

- **Why:** People keep working with yesterday's data when today's request fails; an empty sheet would be worse.
- **Input:** A 503 from the API
- **Output:** Error, Users unchanged
- **Watch out:** Clearing first and fetching second loses data on every failure.
- **Modify it:** Write the response code into the log too.

## Guided build

1. **Look at the settings and the API** — Open Import Settings and the Requests tab. Expected: Which address will be called? Checkpoint: Settings are loaded
2. **Records to rows** — Write getPath() and toTable(). Click Check Step: it runs importData. Expected: Users has five rows with cities. Checkpoint: Users is right
3. **Check the response** — Finish fetchJson_(). Click Check Step: it imports from a mistyped address. Expected: The API answered 404 … Nothing was imported. Checkpoint: Errors stop the import
4. **Records inside an object** — Write recordsAt(). Click Check Step: the API now wraps the list in { data: [...] }. Expected: Records Path data finds the list. Checkpoint: Records Path works

## Reflection

- Which data do you copy from a website by hand today?
- Does that service have a documented API, and what do its terms allow?
- What should happen to the sheet when the API is down?
- Who needs to know when the data was last refreshed?
- Which fields do you really need?

