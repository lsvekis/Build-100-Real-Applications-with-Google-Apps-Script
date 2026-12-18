# Project 71 — Gemini-Powered Data Classifier

A classifier that gives each new message in a sheet one category from a list you control, with a confidence and a short reason. All new messages go to Gemini in one request with a JSON schema; the answer is treated as untrusted data and checked before anything is written; low-confidence results are marked Review for a person. Without an API key it works in bring-your-own-AI mode: the prompt goes to an AI Exchange sheet and you paste the answer back. Gemini.gs, the small client shared by every Collection 8 project, is introduced here.

## Architecture

- **Read categories and new rows** — Only rows with no category are sent. (input: Categories, Messages; output: Allowed list, pending rows)
- **Ask Gemini once** — One request for the whole batch; key from Script Properties. (input: Prompt + schema; output: JSON answer)
- **Check the answer** — Schema, then match by ID. (input: Answer text; output: Checked results)
- **Write and route** — Ready or Review. (input: Results; output: Messages columns D–G)

## Code walkthrough

### 1. Only new rows, never twice (Code.gs lines 75–82)

```javascript
function pendingMessages(values) {
  const out = [];
  values.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim();
    if (!id || String(r[3]).trim()) return;
    let text = String(r[2]).replace(/\s+/g, " ").trim();
    if (text.length > CLASSIFY.maxMessageChars) text = text.slice(0, CLASSIFY.maxMessageChars) + "…";
    out.push({ row: i + 2, id, text });
```

A row is sent only when it has an ID and its Category cell is empty. Spaces are squeezed and very long messages are shortened before sending, which keeps the prompt small.

- **Why:** Every message you send costs tokens and shares data; sending finished rows again would waste both and could change labels people already checked.
- **Input:** 6 rows, none classified
- **Output:** 6 pending messages
- **Watch out:** Forgetting the Category check re-sends everything on every run (Investigation 3).
- **Modify it:** Send only messages received in the last 7 days.

### 2. The Gemini request (Gemini.gs lines 34–50)

```javascript
  const body = { model: model, input: prompt, response_format: { type: "text", mime_type: "application/json", schema: schema }, store: false };
  const params = {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { "x-goog-api-key": key, "Api-Revision": GEMINI.apiRevision },
    payload: JSON.stringify(body),
  };
  let res;
  for (let attempt = 1; attempt <= GEMINI.maxAttempts; attempt++) {
    res = UrlFetchApp.fetch(GEMINI.url, params);
    const code = res.getResponseCode();
    if (code === 200) break;
    // Asking again is safe: a request changes nothing (store is false).
    if ((code === 429 || code >= 500) && attempt < GEMINI.maxAttempts) {
      Utilities.sleep(GEMINI.retryDelayMs);
      continue;
    }
    throw new Error("Gemini answered " + code + " for " + label + ": " + errorText_(res));
```

The body names the model, the prompt and a response_format asking for JSON that follows the schema; store: false asks the service not to keep the interaction. The key travels in the x-goog-api-key header. A 429 or 5xx answer is retried once after a pause, which is safe because a request changes nothing; any other error stops the run.

- **Why:** A schema makes the answer predictable, and keeping the key in a header from Script Properties keeps it out of the code and the URL.
- **Input:** Prompt with 6 messages
- **Output:** 200 with one model_output step
- **Watch out:** Retrying requests that do have side effects (such as sending an email) could duplicate them; this one has none.
- **Modify it:** Log the token usage of each run in a Usage sheet.

### 3. Never trust the answer (Gemini.gs lines 75–84)

```javascript
function checkAnswer_(text, schema, label) {
  const clean = String(text).trim().replace(/^\u0060{3}(?:json)?\s*/i, "").replace(/\u0060{3}$/, "").trim();
  let value;
  try {
    value = JSON.parse(clean);
  } catch (e) {
    throw new Error("The answer for " + label + " is not valid JSON.");
  }
  const problems = schemaProblems_(value, schema, "answer");
  if (problems.length) throw new Error("The answer for " + label + " does not follow the schema: " + problems.slice(0, 3).join("; ") + ".");
```

