# Project 61 — Guided exercises

## 1. Read the request (understand)

**Objective:** Explain what is sent and what comes back.

**Instructions:** Run Import data now, open the Requests tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the Requests tab.
2. Which option returns errors instead of throwing?
3. Count the rows.

<details><summary>Solution</summary>

GET; muteHttpExceptions; 5.

**Why:** A request, a status code and a body.

</details>

## 2. Two records only (modify)

**Objective:** Change a limit through configuration.

**Instructions:** Import at most 2 records by changing IMPORT only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Users has 3 rows.

**Hints:**

1. Look at the top of Code.gs.
2. maxRecords.
3. 2.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxRecords: 500,
```

with:

```javascript
  maxRecords: 2,
```

**Why:** One constant, one rule.

</details>

## 3. Count by company (build)

**Objective:** Work with imported data.

**Instructions:** Add companyCounts(). It reads Users and logs: Companies: Northwind Studio 2, Contoso Supplies 1, Fabrikam Labs 1, Tailspin Toys 1

**Starting point:** the complete solution with the `sample` data

**Expected result:** Companies: Northwind Studio 2, Contoso Supplies 1, Fabrikam Labs 1, Tailspin Toys 1

**Hints:**

1. Find the column whose header is company.name.
2. Count with an object.
3. Object.keys() keeps the order of first appearance.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function writeTable_(ss, name, table) {
```

with:

```javascript
/** Logs how many imported records belong to each company, in order of first appearance. */
function companyCounts() {
  const values = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users").getDataRange().getValues();
  const col = values[0].indexOf("company.name");
  if (col < 0) throw new Error("Users has no company.name column.");
  const counts = {};
  values.slice(1).forEach(r => { const c = String(r[col]) || "(none)"; counts[c] = (counts[c] || 0) + 1; });
  const text = "Companies: " + Object.keys(counts).map(c => c + " " + counts[c]).join(", ");
  console.log(text);
  return counts;
}

function writeTable_(ss, name, table) {
```

**Why:** Import first, analyse second.

</details>

## 4. Test missing values (test)

**Objective:** Protect cellValue() with a test.

**Instructions:** Add a test: cellValue(undefined) is "". Verify runs your tests on the real code and on a version that only handles null.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(cellValue(undefined), "").
2. Missing fields give undefined.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("records can be found inside a wrapper object"
```

with:

```javascript
    test_("a missing value becomes an empty cell", () => {
      assertEqual_(cellValue(undefined), "");
    }),
    test_("records can be found inside a wrapper object"
```

**Why:** Missing fields are normal in API data.

</details>

## 5. Sort By (extend)

**Objective:** Add a setting.

**Instructions:** Support a Sort By setting (a dotted path). When it is set, sort the records by that value as text before building the table. With Sort By = address.city, Calgary comes first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Users!D2 is Calgary.

**Hints:**

1. Return sortBy from readSettings().
2. Copy the records with slice() before sorting.
3. String(a).localeCompare(String(b)).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { url, sheet, columns, recordsPath: map["Records Path"] || "" };
```

with:

```javascript
  return { url, sheet, columns, recordsPath: map["Records Path"] || "", sortBy: map["Sort By"] || "" };
```

In `Code.gs` replace:

```javascript
  const records = recordsAt(data, settings.recordsPath);
```

with:

```javascript
  const records = recordsAt(data, settings.recordsPath).slice();
  if (settings.sortBy) records.sort((a, b) => String(getPath(a, settings.sortBy)).localeCompare(String(getPath(b, settings.sortBy))));
```

**Why:** Settings grow; the code reads them.

</details>

## Debugging investigations

### The import refuses the address

A colleague pasted the address from an old bookmark. Now every import stops before anything is fetched.

**Expected:** Imported 5 record(s) from https://jsonplaceholder.typicode.com/users into Users (5 columns).

**Actual:** Error: Import Settings: Source URL must start with https://

**Symptoms:**

- No request in the Requests tab
- The message names Source URL
- The address looks almost right

**Hints:**

1. Read the message.
2. Compare the address with the documentation.
3. One letter is missing.

<details><summary>Cause and fix</summary>

The address uses http:// instead of https://

Requests to APIs should be encrypted; the check stops the run before any call.

**Prevention:** Copy addresses from the API's documentation, not from history.

</details>

### One user breaks the import

After a refactor of getPath(), the larger import stops with a TypeError. The sample still works.

**Expected:** 8 records imported; Lee Chen's company is empty

**Actual:** TypeError: Cannot read properties of null (reading 'name')

**Symptoms:**

- Only the larger dataset fails
- The error mentions null and name
- Lee Chen has company: null

**Hints:**

1. Which record has company: null?
2. What does o[key] do when o is null?
3. Compare getPath() with the original.

<details><summary>Cause and fix</summary>

getPath() no longer checks for null or undefined before reading the next property

Real API data has gaps. A missing parent should give an empty cell, not stop everything.

**Prevention:** Keep the nested-path test with a missing part.

</details>

### A confusing message

Someone changed the status check. Now a mistyped address gives "Expected a list of records" instead of saying the API answered 404, and people think the API changed its format.

**Expected:** The API answered 404 for … Nothing was imported.

**Actual:** Error: Expected a list of records, but the response is object.

**Symptoms:**

- The Requests tab shows 404
- The message talks about the format
- Only unknown addresses are affected

**Hints:**

1. Look at the status in the Requests tab.
2. Which codes does fetchJson_() stop on now?
3. 4xx means the request was wrong.

<details><summary>Cause and fix</summary>

The check stops only on 5xx codes, so the 404's body {} is parsed as data

Treat every code other than the one you expect as an error, and say which code it was.

**Prevention:** Keep a test that imports from an unknown address.

</details>

## Experiments

1. **One more column** — Set Import Settings!B4 to id, name, email, address.city, company.name, phone. Predict: phone is added to Columns. Where does it appear? Expected: F1 is phone and F2 is 416-555-0101.
2. **A deeper path** — Set Import Settings!B4 to id, name, email, address.zipcode, company.name. Predict: address.city becomes address.zipcode. What is in D2? Expected: D1 is address.zipcode and D2 is M5V 1A1.
3. **The API is down** — Make the prepared response answer 503. Predict: The API answers 503 Service Unavailable. What happens to the Users sheet? Expected: Error: The API answered 503 … Nothing was imported.
4. **Maintenance page** — Make the prepared response an HTML page with status 200. Predict: The API answers 200 with an HTML maintenance page. What does the import say? Expected: Error: The response from … is not valid JSON.
5. **Fewer records** — Change IMPORT.maxRecords to 3. Predict: maxRecords becomes 3. How many rows does Users have, with the header? Expected: Header + 3 rows.
