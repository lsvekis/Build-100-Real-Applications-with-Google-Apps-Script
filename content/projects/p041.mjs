// Project 41 — Automated Google Form Builder. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-041-automated-google-form-builder/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-041-automated-google-form-builder/solution/Code.gs", import.meta.url), "utf8");
const S_CHECK = "  // Step 3: add the problems for each question (empty, unknown type, duplicate, choices, scale).\n  return questions.map(q => Object.assign({}, q, { kind: normalizeType(q.typeText), choices: parseChoices(q.choicesText), problems: [] }));";
const S_ADD = "  // Step 4: add the item with the FormApp method for q.kind, then set title, help text and required.";
const S_BUILD = "  // Step 4: stop if Form ID is filled, check every question, create the form, add the items and write Form ID back.\n  console.log(\"buildForm is not written yet.\");";
const STAGE2 = stubFunctions(SRC, { checkAll: S_CHECK, addQuestion_: S_ADD, buildForm: S_BUILD });
const STAGE3 = stubFunctions(SRC, { addQuestion_: S_ADD, buildForm: S_BUILD });

const SET = [["Setting", "Value"], ["Title", "Customer Feedback Survey"], ["Description", "Tell us how we're doing. It takes about two minutes."], ["Confirmation Message", "Thank you! Your answers help us improve."], ["Collect Email", "No"], ["Form ID", ""], ["Edit URL", ""], ["Published URL", ""]];
const QH = ["Question", "Type", "Choices", "Required", "Help Text"];
const Q = [QH,
  ["About you", "Section", "", "", "A few quick questions first."],
  ["Your name", "Short answer", "", "Yes", ""],
  ["How did you hear about us?", "Multiple choice", "Search; Friend; Social media; Event", "Yes", ""],
  ["Which products do you use?", "Checkboxes", "Billing; Scheduling; Reports", "No", "Choose all that apply."],
  ["How satisfied are you overall?", "Linear scale", "1-5", "Yes", "1 = not at all, 5 = very"],
  ["Best day to contact you", "Dropdown", "Monday; Tuesday; Wednesday; Thursday; Friday", "No", ""],
  ["Anything else?", "Paragraph", "", "No", ""]];
const MORE = [QH,
  ["  About you ", "section", "", "", ""],
  ["", "", "", "", ""],
  ["Your name", "short answer", "", "x", ""],
  ["How did you hear about us?", "MULTIPLE CHOICE", "Search\nFriend\nSocial media\nEvent", "yes", ""],
  ["When did you become a customer?", "Date", "", "No", ""],
  ["Which products do you use?", "Checkboxes", "Billing;Scheduling; Reports;", "", ""],
  ["How likely are you to recommend us?", "Linear scale", "0-10", "Yes", "0 = not likely, 10 = very likely"],
  ["Anything else?", "Paragraph", "", "", ""]];
const BAD = [QH,
  ["Your name", "Short answer", "", "Yes", ""],
  ["Stars", "Rating", "", "Yes", ""],
  ["How did you hear about us?", "Multiple choice", "Search", "Yes", ""],
  ["Best day to contact you", "Dropdown", "Monday; Tuesday; monday", "No", ""],
  ["How satisfied are you overall?", "Linear scale", "1-12", "Yes", ""],
  ["Your Name", "Short answer", "", "No", ""],
  ["", "Paragraph", "", "", ""]];
const ds = (label, sheets) => ({ label, sheets });
const BASE = { "Form Settings": SET, "Questions": Q };
const PREVIEW = [["#", "Question", "Type", "Choices", "Required", "Check"],
  [1, "About you", "SECTION_HEADER", "", "No", "OK"],
  [2, "Your name", "TEXT", "", "Yes", "OK"],
  [3, "How did you hear about us?", "MULTIPLE_CHOICE", "Search / Friend / Social media / Event", "Yes", "OK"],
  [4, "Which products do you use?", "CHECKBOX", "Billing / Scheduling / Reports", "No", "OK"],
  [5, "How satisfied are you overall?", "SCALE", "1-5", "Yes", "OK"],
  [6, "Best day to contact you", "LIST", "Monday / Tuesday / Wednesday / Thursday / Friday", "No", "OK"],
  [7, "Anything else?", "PARAGRAPH_TEXT", "", "No", "OK"]];
const TYPES = PREVIEW.map(r => [r[2], r[3]]);
const CHECKS_BAD = [["Check"], ["OK"], ["Unknown type \"Rating\""], ["Needs at least 2 choices"], ["Choice \"monday\" is listed twice"], ["Scale must look like 1-5 (from 0 or 1, up to 3 to 10)"], ["Same question as row 2"], ["Question is empty"]];
const ITEMS = [["SECTION_HEADER", "About you"], ["TEXT", "Your name", "required"], ["MULTIPLE_CHOICE", "How did you hear about us?", "Search / Friend / Social media / Event", "required"], ["CHECKBOX", "Which products do you use?", "Billing / Scheduling / Reports"], ["SCALE", "How satisfied are you overall?", "required"], ["LIST", "Best day to contact you", "Monday / Tuesday / Wednesday / Thursday / Friday"], ["PARAGRAPH_TEXT", "Anything else?"]];
const PREVIEW_LOG = "\"Customer Feedback Survey\": 7 question(s) ready, 0 with problems. Nothing was created.";
const BUILD_LOG = "Built \"Customer Feedback Survey\" with 7 item(s): https://docs.google.com/forms/d/virtual-form-0001/edit";
const BAD_ERR = "Fix 6 question(s) first: row 3: Unknown type \"Rating\" | row 4: Needs at least 2 choices | row 5: Choice \"monday\" is listed twice | row 6: Scale must look like 1-5 (from 0 or 1, up to 3 to 10) | row 7: Same question as row 2 | row 8: Question is empty";
const MENU = ["Check questions→previewForm", "Build the form→buildForm"];
const qs = (a1, value) => ({ op: "setCell", sheet: "Questions", a1, value });
const set = (a1, value) => ({ op: "setCell", sheet: "Form Settings", a1, value });
const FORM = "state.forms && state.forms.list[0]";
const SUMMARY_FN = `/** Logs how many rows are required, how many are choice questions and how many have problems. */
function questionSummary() {
  const rows = checkAll(readQuestions(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FORM_CONFIG.questionsSheet).getDataRange().getValues()));
  const required = rows.filter(q => q.required).length;
  const choice = rows.filter(q => ["MULTIPLE_CHOICE", "CHECKBOX", "LIST"].indexOf(q.kind) >= 0).length;
  const bad = rows.filter(q => q.problems.length).length;
  console.log(rows.length + " rows: " + required + " required, " + choice + " choice questions, " + bad + " with problems");
  return rows.length;
}`;
const TRACE_Q = JSON.stringify(Q.slice(1).map((r, i) => [r[0], r[1], PREVIEW[i + 1][2]]));

