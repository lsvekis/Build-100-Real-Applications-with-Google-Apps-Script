import fs from "node:fs";
import { prompts, stubFunctions, boundInstall } from "../kit/common.mjs";

const DIR = "../../collections/10-professional-capstones/project-098-automation-workflow-builder/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s98.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { ruleProblem_: S.ruleProblem_, runItem_: S.runItem_ });
const STAGE3 = stubFunctions(SRC, { runItem_: S.runItem_ });

const I_HEAD = ["ID", "Workflow", "Name", "Email", "Amount", "Route", "Status", "Done steps", "Log"];
const it = (id, wf, name, email, amount, route, status, done) => [id, wf, name, email, amount, route || "", status || "", done || 0, ""];
const ITEMS = [I_HEAD,
  it("I-1", "purchase", "Desk lamp", "ana.silva@riverside.example", 45),
  it("I-2", "purchase", "Laptop", "ben.okafor@riverside.example", 1800),
  it("I-3", "onboarding", "Maya Chen", "maya.chen@riverside.example", ""),
  it("I-4", "purchase", "Headset", "not-an-email", 60),
  it("I-5", "purchase", "Notebooks", "luis.ortega@riverside.example", 20, "Team budget", "Done", 6),
  it("I-6", "purchase", "Office chair", "keiko.sato@riverside.example", 240, "Team budget", "", 5)];
const W_HEAD = ["Workflow", "Step", "Action", "Field", "Value"];
const WORKFLOWS = [W_HEAD,
  ["purchase", 1, "require", "Name", ""], ["purchase", 2, "check", "Email", "email"], ["purchase", 3, "check", "Amount", "number>0"],
  ["purchase", 4, "check", "Amount", "max:1000"], ["purchase", 5, "set", "Route", "Team budget"], ["purchase", 6, "copyTo", "", "Orders"],
  ["onboarding", 1, "require", "Email", ""], ["onboarding", 2, "stamp", "Route", ""], ["onboarding", 3, "set", "Log", "IT setup for {{Name}}"],
  ["expenses", 1, "check", "Amount", "below:500"], ["expenses", 3, "sendEmail", "Email", "Approved"]];
const A_HEAD = ["Action", "Approved", "Note"];
const ACTIONS_S = [A_HEAD, ["require", "Yes", "Checks a field is filled in"], ["check", "Yes", "Checks a field against a rule"], ["set", "Yes", "Writes a value into a field"], ["copyTo", "Yes", "Copies the item to another sheet once"], ["stamp", "No", "Writes the time into a field; waiting for review"]];
const ORDERS = [["ID", "Name", "Amount", "Route"], ["I-6", "Office chair", 240, "Team budget"]];
const SHEETS = { Items: ITEMS, Workflows: WORKFLOWS, Actions: ACTIONS_S, Orders: ORDERS };
const PROPS = { WF_purchase: "F665cab8" };
const ds = (label, sheets, props) => ({ label, sheets: Object.assign({}, SHEETS, sheets || {}), props: { script: props || PROPS } });
const ITEMS_L = ITEMS.concat([it("I-7", "purchase", "Monitor arm", "dev.patel@riverside.example", 999), it("I-8", "purchase", "Webcam", "sam.lee@riverside.example", "n/a"), it("I-9", "", "Desk plant", "priya.nair@riverside.example", 15), it("I-10", "onboarding", "Omar Haddad", "omar.haddad@riverside.example", "")]);

const RUNS = (names, extra) => Object.assign({ runs: names }, extra || {});
const RLOG = "Items: 2 done, 2 stopped, 1 waiting for validation, 1 already finished or stopped.";
const R2LOG = "Items: 0 done, 0 stopped, 1 waiting for validation, 5 already finished or stopped.";
const VLOG = "Workflows: 1 valid, 2 with problems (4 problem(s)). See the Validation sheet.";
const MENU = ["Validate workflows→validateWorkflows", "Run workflows→runWorkflows", "Install the hourly trigger→installHourlyTrigger"];
const STOP2 = "Stopped: step 4: Amount 1800 is above 1000";
const STOP4 = "Stopped: step 2: Email is not an email address";
const WAIT_P = "Waiting: validate the workflow purchase";
const WAIT_O = "Waiting: validate the workflow onboarding";
const WORKFLOWS_BAD = WORKFLOWS.map(r => r[0] === "purchase" && r[1] === 4 ? ["purchase", 4, "check", "Amout", "max:1000"] : r);
const UPPER = `  upper: { needs: ["field"], run: (item, s) => { item.set(s.field, String(item.get(s.field)).toUpperCase()); return ""; } },
  stamp: {`;
const TRACE = JSON.stringify([
  ["Workflows", "purchase: 6 steps; onboarding and expenses too", "definitions as rows"],
  ["validateWorkflows", "registry, approvals, fields, rules, numbering", "purchase valid; 4 problems elsewhere"],
  ["Script Properties", "WF_purchase fingerprint", "only this version may run"],
  ["runWorkflows", "I-1 from step 1", "Done, copied to Orders"],
  ["check max:1000", "I-2 Amount 1800", "Stopped at step 4"],
  ["Resume", "I-6 Done steps 5", "copy skipped (already there), Done"],
  ["onboarding", "no fingerprint (stamp not approved)", "Waiting: validate"],
]);

