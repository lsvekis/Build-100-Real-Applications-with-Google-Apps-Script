# Project 66 — Guided exercises

## 1. Count the phases (understand)

**Objective:** Read how the services are combined.

**Instructions:** Build the briefing, open the Requests tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Which service returns time zones?
3. How many times is fetchAll called?

<details><summary>Solution</summary>

7; the geocoding API; 3.

**Why:** Phases make the count predictable.

</details>

## 2. Rename the output (modify)

**Objective:** Change configuration.

**Instructions:** Write the briefing to a sheet called Briefing.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Briefing sheet.

**Hints:**

1. BRIEF.outputSheet.
2. Top of Code.gs.
3. "Briefing".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  outputSheet: "City Briefing",
```

with:

```javascript
  outputSheet: "Briefing",
```

**Why:** One name, one place.

</details>

## 3. A summary line (build)

**Objective:** Read the joined table.

**Instructions:** Add briefingSummary(): it logs Warmest: Lisbon 17.8 °C; Wettest: London 3.6 mm

**Starting point:** the complete solution with the `sample` data

**Expected result:** Warmest: Lisbon 17.8 °C; Wettest: London 3.6 mm

**Hints:**

1. Skip rows without a high.
2. reduce() keeps the larger row.
3. High is column F (index 5), rain column G (index 6).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function unique(list) {
```

with:

```javascript
/** Logs the warmest and the wettest city in the briefing. */
function briefingSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(BRIEF.outputSheet).getDataRange().getValues().slice(1).filter(r => r[5] !== "");
  if (!rows.length) throw new Error("The briefing has no weather yet.");
  const warm = rows.reduce((a, b) => (b[5] > a[5] ? b : a));
  const wet = rows.reduce((a, b) => (b[6] > a[6] ? b : a));
  const text = "Warmest: " + warm[0] + " " + warm[5] + " °C; Wettest: " + wet[0] + " " + wet[6] + " mm";
  console.log(text);
  return text;
}

function unique(list) {
```

**Why:** Joined data answers new questions.

</details>

## 4. Test the base currency (test)

**Objective:** Protect a special case.

**Instructions:** Add a test: a CAD place has rate 1 even when the rates service failed. Verify runs your tests on the real code and on a version without the base-currency rule.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. briefingRow(Object.assign({}, place, { currency: "CAD", weather: {} }), { error: "HTTP 500" })[8].
2. It should be 1.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("missing parts are explained, not hidden"
```

with:

```javascript
    test_("the base currency is always 1", () => {
      assertEqual_(briefingRow(Object.assign({}, place, { currency: "CAD", weather: {} }), { error: "HTTP 500" })[8], 1);
    }),
    test_("missing parts are explained, not hidden"
```

**Why:** Special cases are easy to lose in a refactor.

</details>

## 5. Population (extend)

**Objective:** Carry another field through the chain.

**Instructions:** Add a Population column after Status, from the geocoding result (empty when not found).

**Starting point:** the complete solution with the `sample` data

**Expected result:** K1 Population, K2 517802.

**Hints:**

1. Keep population in pickPlace().
2. Add it to both returns of briefingRow().
3. Add the header.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
timezone: r.timezone, status: "OK" });
```

with:

```javascript
timezone: r.timezone, population: r.population || "", status: "OK" });
```

In `Code.gs` replace:

```javascript
  if (!p.found) return [p.city, "", "", "", "", "", "", p.currency, "", p.status];
```

with:

```javascript
  if (!p.found) return [p.city, "", "", "", "", "", "", p.currency, "", p.status, ""];
```

In `Code.gs` replace:

```javascript
notes.length ? notes.join("; ") : "OK"];
```

with:

```javascript
notes.length ? notes.join("; ") : "OK", p.population];
```

In `Code.gs` replace:

```javascript
"Status"]].concat(rows);
```

with:

```javascript
"Status", "Population"]].concat(rows);
```

**Why:** Every field you keep must be carried through each step.

</details>

## Debugging investigations

### The Paris office is in France

The company's Paris office is in Texas. The briefing shows Europe/Paris and 13.1 °C, and the team scheduled a call at the wrong hour.

**Expected:** Paris | United States | … | America/Chicago

**Actual:** Paris | France | … | Europe/Paris

**Symptoms:**

- Status is OK
- The country is France
- Country code is empty in Cities

**Hints:**

1. Look at the geocoding request.
2. What does count=1 return for a common name?
3. Which parameter limits the country?

<details><summary>Cause and fix</summary>

Without a country code the best-known Paris (France) is the first result

Names are ambiguous; documented filters such as countryCode make them precise.

**Prevention:** Make the country code required for important places.

</details>

### One failure stops everything

After a cleanup of fetchAllJson_(), a single forecast error makes the whole briefing fail with an exception.

**Expected:** London's row says Weather unavailable (HTTP 503); others are OK

**Actual:** Exception: Request failed for https://api.open-meteo.com/v1/forecast?latitude=51.50853… returned code 503

**Symptoms:**

- The whole run stops
- Only London's forecast failed
- The message suggests muteHttpExceptions

**Hints:**

1. Read the exception's last words.
2. Look at the request objects in fetchAllJson_().
3. Each request needs its own option.

<details><summary>Cause and fix</summary>

The request objects no longer set muteHttpExceptions, so fetchAll() throws on the first error code

In fetchAll() the options belong to each request object.

**Prevention:** Keep the 503 experiment as a test.

</details>

### No highs anywhere

After someone changed todayWeather() to use "tomorrow", every High and Rain cell is empty, but statuses say OK.

**Expected:** F2 is 17.8

**Actual:** F2 to G4 are empty; Status OK

**Symptoms:**

- No error
- Statuses are OK
- The forecast asks for forecast_days=1

**Hints:**

1. How many days are requested?
2. What is at index 1 of a one-element array?
3. Compare with the request.

<details><summary>Cause and fix</summary>

Index 1 does not exist when only one day is requested, so the values are undefined

The request and the reading code must agree; a mismatch is silent.

**Prevention:** Treat a missing value as a status, not an empty cell.

</details>

## Experiments

1. **A city in the base currency** — Add Halifax | CA | CAD to Cities row 5. Predict: Halifax (CA, CAD) is added. What is its rate? Expected: I5 is 1.
2. **London's forecast fails** — Make London's prepared forecast answer 503. Predict: London's forecast answers 503. What happens to London's row? Expected: J3 is Weather unavailable (HTTP 503).
3. **Rates service down** — Make the prepared rates response answer 500. Predict: Frankfurter answers 500. Do the weather columns still fill? Expected: Statuses say Rate unavailable (HTTP 500); highs are present.
4. **A city that does not exist** — Set Cities!A4 to Atlantis and clear B4. Predict: New York becomes Atlantis (no country). How many requests are sent? Expected: J4 Place not found; 3 + 2 + 1 requests.
5. **A smaller limit** — Change BRIEF.maxCities to 2. Predict: maxCities becomes 2. How many requests are sent for three cities? Expected: Error: at most 2 cities.
