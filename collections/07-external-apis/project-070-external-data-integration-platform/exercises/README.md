# Project 70 — Guided exercises

## 1. Read the platform (understand)

**Objective:** Explain what one run did.

**Instructions:** Run all sources, look at Platform Report, Run Log, the Requests tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the log line.
2. Which row of the report says Skipped?
3. Where does getProperty() read from?

<details><summary>Solution</summary>

15; Places; Script Properties (API_KEY_ORDERS).

**Why:** Records, sources and secrets.

</details>

## 2. A later daily run (modify)

**Objective:** Change the trigger time.

**Instructions:** Make the daily run happen at about 7:00 instead of 6:00.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A trigger every day at about 7:00.

**Hints:**

1. PLATFORM.dailyHour.
2. Hours go from 0 to 23.
3. 7.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dailyHour: 6,
```

with:

```javascript
  dailyHour: 7,
```

**Why:** atHour() runs within about an hour of the time you choose.

</details>

## 3. A source summary (build)

**Objective:** Read the report.

**Instructions:** Add sourceSummary(): it logs OK: 2, Partial: 1, Failed: 0, Skipped: 1 after the sample run.

**Starting point:** the complete solution with the `sample` data

**Expected result:** OK: 2, Partial: 1, Failed: 0, Skipped: 1

**Hints:**

1. Result is column B (index 1) of Platform Report.
2. filter() and length for each result.
3. Skip the header row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function logRun_(ss, row) {
```

with:

```javascript
/** Logs how many sources ended OK, Partial, Failed and Skipped in the last run. */
function sourceSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLATFORM.reportSheet).getDataRange().getValues().slice(1);
  const count = (result) => rows.filter(r => r[1] === result).length;
  const text = "OK: " + count("OK") + ", Partial: " + count("Partial") + ", Failed: " + count("Failed") + ", Skipped: " + count("Skipped");
  console.log(text);
  return text;
}

function logRun_(ss, row) {
```

**Why:** The report is data other scripts can use.

</details>

## 4. Test optional fields (test)

**Objective:** Protect the ? in rules.

**Instructions:** Add a test: with the rule note?:text, a record without note has no problems. Verify runs your tests on the real code and on a version where optional fields are treated as required.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. parseRules("id:number, note?:text").
2. validateRecord({ id: 1 }, rules, 1) should be [].
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a repeated key stops the source"
```

with:

```javascript
    test_("an optional field may be missing", () => {
      assertEqual_(validateRecord({ id: 1 }, parseRules("id:number, note?:text"), 1), []);
    }),
    test_("a repeated key stops the source"
```

**Why:** Small parsers need small tests.

</details>

## 5. One sheet, one source (extend)

**Objective:** Add a configuration check.

**Instructions:** readSources() must refuse two sources with the same Target Sheet: Sources row 3: Target Sheet Users is already used by Users.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Todos pointing at Users, the run stops before any request.

**Hints:**

1. Keep an object of targets already seen.
2. Check after the own-sheet check.
3. Remember the source name for the message.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const names = {};
  const own
```

with:

```javascript
  const names = {}, targets = {};
  const own
```

In `Code.gs` replace:

```javascript
    if (own.indexOf(target) >= 0) throw new Error(where + "Target Sheet cannot be " + target + ".");
```

with:

```javascript
    if (own.indexOf(target) >= 0) throw new Error(where + "Target Sheet cannot be " + target + ".");
    if (targets[target]) throw new Error(where + "Target Sheet " + target + " is already used by " + targets[target] + ".");
    targets[target] = name;
```

**Why:** Two sources writing one sheet would overwrite each other on every run.

</details>

## Debugging investigations

### Orders never arrive

The platform was copied to a new spreadsheet. Users and Todos arrive every morning, but the Orders sheet is never created.

**Expected:** Orders: Partial, 2 records

**Actual:** Orders: Skipped (Missing Script Property API_KEY_ORDERS)

**Symptoms:**

- No request to api.example.com in the Requests tab
- The report says Skipped
- The run itself succeeds

**Hints:**

1. Read the Details column.
2. Script Properties belong to the script project, not the spreadsheet.
3. Project Settings → Script Properties.

<details><summary>Cause and fix</summary>

The API key was never added to the new project's Script Properties, so the source is skipped on purpose

Keys are not copied with the code; that is what keeps them secret.

**Prevention:** List the Script Properties a copy needs in the README.

</details>

### One outage stops everything

After a refactor, a Todos outage left Orders and the report unchanged since yesterday.

**Expected:** Todos: Failed; Users and Orders still written

**Actual:** Error: HTTP 503. Nothing was written.

**Symptoms:**

- The run ends with an error
- Platform Report is not rebuilt
- Orders is never fetched

**Hints:**

1. Which function runs one source?
2. What does its catch do now?
3. A failure should become a result.

<details><summary>Cause and fix</summary>

runSource_() re-throws the error instead of returning a Failed result

Catch per source, report per source.

**Prevention:** Keep a test where one source fails (Tests tab, t5).

</details>

### Todos full of users

After someone shortened the cache code, the Todos sheet is empty and the report lists many problems such as title is missing.

**Expected:** Todos: OK, 8 records

**Actual:** Todos: Partial, 0 records, 10 problems (title is missing …)

**Symptoms:**

- Only two requests in the Requests tab
- Todos problems mention title and completed
- Users looks fine

**Hints:**

1. Which requests were sent?
2. Where did Todos get its data?
3. Look at the cache key.

<details><summary>Cause and fix</summary>

Every source uses the same cache key, so Todos is given the cached Users response

A cache key must name exactly what is cached.

**Prevention:** Keep the check that every source sends its own request on the first run.

</details>

## Experiments

1. **Something is already cached** — Put a one-user response in the cache under src:Users for ten minutes. Predict: A response for Users with one user is already in the cache. What does the Users sheet hold after the run? Expected: Users has one row; the log says 2 request(s), 1 from cache.
2. **One API is down** — Make the Todos API answer 503. Predict: The Todos API answers 503. What happens to Users and Orders? Expected: Todos: Failed (HTTP 503. Nothing was written.); Users and Orders written.
3. **Turn on Places** — Set Sources!B4 (Places, Enabled) to TRUE. Predict: Places is enabled. How many rows does the new Places sheet have, header included? Expected: Places: three Torontos with latitude and longitude.
4. **Loosen a rule** — Change Sources!F5 to id:number, customer.name:text, total:any. Predict: The rule total:number becomes total:any. What happens to order 103? Expected: Orders has three rows and the report says OK.
5. **A new column** — Change Sources!G2 to ID=id; Name=name; City=address.city; Company=company.name. Predict: Company=company.name is added to the Users mapping. What is in Users!D2? Expected: Users gets a Company column.