export default {
  number: 98,
  difficulty: "Advanced",
  learningMinutes: 100,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "A workflow builder where processes are rows in a sheet. Each workflow is a list of numbered steps that use actions from a small registry of reviewed code: require, check (with rules such as email, number>0, max:N or oneOf), set, copyTo and stamp. Owners approve actions in an Actions sheet. Validation checks every definition and records a fingerprint of each valid workflow in Script Properties; the runner only runs workflows whose definition still matches, resumes each item from its next step, records every finished step, and works under a lock with an hourly trigger.",
  problem: "Every new process becomes a new script, and every small change needs a developer. Letting people write arbitrary steps in a sheet is risky: a typo can stop everything, and an unreviewed action could do anything.",
  audience: "Operations teams and Apps Script developers who support many similar processes.",
  value: "New processes from rows, not code; only reviewed, approved actions; definitions checked before they run; and runs that can stop and resume safely.",
  preview: "With the sample data the purchase workflow was validated yesterday. Run workflows finishes I-1 (route set, copied to Orders), stops I-2 at step 4 because 1,800 is above 1,000, stops I-4 at step 2 because the email is not valid, and finishes I-6 from step 6 without copying it twice. I-3 waits because the onboarding workflow uses stamp, which is not approved. Validate workflows lists four problems: an unknown rule, a gap in the step numbers, an unknown action and the unapproved stamp.",
  prerequisites: ["Project 90 (configuration-first processes).", "Project 89 (idempotent steps and LockService)."],
  services: ["SpreadsheetApp", "PropertiesService", "LockService", "ScriptApp"],
  learningObjectives: [
    "Describe processes as data: workflows, steps, actions and rules in sheets.",
    "Limit what a workflow can do to a registry of reviewed actions, approved by owners.",
    "Validate definitions before anything runs and show every problem.",
    "Use a fingerprint in Script Properties so only the validated version runs.",
    "Record each finished step so a stopped run resumes without repeating work.",
    "Run on a schedule under a lock.",
  ],
  concepts: {
    js: [
      { name: "A registry object", text: "ACTIONS maps names to { needs, run }." },
      { name: "Functions as values", text: "Each action's run is called with the item and the step." },
      { name: "Regular expressions", text: "parseRule_ reads max:N and oneOf:a|b." },
      { name: "A simple hash", text: "fingerprint_ turns the steps into a short code." },
      { name: "Closures", text: "itemOf_ returns get, set and copyTo bound to one row." },
    ],
    services: [
      { name: "PropertiesService", text: "Stores the fingerprint of each validated workflow." },
      { name: "LockService", text: "One run at a time." },
      { name: "ScriptApp.newTrigger().everyHours(1)", text: "The hourly run." },
    ],
    classes: [
      { name: "Workflows row", text: "Workflow | Step | Action | Field | Value." },
      { name: "Actions row", text: "Action | Approved | Note." },
      { name: "Items row", text: "ID | Workflow | Name | Email | Amount | Route | Status | Done steps | Log." },
    ],
    methods: [
      { name: "Properties.setProperty(key, value)", returns: "Properties", params: "String, String", text: "Records a validated fingerprint.", context: "Properties", doc: "https://developers.google.com/apps-script/reference/properties/properties#setProperty(String,String)" },
      { name: "Properties.deleteProperty(key)", returns: "Properties", params: "String", text: "Forgets a workflow that is no longer valid.", context: "Properties", doc: "https://developers.google.com/apps-script/reference/properties/properties#deleteProperty(String)" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "Stops two runs at once.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Sheet.clearContents()", returns: "Sheet", params: "", text: "Replaces the Validation sheet.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
      { name: "ClockTriggerBuilder.everyHours(n)", returns: "ClockTriggerBuilder", params: "Integer", text: "The hourly run.", context: "Script", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyHours(Integer)" },
    ],
    mistakes: [
      "Letting a sheet name any function to call (for example with this[name]).",
      "Running a definition that changed after it was checked.",
      "Stopping at the first problem instead of listing all of them.",
      "Restarting an item from step 1 after a stop, repeating side effects.",
      "Copying an item to another sheet again on every resume.",
    ],
    limitations: [
      "Actions only change the item's own row and copy it to another sheet; anything else needs a new reviewed action.",
      "Rules are number>0, email, max:N and oneOf; add more in code with tests.",
      "A stopped item needs a person: fix the data and clear Status to run it again.",
      "In the lesson the hourly trigger is recorded but never runs.",
    ],
  },
  requirements: [
    "Workflows, approvals and items are sheets; actions exist only in the ACTIONS registry.",
    "validateWorkflows(): numbering 1..n, known and approved actions, required parameters, existing Items columns, valid rules and existing copyTo sheets; every problem in the Validation sheet; a fingerprint per valid workflow in Script Properties.",
    "runWorkflows(): under a lock, items not Done or Stopped; a workflow whose definition or approvals changed since validation makes the item wait.",
    "Steps run from Done steps + 1; Done steps is written after each passed step; a failing check stops the item with the step and reason; the last step gives Done.",
    "copyTo adds an item once (by ID). installHourlyTrigger keeps one trigger. Nothing is sent or deleted.",
  ],
  entry: "runWorkflows",
  functions: [
    { name: "validateWorkflows", label: "Validate workflows", file: "Code.gs" },
    { name: "runWorkflows", label: "Run workflows", file: "Code.gs" },
    { name: "installHourlyTrigger", label: "Install the hourly trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Workflows menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupWorkflows", label: "Create the four sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Registry, validation, fingerprints and the runner" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no sheets)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Items, Workflows, Actions and Orders" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Workflows",
  outputSheet: "Items",
  datasets: {
    sample: ds("Sample (three workflows, six items; purchase validated yesterday)"),
    larger: ds("Larger (ten items, including one without a workflow and one with n/a as the amount)", { Items: ITEMS_L }),
    invalid: ds("Invalid (purchase step 4 checks a column called Amout)", { Workflows: WORKFLOWS_BAD }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Execution log of runWorkflows", dataset: "sample", run: "runWorkflows", text: RLOG, expect: [{ type: "log", equals: RLOG }] },
    { label: "Execution log of validateWorkflows", dataset: "sample", run: "validateWorkflows", text: VLOG, expect: [{ type: "log", equals: VLOG }] },
  ],
  config: {
    sheets: ["Workflows (Workflow | Step | Action | Field | Value)", "Actions (Action | Approved | Note)", "Items (ID | Workflow | Name | Email | Amount | Route | Status | Done steps | Log)", "Orders (ID | Name | Amount | Route), a copyTo target", "Validation (written by validateWorkflows)"],
    values: [{ key: "Actions in the registry", value: "require, check, set, copyTo, stamp", note: "ACTIONS in Code.gs" }, { key: "Rules", value: "number>0, email, max:N, oneOf:a|b", note: "parseRule_" }, { key: "Trigger", value: "every hour", note: "installHourlyTrigger" }],
    scriptProperties: [{ key: "WF_<workflow>", value: "fingerprint", note: "Written by validateWorkflows; do not edit by hand" }],
    folderIds: [],
    api: "None.",
  },
  architecture: {
    stages: [
      { id: "define", label: "Definitions", kind: "data", highlight: "h1", input: "Workflows, Actions", output: "Steps and approvals", methods: ["Range.getValues()"], text: "Processes as rows.", errors: "" },
      { id: "registry", label: "Approved actions", kind: "process", highlight: "h1", input: "ACTIONS registry", output: "What a step may do", methods: ["Object lookup"], text: "Reviewed code only.", errors: "unknown action" },
      { id: "validate", label: "Validate", kind: "process", highlight: "h2", input: "Definitions", output: "Problems or a fingerprint", methods: ["PropertiesService"], text: "All problems listed.", errors: "is not approved" },
      { id: "guard", label: "Only the validated version", kind: "process", highlight: "h3", input: "Current definition", output: "Run or wait", methods: ["Properties.getProperty()"], text: "Changed since? Wait.", errors: "Waiting: validate" },
      { id: "run", label: "Run and resume", kind: "output", highlight: "h4", input: "Item, steps", output: "Done or Stopped", methods: ["LockService.getScriptLock()", "Range.setValue()"], text: "Done steps after each step.", errors: "Stopped: step" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The registry of approved actions", file: "Code.gs", start: "const ACTIONS = {", end: "  stamp: { needs: [\"field\"], run: (item, s) => { if (!item.get(s.field)) item.set(s.field, new Date()); return \"\"; } },",
      explain: "Each action declares the parameters it needs and a run function that returns \"\" when the step passes or a reason to stop. Actions only touch the item through get, set and copyTo.",
      why: "A sheet can combine actions but never invent one. New abilities come through code review, and owners still approve each action before it is used.",
      input: "A step: check Amount max:1000", output: "\"\" or Amount 1800 is above 1000",
      methods: ["Object lookup"], concepts: ["allow-list", "separation of duties"],
      risks: "Calling a function by a name from a sheet would let anyone with edit access run any code.",
      modify: "Add an upper action (Exercise 3)." },
    { id: "h2", title: "Validate every definition", file: "Code.gs", start: "function workflowProblems_(steps, approved, fields, ss) {", end: "    if (s.action === \"copyTo\" && s.value && !ss.getSheetByName(s.value)) out.push({ step: s.step, text: \"there is no sheet \" + s.value });",
      explain: "Every step is checked: numbering, a known action, its approval, its parameters, the column it uses, its rule and its target sheet. All problems are collected, not only the first.",
      why: "Owners fix everything in one pass, and nothing broken reaches the runner.",
      input: "expenses: below:500, step 3, sendEmail", output: "unknown rule, a gap, unknown action",
      methods: ["Array.forEach()", "try … catch"], concepts: ["validation before execution", "useful errors"],
      risks: "Checking only at run time stops real items halfway.",
      modify: "Fix a typo in a column name (Investigation 1)." },
    { id: "h3", title: "Only the validated version runs", file: "Code.gs", start: "      const name = String(row[col(\"Workflow\")]).trim();", end: "        writeCell_(sh, i + 1, col(\"Status\"), \"Waiting: validate the workflow \" + (name || \"(none)\"));",
      explain: "The runner computes the workflow's fingerprint now and compares it with the one stored at validation. Any change to the steps or to the approval of an action they use makes the item wait.",
      why: "An edit to a definition is never live until someone validates it again.",
      input: "max:1000 changed to max:2000 after validation", output: WAIT_P,
      methods: ["Properties.getProperty()"], concepts: ["change control", "fingerprint"],
      risks: "Skipping the comparison runs definitions nobody checked, including unapproved actions (Investigation 2).",
      modify: "Change a limit after validation (Experiment 1)." },
    { id: "h4", title: "Run, record, resume", file: "Code.gs", start: "function runItem_(ss, sh, r, head, row, steps) {", end: "  writeCell_(sh, r, col(\"Status\"), \"Done\");",
      explain: "Steps start after Done steps. A reason stops the item with its step number. After each passed step Done steps is written, so a run that stops halfway continues where it left off.",
      why: "Long processes can stop and resume without repeating work.",
      input: "I-6 with Done steps 5", output: "step 6 only, then Done",
      methods: ["Range.setValue()"], concepts: ["checkpointing", "resumable work"],
      risks: "Starting at step 1 would repeat every step.",
      modify: "Make I-3 a purchase (Experiment 5)." },
    { id: "h5", title: "Copy once", file: "Code.gs", start: "    copyTo: (name) => {", end: "      target.appendRow(data[0].map(h => head.indexOf(String(h)) >= 0 ? row[head.indexOf(String(h))] : \"\"));",
      explain: "The target sheet's header decides which fields are copied. If the item's ID is already in the target, nothing is added.",
      why: "A step that ran but was not recorded (because the run stopped) can run again safely.",
      input: "I-6, already in Orders", output: "no new row",
      methods: ["Sheet.appendRow()", "Array.some()"], concepts: ["idempotency"],
      risks: "Without the ID check, a resumed item is copied twice (Investigation 3).",
      modify: "Unapprove copyTo (Experiment 2)." },
  ],
  buildSteps: [
    { title: "Look at the definitions", action: "Open Workflows, Actions and Items.", control: "Data tab", data: "Three workflows, five actions, six items.", expected: "Which action is not approved?", explain: "stamp.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Actions", a1: "B6", value: "No" }] } },
    { title: "Validate the workflows", action: "Write workflowProblems_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Four problems; purchase is valid.", explain: "Registry, approvals, fields, rules, numbering.", checkpoint: { label: "Problems are listed", cases: [{ dataset: "sample", run: "validateWorkflows", expect: [{ type: "log", equals: VLOG }, { type: "cell", sheet: "Validation", a1: "C5", value: "stamp is not approved in the Actions sheet" }] }] } },
    { title: "Check values against rules", action: "Write ruleProblem_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "The rule functions give the documented reasons.", explain: "number>0, email, max, oneOf.", checkpoint: { label: "Rules give reasons", cases: [{ dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }] }] } },
    { title: "Run and resume", action: "Write runItem_(). Click Check Step, then run it twice.", control: "Check Step", code: "@solution", expected: "I-1 and I-6 done, I-2 and I-4 stopped.", explain: "Record each step.", checkpoint: { label: "Items run once and resume", cases: [RUNS(["runWorkflows", "runWorkflows"], { dataset: "sample", expect: [{ type: "log", equals: R2LOG }, { type: "cell", sheet: "Items", a1: "G3", value: STOP2 }, { type: "rowCount", sheet: "Orders", rows: 3 }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Change a limit after validation", start: "sample", predict: { question: "Someone changes max:1000 to max:2000 but does not validate. What happens to I-2?", choices: ["It waits for validation", "It is done", "It stops at step 4"], answer: "It waits for validation" }, change: "Set Workflows E5 to max:2000.", ops: [{ op: "setCell", sheet: "Workflows", a1: "E5", value: "max:2000" }], run: "runWorkflows", expected: "Every purchase item waits until the workflow is validated again.", expect: [{ type: "cell", sheet: "Items", a1: "G3", value: WAIT_P }, { type: "cell", sheet: "Items", a1: "G2", value: WAIT_P }], explain: "The fingerprint no longer matches, so nothing runs on an unchecked definition." },
    { id: "e2", title: "Unapprove copyTo", start: "sample", predict: { question: "An owner sets copyTo to No. What happens to I-1?", choices: ["It waits for validation", "It is done without the copy", "It stops at step 6"], answer: "It waits for validation" }, change: "Set Actions B5 to No.", ops: [{ op: "setCell", sheet: "Actions", a1: "B5", value: "No" }], run: "runWorkflows", expected: "The purchase workflow's fingerprint includes the approval, so it waits.", expect: [{ type: "cell", sheet: "Items", a1: "G2", value: WAIT_P }, { type: "rowCount", sheet: "Orders", rows: 2 }], explain: "Withdrawing an approval stops the workflows that use it at once." },
    { id: "e3", title: "A cheaper laptop", start: "sample", predict: { question: "I-2's amount becomes 900. What is its status?", choices: ["Done", "Stopped at step 4", "Waiting"], answer: "Done" }, change: "Set Items E3 to 900.", ops: [{ op: "setCell", sheet: "Items", a1: "E3", value: 900 }], run: "runWorkflows", expected: "I-2 passes every check and is copied to Orders.", expect: [{ type: "cell", sheet: "Items", a1: "G3", value: "Done" }, { type: "rowCount", sheet: "Orders", rows: 4 }], explain: "Data changes do not need validation; definition changes do." },
    { id: "e4", title: "Fix the email", start: "sample", predict: { question: "I-4's email becomes dev.patel@riverside.example. What is its status?", choices: ["Done", "Stopped at step 2", "Waiting"], answer: "Done" }, change: "Set Items D5 to dev.patel@riverside.example.", ops: [{ op: "setCell", sheet: "Items", a1: "D5", value: "dev.patel@riverside.example" }], run: "runWorkflows", expected: "All six steps pass.", expect: [{ type: "cell", sheet: "Items", a1: "G5", value: "Done" }, { type: "cell", sheet: "Items", a1: "H5", value: 6 }], explain: "Rules read the data at run time." },
    { id: "e5", title: "I-3 as a purchase", start: "sample", predict: { question: "I-3's workflow becomes purchase. It has no amount. Where does it stop?", choices: ["Step 3: Amount must be a number above 0", "Step 1", "It waits"], answer: "Step 3: Amount must be a number above 0" }, change: "Set Items B4 to purchase.", ops: [{ op: "setCell", sheet: "Items", a1: "B4", value: "purchase" }], run: "runWorkflows", expected: "Steps 1 and 2 pass; step 3 stops it.", expect: [{ type: "cell", sheet: "Items", a1: "G4", value: "Stopped: step 3: Amount must be a number above 0" }, { type: "cell", sheet: "Items", a1: "H4", value: 2 }], explain: "Done steps shows how far it got." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run", objective: "Explain each status.", instructions: "Run validateWorkflows and runWorkflows, read Items, Validation and Orders, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the Status column.", "Read the Actions sheet.", "Count the Orders rows below the header."], verify: { answers: [{ q: "Which item stops at step 4?", accept: ["I-2", "i-2"] }, { q: "Which action is not approved?", accept: ["stamp"] }, { q: "How many orders are there after the run (without the header)?", accept: ["2", "two"] }] }, solution: { text: "I-2; stamp; 2 (I-6 was already there, I-1 is new)." }, explanation: "Every status names its reason." },
    { id: "x2", kind: "modify", title: "Clearer limit messages", objective: "Change a reason.", instructions: "Make the max rule say: Amount 1800 is over the limit of 1000", starter: { dataset: "sample", code: "solution" }, expected: "I-2: Stopped: step 4: Amount 1800 is over the limit of 1000", hints: ["Find is above.", "It is in ruleProblem_.", "Keep field and value."], verify: { cases: [{ dataset: "sample", run: "runWorkflows", expect: [{ type: "cell", sheet: "Items", a1: "G3", value: "Stopped: step 4: Amount 1800 is over the limit of 1000" }] }] }, solution: { patches: [{ file: "Code.gs", find: "field + \" \" + value + \" is above \" + p.n;", replace: "field + \" \" + value + \" is over the limit of \" + p.n;" }, { file: "Tests.gs", find: "\"Amount 1800 is above 1000\"", replace: "\"Amount 1800 is over the limit of 1000\"" }] }, explanation: "Update the test with the message." },
    { id: "x3", kind: "build", title: "An upper action", objective: "Add a reviewed action.", instructions: "Add upper to ACTIONS: it upper-cases a field. Verify approves it, adds purchase step 7 (upper Name), validates and runs.", starter: { dataset: "sample", code: "solution" }, expected: "I-1's Name becomes DESK LAMP.", hints: ["needs: [\"field\"].", "item.set(field, …toUpperCase()).", "Return \"\"."], verify: { cases: [RUNS(["validateWorkflows", "runWorkflows"], { dataset: "sample", ops: [{ op: "appendRow", sheet: "Actions", row: ["upper", "Yes", "Upper-cases a field"] }, { op: "appendRow", sheet: "Workflows", row: ["purchase", 7, "upper", "Name", ""] }], expect: [{ type: "cell", sheet: "Items", a1: "C2", value: "DESK LAMP" }] })] }, solution: { patches: [{ file: "Code.gs", find: "  stamp: {", replace: UPPER }] }, explanation: "Code adds the ability; the sheet approves and uses it." },
    { id: "x4", kind: "test", title: "Test oneOf with spaces", objective: "Protect rule parsing.", instructions: "Add a test: ruleProblem_(\"B\", \"oneOf:A | B\", \"Size\") is \"\". Verify runs your tests on the real code and on a version that does not trim options.", starter: { dataset: "sample", code: "solution" }, expected: "11 passed, 0 failed; the broken version fails.", hints: ["Copy a ruleProblem_ test.", "Spaces around |.", "Expect \"\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 11 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "options: m[1].split(\"|\").map(s => s.trim()) };", replace: "options: m[1].split(\"|\") };" }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch untrimmed options" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"placeholders are filled\"", replace: "    test_(\"oneOf options are trimmed\", () => {\n      assertEqual_(ruleProblem_(\"B\", \"oneOf:A | B\", \"Size\"), \"\");\n    }),\n    test_(\"placeholders are filled\"" }] }, explanation: "People type spaces; rules should forgive them." },
    { id: "x5", kind: "extend", title: "A min rule", objective: "Add a rule.", instructions: "Support min:N (a number not below N). Verify changes purchase step 3 to min:50, validates and runs.", starter: { dataset: "sample", code: "solution" }, expected: "I-1: Stopped: step 3: Amount 45 is below 50", hints: ["Parse /^min:(\\d+(?:\\.\\d+)?)$/.", "Return { kind: \"min\", n }.", "Check value >= n."], verify: { cases: [RUNS(["validateWorkflows", "runWorkflows"], { dataset: "sample", ops: [{ op: "setCell", sheet: "Workflows", a1: "E4", value: "min:50" }], expect: [{ type: "cell", sheet: "Items", a1: "G2", value: "Stopped: step 3: Amount 45 is below 50" }] })] }, solution: { patches: [{ file: "Code.gs", find: "  m = /^oneOf:(.+)$/.exec(r);", replace: "  m = /^min:(\\d+(?:\\.\\d+)?)$/.exec(r);\n  if (m) return { kind: \"min\", n: Number(m[1]) };\n  m = /^oneOf:(.+)$/.exec(r);" }, { file: "Code.gs", find: "  if (p.kind === \"max\")", replace: "  if (p.kind === \"min\") return typeof value === \"number\" && value >= p.n ? \"\" : field + \" \" + value + \" is below \" + p.n;\n  if (p.kind === \"max\")" }] }, explanation: "A new rule is a parser branch and a check, with a test." },
  ],
  investigations: [
    { id: "d1", title: "Purchases are waiting", scenario: "After someone edited the purchase workflow and validated it, every purchase item says Waiting: validate the workflow purchase.", start: "invalid", run: "validateWorkflows", expected: "purchase valid", actual: "there is no column Amout in Items", symptoms: ["Validation lists purchase step 4", "The workflow looks right at a glance", "Running again changes nothing"], objective: "Find why purchase is not valid.", hints: ["Read the Validation sheet.", "Compare step 4's Field with the Items header.", "Validate again after fixing it."], cause: { question: "What is the cause?", options: ["Step 4 checks a column called Amout, which does not exist, so the workflow is not valid and has no fingerprint", "The lock is stuck", "copyTo is not approved", "The trigger is missing"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Workflows", a1: "D5", value: "Amount" }] }, verify: { cases: [RUNS(["validateWorkflows", "runWorkflows"], { useCurrentState: true, expect: [{ type: "cell", sheet: "Items", a1: "G2", value: "Done" }] })] }, explanation: "Fix the definition and validate again. Waiting items run at the next run.", prevention: "Read the Validation sheet after every edit to Workflows." },
    { id: "d2", title: "An unapproved action ran", scenario: "Maya's onboarding item got a time in Route, but stamp has never been approved.", start: "sample", patches: [{ file: "Code.gs", find: "      if (!steps || props.getProperty(WF.propPrefix + name) !== fingerprint_(steps, approved)) {", replace: "      if (!steps) {" }], run: "runWorkflows", expected: "I-3: " + WAIT_O, actual: "I-3: Done, with a time in Route", symptoms: ["Validation says stamp is not approved", "Script Properties has no WF_onboarding", "I-3's Route has a date"], objective: "Find why a workflow ran without validation.", hints: ["What decides whether an item may run?", "Which property should match?", "Was it compared?"], cause: { question: "What is the cause?", options: ["The runner no longer compares the stored fingerprint, so unvalidated workflows run", "stamp was approved", "The Validation sheet is wrong", "Maya was entered twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runWorkflows", expect: [{ type: "cell", sheet: "Items", a1: "G4", value: WAIT_O }] }] }, explanation: "Validation only protects you if the runner enforces it. Clear the wrong Route value by hand.", prevention: "Test that an unvalidated workflow waits." },
    { id: "d3", title: "The chair was ordered twice", scenario: "Yesterday's run stopped after copying I-6 to Orders but before recording step 6. After today's run, Orders has the office chair twice.", start: "sample", patches: [{ file: "Code.gs", find: "      if (data.slice(1).some(x => x[0] === id)) return;\n", replace: "" }], run: "runWorkflows", expected: "One I-6 row in Orders", actual: "Two I-6 rows in Orders", symptoms: ["I-6 had Done steps 5", "I-6 was already in Orders", "I-1 was copied once"], objective: "Find why a resumed step repeats its effect.", hints: ["Which step was not recorded?", "What does copyTo check before appending?", "Is the check still there?"], cause: { question: "What is the cause?", options: ["copyTo no longer checks whether the ID is already in the target sheet", "Done steps was wrong", "The workflow changed", "The lock was not released"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runWorkflows", expect: [{ type: "rowCount", sheet: "Orders", rows: 3 }] }] }, explanation: "Recording steps makes resuming possible; making each step safe to repeat makes it correct. Delete the extra row by hand.", prevention: "Give every action with a side effect a check for its earlier result." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why can a sheet not add a new kind of action?", options: ["Actions exist only in the ACTIONS registry in reviewed code; the sheet can only approve and use them", "Sheets cannot hold text", "Apps Script forbids it", "The trigger blocks it"], answer: 0, explain: "Allow-list.", misconception: "Configuration must not become code.", codeRef: "h1", concept: "Registry" },
    { id: "q2", category: "concept", type: "mc", q: "Why does I-2 wait after max:1000 is changed to max:2000 without validation?", options: ["The definition's fingerprint no longer matches the validated one", "2000 is too high", "The lock is busy", "I-2 is stopped"], answer: 0, explain: "Change control.", misconception: "Edits are not live until validated.", codeRef: "h3", concept: "Fingerprint" },
    { id: "q3", category: "method", type: "mc", q: "Where is each validated workflow's fingerprint stored?", options: ["Script Properties (WF_<workflow>)", "A hidden sheet", "The cache", "The Workflows sheet"], answer: 0, explain: "setProperty and deleteProperty.", misconception: "Properties suit small settings.", codeRef: "h3", concept: "PropertiesService" },
    { id: "q4", category: "method", type: "mc", q: "Which rule text checks that a value is at most 1000?", options: ["max:1000", "below:1000", "<=1000", "limit 1000"], answer: 0, explain: "parseRule_ knows number>0, email, max:N and oneOf.", misconception: "Unknown rules fail validation.", codeRef: "h2", concept: "Rules" },
    { id: "q5", category: "prediction", type: "predict", q: "How many problems does validation list on the sample?", answer: "4", accept: ["4", "four"], explain: "below:500, a gap, sendEmail and stamp.", misconception: "All problems are listed.", codeRef: "h2", concept: "Validation" },
    { id: "q6", category: "prediction", type: "predict", q: "I-6 has Done steps 5. Which step number runs first for it?", answer: "6", accept: ["6", "six"], explain: "Resume after the last recorded step.", misconception: "Not from step 1.", codeRef: "h4", concept: "Resume" },
    { id: "q7", category: "debugging", type: "mc", q: "A resumed item was copied to Orders twice. What do you check first?", options: ["Whether copyTo checks for the ID in the target", "The fingerprint", "The rule syntax", "The trigger"], answer: 0, explain: "Steps must be safe to repeat.", misconception: "Recording steps alone is not enough.", codeRef: "h5", concept: "Idempotency" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are approvals in a sheet but actions in code?", options: ["Developers review what an action can do; owners decide which ones their workflows may use", "Sheets are faster", "Code cannot read approvals", "To avoid triggers"], answer: 0, explain: "Separation of duties.", misconception: "Both checks matter.", codeRef: "h1", concept: "Governance" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the property key for the purchase workflow's fingerprint: WF____", answer: "purchase", accept: ["purchase", "_purchase", "WF_purchase"], explain: "WF.propPrefix + name.", misconception: "One key per workflow.", codeRef: "h3", concept: "Properties" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a workflow from your work as rows: its steps, the actions and rules they use, and who approves those actions.", answer: "For example a new supplier: require Company and Tax ID, check Email email, check Country oneOf:CA|US, set Route Finance review, copyTo Suppliers; actions approved by the finance systems owner.", rubric: ["Steps", "Actions and rules", "Approver"], explain: "Rows, registry, approval.", misconception: "Most processes are combinations of a few actions.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "configurable workflow builder", focus: "how the registry, approvals, validation, fingerprints and the resumable runner fit together",
    planVars: { PROCESSES: "our purchase and onboarding requests" },
    planTask: "I want a Google Apps Script workflow builder in a Google Sheet where {{PROCESSES}} are defined as numbered steps in a sheet, using only a registry of reviewed actions that owners approve, validated before they run, and resumed safely after a stop.",
    modifyVars: { FEATURES: "A min rule; an action that drafts a Gmail message; a dry run that shows what would happen to one item" },
    modifyTask: "Add these features: {{FEATURES}}. Keep actions in the registry only, sheet approvals, validation with all problems listed, fingerprints in Script Properties, Done steps after each step, copy-once, the lock and drafts only.",
    modifyTitle: "Grow the builder", modifyWhen: "When more teams describe their processes.",
    symptom: "A workflow ran an action nobody approved",
    constraints: "Workflows, Actions and Items sheets; ACTIONS registry only; validation of numbering, actions, approvals, parameters, columns, rules and sheets; fingerprint per workflow; resume from Done steps; copyTo once by ID; lock; hourly trigger; nothing sent or deleted",
  }),
  tests: [
    { id: "t1", name: "The run", kind: "local", dataset: "sample", run: "runWorkflows", expect: [{ type: "log", equals: RLOG }, { type: "cell", sheet: "Items", a1: "G2", value: "Done" }, { type: "cell", sheet: "Items", a1: "F2", value: "Team budget" }, { type: "rowCount", sheet: "Orders", rows: 3 }], explain: "I-1 finishes and is copied." },
    { id: "t2", name: "Stops name the step and reason", kind: "local", dataset: "sample", run: "runWorkflows", expect: [{ type: "cell", sheet: "Items", a1: "G3", value: STOP2 }, { type: "cell", sheet: "Items", a1: "H3", value: 3 }, { type: "cell", sheet: "Items", a1: "G5", value: STOP4 }], explain: "Done steps shows how far it got." },
    { id: "t3", name: "A resumed item is not copied twice", kind: "local", dataset: "sample", run: "runWorkflows", expect: [{ type: "cell", sheet: "Items", a1: "G7", value: "Done" }, { type: "cell", sheet: "Items", a1: "H7", value: 6 }, { type: "js", expr: "vals('Orders').filter(function (r) { return r[0] === 'I-6'; }).length === 1", label: "I-6 is in Orders once" }], explain: "Resume from step 6." },
    { id: "t4", name: "A second run changes nothing", kind: "local", ...RUNS(["runWorkflows", "runWorkflows"], { dataset: "sample" }), expect: [{ type: "log", equals: R2LOG }, { type: "rowCount", sheet: "Orders", rows: 3 }], explain: "Done and Stopped items are skipped." },
    { id: "t5", name: "Validation lists every problem", kind: "local", dataset: "sample", run: "validateWorkflows", expect: [{ type: "log", equals: VLOG }, { type: "rowCount", sheet: "Validation", rows: 5 }, { type: "cell", sheet: "Validation", a1: "C4", value: "unknown action sendEmail (the registry has require, check, set, copyTo, stamp)" }, { type: "prop", key: "WF_purchase", value: "F665cab8" }], explain: "Invalid workflows get no fingerprint." },
    { id: "t6", name: "An unvalidated change waits", kind: "local", dataset: "sample", run: "runWorkflows", ops: [{ op: "setCell", sheet: "Workflows", a1: "E5", value: "max:2000" }], expect: [{ type: "cell", sheet: "Items", a1: "G3", value: WAIT_P }, { type: "rowCount", sheet: "Orders", rows: 2 }], explain: "Nothing runs on an unchecked definition." },
    { id: "t7", name: "Larger items", kind: "local", dataset: "larger", run: "runWorkflows", expect: [{ type: "log", equals: "Items: 3 done, 3 stopped, 3 waiting for validation, 1 already finished or stopped." }, { type: "cell", sheet: "Items", a1: "G9", value: "Stopped: step 3: Amount must be a number above 0" }, { type: "cell", sheet: "Items", a1: "G10", value: "Waiting: validate the workflow (none)" }], explain: "n/a and a missing workflow are handled." },
    { id: "t8", name: "One hourly trigger", kind: "local", ...RUNS(["installHourlyTrigger", "installHourlyTrigger"], { dataset: "sample" }), expect: [{ type: "triggerCount", fn: "runWorkflows", count: 1 }], explain: "Old triggers are removed first." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }], explain: "Rules and validation tested without sheets." },
    { id: "t10", name: "Setup and menu work on a new spreadsheet", kind: "local", ...RUNS(["setupWorkflows", "onOpen"], { dataset: "empty" }), expect: [{ type: "menu", name: "Workflows", items: MENU }, { type: "cell", sheet: "Workflows", a1: "C2", value: "require" }, { type: "sheetExists", sheet: "Orders" }], explain: "Only require and check approved." },
    { id: "t11", name: "The real builder", kind: "manual", manual: "In a test spreadsheet run setupWorkflows, then Validate workflows and Run workflows. Approve set, add a step that sets Route, run again (it waits), validate and run. Change an amount above the limit on a new item and run. Install the hourly trigger and check Triggers shows one.", explain: "Checked in real Sheets." },
  ],
  extension: {
    title: "A dry run",
    brief: "Add dryRun(id): it runs an item's workflow on a copy of its values and logs what each step would do, without writing anything.",
    requirements: ["No cell, sheet or property changes.", "The same actions and rules as the real run.", "Existing tests pass."],
    acceptance: ["dryRun(\"I-2\") logs the four checks and the stop at step 4.", "Items and Orders are unchanged.", "All tests pass."],
    hints: ["Give itemOf_ a write flag.", "Collect lines instead of writing.", "Use the same ACTIONS."],
  },
  reflection: ["Which processes in your work are combinations of the same few actions?", "Who should review new actions?", "Who should approve their use?", "How would you tell people a workflow is waiting for validation?", "Which action would you never add to the registry?"],
  reliability: {
    runTwice: "Done and Stopped items are skipped; Done steps makes a resumed item continue after the last recorded step; copyTo checks the ID first.",
    missingData: "Validation lists unknown actions, unapproved actions, missing parameters, unknown columns, bad rules, missing target sheets and numbering gaps. Items without a workflow, or whose workflow is not validated, wait.",
    serviceFails: "A run that stops halfway (timeout, error) leaves Done steps at the last finished step; the next run continues there. The lock stops overlapping runs.",
    permissions: "The current spreadsheet, triggers (only if you install the hourly trigger), the menu, and your email address in Setup.",
    resources: "Writes Items, Validation and copyTo target sheets, and Script Properties. Nothing is sent or deleted.",
    recovery: "Fix the item and clear its Status to run it again (Done steps keeps the progress; set it to 0 to start over). Validate again after any change to Workflows or Actions.",
  },
  install: boundInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupWorkflows() for Items, Workflows, Actions and Orders with practice rows.",
    run: "validateWorkflows, then runWorkflows (or the Workflows menu after reloading); installHourlyTrigger when it works.",
    verify: "Validation lists no problems for the practice workflow; the practice item becomes Done with Done steps 2; a second run changes nothing.",
    troubleshoot: [{ problem: "Waiting: validate the workflow …", fix: "Run Validate workflows and read the Validation sheet; fix every problem listed for that workflow." }, { problem: "unknown rule … (use number>0, email, max:N or oneOf:a|b)", fix: "Use one of the listed rules, or add a new rule in code with a test." }],
    reset: "Remove the hourly trigger, delete the Items, Workflows, Actions, Orders and Validation sheets, and delete the WF_ Script Properties.",
    extraPermissions: ["Allow this application to run when you are not present (script.scriptapp), only if you install the hourly trigger.", "See your email address (userinfo.email), used by Setup for the practice item."],
  }),
  recording: {
    hook: "In this capstone lesson we'll build a workflow builder: processes as rows, actions from a reviewed registry, validation before anything runs, and runs that resume safely.",
    objectives: ["Processes as rows", "A registry of approved actions", "Validate, then run", "Resume without repeating"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "A new script for every process.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The definitions", show: "Workflows.", click: "Run tab → Workflows", type: "", highlight: "h1", explain: "Steps, actions, rules.", expected: "The sheet.", action: { tab: "run", sheet: "Workflows" } },
      { title: "The registry", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Only reviewed actions.", expected: "ACTIONS highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Validate", show: "Run validateWorkflows.", click: "Run → validateWorkflows", type: "", highlight: "h2", explain: "Four problems.", expected: VLOG, action: { tab: "run", run: "validateWorkflows" } },
      { title: "Run", show: "Run runWorkflows.", click: "Run → runWorkflows", type: "", highlight: "h4", explain: "Done, stopped, waiting.", expected: RLOG, action: { tab: "run", run: "runWorkflows" } },
      { title: "Change control", show: "Experiment 1.", click: "Experiments → Change a limit after validation", type: "", highlight: "h3", explain: "Fingerprints.", expected: "The experiment.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → The chair was ordered twice", type: "", highlight: "h5", explain: "Copy once.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the builder", type: "", highlight: "", explain: "A dry run.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Rows describe the process, code decides what is possible, owners decide what is allowed, and every run can stop and resume.",
    optional: "Show the larger dataset: an item without a workflow waits, and text in the amount stops at the right step.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupWorkflows, then Validate and Run.", "Install the hourly trigger."],
  },
  publication: {
    title: "Google Apps Script Capstone — A Configurable Workflow Builder With Approved Actions",
    alt: "Define Processes as Rows, Validate Them and Run Them Safely With Apps Script, Properties and LockService",
    thumbnail: "A Workflows sheet with numbered steps beside a list of approved actions, text \"Rows, not scripts\".",
    chapters: ["A script for every process", "Processes as rows", "The registry of actions", "Validate everything", "Only the validated version", "Run, record, resume", "Copy once", "Debug a double order", "Extend with AI"],
  },
  officialReferences: [
    { label: "Properties class", url: "https://developers.google.com/apps-script/reference/properties/properties" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "ClockTriggerBuilder", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder" },
  ],
  glossary: [
    ["Workflow definition", "The numbered steps of a process, kept as rows."],
    ["Action registry", "The list of actions that exist in reviewed code."],
    ["Approved action", "An action owners allow workflows to use."],
    ["Validation rule", "A check such as email or max:1000."],
    ["Fingerprint", "A short code that changes when a definition changes."],
    ["Checkpoint", "A recorded step that lets a stopped run resume."],
  ],
};
