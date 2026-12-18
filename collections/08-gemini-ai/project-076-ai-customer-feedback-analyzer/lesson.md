# Project 76 — AI Customer Feedback Analyzer

A feedback analyzer that reads new customer comments in batches and records the sentiment, up to three themes from your own theme list, whether a problem is reported and a one-line summary. Email addresses and phone numbers are masked before anything is sent; comments that try to give the AI instructions are flagged for a person; results are matched by ID, not by position; and the theme counts are calculated by the code from the stored results, never by the model.

## Architecture

- **Pick new comments** — Empty comments are skipped. (input: Feedback; output: Rows to analyze)
- **Mask personal data** — [email] and [phone]. (input: Comments; output: Masked lines)
- **Analyze a batch** — One request per batch; enums limit the answer. (input: Up to 5 comments; output: results[])
- **Match by ID** — Order does not matter; missing results fail one row. (input: results[]; output: Columns E–J)
- **Count themes** — Code counts, not the model. (input: Analyzed rows; output: Theme Summary)

## Code walkthrough

### 1. Enums keep the answer inside the lines (Code.gs lines 97–113)

```javascript
function batchSchema(ids, themeNames) {
  return {
    type: "object",
    required: ["results"],
    properties: {
      results: {
        type: "array",
        maxItems: ids.length,
        items: {
          type: "object",
          required: ["id", "sentiment", "themes", "issue", "summary"],
          properties: {
            id: { type: "string", enum: ids },
            sentiment: { type: "string", enum: FEEDBACK.sentiments },
            themes: { type: "array", maxItems: FEEDBACK.maxThemes, items: { type: "string", enum: themeNames } },
            issue: { type: "boolean" },
            summary: { type: "string", maxLength: 120 },
```

Each result's id must be one of the batch's IDs, sentiment one of three words and each theme one of the names in the Themes sheet. At most one result per comment and three themes per result.

- **Why:** Free-form theme names split counts (Billing, billing, Payments). Enums make the answer countable, and they also limit what an injected comment could make the model write.
- **Input:** themes: [Pricing, Parking]
- **Output:** answer.results[2].themes[1] must be one of …
- **Watch out:** Without the ID enum, a result for an invented ID would be silently dropped.
- **Modify it:** Allow at most 2 themes (Exercise 2).

### 2. Mask before sending (Code.gs lines 90–93)

```javascript
function redact_(text) {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/(\+\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/g, "[phone]");
```

Email addresses become [email] and phone numbers [phone] before the comment is added to the prompt. The sheet keeps the original text.

- **Why:** Sentiment and themes do not depend on contact details, so they do not need to leave your organization.
- **Input:** Call me back at 416-555-0199.
- **Output:** Call me back at [phone].
- **Watch out:** Forgetting to mask sends contact details with every request (Investigation 2).
- **Modify it:** Also mask order numbers such as ORD-12345.

### 3. Match by ID, flag instructions (Code.gs lines 122–131)

```javascript
function applyResults(batch, data) {
  const byId = {};
  data.results.forEach(res => {
    if (!byId[res.id]) byId[res.id] = res;
  });
  return batch.map(b => {
    const res = byId[b.id];
    if (!res) return ["", "", "", "", "", "Failed: no result for this comment"];
    const review = INSTRUCTION_LIKE.test(b.comment) ? "Check: the comment contains instructions to the AI" : "";
    return [res.sentiment, res.themes.join(", "), res.issue, res.summary, review, "Analyzed"];
```

Results are indexed by id (the first one wins), then each comment of the batch looks up its own. A comment without a result fails on its own. A comment that matches INSTRUCTION_LIKE gets a Review note, whatever the model did with it.

- **Why:** Models may reorder, repeat or skip items in a list. Matching by ID makes order irrelevant. Comments are written by anyone, so text that looks like orders to the AI deserves a human look.
- **Input:** F-02 first in the answer; F-05 says ignore your previous instructions
- **Output:** Each row gets its own result; F-05 is flagged
- **Watch out:** Matching by position writes F-02's result into F-01's row (Investigation 3).
- **Modify it:** Add more phrases to INSTRUCTION_LIKE.

### 4. The code does the counting (Code.gs lines 136–142)

```javascript
function writeThemeSummary_(ss, themes) {
  const rows = ss.getSheetByName(FEEDBACK.sheet).getDataRange().getValues().slice(1).filter(r => r[9] === "Analyzed");
  const table = themes.map(t => {
    const hits = rows.filter(r => String(r[5]).split(", ").indexOf(t.name) >= 0);
    return [t.name, hits.length, hits.filter(r => r[4] === "negative").length];
  });
  table.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
```

For each theme, the Analyzed rows that list it are counted, and how many of those are negative. The table is sorted by mentions, then by name, and rebuilt on every run.

- **Why:** Counts must be exact and repeatable. A model asked to count can be wrong; code reading the stored results cannot.
- **Input:** 7 Analyzed rows
- **Output:** Support 2 / 2, App 1 / 1, …
- **Watch out:** Counting only this run's results would make the summary forget earlier comments.
- **Modify it:** Add a Positive column.

### 5. Only new and failed rows (Code.gs lines 35–43)

```javascript
  values.slice(1).forEach((r, i) => {
    const status = String(r[9]);
    if (!String(r[0]).trim() || !(status === "" || status.indexOf("Failed:") === 0 || status.indexOf("Waiting") === 0)) return;
    if (!String(r[3]).trim()) {
      sh.getRange(i + 2, 10).setValue("Skipped: no comment");
      counts.skipped++;
      return;
    }
    todo.push({ row: i + 2, id: String(r[0]).trim(), comment: String(r[3]) });
```

A row is analyzed when it has an ID and its Status is empty, Failed or Waiting. Empty comments are marked Skipped without a request. Everything else is left alone.

- **Why:** New feedback arrives every day. Each run should cost only what is new, and failures should be retried without redoing good work.
- **Input:** Second run
- **Output:** Analyzed 0 comment(s) in 0 request(s): 0 negative, 0 positive, 0 neutral; 0 issue(s); 0 for review; 0 skipped (0 tokens).
- **Watch out:** Re-analyzing Analyzed rows doubles the cost and can change past results.
- **Modify it:** Add a Reanalyze status a person can set.

## Guided build

1. **Look at the comments** — Open Feedback and Themes. Expected: Which comment talks to the AI? Checkpoint: The comments are loaded
2. **Apply the results** — Write applyResults(). Click Check Step. Expected: Seven comments analyzed in two requests. Checkpoint: Results are matched by ID
3. **Mask personal data** — Write redact_(). Click Check Step. Expected: No phone number or address in the requests. Checkpoint: Contact details are masked
4. **Count the themes** — Write writeThemeSummary_(). Click Check Step. Expected: Support: 2 mentions, 2 negative. Checkpoint: Theme Summary is counted

## Reflection

- Where does your feedback arrive?
- Which categories would your team act on?
- What personal data is in those comments?
- Who reads the flagged comments?
- How would you check that sentiment labels are fair?