export default {
  number: 41,
  difficulty: "Intermediate",
  learningMinutes: 50,
  quickVideoMinutes: 8,
  completeVideoMinutes: 20,
  description: "A form factory in a spreadsheet: each row of a Questions sheet becomes a Google Forms question, with its type, choices, scale, help text and required flag. Every row is checked and explained first; the form is built only when all of them pass, and its ID is written back so it is built exactly once.",
  problem: "Building a long survey by clicking in the Forms editor is slow, easy to get wrong, and impossible to review. Two people end up with two slightly different copies of the same form.",
  audience: "Trainers, HR and operations teams, teachers and anyone who builds the same kind of form again and again.",
  value: "Questions live in a table that anyone can review, copy and reuse; the form is built in seconds and matches the table exactly.",
  preview: "With the sample data the Questions sheet holds a section and six questions for a customer feedback survey. Check questions explains every row in Form Preview. Build the form creates the survey with a multiple-choice, checkbox, dropdown and 1–5 scale question, writes its Form ID and links back to Form Settings, and running it again only says the form already exists.",
  prerequisites: ["Project 01 (reading ranges).", "Project 05 (validation)."],
  services: ["FormApp", "SpreadsheetApp"],
  learningObjectives: [
    "Describe a form as data: one row per question with type, choices, required flag and help text.",
    "Map the words people type to Google Forms item types with a lookup object.",
    "Validate every question and explain each problem before anything is created.",
    "Create a form and add text, choice, scale, date and section items with FormApp.",
    "Write the form's ID back to the sheet so a second run never builds a copy.",
  ],
  concepts: {
    js: [
      { name: "Lookup objects", text: "FORM_CONFIG.types turns \"Multiple choice\" into MULTIPLE_CHOICE." },
      { name: "String.prototype.split() with a regular expression", text: "Choices separated by semicolons or new lines." },
      { name: "Array.prototype.findIndex()", text: "Finds duplicate choices and questions." },
      { name: "switch", text: "One FormApp method per item type." },
      { name: "Method chaining", text: "addMultipleChoiceItem().setChoiceValues(…).setTitle(…)." },
    ],
    services: [
      { name: "FormApp.create()", text: "Creates the form in the runner's Drive." },
      { name: "Form.add…Item()", text: "Adds each question at the end of the form." },
      { name: "Form.getEditUrl() and getPublishedUrl()", text: "Links written back to the sheet." },
      { name: "Range.setValue()", text: "Writes Form ID next to its label." },
    ],
    classes: [
      { name: "Question row", text: "Question, Type, Choices, Required, Help Text." },
      { name: "Checked question", text: "The row plus kind, choices, bounds and a list of problems." },
    ],
    methods: [
      { name: "FormApp.create(title)", returns: "Form", params: "String", text: "A new, empty form.", context: "Any (needs Forms authorization)", doc: "https://developers.google.com/apps-script/reference/forms/form-app#create(String)" },
      { name: "Form.addMultipleChoiceItem()", returns: "MultipleChoiceItem", params: "", text: "A radio-button question; setChoiceValues() fills it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#addMultipleChoiceItem()" },
      { name: "ScaleItem.setBounds(lower, upper)", returns: "ScaleItem", params: "Integer, Integer", text: "Lower 0 or 1, upper 3 to 10.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/scale-item#setBounds(Integer,Integer)" },
      { name: "Form.setCollectEmail(collect)", returns: "Form", params: "Boolean", text: "Asks respondents for their email address.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#setCollectEmail(Boolean)" },
      { name: "Form.getEditUrl()", returns: "String", params: "", text: "The editor link written to Form Settings.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#getEditUrl()" },
    ],
    mistakes: [
      "Building the form before checking the rows, so a broken question leaves a half-built form.",
      "Running the builder twice and getting two forms.",
      "Splitting choices on commas, which breaks choices such as \"Yes, often\".",
      "A scale from 1 to 12 (Forms allows 0 or 1 up to 3 to 10).",
      "Comparing \"Yes\" case-sensitively, so \"yes\" is not required.",
    ],
    limitations: [
      "Builds a new form; it does not update a form that already exists.",
      "Supports short answer, paragraph, multiple choice, checkboxes, dropdown, linear scale, date and section items.",
      "No branching (go to section based on answer) or quiz scoring.",
      "Sharing the form is left to you in Google Forms.",
    ],
  },
  requirements: [
    "Form Settings: Title (required), Description, Confirmation Message, Collect Email, Form ID, Edit URL, Published URL.",
    "Questions: Question, Type, Choices, Required, Help Text; blank rows are skipped.",
    "previewForm(): write Form Preview with each question's item type, choices and problems; create nothing.",
    "buildForm(): if Form ID is filled, only log that the form exists; otherwise stop when any question has a problem, then create the form, add every item and write Form ID, Edit URL and Published URL.",
    "Append a row to Form Log for each form built.",
  ],
  entry: "previewForm",
  functions: [
    { name: "previewForm", label: "Check the questions", file: "Code.gs" },
    { name: "buildForm", label: "Build the form", file: "Code.gs" },
    { name: "onOpen", label: "Add the Form Builder menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupFormBuilder", label: "Create the sheets with a practice survey", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Checks, item types and the builder" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for types, choices, scales and checks" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with a three-question survey" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Questions",
  outputSheet: "Form Preview",
  datasets: {
    sample: ds("Sample (customer feedback survey: a section and 6 questions)", BASE),
    larger: ds("Larger (a blank row, extra spaces, capitals, choices on separate lines, a date and a 0–10 scale)", { "Form Settings": SET, "Questions": MORE }),
    invalid: ds("Invalid (unknown type, one choice, duplicate choice, 1–12 scale, repeated and empty questions)", { "Form Settings": SET, "Questions": BAD }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Form Preview after previewForm", dataset: "sample", run: "previewForm", table: PREVIEW, expect: [{ type: "sheetValues", sheet: "Form Preview", values: PREVIEW }] },
    { label: "Execution log of buildForm", dataset: "sample", run: "buildForm", text: BUILD_LOG, expect: [{ type: "log", equals: BUILD_LOG }] },
  ],
  config: {
    sheets: ["Form Settings (Title, Description, Confirmation Message, Collect Email; Form ID and links are written by the script)", "Questions (one row per question)", "Form Preview (written by Check questions)", "Form Log (one row per form built)"],
    values: [{ key: "Type words", value: "Short answer, Paragraph, Multiple choice, Checkboxes, Dropdown, Linear scale, Date, Section", note: "FORM_CONFIG.types; case and extra spaces do not matter" }, { key: "Choices", value: "Search; Friend; Event", note: "semicolons or one per line" }, { key: "Linear scale", value: "1-5", note: "from 0 or 1, up to 3 to 10; blank means 1-5" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. FormApp and SpreadsheetApp are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Settings and questions", kind: "data", highlight: "h1", input: "Form Settings, Questions", output: "Question objects", methods: ["Sheet.getDataRange()"], text: "One object per row, blank rows skipped.", errors: "Missing column Type." },
      { id: "types", label: "Item types", kind: "process", highlight: "h2", input: "\"Multiple choice\"", output: "MULTIPLE_CHOICE", methods: [], text: "A lookup object.", errors: "Unknown type \"Rating\"" },
      { id: "check", label: "Check every row", kind: "process", highlight: "h1", input: "Questions", output: "Problems per row", methods: [], text: "Explained in Form Preview.", errors: "Needs at least 2 choices" },
      { id: "build", label: "Build once", kind: "output", highlight: "h5", input: "Checked questions", output: "A form, its ID in the sheet", methods: ["FormApp.create()", "Form.add…Item()"], text: "The ID stops a second form.", errors: "Fix 2 question(s) first …" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Every row is checked", file: "Code.gs", start: "function checkAll(questions) {", end: "    return out;",
      explain: "Each question gets its item type, its choices and a list of problems: an empty question, an unknown type, the same question twice, fewer than two choices, a repeated choice or a scale Forms does not allow. Problems are collected, not thrown, so the preview can show all of them at once.",
      why: "People fix a sheet faster when they see every problem in one place.",
      input: "Dropdown with Monday; Tuesday; monday", output: "Choice \"monday\" is listed twice",
      methods: ["Array.prototype.findIndex()", "String.prototype.toLowerCase()"], concepts: ["validation", "collecting errors"],
      risks: "Throwing at the first problem hides the others until the next run.",
      modify: "Reject questions longer than 200 characters." },
    { id: "h2", title: "Words become item types", file: "Code.gs", start: "function normalizeType(text) {", end: "  return FORM_CONFIG.types[String(text).trim().toLowerCase().replace(/\\s+/g, \" \")] || \"\";",
      explain: "The Type cell is trimmed, lower-cased and its inner spaces collapsed, then looked up in FORM_CONFIG.types. Anything that is not in the table becomes \"\", which checkAll() reports as an unknown type.",
      why: "People type \"multiple choice\", \"Multiple Choice\" or \"Multiple  choice\"; all should work.",
      input: "\"  linear   SCALE \"", output: "\"SCALE\"",
      methods: ["String.prototype.trim()", "String.prototype.replace()"], concepts: ["lookup tables", "normalizing input"],
      risks: "A switch on the exact text would fail on every spelling variant.",
      modify: "Accept Rating as another word for a linear scale (exercise 2)." },
    { id: "h3", title: "Scales Forms allows", file: "Code.gs", start: "function parseScale(text) {", end: "  return { lower, upper };",
      explain: "The Choices cell of a linear scale must look like 1-5. The lower bound must be 0 or 1 and the upper 3 to 10, which are the limits of ScaleItem.setBounds(). A blank cell uses the default 1-5.",
      why: "Checking the limits first gives a clear message instead of an error halfway through building.",
      input: "\"1-12\"", output: "null (reported as a problem)",
      methods: ["RegExp.prototype.exec()"], concepts: ["API limits", "defaults"],
      risks: "Without the check, the form would be half built when setBounds() fails.",
      modify: "Allow labels such as 1-5 (Poor-Excellent)." },
    { id: "h4", title: "One method per item type", file: "Code.gs", start: "function addQuestion_(form, q) {", end: "  item.setTitle(q.title).setHelpText(q.help).setRequired(q.required);",
      explain: "Each kind maps to its FormApp method: addTextItem(), addMultipleChoiceItem().setChoiceValues(), addScaleItem().setBounds() and so on. A section header has a title and help text but cannot be required, so it returns early. Every other item gets the same title, help text and required flag.",
      why: "The switch is the only place that knows about FormApp item classes.",
      input: "{ kind: \"CHECKBOX\", choices: [\"Billing\", \"Scheduling\", \"Reports\"] }", output: "A checkbox question with three boxes",
      methods: ["Form.addCheckboxItem()", "CheckboxItem.setChoiceValues()", "CheckboxItem.setRequired()"], concepts: ["method chaining", "switch"],
      risks: "Calling setRequired() on a section header fails; it has no such method.",
      modify: "Add an Other option to multiple-choice questions with showOtherOption(true)." },
    { id: "h5", title: "Built exactly once", file: "Code.gs", start: "  if (settings.formId) {", end: "  writeSetting_(settingsSheet, \"Form ID\", form.getId());",
      explain: "If Form Settings already has a Form ID, the builder only logs it and stops. Otherwise every question must pass, the form is created, its description, confirmation message and email setting are applied, the items are added, and the new ID is written back.",
      why: "The ID in the sheet is the memory that stops a second, slightly different copy.",
      input: "Form ID: virtual-form-0001", output: "Already built: form virtual-form-0001 …",
      methods: ["FormApp.create()", "Form.getId()", "Range.setValue()"], concepts: ["idempotency", "state in the sheet"],
      risks: "Checking the questions after FormApp.create() leaves an empty form behind when a row is wrong.",
      modify: "Build the form closed until a person opens it (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the questions", action: "Open Form Settings and Questions.", control: "Data tab", data: "A section and six questions.", expected: "Which question has a scale?", explain: "How satisfied are you overall?, from 1 to 5.", checkpoint: { label: "Settings and questions are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Questions", rows: 8 }, { type: "rowCount", sheet: "Form Settings", rows: 8 }] } },
    { title: "Item types and choices", action: "Write normalizeType() and parseChoices(). Click Check Step (it runs previewForm).", control: "Check Step", code: STAGE2, expected: "SECTION_HEADER, TEXT, MULTIPLE_CHOICE … with their choices.", explain: "A lookup object and a split.", checkpoint: { label: "Types and choices are right", cases: [{ dataset: "sample", run: "previewForm", expect: [{ type: "sheetValues", sheet: "Form Preview", range: "C1:D8", values: TYPES }, { type: "formCount", count: 0 }] }] } },
    { title: "Check every row", action: "Write checkAll(). Click Check Step: it runs the preview on the invalid data.", control: "Check Step", code: STAGE3, expected: "Six problems, one per row, and one OK.", explain: "Collect, do not throw.", checkpoint: { label: "Problems are explained", cases: [{ dataset: "invalid", run: "previewForm", expect: [{ type: "sheetValues", sheet: "Form Preview", range: "F1:F8", values: CHECKS_BAD }, { type: "log", includes: "1 question(s) ready, 6 with problems" }] }] } },
    { title: "Build the form", action: "Write addQuestion_() and buildForm(). Click Check Step.", control: "Check Step", code: "@solution", expected: "A form with seven items; Form ID written back.", explain: "Checked first, created once.", checkpoint: { label: "The form matches the table", cases: [{ dataset: "sample", run: "buildForm", expect: [{ type: "form", title: "Customer Feedback Survey", items: ITEMS }, { type: "cell", sheet: "Form Settings", a1: "B6", value: "virtual-form-0001" }, { type: "log", equals: BUILD_LOG }] }] } },
    { title: "Run it again", action: "Click Check Step: it builds twice.", control: "Check Step", code: "@solution", expected: "Still one form.", explain: "The ID in the sheet remembers.", checkpoint: { label: "A second run builds nothing", cases: [{ dataset: "sample", runs: ["buildForm", "buildForm"], expect: [{ type: "formCount", count: 1 }, { type: "log", equals: "Already built: form virtual-form-0001. Clear Form ID in Form Settings to build a new form." }, { type: "rowCount", sheet: "Form Log", rows: 2 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_Q};
  return rows.map(r => ({ label: r[0], detail: r[1] + " → " + r[2], state: "OK" }));
}`,
  experiments: [
    { id: "e1", title: "Collect email addresses", start: "sample", predict: { question: "Set Collect Email to Yes and build. What changes in the form?", choices: ["Respondents are asked for their email address", "A new Email question is added to the table", "Nothing"], answer: "Respondents are asked for their email address" }, change: "Set Form Settings!B5 to Yes.", ops: [set("B5", "Yes")], run: "buildForm", expected: "The form collects email addresses; the questions are the same.", expect: [{ type: "js", expr: FORM + " && state.forms.list[0].collectEmail === true", label: "The form collects email" }], explain: "A form setting, not a question." },
    { id: "e2", title: "One more choice", start: "sample", predict: { question: "Add Podcast to How did you hear about us?. How many choices does the question get?", choices: ["5", "4", "1"], answer: "5" }, change: "Set Questions!C4 to Search; Friend; Social media; Event; Podcast.", ops: [qs("C4", "Search; Friend; Social media; Event; Podcast")], run: "buildForm", expected: "Five choices.", expect: [{ type: "js", expr: FORM + " && state.forms.list[0].items[2].choices.length === 5", label: "Five choices" }], explain: "The table is the form." },
    { id: "e3", title: "A 0–10 scale", start: "sample", predict: { question: "Change the scale to 0-10. What are its bounds in the form?", choices: ["0 to 10", "1 to 10", "1 to 5"], answer: "0 to 10" }, change: "Set Questions!C6 to 0-10.", ops: [qs("C6", "0-10")], run: "buildForm", expected: "The scale runs from 0 to 10.", expect: [{ type: "js", expr: FORM + " && state.forms.list[0].items[4].lower === 0 && state.forms.list[0].items[4].upper === 10", label: "Bounds 0 to 10" }], explain: "setBounds(0, 10)." },
    { id: "e4", title: "The form already exists", start: "sample", predict: { question: "Form ID already holds an ID. How many forms does Build create?", choices: ["0", "1", "2"], answer: "0" }, change: "Set Form Settings!B6 to virtual-form-0042.", ops: [set("B6", "virtual-form-0042")], run: "buildForm", expected: "Nothing is built; the log names the existing form.", expect: [{ type: "formCount", count: 0 }, { type: "log", includes: "Already built: form virtual-form-0042" }], explain: "Clear the cell to build a new one on purpose." },
    { id: "e5", title: "Make the name optional", start: "sample", predict: { question: "Set Required for Your name to No. How many required questions does the form have?", choices: ["2", "3", "0"], answer: "2" }, change: "Set Questions!D3 to No.", ops: [qs("D3", "No")], run: "buildForm", expected: "Two required questions.", expect: [{ type: "js", expr: FORM + " && state.forms.list[0].items.filter(i => i.required).length === 2", label: "Two required questions" }], explain: "isYes() reads the cell." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the builder", objective: "Follow a question from the table to the form.", instructions: "Use the preview, the Forms tab and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Check questions.", "Look at the Type column of Form Preview.", "What does buildForm write to Form Settings?"], verify: { answers: [{ q: "Which FormApp item type does Dropdown become?", accept: ["LIST", "list", "ListItem", "a list item"] }, { q: "How many items does the sample form get?", accept: ["7", "seven"] }, { q: "Which function stops a second form from being built? (name the value it checks)", accept: ["Form ID", "form id", "formId", "settings.formId", "buildForm", "buildForm checks Form ID"] }] }, solution: { text: "LIST; 7 (a section and six questions); buildForm() checks Form ID in Form Settings." }, explanation: "Type words, items and the ID are the whole story." },
    { id: "x2", kind: "modify", title: "Rating means scale", objective: "Accept another type word by changing the configuration only.", instructions: "Make Rating another word for a linear scale by editing FORM_CONFIG.types.", starter: { dataset: "sample", code: "solution" }, expected: "A Rating row is a SCALE with no problems.", hints: ["Look at FORM_CONFIG.types.", "Keys are lower case.", "\"rating\": \"SCALE\"."], verify: { cases: [{ dataset: "sample", ops: [qs("B6", "Rating")], run: "previewForm", expect: [{ type: "cell", sheet: "Form Preview", a1: "C6", value: "SCALE" }, { type: "cell", sheet: "Form Preview", a1: "F6", value: "OK" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    \"checkboxes\": \"CHECKBOX\", \"dropdown\": \"LIST\", \"linear scale\": \"SCALE\", \"date\": \"DATE\", \"section\": \"SECTION_HEADER\",", replace: "    \"checkboxes\": \"CHECKBOX\", \"dropdown\": \"LIST\", \"linear scale\": \"SCALE\", \"date\": \"DATE\", \"section\": \"SECTION_HEADER\",\n    \"rating\": \"SCALE\"," }] }, explanation: "Vocabulary is configuration." },
    { id: "x3", kind: "build", title: "Question summary", objective: "Write a report from the checked questions.", instructions: "Add questionSummary(). It logs, for the sample: 7 rows: 3 required, 3 choice questions, 0 with problems. Choice questions are multiple choice, checkboxes and dropdowns.", starter: { dataset: "sample", code: "solution" }, expected: "7 rows: 3 required, 3 choice questions, 0 with problems", hints: ["checkAll(readQuestions(values)) gives you everything.", "Count q.required, q.kind and q.problems.length.", "Keep the exact wording."], verify: { cases: [{ dataset: "sample", run: "questionSummary", expect: [{ type: "log", equals: "7 rows: 3 required, 3 choice questions, 0 with problems" }, { type: "formCount", count: 0 }] }, { dataset: "invalid", run: "questionSummary", expect: [{ type: "log", equals: "7 rows: 4 required, 2 choice questions, 6 with problems" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function sheet_(ss, name) {", replace: SUMMARY_FN + "\n\nfunction sheet_(ss, name) {" }] }, explanation: "The checked questions are a small data set of their own." },
    { id: "x4", kind: "test", title: "Choices on separate lines", objective: "Protect parseChoices() with a test.", instructions: "Add a test: parseChoices(\"Search\\nFriend\") is [\"Search\", \"Friend\"]. Verify runs your tests on the real code and on a version that only splits on semicolons.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the semicolon test.", "Use \"\\n\" for the new line.", "assertEqual_(parseChoices(\"Search\\nFriend\"), [\"Search\", \"Friend\"])."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return String(text).split(/[;\\n]/).map(s => s.trim()).filter(Boolean);", replace: "  return String(text).split(/;/).map(s => s.trim()).filter(Boolean);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches choices on separate lines" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a scale needs 0 or 1 up to 3 to 10\"", replace: "    test_(\"choices can be on separate lines\", () => {\n      assertEqual_(parseChoices(\"Search\\nFriend\"), [\"Search\", \"Friend\"]);\n    }),\n    test_(\"a scale needs 0 or 1 up to 3 to 10\"" }] }, explanation: "Pasting a list from a document puts each choice on its own line." },
    { id: "x5", kind: "extend", title: "Build it closed", objective: "Add a setting that the builder applies.", instructions: "Add an Accepting Responses setting. When it is No, the new form is built closed with setAcceptingResponses(false); when it is missing or Yes, the form is open.", starter: { dataset: "sample", code: "solution" }, expected: "With No the form is closed; without the row it is open.", hints: ["Read map[\"Accepting Responses\"] in readSettings().", "Default to Yes when the row is missing.", "Call form.setAcceptingResponses(false) only when it is No."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Form Settings", row: ["Accepting Responses", "No"] }], run: "buildForm", expect: [{ type: "form", title: "Customer Feedback Survey", accepting: false }] }, { dataset: "sample", run: "buildForm", expect: [{ type: "form", title: "Customer Feedback Survey", accepting: true }] }] }, solution: { patches: [{ file: "Code.gs", find: "    formId: String(map[\"Form ID\"] || \"\").trim(),", replace: "    formId: String(map[\"Form ID\"] || \"\").trim(),\n    accepting: !/^no$/i.test(String(map[\"Accepting Responses\"] || \"Yes\").trim())," }, { file: "Code.gs", find: "  form.setCollectEmail(settings.collectEmail);", replace: "  form.setCollectEmail(settings.collectEmail);\n  if (!settings.accepting) form.setAcceptingResponses(false);" }] }, explanation: "Reviewing a form before anyone can answer it is a good habit." },
  ],
  investigations: [
    { id: "d1", title: "The builder refuses to start", scenario: "Someone trimmed the choices of the first multiple-choice question, and Build the form now stops with an error.", start: "sample", ops: [qs("C4", "Search")], expected: BUILD_LOG, actual: "Error: Fix 1 question(s) first: row 4: Needs at least 2 choices", symptoms: ["No form is created", "The error names a row", "Check questions shows the same problem"], objective: "Find and fix the question that is not valid.", hints: ["Read the error.", "Look at row 4 of Questions.", "How many choices does a multiple-choice question need?"], cause: { question: "What is the cause?", options: ["Row 4 is a multiple-choice question with only one choice", "The form already exists", "The title is empty", "Required is Yes"], answer: 0 }, fix: { ops: [qs("C4", "Search; Friend; Social media; Event")] }, verify: { cases: [{ useCurrentState: true, run: "buildForm", expect: [{ type: "formCount", count: 1 }, { type: "log", equals: BUILD_LOG }] }] }, explanation: "A question with one choice is not a choice. Checking first means no half-built form is left behind.", prevention: "Run Check questions after every edit to the table." },
    { id: "d2", title: "Nothing is required", scenario: "After a tidy-up of isYes(), the built form has no required questions, although three rows say Yes.", start: "sample", patches: [{ file: "Code.gs", find: "  return v === true || [\"yes\", \"y\", \"true\", \"x\"].indexOf(String(v).trim().toLowerCase()) >= 0;", replace: "  return v === true || [\"yes\", \"y\", \"true\", \"x\"].indexOf(String(v).trim()) >= 0;" }], expected: "Three required questions.", actual: "Ran without an error, but the form has no required questions and Form Preview says No for every row.", symptoms: ["Required is No everywhere", "Lower-case yes would work", "Only the required flag is wrong"], objective: "Find why Yes is not read as yes.", hints: ["Compare \"Yes\" with the list in isYes().", "What did the tidy-up remove?", "Case matters in indexOf()."], cause: { question: "What is the cause?", options: ["isYes() no longer lower-cases the cell, so \"Yes\" is not in the list", "setRequired() is not called", "The sheet has no Required column", "Sections cannot be required"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildForm", expect: [{ type: "js", expr: FORM + " && state.forms.list[0].items.filter(i => i.required).length === 3", label: "Three required questions" }] }] }, explanation: "People type Yes, yes and YES; compare a normalized value.", prevention: "Keep the isYes() test with mixed case in Tests.gs." },
    { id: "d3", title: "Two identical forms", scenario: "After someone renamed a setting in the code, running Build the form twice leaves two copies of the survey in Drive.", start: "sample", patches: [{ file: "Code.gs", find: "    formId: String(map[\"Form ID\"] || \"\").trim(),", replace: "    formId: String(map[\"Form Id\"] || \"\").trim()," }], expected: "One form after two runs.", actual: "Ran without an error twice, and there are two forms called Customer Feedback Survey and two rows in Form Log.", symptoms: ["Form ID is filled after the first run", "The second run builds anyway", "Form Log has two rows"], objective: "Find why the builder does not see the Form ID it wrote.", hints: ["Which label does writeSetting_() write?", "Which label does readSettings() read?", "Look at the capital letters."], cause: { question: "What is the cause?", options: ["readSettings() reads \"Form Id\" but the row is called \"Form ID\", so formId is always empty", "FormApp.create() always makes two forms", "The log is written twice", "Form Settings has no Form ID row"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["buildForm", "buildForm"], expect: [{ type: "formCount", count: 1 }] }] }, explanation: "The memory only works if the code reads the same cell it writes.", prevention: "Keep the label in one constant used by both functions." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are all questions checked before FormApp.create() is called?", options: ["So a wrong row stops the run before a half-built form exists", "FormApp requires it", "It is faster", "To fill Form Log"], answer: 0, explain: "Check, then build.", misconception: "A half-built form must be deleted by hand.", codeRef: "h5", concept: "Fail before acting" },
    { id: "q2", category: "concept", type: "mc", q: "What stops a second run from building another form?", options: ["The Form ID written back to Form Settings", "Google Forms refuses duplicate titles", "Form Log", "The preview"], answer: 0, explain: "State in the sheet.", misconception: "Forms happily allow two forms with the same title.", codeRef: "h5", concept: "Idempotency" },
    { id: "q3", category: "method", type: "mc", q: "Which call adds a dropdown question?", options: ["form.addListItem()", "form.addDropdownItem()", "form.addMultipleChoiceItem()", "form.addSelect()"], answer: 0, explain: "In FormApp a dropdown is a ListItem.", misconception: "There is no addDropdownItem().", codeRef: "h4", concept: "Item types" },
    { id: "q4", category: "method", type: "mc", q: "Which bounds can ScaleItem.setBounds() take?", options: ["Lower 0 or 1, upper 3 to 10", "Any two numbers", "1 to 100", "Only 1 to 5"], answer: 0, explain: "The limits parseScale() checks.", misconception: "1-12 fails.", codeRef: "h3", concept: "API limits" },
    { id: "q5", category: "prediction", type: "predict", q: "What does normalizeType(\"  Multiple   CHOICE \") return?", answer: "MULTIPLE_CHOICE", accept: ["MULTIPLE_CHOICE", "\"MULTIPLE_CHOICE\""], explain: "Trimmed, lower-cased, spaces collapsed.", misconception: "Case does not matter.", codeRef: "h2", concept: "Normalizing" },
    { id: "q6", category: "prediction", type: "predict", q: "What does parseChoices(\"Yes;; No ;\") return?", answer: "[\"Yes\", \"No\"]", accept: ["[\"Yes\", \"No\"]", "[\"Yes\",\"No\"]", "Yes, No", "Yes and No"], explain: "Blanks are dropped.", misconception: "Empty choices are not kept.", codeRef: "h1", concept: "Parsing" },
    { id: "q7", category: "debugging", type: "error", q: "Build stops with \"row 6: Scale must look like 1-5 …\" and the cell says 1-12. What is the fix?", options: ["Use an upper bound from 3 to 10, for example 1-10", "Change the type to Paragraph", "Clear Form ID", "Set Required to No"], answer: 0, explain: "Forms scales stop at 10.", misconception: "The code is fine; the data is not.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does addQuestion_() hold the only switch over item types?", options: ["One place knows about FormApp classes, so adding a type means one change", "Switches are faster", "FormApp requires it", "To save memory"], answer: 0, explain: "Separation of concerns.", misconception: "checkAll() only needs the kind.", codeRef: "h4", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that adds choices: form.addCheckboxItem().____(q.choices)", answer: "setChoiceValues", accept: ["setChoiceValues"], explain: "Takes an array of strings.", misconception: "setChoices() needs Choice objects.", codeRef: "h4", concept: "Choices" },
    { id: "q10", category: "transfer", type: "short", q: "What other form could your team keep as a table and build with this script?", answer: "Event registration, course evaluation, onboarding checklist, equipment request, incident report, quiz.", rubric: ["Names the form", "Names its question types", "Says who reviews the table"], explain: "Any repeated form.", misconception: "It is not only for surveys.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "form builder", focus: "how the question table is checked and turned into Google Forms items exactly once",
    planVars: { WORK: "a course evaluation form" },
    planTask: "I want a Google Apps Script that builds {{WORK}} from a question table in Google Sheets, checks every row first, and writes the form's ID back so it is built once.",
    modifyVars: { FEATURES: "Quiz scoring with correct answers; a page break before each section; updating an existing form instead of building a new one" },
    modifyTask: "Add these features: {{FEATURES}}. Keep checking every row before anything is created.",
    modifyTitle: "Grow the form builder", modifyWhen: "When the same form is rebuilt every term.",
    symptom: "Running the builder twice made two forms",
    constraints: "Check every row first; supported FormApp item types only; scale bounds 0 or 1 to 3–10; Form ID written back; never delete forms",
  }),
  tests: [
    { id: "t1", name: "The preview explains every question", kind: "local", dataset: "sample", run: "previewForm", expect: [{ type: "sheetValues", sheet: "Form Preview", values: PREVIEW }, { type: "log", equals: PREVIEW_LOG }, { type: "formCount", count: 0 }], explain: "Read-only preview." },
    { id: "t2", name: "The form matches the table", kind: "local", dataset: "sample", run: "buildForm", expect: [{ type: "form", title: "Customer Feedback Survey", items: ITEMS, description: "Tell us how we're doing. It takes about two minutes." }, { type: "cell", sheet: "Form Settings", a1: "B7", value: "https://docs.google.com/forms/d/virtual-form-0001/edit" }], explain: "Every row becomes an item." },
    { id: "t3", name: "Building twice makes one form", kind: "local", dataset: "sample", runs: ["buildForm", "buildForm"], expect: [{ type: "formCount", count: 1 }, { type: "rowCount", sheet: "Form Log", rows: 2 }], explain: "Idempotent." },
    { id: "t4", name: "Invalid questions stop the build", kind: "local", dataset: "invalid", run: "buildForm", expect: [{ type: "throws", message: BAD_ERR }, { type: "formCount", count: 0 }], explain: "Nothing half-built." },
    { id: "t5", name: "The preview lists every problem", kind: "local", dataset: "invalid", run: "previewForm", expect: [{ type: "sheetValues", sheet: "Form Preview", range: "F1:F8", values: CHECKS_BAD }], explain: "Collected, not thrown." },
    { id: "t6", name: "Larger data: spaces, capitals, lines, a date and 0–10", kind: "local", dataset: "larger", run: "buildForm", expect: [{ type: "form", title: "Customer Feedback Survey", itemCount: 7 }, { type: "js", expr: FORM + " && state.forms.list[0].items[2].choices.length === 4 && state.forms.list[0].items[5].lower === 0 && state.forms.list[0].items[3].type === \"DATE\"", label: "Choices, scale and date are right" }], explain: "Messy input still works." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupFormBuilder", "setupFormBuilder", "onOpen"], expect: [{ type: "menu", name: "Form Builder", items: MENU }, { type: "rowCount", sheet: "Questions", rows: 4 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Google Forms: build a practice survey", kind: "manual", manual: "Install the script, run setupFormBuilder, run previewForm, then buildForm. Open the Edit URL from Form Settings and compare each question with the table. Run buildForm again and check that no second form appears in Drive. Delete the practice form when you are done.", explain: "Checked in real Google Forms." },
  ],
  extension: {
    title: "Quiz mode",
    brief: "Add a Correct Answer and Points column. When Form Settings says Quiz: Yes, the form is built as a quiz and multiple-choice questions get their correct answer and points.",
    requirements: ["Form.setIsQuiz(true) when Quiz is Yes.", "Choices created with createChoice(value, isCorrect).", "Points with setPoints().", "The correct answer must be one of the choices; otherwise the preview reports it."],
    acceptance: ["The quiz form has points on every question with a correct answer.", "A wrong correct answer stops the build.", "All existing tests pass."],
    hints: ["Use item.createChoice(value, value === correct).", "Check correct answers in checkAll().", "Points must be a whole number."],
  },
  reflection: ["Which forms does your team rebuild by hand?", "Who should review the question table before a form is built?", "When would you want a new form instead of editing the old one?", "What makes a question hard to answer?", "Which questions should be required, and why?"],
  reliability: {
    runTwice: "Form ID in Form Settings means a second run only logs the existing form; Form Log shows every form built.",
    missingData: "Missing sheets or columns, an empty title, unknown types, too few or repeated choices, invalid scales and repeated or empty questions are reported; the build stops before anything is created.",
    serviceFails: "If Forms fails part-way, the form may exist without Form ID in the sheet. Check Drive for the title and paste its ID into Form Settings before running again.",
    permissions: "The current spreadsheet and Google Forms (https://www.googleapis.com/auth/forms) to create the form.",
    resources: "Writes Form Preview, Form Log and three cells of Form Settings; creates one form. Never deletes or shares forms.",
    recovery: "To rebuild, delete the form in Google Drive yourself and clear Form ID, Edit URL and Published URL.",
  },
  install: workInstall({
    forms: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupFormBuilder() once: it creates Form Settings and Questions with a three-question practice survey. Replace them with your own questions when you are ready.",
    run: "previewForm, then buildForm (or use the Form Builder menu after reloading).",
    verify: "Form Preview says OK on every row; Form Settings has a Form ID and links; the form opens from the Edit URL.",
    troubleshoot: [
      { problem: "Fix N question(s) first …", fix: "Open Form Preview: each row says what is wrong. Fix the table and run again." },
      { problem: "Already built: form …", fix: "That is the protection against duplicates. Clear Form ID, Edit URL and Published URL to build a new form on purpose." },
    ],
    reset: "Delete the practice form in Google Drive and clear Form ID, Edit URL and Published URL in Form Settings.",
  }),
  recording: {
    hook: "In this lesson we'll build a Google Form from a spreadsheet with Apps Script: every question checked first, then built in seconds, exactly once.",
    objectives: ["Describe a form as a table", "Check every row", "Build with FormApp", "Build once"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Forms built by hand drift apart.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The question table", show: "Questions.", click: "Run tab → Questions", type: "", highlight: "", explain: "One row per question.", expected: "7 rows.", action: { tab: "run", sheet: "Questions" } },
      { title: "Types from words", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "A lookup object.", expected: "normalizeType highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Check every row", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Problems are collected.", expected: "checkAll highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Check the questions → Run", type: "", highlight: "h1", explain: "OK on every row.", expected: "Form Preview.", action: { tab: "run", run: "previewForm", sheet: "Form Preview" } },
      { title: "Build", show: "Run tab.", click: "Function menu → Build the form → Run", type: "", highlight: "h5", explain: "Seven items, ID written back.", expected: "The Forms tab.", action: { tab: "run", run: "buildForm", sheet: "@forms" } },
      { title: "A 0–10 scale", show: "Experiment 3.", click: "Experiments → A 0–10 scale", type: "", highlight: "h3", explain: "The table is the form.", expected: "New bounds.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Two identical forms", type: "", highlight: "h5", explain: "Read the same cell you write.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the form builder", type: "", highlight: "", explain: "Quiz scoring.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a form factory. Next, we'll process the responses that come back: validate them and turn them into structured results.",
    optional: "Show the larger dataset: choices on separate lines and a 0–10 scale.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupFormBuilder and complete the authorization.", "Run previewForm and read Form Preview.", "Run buildForm and open the Edit URL.", "Run buildForm again: no second form.", "Delete the practice form."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Google Form from a Spreadsheet",
    alt: "Create Google Forms Automatically from Google Sheets with Apps Script",
    thumbnail: "A spreadsheet of questions with an arrow to a finished Google Form, text \"Table in, form out\".",
    chapters: ["Forms by hand", "The question table", "Types from words", "Check every row", "Scales and limits", "Build with FormApp", "Build once", "Debug the duplicate form", "Extend with AI"],
  },
  officialReferences: [
    { label: "FormApp.create()", url: "https://developers.google.com/apps-script/reference/forms/form-app#create(String)" },
    { label: "Form class", url: "https://developers.google.com/apps-script/reference/forms/form" },
    { label: "ScaleItem.setBounds()", url: "https://developers.google.com/apps-script/reference/forms/scale-item#setBounds(Integer,Integer)" },
  ],
  glossary: [
    ["Form item", "One question or section in a Google Form."],
    ["Item type", "The kind of question: short answer, multiple choice, checkboxes and so on."],
    ["Choice", "One option of a multiple-choice, checkbox or dropdown question."],
    ["Linear scale", "A question answered with a number between two bounds."],
    ["Section header", "A title that groups the questions after it."],
    ["Form ID", "The unique identifier of a form, also part of its URL."],
  ],
};
