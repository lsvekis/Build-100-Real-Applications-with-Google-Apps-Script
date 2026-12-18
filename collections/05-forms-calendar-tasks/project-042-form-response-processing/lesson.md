# Project 42 — Form Response Processing Application

A request desk behind a Google Form: every answer in the linked responses sheet is checked against rules you keep in a sheet (allowed request types, a quantity limit, an email domain and a minimum lead time), and each response gets exactly one result row with a reference number, Accepted or Needs review, and the reasons. A form-submit handler does the same for each new response as it arrives.

## Architecture

- **Responses by name** — Columns found by header. (input: Form Responses 1; output: Response objects)
- **Already processed?** — One result per response. (input: Timestamp, email; output: A key in a Set)
- **Check the rules** — Every reason. (input: Response, rules; output: List of problems)
- **Number and write** — References continue. (input: New results; output: Rows with REQ- references)
- **One submission** — Same checks, live. (input: e.namedValues; output: One result row)

## Code walkthrough

### 1. Columns by name (Code.gs lines 91–102)

```javascript
function fromRow(head, r) {
  const get = name => r[head.indexOf(name)];
  const received = parseFormDate(get("Timestamp"));
  if (!received) return null;
  return {
    received,
    email: String(get("Email Address")).trim().toLowerCase(),
    name: String(get("Full Name")).trim().replace(/\s+/g, " "),
    team: String(get("Team")).trim(),
    request: String(get("Request Type")).trim(),
    quantity: String(get("Quantity")).trim(),
    neededBy: parseFormDate(get("Needed By")),
```

get(name) finds a value by its header, so adding or moving a question in the form does not break the script. Text is trimmed, the email lower-cased, inner spaces in names collapsed, and both dates go through parseFormDate(). A row without a timestamp returns null and is skipped.

- **Why:** Forms adds a column for every new question; positions are not stable, names are.
- **Input:** [Timestamp, "  PRIYA.NAIR@EXAMPLE.COM ", "  Priya   Nair ", …]
- **Output:** { email: "priya.nair@example.com", name: "Priya Nair", … }
- **Watch out:** Using r[4] for the request type breaks as soon as the form gains a question before it.
- **Modify it:** Read an optional Notes column.

### 2. Each response once (Code.gs lines 33–42)

```javascript
  const done = new Set(results.slice(1).map(r => String(r[0])));
  let next = nextReferenceNumber(results.slice(1).map(r => r[10]));
  const rows = [];
  let skipped = 0;
  values.slice(1).forEach(r => {
    const rec = fromRow(head, r);
    if (!rec) return;
    const key = responseKey(rec);
    if (done.has(key)) { skipped++; return; }
    done.add(key);
```

Every result row keeps the response key: the timestamp to the second and the email. Keys already in Processing Results go into a Set; a response whose key is there is counted as already processed and skipped. Adding the key straight away also skips a response that appears twice in one run.

- **Why:** A key from the data survives sorting and filtering the sheet; a row number does not.
- **Input:** 2026-03-12T10:15:00|ana.silva@example.com
- **Output:** skipped (already processed)
- **Watch out:** Reading keys from the wrong column makes every run process everything again (investigation 2).
- **Modify it:** Also skip responses older than 90 days.

### 3. Every rule, every reason (Code.gs lines 107–116)

```javascript
function validateResponse(rec, rules) {
  const problems = [];
  if (!rec.name) problems.push("Name is missing");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.email)) problems.push("Email is not valid");
  else if (rules.domain && !rec.email.endsWith("@" + rules.domain)) problems.push("Email must end with @" + rules.domain);
  if (!canonicalType(rec.request, rules.types)) problems.push("Unknown request type \"" + rec.request + "\"");
  const q = Number(rec.quantity);
  if (!/^\d+$/.test(rec.quantity) || q < 1 || q > rules.maxQuantity) problems.push("Quantity must be a whole number from 1 to " + rules.maxQuantity);
  if (!rec.neededBy) problems.push("Needed By must be a date");
  else if (daysBetween(rec.received, rec.neededBy) < rules.leadDays) problems.push("Needed By is less than " + rules.leadDays + " days after the request");
```

