# Project 62 — JSON Data Exploration and Transformation Tool

A two-step tool for unfamiliar JSON. Explore lists every field path in the first records of an API response, with its type and an example, so you can see the shape of the data before you use it. Transform reads a Mapping sheet (Title | Path | Transform) and turns each record into a clean row: numbers become numbers, email addresses become domains, true and false become Yes and No. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

## Architecture

- **Fetch the JSON** — Checked status and JSON, as in Project 61. (input: Source URL; output: A list of records)
- **Explore the paths** — Every leaf path with a type and an example. (input: First 3 records; output: JSON Paths)
- **Read the mapping** — Checked before the request. (input: Mapping sheet; output: [{ title, path, transform }])
- **Transform and write** — One row per record. (input: Records + mapping; output: Contacts)

## Code walkthrough

### 1. One checked request (Code.gs lines 137–144)

```javascript
function fetchJson_(url) {
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: "application/json" } });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The API answered " + code + " for " + url + ". Nothing was changed.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The response from " + url + " is not valid JSON. Nothing was changed.");
```

The same pattern as Project 61: muteHttpExceptions lets the code read the status itself, only a 200 continues, and a parse error becomes a clear message. asList_() then accepts a list, or a single object as a list of one.

- **Why:** Both menu items depend on the response being real JSON; checking it once in a helper keeps them consistent.
- **Input:** GET /users
- **Output:** A list of 5 users
- **Watch out:** Without the status check an HTML error page becomes a confusing parse error.
- **Modify it:** Accept 203 as well as 200.

### 2. Walking the JSON (Code.gs lines 70–81)

```javascript
function collectPaths(records) {
  const seen = {}, out = [];
  const visit = (value, path) => {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.keys(value).forEach(k => visit(value[k], path ? path + "." + k : k));
      return;
    }
    if (seen[path]) return;
    seen[path] = true;
    out.push({ path, type: typeOf(value), example: exampleOf(value) });
  };
  records.forEach(rec => visit(rec, ""));
```

visit() looks at one value. If it is a plain object it calls itself for every key, adding .key to the path. Anything else (text, number, boolean, list or null) is a leaf: its path is added once, with typeOf() and exampleOf(). Visiting several records finds fields that only some records have.

- **Why:** Reading raw JSON by eye is slow and error-prone. A list of paths is exactly what the mapping needs.
- **Input:** { address: { geo: { lat: "43.6532" } } }
- **Output:** address.geo.lat | text | 43.6532
- **Watch out:** Very deep or very large responses take longer; sampleSize keeps it small.
- **Modify it:** Count in how many records each path appears.

### 3. The mapping is checked first (Code.gs lines 57–65)

```javascript
function readMapping(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim() || String(r[1]).trim());
  if (!rows.length) throw new Error("Mapping: add at least one row (Title | Path | Transform).");
  return rows.map((r, i) => {
    const title = String(r[0]).trim(), path = String(r[1]).trim();
    const transform = String(r[2] || "text").trim().toLowerCase() || "text";
    if (!title || !path) throw new Error("Mapping row " + (i + 2) + ": Title and Path are both needed.");
    if (TOOL.transforms.indexOf(transform) < 0) throw new Error("Mapping row " + (i + 2) + ": unknown transform \"" + transform + "\". Use one of: " + TOOL.transforms.join(", ") + ".");
    return { title, path, transform };
```

Blank rows are skipped. Every other row needs a Title and a Path, and the Transform must be one of the names in TOOL.transforms (an empty Transform means text). The message names the row to fix.

- **Why:** transformJson() reads the mapping before calling the API, so a typo costs no request and changes no data.
- **Input:** Joined | joined | date
- **Output:** Mapping row 6: unknown transform "date"
- **Watch out:** Silently treating unknown names as text would hide mistakes.
- **Modify it:** Allow a default value column.

### 4. Named transforms (Code.gs lines 106–119)

```javascript
function applyTransform(value, name) {
  if (value === null || value === undefined) return "";
  switch (name) {
    case "number": {
      const n = Number(value);
      return isNaN(n) ? "" : n;
    }
    case "upper": return String(value).toUpperCase();
    case "lower": return String(value).toLowerCase();
    case "domain": {
      const s = String(value);
      return s.indexOf("@") >= 0 ? s.split("@").pop().toLowerCase() : s.replace(/^https?:\/\//, "").split("/")[0].toLowerCase();
    }
    case "yesno": return value === true ? "Yes" : value === false ? "No" : "";
```

Missing values stay empty whatever the transform. number uses Number() and writes an empty cell instead of NaN. domain takes the part after @ in an email, or the host of a web address. yesno turns true and false into words people read easily.

- **Why:** APIs send numbers as text and flags as true/false; the sheet needs values people can sort, filter and calculate with.
- **Input:** "43.6532", number
- **Output:** 43.6532
- **Watch out:** false and 0 are real values; only null and undefined become empty.
- **Modify it:** Add initials (Exercise 3).

### 5. Transform: mapping first, then the request (Code.gs lines 33–39)

```javascript
function transformJson() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readToolSettings(ss.getSheetByName(TOOL.settingsSheet).getDataRange().getValues());
  const mapping = readMapping(ss.getSheetByName(TOOL.mappingSheet).getDataRange().getValues());
  const records = asList_(fetchJson_(settings.url));
  const table = [mapping.map(m => m.title)].concat(records.map(rec => transformRecord(rec, mapping)));
  writeSheet_(ss, settings.output, table);
```

Settings and mapping are read and checked, then the API is called, then every record becomes a row. The header is the mapping's titles, so people choose the column names.

- **Why:** The order means a bad mapping never triggers a request and never clears the output sheet.
- **Input:** 5 records, 4 mapping rows
- **Output:** Contacts with 6 rows
- **Watch out:** Writing before checking would leave half a table on error.
- **Modify it:** Filter records by a setting (Exercise 5).

## Guided build

1. **Look at the settings** — Open Transform Settings and Mapping. Expected: Which path holds the latitude? Checkpoint: Settings are loaded
2. **Explore the paths** — Write collectPaths(). Click Check Step: it runs exploreJson. Expected: JSON Paths lists 15 paths. Checkpoint: JSON Paths is right
3. **One row per record** — Write transformRecord(). Click Check Step: it transforms with text-only mapping rows. Expected: Names and emails. Checkpoint: Rows are built
4. **Transforms** — Write applyTransform(). Click Check Step. Expected: Domains, capitals and numbers. Checkpoint: Contacts is right

## Reflection

- Which JSON have you struggled to read?
- Which fields do you really need from it?
- Which values need converting before you can use them?
- What should happen when a field is missing?
- Who else could maintain a mapping sheet?

