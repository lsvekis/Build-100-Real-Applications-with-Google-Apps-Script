# Project 44 — Survey Results Analysis Dashboard

A survey dashboard built straight from a Google Form: for every question it counts responses, calculates the average and top-2-box percentage of rating scales and finds the most common choice; a Question Map groups questions into categories, which get a pooled score and a status. Questions with too few answers are flagged instead of over-interpreted.

## Architecture

- **Settings and map** — Validated first. (input: Survey Settings, Question Map; output: { formId, minResponses }, [{ question, category }])
- **Answers by title** — Scale bounds included. (input: The form; output: { title: { type, values, upper } })
- **Question statistics** — Blanks are not responses. (input: Answers; output: Average, top-2 %, top answer)
- **Category summary** — Too few responses are flagged. (input: Question statistics; output: Pooled score and status)
- **Dashboard sheets** — Rebuilt every run. (input: Rows; output: Two sheets)

## Code walkthrough

### 1. Every answer, by question title (Code.gs lines 48–66)

```javascript
function collectAnswers(form) {
  const questions = {};
  form.getItems().forEach(item => {
    const type = String(item.getType());
    if (type === "SECTION_HEADER" || type === "PAGE_BREAK" || type === "IMAGE" || type === "VIDEO") return;
    const q = { type: type, values: [] };
    if (type === "SCALE") {
      const scale = item.asScaleItem();
      q.lower = scale.getLowerBound();
      q.upper = scale.getUpperBound();
    }
    questions[item.getTitle()] = q;
  });
  const responses = form.getResponses();
  responses.forEach(resp => resp.getItemResponses().forEach(ir => {
    const q = questions[ir.getItem().getTitle()];
    if (q) q.values.push(ir.getResponse());
  }));
  return { total: responses.length, questions: questions };
```

First every answerable item becomes an entry keyed by its title, with its type and, for a scale, its bounds. Then each response's ItemResponses are added to the entry with the same title. Section headers have no answers and are skipped.

- **Why:** Titles connect the form to the Question Map; bounds make top-box percentages right for any scale.
- **Input:** 8 responses
- **Output:** questions["The pace was right"].values = ["3", "2", "4", …]
- **Watch out:** Assuming 1–5 would give wrong percentages on a 1–10 scale.
- **Modify it:** Skip responses submitted before a given date.

### 2. Statistics for one question (Code.gs lines 70–90)

```javascript
function questionStats(m, q) {
  const out = { category: m.category, question: m.question, type: "Missing", responses: 0, average: "", top2: "", top: "", note: "", scores: [], upper: 0 };
  if (!q) { out.note = "Not found in the form"; return out; }
  const values = q.values.filter(v => Array.isArray(v) ? v.length > 0 : String(v).trim() !== "");
  out.type = typeLabel(q.type);
  out.responses = values.length;
  if (q.type === "SCALE" && values.length) {
    out.scores = values.map(Number);
    out.upper = q.upper;
    out.average = round2(out.scores.reduce((a, b) => a + b, 0) / out.scores.length);
    out.top2 = Math.round(100 * topCount(out.scores, q.upper) / out.scores.length);
  }
  const counts = {};
  const order = [];
  values.forEach(v => [].concat(v).forEach(x => {
    const key = String(x).trim();
    if (!(key in counts)) { counts[key] = 0; order.push(key); }
    counts[key]++;
  }));
  const best = order.reduce((b, k) => (b === null || counts[k] > counts[b] ? k : b), null);
  if (best !== null) out.top = best + " (" + counts[best] + " of " + values.length + ")";
```

Blank answers are dropped first, so an optional question is not dragged down by zeros. Scale answers arrive as text and are converted with Number before averaging. The top-2 box counts answers in the highest two points. Every type gets a most common answer; checkbox lists are counted per option.

- **Why:** These are the three numbers people ask for: how many answered, how good, and what most people chose.
- **Input:** Pace: 3, 2, 4, 2, 3, 1, 4, 3
- **Output:** 8 responses, 2.75, 25 %, 3 (3 of 8)
- **Watch out:** Number("") is 0: without the blank filter an unanswered question scores badly.
- **Modify it:** Add the median.

