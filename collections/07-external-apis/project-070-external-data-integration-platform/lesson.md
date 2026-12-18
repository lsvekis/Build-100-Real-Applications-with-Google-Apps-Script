# Project 70 — Complete External Data Integration Platform

The capstone of the collection: one spreadsheet that brings several APIs together. Every source is a row of the Sources sheet (address, where the records are, rules, field mapping, target sheet, cache time and how to send a key). One run takes a lock, fetches each enabled source or reuses its cached response, sends keys only as headers from Script Properties, skips records that break the rules, refuses duplicate keys, writes each target sheet once and reports every source. One failing source never stops the others, and one menu item installs a single daily run.

## Architecture

- **Read the sources** — Every row is checked before any request. (input: Sources sheet; output: Source objects)
- **Fetch or reuse** — Keys as headers; cached responses reused. (input: Source; output: Response data)
- **Check and map** — Skip bad records; refuse duplicate keys; map fields to columns. (input: Records; output: Rows)
- **Isolate failures** — Any error becomes a Failed result for that source only. (input: One source; output: Result)
- **Write, report, schedule** — One write per sheet; one daily trigger. (input: Results; output: Target sheets, Platform Report, Run Log, trigger)

## Code walkthrough

### 1. Configuration is checked first (Code.gs lines 53–80)

```javascript
function readSources(values) {
  const rows = values.slice(1).filter(r => String(r[0]).trim());
  if (!rows.length) throw new Error("Sources: add at least one row.");
  if (rows.length > PLATFORM.maxSources) throw new Error("Sources: at most " + PLATFORM.maxSources + " rows.");
  const names = {};
  const own = [PLATFORM.sourcesSheet, PLATFORM.reportSheet, PLATFORM.logSheet];
  return rows.map((r, i) => {
    const where = "Sources row " + (i + 2) + ": ";
    const name = String(r[0]).trim();
    if (names[name.toLowerCase()]) throw new Error(where + "the name " + name + " is used twice.");
    names[name.toLowerCase()] = true;
    const url = String(r[2]).trim();
    if (!/^https:\/\/\S+$/.test(url)) throw new Error(where + "URL must be a full https address.");
    const keyField = String(r[4]).trim();
    if (!keyField) throw new Error(where + "Key Field is empty.");
    const target = String(r[7]).trim();
    if (!target) throw new Error(where + "Target Sheet is empty.");
    if (own.indexOf(target) >= 0) throw new Error(where + "Target Sheet cannot be " + target + ".");
    const minutes = r[8] === "" ? 0 : Number(r[8]);
    if (isNaN(minutes) || minutes < 0 || minutes > PLATFORM.maxCacheMinutes) throw new Error(where + "Cache Minutes must be a number from 0 to " + PLATFORM.maxCacheMinutes + ".");
    return {
      name, url, keyField, target,
      enabled: r[1] === true || /^(true|yes)$/i.test(String(r[1]).trim()),
      recordsPath: String(r[3]).trim(),
      rules: parseRules(String(r[5]), where),
      mapping: parseMapping(String(r[6]), where),
      cacheMinutes: minutes,
      authHeader: parseAuth(String(r[9]), where),
```

Each Sources row becomes a source object. Names must be unique, URLs must be https, the key field and target sheet are required, a source can never write over the report or the log, and the rules, mapping and auth text are parsed. Any mistake names the row and stops the run before a single request is sent.

- **Why:** Mistakes in configuration are the most common failure of a configurable tool; finding them early gives a clear message instead of a half-finished run.
- **Input:** Sources rows
- **Output:** [{ name: "Users", url, rules, mapping, … }]
- **Watch out:** A typo in one row stops the whole run (on purpose); Exercise 5 adds one more check.
- **Modify it:** Refuse two sources that write to the same sheet (Exercise 5).

### 2. One source cannot stop the others (Code.gs lines 116–132)

```javascript
function runSource_(ss, src) {
  let key = "";
  if (src.authHeader) {
    key = PropertiesService.getScriptProperties().getProperty(keyProperty(src.name));
    if (!key) return skipped_(src, "Missing Script Property " + keyProperty(src.name));
  }
  try {
    const fetched = fetchSource_(src, key);
    const records = src.recordsPath ? getPath(fetched.data, src.recordsPath) : fetched.data;
    if (!Array.isArray(records)) throw new Error("Records Path \"" + (src.recordsPath || "(whole response)") + "\" is not a list.");
    if (records.length > PLATFORM.maxRecords) throw new Error("More than " + PLATFORM.maxRecords + " records. Nothing was written.");
    const checked = checkRecords(records, src);
    const table = transform(checked.valid, src.mapping);
    writeTarget_(ss, src.target, table);
    return { name: src.name, result: checked.problems.length ? "Partial" : "OK", from: fetched.from, records: checked.valid.length, problems: checked.problems, target: src.target };
  } catch (e) {
    return { name: src.name, result: "Failed", from: "", records: 0, problems: [e.message], target: src.target };
```

A source that needs a key is skipped when the Script Property is missing. Everything else happens inside try: fetch, find the records with the Records Path, check, map and write. Any error is caught and becomes a Failed result for this source only; the target sheet is written last, so a failure never leaves it half-written.

