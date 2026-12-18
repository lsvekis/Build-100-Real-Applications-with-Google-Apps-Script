# Project 32 — Email Template Management Application

A shared library of email templates kept in a spreadsheet: variables such as {{first_name}} are defined once with a source column, a default and a format, an audit finds templates that would produce broken messages, a preview fills any template for any contact, and a draft is created only from a template that passes the audit, with every draft logged.

## Architecture

- **Templates and variables** — Defined once. (input: Templates, Variables; output: Template list and variable map)
- **Find variables** — One pattern for every template. (input: Subject and body; output: Variable names)
- **Audit** — Broken templates never reach customers. (input: Template, variables; output: Issues and Ready)
- **Render** — Formats and defaults. (input: Template, contact; output: Filled text and defaults used)
- **Draft and log** — Logged, never twice. (input: Ready template, contact; output: One draft, one log row)

## Code walkthrough

### 1. One pattern finds every variable (Code.gs lines 83–86)

```javascript
function findVariables(text) {
  const names = [];
  String(text).replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (m, name) => {
    if (names.indexOf(name) < 0) names.push(name);
```

replace() is used only to walk through the matches: the pattern accepts optional spaces inside the braces and captures a name made of letters, digits and underscores. Each new name is added once, in the order it first appears; the text itself is not changed.

- **Why:** The audit and the preview must agree on what counts as a variable; one function gives them the same answer.
- **Input:** "Your {{plan}} plan renews on {{renewal_date}}"
- **Output:** ["plan", "renewal_date"]
- **Watch out:** A pattern without \s* misses {{ first_name }}, which then reaches customers unfilled (investigation 2).
- **Modify it:** Also list variables used in an HTML Body column.

### 2. Issues, not exceptions (Code.gs lines 93–102)

```javascript
function auditTemplate(t, vars, all) {
  const issues = [];
  if (!t.subject) issues.push("Subject is empty");
  if (!t.body) issues.push("Body is empty");
  const text = t.subject + "\n" + t.body;
  const opens = (text.match(/\{\{/g) || []).length, closes = (text.match(/\}\}/g) || []).length;
  if (opens !== closes) issues.push("unbalanced braces");
  findVariables(text).forEach(v => { if (!vars[v]) issues.push("unknown variable {{" + v + "}}"); });
  const same = all.filter(o => o.name.toLowerCase() === t.name.toLowerCase());
  if (same.length > 1 && same[0] !== t) issues.push("duplicate name of row " + same[0].row);
```

Each check adds a short sentence to a list: empty subject or body, a different number of {{ and }}, a variable not in the Variables sheet, and a name already used by an earlier row (capitals ignored). An empty list means the template is sound.

- **Why:** A list shows every problem at once, so the owner fixes a template in one pass.
- **Input:** Late payment
- **Output:** ["unknown variable {{amount_due}}"]
- **Watch out:** Throwing at the first problem would hide the others; skipping the duplicate check lets two Welcome templates drift apart.
- **Modify it:** Flag subjects longer than 78 characters.

### 3. Formats and defaults (Code.gs lines 111–127)

```javascript
function renderTemplate(text, contact, vars, tz) {
  const defaults = [];
  const out = String(text).replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (m, name) => {
    const v = vars[name];
    if (!v) return m;
    if (!v.column) return v.fallback;
    const value = contact[v.column];
    if (value === "" || value === undefined || value === null) {
      if (defaults.indexOf(name) < 0) defaults.push(name);
      return v.fallback;
    }
    if (v.format === "date" && value instanceof Date) return Utilities.formatDate(value, tz, TEMPLATE_CONFIG.dateFormat);
    if (v.format === "first word") return String(value).trim().split(/\s+/)[0];
    if (v.format === "upper") return String(value).toUpperCase();
    return String(value);
  });
  return { text: out, defaults: defaults };
```

Each known variable is filled from its source column. A variable without a column is fixed text such as the agent's name. An empty cell uses the Default and the variable's name is collected, so the preview can say which defaults were used. Dates, first words and capitals are formatted by the Format column.

- **Why:** Defaults make messages read well when data is missing, and reporting them shows where the data could be better.
- **Input:** {{company}} for Ben (Company empty)
- **Output:** "your team", defaults ["company"]
- **Watch out:** Inserting the empty cell gives for  renews with a gap.
- **Modify it:** Add a title format (Ana Silva → Ana Silva, ana silva → Ana Silva).

