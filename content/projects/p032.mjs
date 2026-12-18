// Project 32 — Email Template Management Application. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-032-email-template-management/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-032-email-template-management/solution/Code.gs", import.meta.url), "utf8");
const S_RENDER = "  // Step 3: fill variables for one contact; collect the defaults used.\n  return { text: String(text), defaults: [] };";
const S_CREATE = "  // Step 4: create one draft from a ready template and log it.";
const STAGE2 = stubFunctions(SRC, { renderTemplate: S_RENDER, createTemplateDraft: S_CREATE });
const STAGE3 = stubFunctions(SRC, { createTemplateDraft: S_CREATE });

const VARS = [["Variable", "Source Column", "Default", "Format"], ["first_name", "Name", "there", "first word"], ["company", "Company", "your team", "text"], ["plan", "Plan", "", "text"], ["renewal_date", "Renewal Date", "soon", "date"], ["agent", "", "Maya", "text"]];
const RENEW_BODY = "Hi {{first_name}},\n\nYour {{plan}} plan for {{company}} renews on {{renewal_date}}. Reply if you would like to change plans first.\n\n{{agent}}, Customer Success";
const T = [["Template", "Category", "Subject", "Body", "Status", "Owner"],
  ["Welcome", "Onboarding", "Welcome to Northwind Support, {{first_name}}", "Hi {{first_name}},\n\nThanks for choosing the {{plan}} plan for {{company}}. Reply to this message any time you need help.\n\n{{agent}}, Customer Success", "Active", "Maya"],
  ["Renewal reminder", "Billing", "Your {{plan}} plan renews on {{renewal_date}}", RENEW_BODY, "Active", "Maya"],
  ["Late payment", "Billing", "Payment reminder for {{company}}", "Hi {{first_name}},\n\nWe have not received {{amount_due}} for your {{plan}} plan yet.\n\n{{agent}}", "Active", "Omar"],
  ["Spring promo", "Marketing", "Spring offer for {{first_name}", "Hi {{first_name}}, our spring offer ends Friday.", "Retired", "Lena"],
  ["Feedback request", "Support", "", "Hi {{first_name}},\n\nHow did we do? Reply with a number from 1 to 5.\n\n{{agent}}", "Active", "Omar"],
  ["welcome", "Onboarding", "Welcome aboard", "Hi {{first_name}}, welcome!", "Active", "Lena"]];
const C = [["Name", "Email", "Company", "Plan", "Renewal Date"], ["Ana Silva", "ana.silva@example.com", "Northwind Traders", "Pro", "2026-04-01"], ["Ben Okafor", "ben@lakeside.example", "", "Basic", "2026-04-15"], ["Emma Wong", "emma.wong@example.com", "Harbor Foods", "Basic", ""]];
const S = [["Setting", "Value"], ["Template", "Renewal reminder"], ["Contact Email", "ben@lakeside.example"]];
const LARGER_T = T.concat([
  ["Upgrade offer", "Sales", "{{first_name}}, more for {{company}}", "Hi {{first_name}},\n\nTeams on {{plan}} often move up. Want a call?\n\n{{agent}}", "Draft", "Lena"],
  ["Password reset help", "Support", "Help with your account", "Hi {{ first_name }},\n\nFollow the link on the sign-in page.\n\n{{agent}}", "Active", "Omar"],
  ["Holiday hours", "Support", "Our holiday hours", "Hi {{first_name}},\n\nWe close on {{holiday_date}} and {{holiday_date}}.\n\n{{agent}}", "Active", "Omar"]]);
const LARGER_C = C.concat([["Farah Haddad", "farah@cedar.example", "Cedar Dental", "Team", "2026-04-03"], ["George Li", "george.li@example.com", "Li Logistics", "", "2026-04-07"]]);
const GMAIL = { threads: [] };
const ds = (label, sheets) => ({ label, sheets, gmail: GMAIL });
const BASE = { Templates: T, Variables: VARS, Contacts: C, "Template Settings": S };
const AUDIT = [["Template", "Category", "Status", "Variables", "Issues", "Ready"],
  ["Welcome", "Onboarding", "Active", "first_name, plan, company, agent", "", "Yes"],
  ["Renewal reminder", "Billing", "Active", "plan, renewal_date, first_name, company, agent", "", "Yes"],
  ["Late payment", "Billing", "Active", "company, first_name, amount_due, plan, agent", "unknown variable {{amount_due}}", "No"],
  ["Spring promo", "Marketing", "Retired", "first_name", "unbalanced braces", "No"],
  ["Feedback request", "Support", "Active", "first_name, agent", "Subject is empty", "No"],
  ["welcome", "Onboarding", "Active", "first_name", "duplicate name of row 2", "No"]];
const BEN_BODY = "Hi Ben,\n\nYour Basic plan for your team renews on April 15, 2026. Reply if you would like to change plans first.\n\nMaya, Customer Success";
const PREVIEW = [["Field", "Value"], ["Template", "Renewal reminder"], ["To", "ben@lakeside.example"], ["Subject", "Your Basic plan renews on April 15, 2026"], ["Body", BEN_BODY], ["Defaults used", "company"], ["Issues", ""]];
const AUDIT_LOG = "Audited 6 templates: 2 ready, 4 not ready.";
const PREVIEW_LOG = "Preview of Renewal reminder for ben@lakeside.example · ready. No draft was created.";
const DRAFT_LOG = "Draft r-0101 created from Renewal reminder for ben@lakeside.example. Nothing was sent.";
const TLOG = [["Time", "Template", "To", "Subject", "Draft ID"], ["2026-03-16 09:00", "Renewal reminder", "ben@lakeside.example", "Your Basic plan renews on April 15, 2026", "r-0101"]];
const MENU = ["Audit templates→auditTemplates", "Preview for one contact→previewTemplate", "Create draft for one contact→createTemplateDraft"];
const set = (a1, value) => ({ op: "setCell", sheet: "Template Settings", a1, value });
const USAGE_FN = `/** Counts drafts per template from Template Log into a Template Usage sheet. */
function templateUsage() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const log = ss.getSheetByName(TEMPLATE_CONFIG.logSheet);
  const counts = {};
  if (log) log.getDataRange().getValues().slice(1).forEach(r => { counts[r[1]] = (counts[r[1]] || 0) + 1; });
  const rows = [["Template", "Drafts"]].concat(readTemplates(table_(ss, TEMPLATE_CONFIG.templatesSheet)).map(t => [t.name, counts[t.name] || 0]));
  write_(ss, "Template Usage", rows);
  return rows.length - 1;
}`;
const TRACE_T = JSON.stringify(T.slice(1).map(r => [r[0], r[2] + "\n" + r[3], r[4]]));