Each rule adds a sentence to the list: name, email shape, email domain, request type, a whole-number quantity within the limit, a real Needed By date and the lead time in calendar days. An empty list means Accepted.

- **Why:** The person reviewing sees every reason at once, and the rules live in a sheet, not in the code.
- **Input:** Keiko: Software licence × 12
- **Output:** ["Quantity must be a whole number from 1 to 10"]
- **Watch out:** Number("2.5") passes a simple range check; the regular expression insists on whole numbers.
- **Modify it:** Add a rule: Team must be on a list.

### 4. References continue (Code.gs lines 131–132)

```javascript
function nextReferenceNumber(refs) {
  return refs.reduce((max, ref) => { const m = /(\d+)$/.exec(String(ref)); return m ? Math.max(max, Number(m[1])) : max; }, 0) + 1;
```

The highest number at the end of any existing reference, plus one. REQ-0001 exists, so the next result is REQ-0002, whatever order the rows are in and even if a row was deleted.

- **Why:** People quote references in emails; they must never repeat.
- **Input:** ["REQ-0001", "REQ-0009", ""]
- **Output:** 10
- **Watch out:** Counting rows instead would reuse a number after a row is deleted.
- **Modify it:** Change the prefix to IT- (exercise 2).

### 5. One submission at a time (Code.gs lines 52–64)

```javascript
function handleFormSubmit(e) {
  if (!e || !e.namedValues) throw new Error("handleFormSubmit runs from the form-submit trigger, which passes an event object. To try it by hand, run testFormSubmit().");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules(sheet_(ss, RESP_CONFIG.rulesSheet).getDataRange().getValues());
  const head = RESP_CONFIG.columns;
  const rec = fromRow(head, head.map(c => (e.namedValues[c] || [""])[0]));
  if (!rec) throw new Error("The response has no timestamp.");
  const out = resultsSheet_(ss);
  const results = out.getDataRange().getValues();
  const key = responseKey(rec);
  if (results.slice(1).some(r => String(r[0]) === key)) { console.log("Already processed: " + key); return null; }
  const row = resultRow(rec, validateResponse(rec, rules), RESP_CONFIG.referencePrefix + String(nextReferenceNumber(results.slice(1).map(r => r[10]))).padStart(4, "0"), rules);
  out.appendRow(row);
```

When the form-submit trigger is installed, Apps Script calls handleFormSubmit(e) after each submission. e.namedValues maps each question title to a list of answers as text, so the code takes the first item of each and builds the same record with fromRow(). Dates arrive as text such as 3/16/2026 10:30:00, which parseFormDate() reads. The same key check prevents a second result if the menu runs later.

- **Why:** Requesters get a reference within seconds, and the menu can still catch up if the trigger was off.
- **Input:** e.namedValues["Request Type"] = ["monitor"]
- **Output:** REQ-0002 Omar Haddad: Accepted
- **Watch out:** Reading e.values by position has the same problem as reading columns by position.
- **Modify it:** Also create a Gmail draft to the requester (Collection 4).

## Guided build

1. **Look at the responses** — Open Form Responses 1, Processing Rules and Processing Results. Expected: Whose response was already processed? Checkpoint: Responses and rules are loaded
2. **Read and record** — Write fromRow() and processNewResponses(). Click Check Step: every new response is recorded (rules come next). Expected: Six new rows, all Accepted for now, REQ-0002 to REQ-0007. Checkpoint: New responses are recorded once
3. **Check the rules** — Write validateResponse(). Click Check Step. Expected: Four need review, each with its reason. Checkpoint: Results and reasons are right
4. **One submission** — Write handleFormSubmit(e). Click Check Step: it passes a sample event object. Expected: REQ-0002 Omar Haddad: Accepted Checkpoint: A submission is processed
5. **Run it again** — Click Check Step: it processes twice. Expected: Still eight rows. Checkpoint: Nothing is processed twice

## Reflection

- Which requests reach you through forms today?
- Which rules do you check by eye?
- Who should see the Needs review rows first?
- What happens to a request that is never reviewed?
- Would you rather process on a trigger or on a menu click? Why?