- **Why:** When five APIs are imported together, one of them will be down some day. The others should still arrive, and the report should say which one failed.
- **Input:** Todos answers 503
- **Output:** Todos: Failed (HTTP 503); Users and Orders still written
- **Watch out:** Re-throwing inside catch would bring back the all-or-nothing behaviour (Investigation 2).
- **Modify it:** Record each failure in an Error Log sheet with the time.

### 3. Cache, key and fetch (Code.gs lines 137–156)

```javascript
function fetchSource_(src, key) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "src:" + src.name;
  if (src.cacheMinutes > 0) {
    const hit = cache.get(cacheKey);
    if (hit) return { data: JSON.parse(hit), from: "cache" };
  }
  const headers = { Accept: "application/json" };
  if (src.authHeader) headers[src.authHeader] = key;
  const res = UrlFetchApp.fetch(src.url, { muteHttpExceptions: true, headers: headers });
  const code = res.getResponseCode();
  if (code !== 200) throw new Error("HTTP " + code + ". Nothing was written.");
  const text = res.getContentText();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error("The response is not JSON. Nothing was written.");
  }
  if (src.cacheMinutes > 0 && text.length < 90000) cache.put(cacheKey, text, cacheSeconds(src.cacheMinutes));
```

Each source has its own cache entry, "src:" plus its name. A fresh entry is used instead of a request. Otherwise the request carries Accept and, when the source has Auth header:X-Api-Key, that header with the key read from Script Properties. Only a 200 answer with valid JSON is used, and it is cached for Cache Minutes (at most six hours).

- **Why:** The cache keeps request counts low for data that changes slowly; the header keeps the key out of the URL, the code and the sheet.
- **Input:** Users (60 min), second run
- **Output:** from: cache, no request
- **Watch out:** A cache key shared by every source would serve one API's data to another (Investigation 3).
- **Modify it:** Add a Last fetched column to the report.

### 4. Skip bad records, refuse duplicate keys (Code.gs lines 166–182)

```javascript
function checkRecords(records, src) {
  const valid = [], problems = [], seen = {};
  records.forEach((rec, i) => {
    const n = i + 1;
    const key = getPath(rec, src.keyField);
    if (key === undefined || key === null || key === "") {
      problems.push("Record " + n + ": " + src.keyField + " is missing");
      return;
    }
    if (seen[String(key)]) throw new Error("Duplicate " + src.keyField + " " + key + ". Nothing was written.");
    seen[String(key)] = true;
    const broken = validateRecord(rec, src.rules, n);
    if (broken.length) {
      broken.forEach(p => problems.push(p));
      return;
    }
    valid.push(rec);
```

Each record needs a key. A key seen twice stops the source with nothing written, because it means the API sent something the target sheet cannot represent. A record that breaks a rule (missing field or wrong type) is skipped and its problems reported; the rest are kept.

- **Why:** Most problems affect one record; skipping it keeps the rest of the data flowing while the report says exactly what was wrong.
- **Input:** order 103 total "12.50"
- **Output:** 2 valid; Record 3: total should be number but is text
- **Watch out:** Converting "12.50" silently would hide a change in the API.
- **Modify it:** Allow optional fields with a ? in the rule (tested in Exercise 4).

### 5. Report and history (Code.gs lines 41–45)

```javascript
    writeReport_(ss, results);
    const t = totals(results);
    logRun_(ss, [new Date(), t.run, t.skipped, t.written, t.problems, t.failed, t.requests, t.cached]);
    const message = "Platform run: " + t.run + " source(s) run, " + t.skipped + " skipped; " + t.written + " record(s) written, " + t.problems + " problem(s); " + t.requests + " request(s), " + t.cached + " from cache.";
    console.log(message);
```

Platform Report is rebuilt with one row per source: result, where the data came from, records written, number of problems, target and details. Run Log gets one row per run with the totals, including how many requests were sent and how many sources came from the cache.

- **Why:** A job that runs while nobody watches must leave a clear record of what happened.
- **Input:** results
- **Output:** Report rows and a Run Log row
- **Watch out:** A report that only says 'done' hides partial failures.
- **Modify it:** Add a sourceSummary() function (Exercise 3).

## Guided build

1. **Read the Sources sheet** — Open Sources and the Requests tab. Expected: Which header does Orders use for its key? Checkpoint: Sources are loaded
2. **Map records to columns** — Write transform(). Click Check Step. Expected: Users has ID, Name and City for five users. Checkpoint: Users are mapped
3. **Check records** — Write checkRecords(). Click Check Step. Expected: Orders has two rows; the report shows Partial. Checkpoint: Bad records are skipped
4. **Cache responses** — Finish fetchSource_(). Click Check Step: the platform runs twice. Expected: The second run sends one request; two sources come from the cache. Checkpoint: Responses are reused

## Reflection

- Which imports does your team maintain by hand or in separate scripts?
- Which of them need a key, and who owns it?
- How fresh must each one be?
- What should happen when one source fails?
- Who reads the report?