### 3. Categories and their status (Code.gs lines 95–112)

```javascript
function categorySummary(stats, minResponses) {
  const order = [], byCat = {};
  stats.forEach(s => {
    if (!byCat[s.category]) { byCat[s.category] = []; order.push(s.category); }
    byCat[s.category].push(s);
  });
  return order.map(category => {
    const list = byCat[category];
    const scores = [].concat(...list.map(s => s.scores));
    if (!scores.length) return { category: category, questions: list.length, n: 0, average: "", top2: "", status: "Not scored" };
    const top = list.reduce((n, s) => n + topCount(s.scores, s.upper), 0);
    const average = round2(scores.reduce((a, b) => a + b, 0) / scores.length);
    return { category: category, questions: list.length, n: scores.length, average: average, top2: Math.round(100 * top / scores.length), status: statusFor(average, scores.length, minResponses) };
  });
}

function statusFor(average, n, minResponses) {
  if (n < minResponses) return "Too few responses";
```

Questions are grouped by category in the order of the Question Map. The scale scores of a category are pooled, so a question answered by everyone counts more than one answered by two people. statusFor() turns the pooled average into Strong, Good or Needs attention, unless there are fewer scored answers than Minimum Responses.

- **Why:** Managers read categories; the status words make the dashboard readable without a chart.
- **Input:** Delivery: pace 2.75 and questions 4.13
- **Output:** 3.44, Needs attention
- **Watch out:** Averaging the two question averages instead of pooling hides how many people answered each.
- **Modify it:** Add a Weakest Question column.

### 4. Rebuild the dashboard (Code.gs lines 154–160)

```javascript
function writeTable_(ss, name, headers, rows) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
```

The dashboard sheets only contain results, so each run clears them and writes headers and rows again. The sheet is created on the first run.

- **Why:** Derived data is safe to rebuild; the form and the map are the sources.
- **Input:** 7 rows
- **Output:** Survey Dashboard rewritten
- **Watch out:** Typing notes into the dashboard loses them on the next run; keep notes elsewhere.
- **Modify it:** Add a run date above the table.

### 5. Check the settings first (Code.gs lines 131–138)

```javascript
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const formId = String(map["Form ID"] || "").trim();
  if (!formId) throw new Error("Survey Settings needs a Form ID.");
  const min = Number(map["Minimum Responses"]);
  if (!Number.isInteger(min) || min < 1) throw new Error("Minimum Responses must be a whole number of 1 or more.");
  return { name: String(map["Survey Name"] || "Survey").trim(), formId: formId, minResponses: min };
```

Settings are read by name. A missing Form ID or a Minimum Responses that is not a whole number of 1 or more stops the run before anything is written.

- **Why:** A wrong threshold would silently change every status.
- **Input:** Minimum Responses: "three"
- **Output:** Error: Minimum Responses must be a whole number of 1 or more.
- **Watch out:** Treating a blank threshold as 0 would hide the Too few responses flag.
- **Modify it:** Read the Strong and Good thresholds from the sheet.

## Guided build

1. **Look at the survey** — Open Survey Settings, Question Map and the Forms tab. Expected: Which question is not on the map? Checkpoint: Settings and the map are loaded
2. **Collect the answers** — Write collectAnswers(). Click Check Step (it builds the dashboard; the statistics come next). Expected: The log counts 8 responses and names Other comments. Checkpoint: Every response is read
3. **Question statistics** — Write questionStats(). Click Check Step. Expected: Averages, top-2 % and top answers. Checkpoint: The dashboard is right
4. **Categories** — Write categorySummary(). Click Check Step. Expected: Content Good, Delivery Needs attention, Venue Too few responses. Checkpoint: Categories are right
5. **Run it again** — Click Check Step: it builds the dashboard twice. Expected: The same rows, the form unchanged. Checkpoint: Repeated runs give the same result

## Reflection

- Which surveys do you summarise by hand today?
- What is your minimum number of responses before you trust a result?
- Who decides the categories?
- Would you show the dashboard to the people who answered?
- When is a median more honest than an average?

