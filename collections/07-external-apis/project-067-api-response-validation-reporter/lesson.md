# Project 67 — API Response Validation and Error Reporter

A checker for the APIs your scripts depend on. For each endpoint in an Endpoints sheet it checks the status code, the content type, the JSON, the shape (a list or one object) and simple field rules such as id:number or total?:number. The Validation Report shows one row per endpoint with the number of records and the problems in words, and every problem is added to an Error Log with the time, so you can see when an API changed its behaviour.

## Architecture

- **Read endpoints and rules** — Rules checked before any request. (input: Endpoints; output: [{ url, shape, fields }])
- **Fetch together** — muteHttpExceptions per request. (input: Addresses; output: Responses)
- **Validate in layers** — Status, type, JSON, shape, fields. (input: One response; output: Result and problems)
- **Report and log** — Words, counts and times. (input: Results; output: Validation Report, Error Log)

## Code walkthrough

### 1. A tiny, checked rule language (Code.gs lines 55–60)

```javascript
function parseSchema(text, where) {
  return text.split(",").map(s => s.trim()).filter(Boolean).map(part => {
    const m = part.match(/^([A-Za-z0-9_.]+)(\?)?\s*:\s*([a-z]+)$/);
    if (!m) throw new Error((where || "") + "cannot read the field rule \"" + part + "\". Use path:type, for example id:number.");
    if (VALIDATE.types.indexOf(m[3]) < 0) throw new Error((where || "") + "unknown type " + m[3] + ". Use one of: " + VALIDATE.types.join(", ") + ".");
    return { path: m[1], type: m[3], optional: !!m[2] };
```

Each rule is path:type, with ? after the path for optional fields. A regular expression reads the parts, and the type must be one of VALIDATE.types. Mistakes are reported with the row number before any request.

- **Why:** People can maintain rules in a sheet without touching code, and the checker never runs text from cells.
- **Input:** id:integer
- **Output:** Endpoints row 2: unknown type integer. Use one of: …
- **Watch out:** A richer language (ranges, patterns) needs more tests; keep it small.
- **Modify it:** Add a date type (Exercise 3).

### 2. Layers, cheapest first (Code.gs lines 65–86)

```javascript
function validateResponse(code, contentType, text, endpoint) {
  const out = { result: "Passed", http: code, records: "", problems: [], warnings: [] };
  const fail = (p) => { out.problems.push(p); out.result = "Failed"; return out; };
  if (code !== 200) return fail("HTTP " + code);
  if (contentType && contentType.indexOf("json") < 0) return fail("Not JSON (" + contentType.split(";")[0] + ")");
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return fail("The body is not valid JSON");
  }
  let records;
  if (endpoint.shape === "list") {
    if (!Array.isArray(data)) return fail("Expected a list but got " + typeName(data));
    records = data;
  } else {
    if (typeName(data) !== "object") return fail("Expected an object but got " + typeName(data));
    records = [data];
  }
  out.records = records.length;
  if (!records.length) out.warnings.push("No records");
  records.forEach((rec, i) => validateRecord(rec, endpoint.fields, i + 1).forEach(p => out.problems.push(p)));
```

The status code is checked first, then the Content-Type, then whether the text is JSON, then the shape. Each failed layer returns at once with one clear problem. Only a well-formed list or object goes on to the record checks. An empty list is a warning, not a failure.

- **Why:** A 500 or an HTML page would otherwise produce dozens of confusing field problems.
- **Input:** 500 Internal Server Error
- **Output:** Failed: HTTP 500
- **Watch out:** Some APIs send JSON with an unusual Content-Type; a missing header is allowed.
- **Modify it:** Accept 204 No Content as passed with a warning.

### 3. Record problems in words (Code.gs lines 92–100)