The text is parsed as JSON (a Markdown code fence around it is allowed, because pasted answers often have one) and checked against the schema: required fields, types, allowed categories, ranges and lengths. Any problem stops the run before anything is written.

- **Why:** A model can return a category you never offered, a confidence of 7, or prose instead of JSON. Checking turns those into clear errors.
- **Input:** category: Sales
- **Output:** answer.results[4].category must be one of Billing, …
- **Watch out:** A valid answer can still be wrong; the schema only checks the shape.
- **Modify it:** Allow an extra Unsure category that always goes to Review.

### 4. Match by ID and route to people (Code.gs lines 111–118)

```javascript
function matchResults(todo, results) {
  const byId = {};
  results.forEach(r => { if (!byId[r.id]) byId[r.id] = r; });
  return todo.map(m => {
    const r = byId[m.id];
    if (!r) return { row: m.row, id: m.id, category: "", confidence: "", reason: "", status: "Review: no answer" };
    const status = r.confidence < CLASSIFY.reviewBelow ? "Review" : "Ready";
    return { row: m.row, id: m.id, category: r.category, confidence: r.confidence, reason: r.reason, status };
```

Results are matched to the messages that were sent by ID, so a missing, extra or reordered result cannot land on the wrong row. A message without a result, or with confidence below 0.7, gets the status Review so a person decides.

- **Why:** Automation should handle the clear cases and hand the unclear ones to people.
- **Input:** M-105, confidence 0.55
- **Output:** Review
- **Watch out:** Comparing in the wrong direction sends the good results to review (Investigation 2).
- **Modify it:** Explain why a row needs review (Exercise 5).

### 5. Bring your own AI (Gemini.gs lines 111–128)

```javascript
function pastedAnswer_(prompt, schema, label) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(GEMINI.exchangeSheet);
  if (!sh) {
    sh = ss.insertSheet(GEMINI.exchangeSheet);
    sh.getRange(1, 1, 1, 5).setValues([["ID", "Label", "Prompt", "Response", "Status"]]);
    sh.setFrozenRows(1);
  }
  const id = promptId_(prompt);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] !== id) continue;
    if (String(rows[i][3]).trim() === "") return null;
    const data = checkAnswer_(rows[i][3], schema, label);
    sh.getRange(i + 1, 5).setValue("Used");
    return { data: data, tokens: 0, source: "Pasted" };
  }
  sh.appendRow([id, label, prompt, "", "Waiting: paste the JSON answer in Response, then run again"]);
```

Without GEMINI_API_KEY the prompt is written to AI Exchange with a short ID made from the prompt. You copy it into an AI assistant you are allowed to use and paste the JSON answer into Response. On the next run the same prompt gets the same ID, so the pasted answer is found, checked with the same schema and used.

- **Why:** You can learn and test the whole application without a key, and choose exactly what is shared.
- **Input:** No key
- **Output:** AI Exchange row: Waiting
- **Watch out:** If the messages change, the prompt changes and a new row waits for a new answer.
- **Modify it:** Add a Copy prompt dialog with HtmlService (Project 53).

## Guided build

1. **Read the sheets** — Open Categories and Messages, then the Requests tab. Expected: Which message tells the AI what label to use? Checkpoint: Messages are loaded
2. **Find the new rows** — Write pendingMessages(). Click Check Step. Expected: One request with six messages. Checkpoint: New rows are sent once
3. **Match and route** — Write matchResults(). Click Check Step. Expected: M-105 is marked Review. Checkpoint: Uncertain results go to review
4. **Describe the answer** — Write resultSchema(). Click Check Step: the answer uses a category you never offered. Expected: The run stops and nothing is written. Checkpoint: Unknown categories are refused

## Reflection

- Which text do you sort by hand?
- Which categories would you choose?
- What confidence would you trust?
- Who reviews the rest?
- What must never be sent to an AI service?

