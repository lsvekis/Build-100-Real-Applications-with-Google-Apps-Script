# Project 67 — Guided exercises

## 1. Read the report (understand)

**Objective:** Connect problems to records.

**Instructions:** Check the endpoints, open Validation Report and the Requests tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the Problems column.
2. Read Orders' details.
3. Look at the Code tab.

<details><summary>Solution</summary>

3; record 2; validateRecord.

**Why:** Words, numbers and places.

</details>

## 2. Shorter details (modify)

**Objective:** Change how much is shown.

**Instructions:** Show only the first problem in Details (and how many more).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Orders: Record 2: total is missing; … and 1 more

**Hints:**

1. Look at writeReport_().
2. summarize(…, 3).
3. 1.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
summarize(r.problems.concat(r.warnings), 3)
```

with:

```javascript
summarize(r.problems.concat(r.warnings), 1)
```

**Why:** The log keeps the full list.

</details>

## 3. A date type (build)

**Objective:** Extend the rule language.

**Instructions:** Add a date type: text that starts with yyyy-MM-dd. Anything else gives "Record n: path should be date but is text in another format" (or the type name for non-text). An Events endpoint is prepared for Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Events fails: Record 2: day should be date but is text in another format

**Hints:**

1. Add date to VALIDATE.types.
2. Handle it before the general type check.
3. /^\d{4}-\d{2}-\d{2}/.test(v).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  types: ["number", "text", "boolean", "list", "object", "any"],
```

with:

```javascript
  types: ["number", "text", "boolean", "list", "object", "any", "date"],
```

In `Code.gs` replace:

```javascript
    if (f.type !== "any" && typeName(v) !== f.type)
```

with:

```javascript
    if (f.type === "date") {
      if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(v)) problems.push("Record " + n + ": " + f.path + " should be date but is " + (typeof v === "string" ? "text in another format" : typeName(v)));
      return;
    }
    if (f.type !== "any" && typeName(v) !== f.type)
```

**Why:** A small language grows one checked type at a time.

</details>

## 4. Test lists (test)

**Objective:** Protect typeName() with a test.

**Instructions:** Add a test: a field rule tags:list passes for { tags: [1] }. Verify runs your tests on the real code and on a version where lists are called objects.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. validateRecord({ tags: [1] }, parseSchema("tags:list"), 1).
2. Expect [].
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("optional fields may be missing"
```

with:

```javascript
    test_("a list field passes a list rule", () => {
      assertEqual_(validateRecord({ tags: [1] }, parseSchema("tags:list"), 1), []);
    }),
    test_("optional fields may be missing"
```

**Why:** typeof [] is object; that is the trap.

</details>

## 5. A minimum count (extend)

**Objective:** Check the size of the response.

**Instructions:** Support an optional fifth column, Min records. When there are fewer records, add the problem "Expected at least N records but got M" (before the record problems).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Users with Min records 10 fails.

**Hints:**

1. Read r[4] in readEndpoints().
2. Check after counting records.
3. Push the problem before forEach.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    return { name, url, shape, fields: parseSchema(String(r[3]), where) };
```

with:

```javascript
    return { name, url, shape, fields: parseSchema(String(r[3]), where), minRecords: Number(r[4]) || 0 };
```

In `Code.gs` replace:

```javascript
  if (!records.length) out.warnings.push("No records");
```

with:

```javascript
  if (!records.length) out.warnings.push("No records");
  if (endpoint.minRecords && records.length < endpoint.minRecords) out.problems.push("Expected at least " + endpoint.minRecords + " records but got " + records.length);
```

**Why:** A suddenly short list is often the first sign of trouble.

</details>

## Debugging investigations

### Integer is not a type

A developer wrote the Users rules from habit. The check stops before sending anything.

**Expected:** Users passes

**Actual:** Error: Endpoints row 2: unknown type integer. Use one of: number, text, boolean, list, object, any.

**Symptoms:**

- No requests in the Requests tab
- The message lists the allowed types
- Only one rule is wrong

**Hints:**

1. Read the message.
2. Which type covers whole numbers in JSON?
3. JSON has one number type.

<details><summary>Cause and fix</summary>

JSON has one number type; the rule language calls it number, not integer

The rule language matches JSON's types.

**Prevention:** Copy rules from Setup.gs or the lesson.

</details>

### Everything fails

After someone tidied typeName(), every endpoint fails with problems like "name should be text but is string".

**Expected:** Users and Todos pass

**Actual:** Every text field: should be text but is string

**Symptoms:**

- Even healthy APIs fail
- Numbers and booleans are fine
- The word string never appears in the rules

**Hints:**

1. Compare the rule word with the reported type.
2. What does typeof return for text?
3. Look at typeName().

<details><summary>Cause and fix</summary>

typeName() no longer turns "string" into "text", so it never matches the rule word

When everything fails at once, suspect the checker before the services.

**Prevention:** Keep a test with a passing text field.

</details>

### The log lost its header

After a change to logProblems_(), the Error Log's first row is a problem instead of the header, and each run seems to lose a row.

**Expected:** Header + 6 rows after two runs

**Actual:** No header; 5 rows after two runs

**Symptoms:**

- A1 is a date
- Rows are overwritten
- The report is fine

**Hints:**

1. Run Check endpoints twice.
2. Where does the new block start?
3. getLastRow() is the last used row, not the next empty one.

<details><summary>Cause and fix</summary>

Writing starts at getLastRow() instead of getLastRow() + 1, so the last existing row is overwritten

Off-by-one errors are silent until you look at the data.

**Prevention:** Keep the run-twice check.

</details>

## Experiments

1. **An optional total** — Set Endpoints!D4 to id:number, customer:text, total?:number, paid:boolean. Predict: The rule becomes total?:number. How many problems does Orders have? Expected: E4 is 1: the missing total is allowed, the text total is not.
2. **A wrong expectation** — Set Endpoints!D3 to id:number, title:text, completed:text. Predict: The rule says completed:text. How many problems does Todos have? Expected: E3 is 8 and Details ends with … and 5 more.
3. **A maintenance page** — Make the prepared /users response an HTML page. Predict: /users answers 200 with an HTML page. What does Details say? Expected: F2 is Not JSON (text/html).
4. **Fewer log rows** — Change VALIDATE.maxProblemsPerEndpoint to 1. Predict: maxProblemsPerEndpoint becomes 1. How many rows does Error Log have, with the header? Expected: One row for Orders, one for Inventory.
5. **The wrong shape** — Set Endpoints!C2 to object. Predict: Users' Shape becomes object. What happens? Expected: F2 is Expected an object but got list.