export default {
  number: 32,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A shared library of email templates kept in a spreadsheet: variables such as {{first_name}} are defined once with a source column, a default and a format, an audit finds templates that would produce broken messages, a preview fills any template for any contact, and a draft is created only from a template that passes the audit, with every draft logged.",
  problem: "A support team has thirty versions of the same five emails in people's own drafts and notes. Some use {{name}}, some {{first_name}}, one still says {{amount_due}} although nobody fills it, and nobody knows which version is current. Customers notice.",
  audience: "Team leads and anyone who looks after standard messages that several people send.",
  value: "One place for every template, one definition of each variable, and a check that stops a broken template before it reaches a customer.",
  preview: "With the sample data the audit finds 6 templates: Welcome and Renewal reminder are ready; Late payment uses {{amount_due}}, which is not defined; Spring promo is retired and has a missing brace; Feedback request has no subject; and a second template called welcome duplicates the first. Previewing Renewal reminder for Ben fills his name, plan and date and uses the default your team because his Company cell is empty. Creating the draft logs it, and a second attempt says it already exists.",
  prerequisites: ["Project 31 (Gmail drafts from a sheet)."],
  services: ["GmailApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Keep templates and their variables as data in sheets.",
    "Find every {{variable}} in a text with a regular expression.",
    "Audit templates for unknown variables, broken braces, empty fields and duplicate names.",
    "Fill variables with formats and defaults, and report which defaults were used.",
    "Create a draft only from a ready template and log every draft.",
    "Prevent the same template being drafted twice for the same person.",
  ],
  concepts: {
    js: [
      { name: "Regular expression capture groups", text: "([A-Za-z_][A-Za-z0-9_]*) captures the variable name inside {{ }}." },
      { name: "String.prototype.match()", text: "Counts {{ and }} to find unbalanced braces." },
      { name: "Objects as lookup tables", text: "vars[name] gives a variable's column, default and format." },
      { name: "Array.prototype.find()", text: "Finds the template, the contact and an earlier log row." },
      { name: "Returning objects", text: "renderTemplate() returns both the text and the defaults it used." },
    ],
    services: [
      { name: "GmailApp.createDraft()", text: "Creates the single draft for the chosen contact." },
      { name: "Sheet.appendRow()", text: "Adds one row to Template Log per draft." },
      { name: "Utilities.formatDate()", text: "The date format of a variable." },
    ],
    classes: [
      { name: "Template", text: "{ row, name, category, subject, body, status } from one row of Templates." },
      { name: "Variable", text: "{ column, fallback, format } from one row of Variables." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Creates a draft in the runner's mailbox.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "GmailDraft.getId()", returns: "String", params: "", text: "Recorded in Template Log.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-draft#getId()" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds a log row after the last row.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Formats date variables.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Letting each template invent its own variable names, so {{name}} and {{first_name}} both exist.",
      "Finding variables with a pattern that misses {{ first_name }} with spaces.",
      "Treating a retired template as usable because it has no errors.",
      "Using an empty cell as text, so the message says for  with a gap.",
      "Comparing template names with capitals, so Welcome and welcome both seem unique.",
    ],
    limitations: [
      "One draft per run, for one contact; Project 31 shows the batch version.",
      "Formats are text, first word, date and upper.",
      "The audit checks structure, not tone or spelling.",
      "Only the person who runs the script gets the drafts.",
    ],
  },
  requirements: [
    "Templates (Template, Category, Subject, Body, Status) and Variables (Variable, Source Column, Default, Format) are read by header.",
    "auditTemplates(): one row per template with its variables, issues and Ready (Active and no issues).",
    "Issues: empty subject or body, unbalanced braces, unknown variables, a duplicate name (ignoring capitals).",
    "previewTemplate(): fill the template named in Template Settings for the contact with Contact Email; show defaults used and issues; never touch Gmail.",
    "createTemplateDraft(): refuse a template that is not ready; create one draft; log Time, Template, To, Subject and Draft ID; never draft the same template for the same address twice.",
    "Never send email.",
  ],
  entry: "auditTemplates",
  functions: [
    { name: "auditTemplates", label: "Audit templates", file: "Code.gs" },
    { name: "previewTemplate", label: "Preview for one contact (no Gmail changes)", file: "Code.gs" },
    { name: "createTemplateDraft", label: "Create draft for one contact", file: "Code.gs" },
    { name: "onOpen", label: "Add the Templates menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTemplates", label: "Create practice sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Audit, variables, preview, draft and log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for variables, audit and rendering" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the four sheets with practice content" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Templates",
  outputSheet: "Template Audit",
  datasets: {
    sample: ds("Sample (6 templates, 5 variables, 3 contacts)", BASE),
    larger: ds("Larger (9 templates: a Draft status, spaces inside braces, a repeated variable)", { Templates: LARGER_T, Variables: VARS, Contacts: LARGER_C, "Template Settings": S }),
    invalid: ds("Invalid Variables (Format is Date (long))", Object.assign({}, BASE, { Variables: VARS.map((r, i) => i === 4 ? [r[0], r[1], r[2], "Date (long)"] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Template Audit", dataset: "sample", run: "auditTemplates", table: AUDIT, expect: [{ type: "sheetValues", sheet: "Template Audit", values: AUDIT }] },
    { label: "Template Preview", dataset: "sample", run: "previewTemplate", table: PREVIEW, expect: [{ type: "sheetValues", sheet: "Template Preview", values: PREVIEW }] },
    { label: "Template Log after createTemplateDraft", dataset: "sample", run: "createTemplateDraft", table: TLOG, expect: [{ type: "sheetValues", sheet: "Template Log", values: TLOG }] },
    { label: "Execution log of auditTemplates", dataset: "sample", run: "auditTemplates", text: AUDIT_LOG, expect: [{ type: "log", equals: AUDIT_LOG }] },
  ],
  config: {
    sheets: ["Templates (one row per template)", "Variables (name, source column, default, format)", "Contacts", "Template Settings (Template, Contact Email)", "Template Audit, Template Preview and Template Log (written by the script)"],
    values: [{ key: "Format", value: "text, first word, date or upper", note: "how a cell becomes text" }, { key: "Default", value: "your team", note: "used when the source cell is empty" }, { key: "Status", value: "Active, Draft or Retired", note: "only Active templates can be ready" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Templates and variables", kind: "data", highlight: "h5", input: "Templates, Variables", output: "Template list and variable map", methods: ["getValues()"], text: "Defined once.", errors: "Variables row 5: unknown Format …" },
      { id: "find", label: "Find variables", kind: "process", highlight: "h1", input: "Subject and body", output: "Variable names", methods: ["replace()"], text: "One pattern for every template.", errors: "" },
      { id: "audit", label: "Audit", kind: "validate", highlight: "h2", input: "Template, variables", output: "Issues and Ready", methods: ["match()"], text: "Broken templates never reach customers.", errors: "unknown variable {{amount_due}}" },
      { id: "render", label: "Render", kind: "process", highlight: "h3", input: "Template, contact", output: "Filled text and defaults used", methods: ["Utilities.formatDate()"], text: "Formats and defaults.", errors: "" },
      { id: "draft", label: "Draft and log", kind: "output", highlight: "h4", input: "Ready template, contact", output: "One draft, one log row", methods: ["GmailApp.createDraft()", "appendRow()"], text: "Logged, never twice.", errors: "Template … is not ready" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One pattern finds every variable", file: "Code.gs", start: "function findVariables(text) {", end: "    if (names.indexOf(name) < 0) names.push(name);",
      explain: "replace() is used only to walk through the matches: the pattern accepts optional spaces inside the braces and captures a name made of letters, digits and underscores. Each new name is added once, in the order it first appears; the text itself is not changed.",
      why: "The audit and the preview must agree on what counts as a variable; one function gives them the same answer.",
      input: "\"Your {{plan}} plan renews on {{renewal_date}}\"", output: "[\"plan\", \"renewal_date\"]",
      methods: ["String.prototype.replace()", "Array.prototype.indexOf()"], concepts: ["regular expressions", "deduplication"],
      risks: "A pattern without \\s* misses {{ first_name }}, which then reaches customers unfilled (investigation 2).",
      modify: "Also list variables used in an HTML Body column." },
    { id: "h2", title: "Issues, not exceptions", file: "Code.gs", start: "function auditTemplate(t, vars, all) {", end: "  if (same.length > 1 && same[0] !== t) issues.push(\"duplicate name of row \" + same[0].row);",
      explain: "Each check adds a short sentence to a list: empty subject or body, a different number of {{ and }}, a variable not in the Variables sheet, and a name already used by an earlier row (capitals ignored). An empty list means the template is sound.",
      why: "A list shows every problem at once, so the owner fixes a template in one pass.",
      input: "Late payment", output: "[\"unknown variable {{amount_due}}\"]",
      methods: ["String.prototype.match()", "Array.prototype.filter()"], concepts: ["validation", "reporting"],
      risks: "Throwing at the first problem would hide the others; skipping the duplicate check lets two Welcome templates drift apart.",
      modify: "Flag subjects longer than 78 characters." },
    { id: "h3", title: "Formats and defaults", file: "Code.gs", start: "function renderTemplate(text, contact, vars, tz) {", end: "  return { text: out, defaults: defaults };",
      explain: "Each known variable is filled from its source column. A variable without a column is fixed text such as the agent's name. An empty cell uses the Default and the variable's name is collected, so the preview can say which defaults were used. Dates, first words and capitals are formatted by the Format column.",
      why: "Defaults make messages read well when data is missing, and reporting them shows where the data could be better.",
      input: "{{company}} for Ben (Company empty)", output: "\"your team\", defaults [\"company\"]",
      methods: ["String.prototype.replace()", "Utilities.formatDate()"], concepts: ["defaults", "formatting"],
      risks: "Inserting the empty cell gives for  renews with a gap.",
      modify: "Add a title format (Ana Silva → Ana Silva, ana silva → Ana Silva)." },
    { id: "h4", title: "Ready templates only, once per person", file: "Code.gs", start: "  if (job.issues.length) throw new Error(\"Template \" + job.template.name + \" is not ready: \" + job.issues.join(\"; \"));", end: "  log.appendRow([Utilities.formatDate(new Date(), job.tz, TEMPLATE_CONFIG.stampFormat), job.template.name, job.contact.Email, job.subject.text, draft.getId()]);",
      explain: "A template with issues, or one that is not Active, stops the run with every reason. Template Log is created if missing and searched for the same template and address; if found, its draft ID is reported and nothing new is created. Otherwise one draft is created and a log row added.",
      why: "The log is the team's record of what was prepared for whom, and the guard against doubles.",
      input: "Renewal reminder for Ben, empty log", output: "Draft r-0101 and one log row",
      methods: ["GmailApp.createDraft()", "Sheet.appendRow()"], concepts: ["gatekeeping", "audit trail"],
      risks: "Skipping the readiness check sends {{amount_due}} to a customer.",
      modify: "Allow a second draft after 30 days." },
    { id: "h5", title: "Variables as data", file: "Code.gs", start: "function readVariables(values) {", end: "    vars[name] = { column: String(r[c[\"Source Column\"]]).trim(), fallback: String(r[c.Default]), format: format };",
      explain: "Columns are found by header. Each named variable records its source column, its default and a format that must be one of the four known formats; anything else stops the run with the row number.",
      why: "Adding or renaming a variable is a sheet edit; every template and the audit see it immediately.",
      input: "renewal_date · Renewal Date · soon · date", output: "{ column: \"Renewal Date\", fallback: \"soon\", format: \"date\" }",
      methods: ["Array.prototype.forEach()", "String.prototype.toLowerCase()"], concepts: ["configuration", "fail fast"],
      risks: "Accepting unknown formats would quietly treat dates as long technical text.",
      modify: "Add a currency format." },
  ],
  buildSteps: [
    { title: "Look at the library", action: "Open Templates, Variables, Contacts and Template Settings in the Data tab.", control: "Data tab", data: "6 templates, 5 variables, 3 contacts.", expected: "Which template uses a variable that is not in Variables?", explain: "Late payment uses {{amount_due}}.", checkpoint: { label: "The library is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Templates", rows: 7 }, { type: "rowCount", sheet: "Variables", rows: 6 }] } },
    { title: "Find variables and audit", action: "Write findVariables() and auditTemplate(). Click Check Step (it runs auditTemplates).", control: "Check Step", code: STAGE2, expected: "2 ready, 4 not ready, with one issue each.", explain: "Every template is checked the same way.", checkpoint: { label: "The audit is written", cases: [{ dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Audit", values: AUDIT }, { type: "log", equals: AUDIT_LOG }] }] } },
    { title: "Render for a contact", action: "Write renderTemplate() with formats and defaults. Click Check Step (it runs previewTemplate).", control: "Check Step", code: STAGE3, expected: "Ben's preview uses the default your team.", explain: "Nothing is created in Gmail.", checkpoint: { label: "The preview is filled", cases: [{ dataset: "sample", run: "previewTemplate", expect: [{ type: "sheetValues", sheet: "Template Preview", values: PREVIEW }, { type: "gmailUnchanged" }] }] } },
    { title: "Create and log one draft", action: "Write createTemplateDraft(): refuse templates that are not ready, check the log, create the draft and log it. Click Check Step.", control: "Check Step", code: "@solution", expected: "One draft r-0101 and one log row.", explain: "The log is the record.", checkpoint: { label: "One draft is created and logged", cases: [{ dataset: "sample", run: "createTemplateDraft", expect: [{ type: "draft", to: "ben@lakeside.example", subject: "Your Basic plan renews on April 15, 2026", includes: BEN_BODY }, { type: "sheetValues", sheet: "Template Log", values: TLOG }, { type: "noSend" }] }] } },
    { title: "Guard the library", action: "Click Check Step: it drafts twice and tries a template that is not ready.", control: "Check Step", code: "@solution", expected: "The second run reports the existing draft; Late payment is refused.", explain: "Two guards: readiness and the log.", checkpoint: { label: "Doubles and broken templates are refused", cases: [{ dataset: "sample", runs: ["createTemplateDraft", "createTemplateDraft"], expect: [{ type: "draftCount", count: 1 }, { type: "log", equals: "Already drafted Renewal reminder for ben@lakeside.example: draft r-0101. Nothing new was created." }] }, { dataset: "sample", ops: [set("B2", "Late payment")], run: "createTemplateDraft", expect: [{ type: "throws", message: "Template Late payment is not ready: unknown variable {{amount_due}}" }, { type: "gmailUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const T = sheets.Templates || [];
  const V = sheets.Variables || [];
  const known = {};
  V.slice(1).forEach(r => { if (r[0]) known[r[0]] = true; });
  const rows = T.length > 1 ? T.slice(1).map(r => [r[0], r[2] + "\\n" + r[3], r[4]]) : ${TRACE_T};
  const seen = {};
  let ready = 0;
  return rows.map((r, i) => {
    const names = [];
    String(r[1]).replace(/\\{\\{\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\}\\}/g, (m, n) => { if (names.indexOf(n) < 0) names.push(n); return m; });
    const issues = names.filter(n => !known[n]).map(n => "unknown {{" + n + "}}");
    if ((String(r[1]).match(/\\{\\{/g) || []).length !== (String(r[1]).match(/\\}\\}/g) || []).length) issues.push("unbalanced braces");
    const key = String(r[0]).toLowerCase();
    if (seen[key]) issues.push("duplicate of row " + seen[key]); else seen[key] = i + 2;
    if (r[2] === "Active" && !issues.length) ready++;
    return { label: r[0], detail: names.join(", ") + (issues.length ? " · " + issues.join("; ") : " · no issues") + (r[2] !== "Active" ? " · " + r[2] : ""), state: ready + " ready" };
  });
}`,
  experiments: [
    { id: "e1", title: "Define amount_due", start: "sample", predict: { question: "Add a variable amount_due (column Amount Due, default the balance) and audit. How many templates are ready?", choices: ["2", "3", "4"], answer: "3" }, change: "Add a row to Variables.", ops: [{ op: "appendRow", sheet: "Variables", row: ["amount_due", "Amount Due", "the balance", "text"] }], run: "auditTemplates", expected: "Late payment becomes ready.", expect: [{ type: "log", includes: "3 ready" }, { type: "cell", sheet: "Template Audit", a1: "F4", value: "Yes" }], explain: "Variables are data: defining one fixes every template that uses it." },
    { id: "e2", title: "Preview for Ana", start: "sample", predict: { question: "Set Contact Email to ana.silva@example.com and preview. Which defaults are used?", choices: ["None", "company", "first_name"], answer: "None" }, change: "Set Template Settings!B3.", ops: [set("B3", "ana.silva@example.com")], run: "previewTemplate", expected: "Every variable comes from Ana's row.", expect: [{ type: "cell", sheet: "Template Preview", a1: "B6", value: "" }, { type: "cell", sheet: "Template Preview", a1: "B4", value: "Your Pro plan renews on April 1, 2026" }], explain: "Defaults appear only when a cell is empty." },
    { id: "e3", title: "A date default", start: "sample", predict: { question: "Preview Renewal reminder for Emma, whose Renewal Date is empty. What does the subject say?", choices: ["Your Basic plan renews on soon", "Your Basic plan renews on ", "An error"], answer: "Your Basic plan renews on soon" }, change: "Set Contact Email to emma.wong@example.com.", ops: [set("B3", "emma.wong@example.com")], run: "previewTemplate", expected: "The default reads badly in the subject; the preview shows it before a customer does.", expect: [{ type: "cell", sheet: "Template Preview", a1: "B4", value: "Your Basic plan renews on soon" }, { type: "cell", sheet: "Template Preview", a1: "B6", value: "renewal_date" }], explain: "A default must fit every sentence it appears in; the preview reveals when it does not." },
    { id: "e4", title: "Retire a template", start: "sample", predict: { question: "Set Welcome's Status to Retired and audit. How many are ready?", choices: ["1", "2", "3"], answer: "1" }, change: "Set Templates!E2 to Retired.", ops: [{ op: "setCell", sheet: "Templates", a1: "E2", value: "Retired" }], run: "auditTemplates", expected: "Only Renewal reminder is ready.", expect: [{ type: "log", includes: "1 ready" }], explain: "Status is part of readiness, separate from structure." },
    { id: "e5", title: "Rename the duplicate", start: "sample", predict: { question: "Rename the second welcome to Welcome (short) and audit. What is its Issues cell?", choices: ["Empty", "duplicate name of row 2", "unknown variable"], answer: "Empty" }, change: "Set Templates!A7.", ops: [{ op: "setCell", sheet: "Templates", a1: "A7", value: "Welcome (short)" }], run: "auditTemplates", expected: "3 ready.", expect: [{ type: "cell", sheet: "Template Audit", a1: "E7", value: "" }, { type: "log", includes: "3 ready" }], explain: "Names are compared without capitals so look-alike names are caught." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the audit", objective: "Follow the audit with the sample data.", instructions: "Use the trace, the audit sheet and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Audit templates.", "Read Spring promo's subject carefully.", "Which column says how a value is formatted?"], verify: { answers: [{ q: "How many templates are ready with the sample data?", accept: ["2", "two"] }, { q: "What is wrong with Spring promo apart from being retired?", accept: ["unbalanced braces", "a missing brace", "missing }", "the braces are unbalanced", "missing closing brace"] }, { q: "Which Variables column decides how a date is written?", accept: ["Format", "the Format column"] }] }, solution: { text: "2; unbalanced braces ({{first_name} has one closing brace); Format." }, explanation: "The audit shows every issue at once." },
    { id: "x2", kind: "modify", title: "Day before month", objective: "Change the date format for every date variable.", instructions: "Write dates as 15 April 2026.", starter: { dataset: "sample", code: "solution" }, expected: "Ben's subject: Your Basic plan renews on 15 April 2026.", hints: ["Look at TEMPLATE_CONFIG.", "d MMMM yyyy.", "Run the preview."], verify: { cases: [{ dataset: "sample", run: "previewTemplate", expect: [{ type: "cell", sheet: "Template Preview", a1: "B4", value: "Your Basic plan renews on 15 April 2026" }] }] }, solution: { patches: [{ file: "Code.gs", find: "dateFormat: \"MMMM d, yyyy\"", replace: "dateFormat: \"d MMMM yyyy\"" }] }, explanation: "One format for every date variable." },
    { id: "x3", kind: "build", title: "Flag long subjects", objective: "Add an audit rule.", instructions: "Add the issue subject longer than 60 characters when a template's Subject is longer than 60 characters.", starter: { dataset: "sample", code: "solution" }, expected: "A 70-character subject is flagged; the sample audit is unchanged.", hints: ["Add a check after the empty subject check.", "t.subject.length.", "Push the exact sentence."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setCell", sheet: "Templates", a1: "C2", value: "Welcome to Northwind Support, {{first_name}}, we are glad you are here" }], run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Audit", a1: "E2", value: "subject longer than 60 characters" }] }, { dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Audit", values: AUDIT, label: "The sample audit is unchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  if (!t.subject) issues.push(\"Subject is empty\");", replace: "  if (!t.subject) issues.push(\"Subject is empty\");\n  if (t.subject.length > 60) issues.push(\"subject longer than 60 characters\");" }] }, explanation: "Long subjects are cut off on phones; the audit is the place for style rules too." },
    { id: "x4", kind: "test", title: "Test spaces inside braces", objective: "Protect findVariables() with a test.", instructions: "Add a test: findVariables(\"Hi {{ first_name }}\") returns [\"first_name\"]. Verify runs your tests on the real code and on a version whose pattern does not allow spaces.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Note the spaces inside the braces.", "Expect a one-item array."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  String(text).replace(/\\{\\{\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\}\\}/g, (m, name) => {\n    if (names", replace: "  String(text).replace(/\\{\\{([A-Za-z_][A-Za-z0-9_]*)\\}\\}/g, (m, name) => {\n    if (names" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the strict pattern" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a variable missing from the Variables sheet is an issue\"", replace: "    test_(\"spaces inside braces are allowed\", () => {\n      assertEqual_(findVariables(\"Hi {{ first_name }}\"), [\"first_name\"]);\n    }),\n    test_(\"a variable missing from the Variables sheet is an issue\"" }] }, explanation: "The larger dataset's Password reset help template has exactly this." },
    { id: "x5", kind: "extend", title: "Template usage", objective: "Report how often each template is used.", instructions: "Add templateUsage(): count Template Log rows per template into a Template Usage sheet (Template, Drafts), with 0 for unused templates.", starter: { dataset: "sample", code: "solution" }, expected: "After one draft, Renewal reminder has 1 and the others 0.", hints: ["Read Template Log if it exists.", "Count with an object.", "List every template from readTemplates()."], verify: { cases: [{ dataset: "sample", runs: ["createTemplateDraft", "templateUsage"], expect: [{ type: "cell", sheet: "Template Usage", a1: "B3", value: 1 }, { type: "cell", sheet: "Template Usage", a1: "B2", value: 0 }, { type: "rowCount", sheet: "Template Usage", rows: 7 }] }] }, solution: { patches: [{ file: "Code.gs", append: USAGE_FN }] }, explanation: "Unused templates are candidates for retirement." },
  ],
  investigations: [
    { id: "d1", title: "The audit will not run", scenario: "Someone typed Date (long) as the Format of renewal_date, and now every feature stops.", start: "invalid", expected: "The audit of 6 templates.", actual: "Error: Variables row 5: unknown Format \"Date (long)\".", symptoms: ["Nothing is written", "The error names a row", "Templates look fine"], objective: "Find the variable that is not accepted.", hints: ["Read the error.", "Look at Variables!D5.", "Formats are listed in TEMPLATE_CONFIG."], cause: { question: "What is the cause?", options: ["Date (long) is not one of the four formats; date is", "The template is retired", "The contact is missing", "Gmail is not authorized"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Variables", a1: "D5", value: "date" }] }, verify: { cases: [{ useCurrentState: true, run: "auditTemplates", expect: [{ type: "log", equals: AUDIT_LOG }] }] }, explanation: "Failing fast with the row turns a mystery into a one-cell fix.", prevention: "Put a dropdown with the four formats on the Format column." },
    { id: "d2", title: "Braces reach a customer", scenario: "After a change to the variable pattern, the Password reset help template in the larger data passes the audit, but drafts say Hi {{ first_name }}.", start: "larger", ops: [set("B2", "Password reset help"), set("B3", "ana.silva@example.com")], patches: [{ file: "Code.gs", find: "  const out = String(text).replace(/\\{\\{\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\}\\}/g, (m, name) => {", replace: "  const out = String(text).replace(/\\{\\{([A-Za-z_][A-Za-z0-9_]*)\\}\\}/g, (m, name) => {" }], run: "previewTemplate", expected: "The preview body starts with Hi Ana,", actual: "Ran without an error, but the preview body starts with Hi {{ first_name }}, and the Issues row is empty.", symptoms: ["Only templates with spaces in braces", "The audit says ready", "Other variables fill"], objective: "Find why one spelling of a variable is not filled.", hints: ["Compare the template text with Welcome's.", "Compare the pattern in findVariables() with the one in renderTemplate().", "Should the two patterns differ?"], cause: { question: "What is the cause?", options: ["renderTemplate() uses a pattern without \\s*, so it no longer matches {{ first_name }} although the audit does", "Ana has no name", "The template is retired", "The date format is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, run: "previewTemplate", expect: [{ type: "js", expr: "String(vals('Template Preview')[4][1]).indexOf('Hi Ana,') === 0", expected: "body starts with Hi Ana," }] }] }, explanation: "Two functions that must agree should share one pattern.", prevention: "Keep the spaces-inside-braces test from exercise 4." },
    { id: "d3", title: "Two identical drafts", scenario: "Omar ran Create draft twice for the same customer and now there are two identical drafts.", start: "sample", patches: [{ file: "Code.gs", find: ".find(r => r[1] === job.template.name && String(r[2]).toLowerCase() === email);", replace: ".find(r => r[1] === job.template.name && r[2] === email);" }], ops: [{ op: "setCell", sheet: "Contacts", a1: "B3", value: "BEN@lakeside.example" }], expected: "The second run reports the existing draft.", actual: "Ran without an error, but each run creates a new draft and adds a log row, because the contact's address is BEN@lakeside.example.", symptoms: ["Contacts has the address with capitals", "Two log rows for the same person", "Only when the address has capitals"], objective: "Find why the log does not recognize the earlier draft.", hints: ["Run twice and read Template Log.", "What exactly is compared in the find()?", "Which side is lower-cased?"], cause: { question: "What is the cause?", options: ["The log address is compared without lower-casing it, so BEN@ and ben@ look different", "Gmail lost the draft", "The template changed", "The time zone"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ useCurrentState: true, runs: ["createTemplateDraft", "createTemplateDraft"], expect: [{ type: "draftCount", count: 1 }] }] }, explanation: "Email addresses are not case-sensitive in practice; compare them in one case.", prevention: "Store addresses in lower case in the log too." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are variables defined in their own sheet instead of inside each template?", options: ["Every template uses the same names, defaults and formats, and the audit can find names that are not defined", "Templates cannot contain text", "It is faster", "Gmail requires it"], answer: 0, explain: "One definition per variable.", misconception: "Templates still contain {{names}}; the sheet defines what they mean.", codeRef: "h5", concept: "Single source of truth" },
    { id: "q2", category: "concept", type: "mc", q: "Why does auditTemplate() return a list instead of throwing at the first problem?", options: ["The owner sees every problem and fixes the template in one pass", "Lists are faster", "Throwing is not allowed", "To send the list by email"], answer: 0, explain: "Report all issues.", misconception: "Configuration errors (like an unknown Format) do throw, because nothing can run.", codeRef: "h2", concept: "Reporting" },
    { id: "q3", category: "method", type: "mc", q: "Which call adds one row after the last row of Template Log?", options: ["log.appendRow([...])", "log.insertRow([...])", "log.getRange(\"A1\").setValue([...])", "log.addRow([...])"], answer: 0, explain: "appendRow() writes after the last row with content.", misconception: "There is no addRow().", codeRef: "h4", concept: "Logging" },
    { id: "q4", category: "method", type: "mc", q: "In findVariables(), why is replace() used although the text is not changed?", options: ["It calls the function once per match, giving each captured name", "It deletes the variables", "It is required by Gmail", "It sorts the names"], answer: 0, explain: "A convenient way to visit every match.", misconception: "matchAll() would also work.", codeRef: "h1", concept: "Regular expressions" },
    { id: "q5", category: "prediction", type: "predict", q: "What does findVariables(\"{{a}} {{b}} {{a}}\") return? Write it as a JSON array.", answer: "[\"a\",\"b\"]", accept: ["[\"a\",\"b\"]", "[\"a\", \"b\"]", "a, b", "[a, b]"], explain: "Each name once, in order.", misconception: "Duplicates are not repeated.", codeRef: "h1", concept: "Deduplication" },
    { id: "q6", category: "prediction", type: "predict", q: "What does {{company}} become for Ben, whose Company cell is empty?", answer: "your team", accept: ["your team"], explain: "The default.", misconception: "The variable is also listed under Defaults used.", codeRef: "h3", concept: "Defaults" },
    { id: "q7", category: "debugging", type: "error", q: "createTemplateDraft stops with Template Late payment is not ready: unknown variable {{amount_due}}. What is the right fix?", options: ["Add amount_due to Variables (with its source column) or remove it from the template", "Delete the readiness check", "Rename the template", "Send it anyway"], answer: 0, explain: "Define or remove the variable.", misconception: "The check is protecting customers from {{amount_due}}.", codeRef: "h2", concept: "Validation" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does createTemplateDraft() search Template Log before creating a draft?", options: ["So the same template is not drafted twice for the same person", "To find the template text", "To count drafts", "Gmail needs the log"], answer: 0, explain: "The log is the guard.", misconception: "Gmail does not prevent identical drafts.", codeRef: "h4", concept: "Idempotency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the format branch for capitals: if (v.format === \"upper\") return String(value).____();", answer: "toUpperCase", accept: ["toUpperCase", "toUpperCase()"], explain: "String.prototype.toUpperCase().", misconception: "toUpper() does not exist.", codeRef: "h3", concept: "Formatting" },
    { id: "q10", category: "transfer", type: "short", q: "What other text library would benefit from variables, an audit and a log?", answer: "Document templates (Project 17), chat or SMS replies, contract clauses, onboarding checklists, social posts, help-centre answers.", rubric: ["Names the library", "Names a variable and its default", "Names a check the audit would make"], explain: "Any reusable text has the same risks.", misconception: "The audit idea is not specific to email.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "email template manager", focus: "how variables are defined once, how the audit decides a template is ready, and how defaults are reported",
    planVars: { TEAM: "our support team's 20 standard replies" },
    planTask: "I want a Google Apps Script that keeps {{TEAM}} in a sheet with variables defined in another sheet, audits them, previews them for a contact and creates Gmail drafts (never sends) from ready templates only.",
    modifyVars: { FEATURES: "A subject length rule; a currency format; a usage report from the log" },
    modifyTask: "Add these features: {{FEATURES}}. Keep drafts only and keep the audit and log behavior.",
    modifyTitle: "Grow the template library", modifyWhen: "When the library needs style rules and usage numbers.",
    symptom: "A template passes the audit but drafts still show {{ first_name }}",
    constraints: "Variables defined only in the Variables sheet; audit before drafting; refuse templates that are not ready; log every draft; one draft per template and address; never send",
  }),
  tests: [
    { id: "t1", name: "The audit finds every kind of issue", kind: "local", dataset: "sample", run: "auditTemplates", expect: [{ type: "sheetValues", sheet: "Template Audit", values: AUDIT }, { type: "log", equals: AUDIT_LOG }], explain: "Unknown variable, braces, empty subject, duplicate." },
    { id: "t2", name: "Preview fills variables and reports defaults", kind: "local", dataset: "sample", run: "previewTemplate", expect: [{ type: "sheetValues", sheet: "Template Preview", values: PREVIEW }, { type: "log", equals: PREVIEW_LOG }, { type: "gmailUnchanged" }], explain: "No Gmail changes." },
    { id: "t3", name: "A ready template becomes one logged draft", kind: "local", dataset: "sample", run: "createTemplateDraft", expect: [{ type: "draftCount", count: 1 }, { type: "sheetValues", sheet: "Template Log", values: TLOG }, { type: "log", equals: DRAFT_LOG }, { type: "noSend" }], explain: "Draft and log." },
    { id: "t4", name: "Templates that are not ready are refused", kind: "local", dataset: "sample", ops: [set("B2", "Spring promo")], run: "createTemplateDraft", expect: [{ type: "throws", message: "Template Spring promo is not ready: status is Retired; unbalanced braces" }, { type: "gmailUnchanged" }], explain: "Status and structure." },
    { id: "t5", name: "The same draft is never made twice", kind: "local", dataset: "sample", runs: ["createTemplateDraft", "createTemplateDraft"], expect: [{ type: "draftCount", count: 1 }, { type: "rowCount", sheet: "Template Log", rows: 2 }], explain: "The log guards." },
    { id: "t6", name: "An unknown format stops the run", kind: "local", dataset: "invalid", run: "auditTemplates", expect: [{ type: "throws", message: "Variables row 5: unknown Format \"Date (long)\"." }], explain: "Fail fast." },
    { id: "t7", name: "Larger data: spaces in braces, Draft status, repeated variables", kind: "local", dataset: "larger", run: "auditTemplates", expect: [{ type: "cell", sheet: "Template Audit", a1: "D9", value: "first_name, agent" }, { type: "cell", sheet: "Template Audit", a1: "F8", value: "No" }, { type: "cell", sheet: "Template Audit", a1: "E10", value: "unknown variable {{holiday_date}}" }, { type: "log", equals: "Audited 9 templates: 3 ready, 6 not ready." }], explain: "Real libraries are messy." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupTemplates", "setupTemplates", "onOpen"], expect: [{ type: "menu", name: "Templates", items: MENU }, { type: "rowCount", sheet: "Templates", rows: 3 }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Gmail: one draft per template and person", kind: "manual", manual: "Install the script, run setupTemplates, audit (Payment reminder is not ready), preview Welcome, create the draft, and check it in Gmail Drafts. Run Create draft again and confirm no second draft appears. Delete the practice draft.", explain: "Real drafts are checked in Gmail." },
  ],
  extension: {
    title: "Template versions",
    brief: "Keep a Version column and a Template History sheet: when a template's subject or body changes, the audit records the old text with its version number before the new version is used.",
    requirements: ["A hash or copy of the last audited text per template.", "A new History row only when the text changed.", "Template Log records the version used.", "Retired templates keep their history."],
    acceptance: ["Editing Welcome and auditing adds one history row with version 1.", "Auditing again adds nothing.", "Drafts after the edit log version 2."],
    hints: ["Store the last text in a hidden column or in Script Properties.", "Compare before writing history.", "Increment the version only on change."],
  },
  reflection: ["Which of your standard messages has drifted into several versions?", "Who should own each template, and who can retire one?", "Which defaults would read well in every sentence, and which would not?", "What else should the audit check for your team?", "How would you introduce a shared library to people who keep their own drafts?"],
  reliability: {
    runTwice: "The audit and preview rewrite their sheets; creating a draft again for the same template and address reports the existing draft and creates nothing.",
    missingData: "Missing sheets, columns, template, contact or an unknown format stop the run with a message that names them; missing contact values use the variable's default.",
    serviceFails: "If Gmail refuses the draft, nothing is logged, so running again is safe.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/). The script only creates drafts.",
    resources: "Creates one Gmail draft per run and writes Template Audit, Template Preview and Template Log.",
    recovery: "Delete a wrong draft in Gmail and its Template Log row; fix the template and create it again.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupTemplates() once: it creates Templates (Welcome and a Payment reminder that is deliberately not ready), Variables, Contacts with your own address, and Template Settings.",
    run: "auditTemplates, previewTemplate, then createTemplateDraft (or use the Templates menu after reloading)",
    verify: "Template Audit says Welcome is ready and Payment reminder uses an unknown variable; a draft Welcome, Practice appears in Gmail Drafts; Template Log has one row.",
    troubleshoot: [
      { problem: "Error: Template … is not ready", fix: "Run Audit templates and fix the Issues listed for that template, or choose another template in Template Settings." },
      { problem: "Error: Contact not found", fix: "Contact Email in Template Settings must match an Email in Contacts exactly, apart from capitals." },
    ],
    reset: "Delete the practice draft in Gmail and the Template Log, Template Audit and Template Preview sheets.",
  }),
  recording: {
    hook: "In this lesson we'll build a template library for Gmail in Google Apps Script: variables defined once, an audit that catches broken templates, previews for any contact, and drafts only from templates that pass.",
    objectives: ["Keep templates and variables as data", "Audit templates with regular expressions", "Fill variables with formats and defaults", "Create and log one draft safely"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Thirty versions of five emails.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The library", show: "Data tab.", click: "Data tab", type: "", highlight: "", explain: "Templates, variables, contacts.", expected: "Four sheets.", action: { tab: "data" } },
      { title: "Variables", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "Source column, default, format.", expected: "readVariables highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Find variables", show: "Card 1.", click: "Card 1", type: "", highlight: "h1", explain: "One pattern.", expected: "findVariables highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which templates are ready?", expected: "One step per template.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Audit", show: "Run tab.", click: "Function menu → Audit templates → Run", type: "", highlight: "h2", explain: "Two ready, four issues.", expected: "Template Audit.", action: { tab: "run", run: "auditTemplates", sheet: "Template Audit" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview → Run", type: "", highlight: "h3", explain: "Ben's company default.", expected: "Template Preview.", action: { tab: "run", run: "previewTemplate", sheet: "Template Preview" } },
      { title: "Draft", show: "Run tab.", click: "Function menu → Create draft → Run", type: "", highlight: "h4", explain: "One draft, one log row.", expected: "The Gmail tab.", action: { tab: "run", run: "createTemplateDraft", sheet: "@gmail" } },
      { title: "Fix a template", show: "Experiment 1.", click: "Experiments → Define amount_due", type: "", highlight: "h5", explain: "Define the variable once.", expected: "3 ready.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Braces reach a customer", type: "", highlight: "h1", explain: "Two patterns must agree.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the template library", type: "", highlight: "", explain: "Style rules and usage.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a template library with an audit. Next, we'll read Gmail itself and build an analytics dashboard.",
    optional: "Show the larger dataset: a Draft template and spaces inside braces.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupTemplates and complete the authorization.", "Run auditTemplates and show the issue for Payment reminder.", "Run previewTemplate.", "Run createTemplateDraft and open Gmail Drafts.", "Run it again and show the log message.", "Delete the practice draft."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Manage Gmail Templates and Variables in Google Sheets",
    alt: "Build a Gmail Template Library with an Audit in Apps Script",
    thumbnail: "A template with {{first_name}} highlighted green and {{amount_due}} red, text \"Templates that never break\".",
    chapters: ["One library for every template", "Variables as data", "Finding variables", "The audit", "Formats and defaults", "Previewing for a contact", "Creating and logging a draft", "Never twice", "Debug unfilled braces", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "Sheet.appendRow()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
  ],
  glossary: [
    ["Template", "Reusable text with variables to fill."],
    ["Variable", "A named slot such as {{first_name}} filled from data."],
    ["Default", "The text used when the data for a variable is empty."],
    ["Format", "How a value is turned into text: as is, first word, date or capitals."],
    ["Audit", "A check of every template that lists its problems."],
    ["Ready", "Active and without issues, so it can be used for drafts."],
    ["Log", "A sheet that records each action so it can be checked and not repeated."],
  ],
};