### 4. Ready templates only, once per person (Code.gs lines 64–77)

```javascript
  if (job.issues.length) throw new Error("Template " + job.template.name + " is not ready: " + job.issues.join("; "));
  let log = ss.getSheetByName(TEMPLATE_CONFIG.logSheet);
  if (!log) {
    log = ss.insertSheet(TEMPLATE_CONFIG.logSheet);
    log.appendRow(TEMPLATE_CONFIG.logHeaders);
  }
  const email = String(job.contact.Email).toLowerCase();
  const earlier = log.getDataRange().getValues().slice(1).find(r => r[1] === job.template.name && String(r[2]).toLowerCase() === email);
  if (earlier) {
    console.log("Already drafted " + job.template.name + " for " + email + ": draft " + earlier[4] + ". Nothing new was created.");
    return earlier[4];
  }
  const draft = GmailApp.createDraft(job.contact.Email, job.subject.text, job.body.text);
  log.appendRow([Utilities.formatDate(new Date(), job.tz, TEMPLATE_CONFIG.stampFormat), job.template.name, job.contact.Email, job.subject.text, draft.getId()]);
```

A template with issues, or one that is not Active, stops the run with every reason. Template Log is created if missing and searched for the same template and address; if found, its draft ID is reported and nothing new is created. Otherwise one draft is created and a log row added.

- **Why:** The log is the team's record of what was prepared for whom, and the guard against doubles.
- **Input:** Renewal reminder for Ben, empty log
- **Output:** Draft r-0101 and one log row
- **Watch out:** Skipping the readiness check sends {{amount_due}} to a customer.
- **Modify it:** Allow a second draft after 30 days.

### 5. Variables as data (Code.gs lines 131–139)

```javascript
function readVariables(values) {
  const c = cols_(values[0], ["Variable", "Source Column", "Default", "Format"], TEMPLATE_CONFIG.variablesSheet);
  const vars = {};
  values.slice(1).forEach((r, i) => {
    const name = String(r[c.Variable]).trim();
    if (!name) return;
    const format = String(r[c.Format] || "text").trim().toLowerCase();
    if (TEMPLATE_CONFIG.formats.indexOf(format) < 0) throw new Error(TEMPLATE_CONFIG.variablesSheet + " row " + (i + 2) + ": unknown Format \"" + r[c.Format] + "\".");
    vars[name] = { column: String(r[c["Source Column"]]).trim(), fallback: String(r[c.Default]), format: format };
```

Columns are found by header. Each named variable records its source column, its default and a format that must be one of the four known formats; anything else stops the run with the row number.

- **Why:** Adding or renaming a variable is a sheet edit; every template and the audit see it immediately.
- **Input:** renewal_date · Renewal Date · soon · date
- **Output:** { column: "Renewal Date", fallback: "soon", format: "date" }
- **Watch out:** Accepting unknown formats would quietly treat dates as long technical text.
- **Modify it:** Add a currency format.

## Guided build

1. **Look at the library** — Open Templates, Variables, Contacts and Template Settings in the Data tab. Expected: Which template uses a variable that is not in Variables? Checkpoint: The library is loaded
2. **Find variables and audit** — Write findVariables() and auditTemplate(). Click Check Step (it runs auditTemplates). Expected: 2 ready, 4 not ready, with one issue each. Checkpoint: The audit is written
3. **Render for a contact** — Write renderTemplate() with formats and defaults. Click Check Step (it runs previewTemplate). Expected: Ben's preview uses the default your team. Checkpoint: The preview is filled
4. **Create and log one draft** — Write createTemplateDraft(): refuse templates that are not ready, check the log, create the draft and log it. Click Check Step. Expected: One draft r-0101 and one log row. Checkpoint: One draft is created and logged
5. **Guard the library** — Click Check Step: it drafts twice and tries a template that is not ready. Expected: The second run reports the existing draft; Late payment is refused. Checkpoint: Doubles and broken templates are refused

## Reflection

- Which of your standard messages has drifted into several versions?
- Who should own each template, and who can retire one?
- Which defaults would read well in every sentence, and which would not?
- What else should the audit check for your team?
- How would you introduce a shared library to people who keep their own drafts?

