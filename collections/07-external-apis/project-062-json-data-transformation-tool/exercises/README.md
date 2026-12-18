# Project 62 — Guided exercises

## 1. Read the shape (understand)

**Objective:** Use Explore to describe the data.

**Instructions:** Run Explore paths and Transform records, look at JSON Paths and Contacts, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the rows under the header in JSON Paths.
2. Which transform gives example.com?
3. Which sheet does Explore write?

<details><summary>Solution</summary>

15; domain; JSON Paths.

**Why:** Explore first, map second.

</details>

## 2. Explore five records (modify)

**Objective:** Change a limit in the configuration object.

**Instructions:** Make Explore look at five records.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Found 15 path(s) in 5 record(s) …

**Hints:**

1. Top of Code.gs.
2. TOOL.sampleSize.
3. 5.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  sampleSize: 3,
```

with:

```javascript
  sampleSize: 5,
```

**Why:** More records find more optional fields.

</details>

## 3. An initials transform (build)

**Objective:** Add a named transform.

**Instructions:** Add an initials transform: "Ana Silva" becomes AS. Then the mapping row Initials | name | initials works.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Contacts!E2 is AS.

**Hints:**

1. Add the name to TOOL.transforms.
2. Add a case in applyTransform().
3. split(/\s+/) and the first letter of each word.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  transforms: ["text", "number", "upper", "lower", "domain", "yesno"],
```

with:

```javascript
  transforms: ["text", "number", "upper", "lower", "domain", "yesno", "initials"],
```

In `Code.gs` replace:

```javascript
    case "yesno":
```

with:

```javascript
    case "initials": return String(value).split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase()).join("");
    case "yesno":
```

**Why:** The allowed list and the switch grow together.

</details>

## 4. Test No (test)

**Objective:** Protect yesno with a test.

**Instructions:** Add a test: applyTransform(false, "yesno") is "No". Verify runs your tests on the real code and on a version where false becomes empty.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(applyTransform(false, "yesno"), "No").
2. false is a real value.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("missing values stay empty"
```

with:

```javascript
    test_("false becomes No", () => {
      assertEqual_(applyTransform(false, "yesno"), "No");
    }),
    test_("missing values stay empty"
```

**Why:** false is easy to lose with a careless if (!value).

</details>

## 5. Filter records (extend)

**Objective:** Add settings that choose records.

**Instructions:** Support Filter Path and Filter Value in Transform Settings: only records whose value at Filter Path (as text) equals Filter Value are transformed. With company.name = Northwind Studio, Contacts has two people.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Contacts has 3 rows.

**Hints:**

1. Return the two settings from readToolSettings().
2. filter() before building the table.
3. Compare String(getPath(rec, path)) with the value.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  return { url, output };
```

with:

```javascript
  return { url, output, filterPath: map["Filter Path"] || "", filterValue: map["Filter Value"] || "" };
```

In `Code.gs` replace:

```javascript
  const records = asList_(fetchJson_(settings.url));
  const table = [mapping
```

with:

```javascript
  const records = asList_(fetchJson_(settings.url)).filter(rec => !settings.filterPath || String(getPath(rec, settings.filterPath)) === settings.filterValue);
  const table = [mapping
```

**Why:** Without a filter everything still works.

</details>

## Debugging investigations

### The City column is empty

After someone retyped the mapping, Contacts still has five people but no cities. There is no error.

**Expected:** C2 is TORONTO

**Actual:** C2 to C6 are empty

**Symptoms:**

- No error in the log
- Only the City column is empty
- Other columns are fine

**Hints:**

1. Run Explore paths.
2. Compare Mapping!B4 with JSON Paths.
3. One letter.

<details><summary>Cause and fix</summary>

The path is misspelled (adress.city), so every record gives undefined, which becomes an empty cell

Missing values are allowed to be empty, so a misspelled path is silent. Explore shows the exact spelling.

**Prevention:** Copy paths from JSON Paths instead of typing them.

</details>

### Domains are names

After a refactor the Email domain column shows ana, ben and keiko instead of the domains.

**Expected:** B2 is example.com

**Actual:** B2 is ana

**Symptoms:**

- Every email row is wrong
- Websites would still work
- The value is the part before @

**Hints:**

1. Look at the domain case.
2. What is [0] after split("@")?
3. pop() returns the last part.

<details><summary>Cause and fix</summary>

split("@")[0] takes the part before @ instead of after it

A small index mistake changes every row.

**Prevention:** Keep the transforms test with an email address.

</details>

### Upper is unknown

A colleague typed Upper with a capital U in the mapping. Now Transform stops with: unknown transform "Upper". It used to work.

**Expected:** Contacts with TORONTO

**Actual:** Error: Mapping row 4: unknown transform "Upper".

**Symptoms:**

- The message names row 4
- upper in lower case works
- No request was sent

**Hints:**

1. Compare the names in TOOL.transforms with the cell.
2. Look at how readMapping() cleans the value.
3. Someone removed one call.

<details><summary>Cause and fix</summary>

readMapping() no longer lower-cases the transform name, so Upper does not match upper

People type names in many ways; normalise them before comparing.

**Prevention:** Add a test with a capitalised transform name.

</details>

## Experiments

1. **Lower case** — Set Mapping!C4 to lower. Predict: City's transform becomes lower. What is in C2? Expected: C2 is toronto.
2. **Another column** — Add Phone | phone | text as row 6 of Mapping. Predict: A row Phone | phone | text is added. Where does it appear? Expected: E1 Phone, E2 416-555-0101.
3. **Explore one record** — Change TOOL.sampleSize to 1 and run Explore paths. Predict: sampleSize becomes 1. What does the log say? Expected: Found 15 path(s) in 1 record(s) …
4. **Server error** — Make the prepared response answer 500, then run Explore paths. Predict: The API answers 500. Is JSON Paths created? Expected: Error: The API answered 500 …
5. **Longitude** — Set Mapping!B5 to address.geo.lng. Predict: Latitude's path becomes address.geo.lng. What is D2? Expected: D2 is -79.3832.