```javascript
function validateRecord(rec, fields, n) {
  const problems = [];
  fields.forEach(f => {
    const v = getPath(rec, f.path);
    if (v === undefined || v === null) {
      if (!f.optional) problems.push("Record " + n + ": " + f.path + " is missing");
      return;
    }
    if (f.type !== "any" && typeName(v) !== f.type) problems.push("Record " + n + ": " + f.path + " should be " + f.type + " but is " + typeName(v));
```

Every rule is checked on every record. Missing or null values are problems unless the rule is optional. Otherwise the value's type name must match. The record number (from 1) makes the problem easy to find.

- **Why:** "Record 3: total should be number but is text" tells the API owner exactly what to fix.
- **Input:** { id: 103, total: "12.50" }
- **Output:** Record 3: total should be number but is text
- **Watch out:** typeof says object for null and lists; typeName() fixes that.
- **Modify it:** Check a minimum record count (Exercise 5).

### 4. An append-only error log (Code.gs lines 141–151)

```javascript
function logProblems_(ss, results) {
  const rows = [];
  const when = new Date();
  results.forEach(r => r.problems.slice(0, VALIDATE.maxProblemsPerEndpoint).forEach(p => rows.push([when, r.name, r.url, p])));
  if (!rows.length) return 0;
  let sh = ss.getSheetByName(VALIDATE.logSheet);
  if (!sh) {
    sh = ss.insertSheet(VALIDATE.logSheet);
    sh.getRange(1, 1, 1, 4).setValues([["When", "Endpoint", "URL", "Problem"]]);
  }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 4).setValues(rows);
```

Every problem becomes a row with the time, the endpoint, its address and the problem, below the existing rows. The report is rebuilt each time; the log only grows. At most maxProblemsPerEndpoint rows per endpoint keep one broken API from flooding the sheet.

- **Why:** The log answers "when did this start?", which the latest report cannot.
- **Input:** 3 problems
- **Output:** 3 new log rows
- **Watch out:** Writing at getLastRow() instead of getLastRow() + 1 overwrites the last row (Investigation 3).
- **Modify it:** Archive log rows older than 90 days.

### 5. All endpoints at once (Code.gs lines 21–30)

```javascript
function checkEndpoints() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const endpoints = readEndpoints(ss.getSheetByName(VALIDATE.endpointsSheet).getDataRange().getValues());
  const responses = UrlFetchApp.fetchAll(endpoints.map(e => ({ url: e.url, muteHttpExceptions: true, headers: { Accept: "application/json" } })));
  const results = endpoints.map((e, i) => {
    const r = responses[i];
    return Object.assign({ name: e.name, url: e.url }, validateResponse(r.getResponseCode(), contentTypeOf(r), r.getContentText(), e));
  });
  writeReport_(ss, results);
  logProblems_(ss, results);
```

All endpoints are requested together with fetchAll(); each request object sets muteHttpExceptions and asks for JSON. Response i belongs to endpoint i. Then the report is rebuilt and the problems are logged.

- **Why:** A health check should finish quickly and check everything, even when some services are down.
- **Input:** 4 endpoints
- **Output:** 2 passed, 2 failed (3 problems)
- **Watch out:** Checking very often costs requests; once an hour or once a day is usually enough.
- **Modify it:** Run it on a trigger and email the owner when something fails (Project 70 builds a platform).

## Guided build

1. **Look at the rules** — Open Endpoints and the Requests tab. Expected: Which type must total have? Checkpoint: Endpoints are loaded
2. **Record checks** — Write validateRecord(). Click Check Step: it checks the three endpoints that answer 200. Expected: Orders fails with two problems. Checkpoint: Records are checked
3. **Layers** — Finish validateResponse(). Click Check Step: it includes the endpoint that answers 500. Expected: Inventory fails with HTTP 500. Checkpoint: The report is right
4. **The error log** — Write logProblems_(). Click Check Step: it checks twice. Expected: Header + 6 rows. Checkpoint: The log grows

## Reflection

- Which API change has hurt you before?
- What would you check first?
- Who should be told, and how fast?
- Which problems are normal for your data?
- How often should the check run?

