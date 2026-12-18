// Project 52 — Interactive Google Workspace Sidebar. Authored lesson content.
// Source code lives in collections/06-web-applications/project-052-interactive-workspace-sidebar/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-052-interactive-workspace-sidebar/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s52.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { validateAction: S.validateAction, completeAction: S.completeAction, showSidebar: S.showSidebar });
const STAGE3 = stubFunctions(SRC, { completeAction: S.completeAction, showSidebar: S.showSidebar });
const STAGE4 = stubFunctions(SRC, { showSidebar: S.showSidebar });

const H = ["ID", "Action", "Owner", "Due", "Status"];
const ROWS = [H,
  ["A-1", "Book venue", "Ana", "2026-03-18", "Open"],
  ["A-2", "Send invitations", "Ben", "2026-03-13", "Open"],
  ["A-3", "Order catering", "Keiko", "2026-03-20", "Open"],
  ["A-4", "Print name tags", "Ana", "2026-03-12", "Done"],
  ["A-5", "Confirm speakers", "Ben", "", "Open"]];
const LARGER = ROWS.concat([
  ["A-9", "Collect slides", " Keiko ", "2026-03-17", "open"],
  ["A-7", "Pay deposit", "Dana", "2026-03-10", "DONE"],
  ["", "", "", "", ""],
  ["A-8", "Thank volunteers", "Ana", "2026-03-27", " Open "]]);
const ds = (label, sheets) => ({ label, sheets });
const ALL = JSON.stringify({ items: [{ id: "A-2", action: "Send invitations", owner: "Ben", due: "Fri 13 Mar", overdue: true }, { id: "A-1", action: "Book venue", owner: "Ana", due: "Wed 18 Mar", overdue: false }, { id: "A-3", action: "Order catering", owner: "Keiko", due: "Fri 20 Mar", overdue: false }, { id: "A-5", action: "Confirm speakers", owner: "Ben", due: "", overdue: false }], owners: ["Ana", "Ben", "Keiko"], count: 4 });
const ALL_VALUE = JSON.parse(ALL);
const FORM = { action: "  Send   minutes ", owner: "Ana", due: "2026-03-20" };
const cell = (a1, value) => ({ type: "cell", sheet: "Actions", a1, value });
const setCell = (a1, value) => ({ op: "setCell", sheet: "Actions", a1, value });
const SIDEBAR = { type: "html", kind: "sidebar", title: "Meeting actions", includes: ["<h2>Meeting actions</h2>", "maxlength=\"80\"", "li.overdue span", "google.script.run"] };
const MENU = ["Open the sidebar→showSidebar"];
const COUNT_FN = `/** Called from the sidebar: how many actions are open and how many are overdue. */
function getActionCount() {
  const today = today_();
  const open = rows_().filter(r => String(r[AC.action]).trim() && !isDone(r));
  return { open: open.length, overdue: open.filter(r => r[AC.due] instanceof Date && r[AC.due] < today).length };
}`;
const TRACE = JSON.stringify([
  ["Spreadsheet", "Actions → Open the sidebar", "showSidebar() evaluates Sidebar.html (server)"],
  ["Sidebar loads", "load() in the browser", "google.script.run.getOpenActions(\"\")"],
  ["Server", "4 open actions", "items with text dates: A-2 Fri 13 Mar (overdue), A-1, A-3, A-5"],
  ["Browser", "render(data)", "4 list items, owner filter Ana, Ben, Keiko"],
  ["Add form", "Send minutes, Ana, 20 Mar", "addAction(form) → A-6 appended; the list reloads"],
  ["Done button", "A-2", "completeAction(\"A-2\") → Status Done"],
]);

export default {
  number: 52,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 24,
  description: "A Meeting Actions sidebar inside Google Sheets. Sidebar.html is the browser side: it lists open actions with an owner filter, has a form to add an action and a Done button for each one. Every button calls a server-side Apps Script function with google.script.run, waits for the answer and updates the list. The server checks every value again, because anything sent from a browser can be changed.",
  problem: "Action items from meetings sit in a long sheet. People scroll, filter and type into the wrong row, nobody sees what is overdue, and new items arrive without an owner or with a date in the past.",
  audience: "Teams that track actions, issues or requests in a sheet, and anyone learning how browser-side JavaScript and server-side Apps Script work together.",
  value: "A focused panel next to the data: the open items, a safe way to add one and a one-click way to finish one, all checked on the server.",
  preview: "With the sample data the Actions sheet has five actions. Opening the sidebar shows four open ones, oldest first: A-2 Send invitations (Fri 13 Mar, overdue, in red), A-1, A-3 and A-5. Adding \"Send minutes\" for Ana on 20 March appends A-6. Clicking Done next to A-2 sets its Status to Done and the list reloads. An empty form gets \"Action is required. Owner is required.\" from the server.",
  prerequisites: ["Project 51 (custom menus).", "Basic HTML: inputs, buttons and lists."],
  services: ["HtmlService", "SpreadsheetApp", "Ui (sidebar)", "google.script.run (browser side)"],
  learningObjectives: [
    "Show an HTML sidebar from a template with HtmlService and Ui.showSidebar().",
    "Separate browser-side JavaScript (in the HTML file) from server-side Apps Script (in .gs files).",
    "Call server functions with google.script.run, with success and failure handlers.",
    "Send a whole form to the server and validate every field there.",
    "Return only plain values to the browser: strings instead of Date objects.",
    "Keep the interface responsive: loading text, disabled buttons and clear messages.",
  ],
  concepts: {
    js: [
      { name: "Callbacks", text: "withSuccessHandler(fn) runs fn when the server answers." },
      { name: "DOM updates", text: "createElement() and textContent build the list safely." },
      { name: "Event listeners", text: "submit and change events trigger server calls." },
      { name: "Set for unique values", text: "The owner list in getOpenActions()." },
      { name: "Throwing errors", text: "throw new Error() on the server reaches the failure handler." },
    ],
    services: [
      { name: "HtmlService.createTemplateFromFile()", text: "Sidebar.html with <?= ?> scriptlets." },
      { name: "Ui.showSidebar(html)", text: "Opens the panel on the right." },
      { name: "google.script.run.withSuccessHandler().withFailureHandler()", text: "Asynchronous server calls." },
      { name: "withUserObject(li)", text: "Passes the clicked row to the handlers." },
    ],
    classes: [
      { name: "Action row", text: "ID, Action, Owner, Due, Status." },
      { name: "Item sent to the browser", text: "{ id, action, owner, due (text), overdue }." },
    ],
    methods: [
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "A template from an HTML file; set properties, then evaluate().", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
      { name: "HtmlTemplate.evaluate()", returns: "HtmlOutput", params: "", text: "Runs the scriptlets.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-template#evaluate()" },
      { name: "Ui.showSidebar(userInterface)", returns: "void", params: "HtmlOutput", text: "Shows the sidebar.", context: "Container-bound scripts", doc: "https://developers.google.com/apps-script/reference/base/ui#showSidebar(Object)" },
      { name: "google.script.run", returns: "google.script.run", params: "", text: "Calls a server function from the browser.", context: "HTML Service pages", doc: "https://developers.google.com/apps-script/guides/html/reference/run" },
      { name: "HtmlOutput.setTitle(title)", returns: "HtmlOutput", params: "String", text: "The sidebar's title bar.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-output#setTitle(String)" },
    ],
    mistakes: [
      "Expecting google.script.run to return a value directly: it always answers later, in a handler.",
      "Returning Date objects to the browser: the success handler receives null.",
      "Validating only in the browser.",
      "Building HTML with innerHTML and user text, which lets typed text become markup.",
      "Forgetting a failure handler, so errors disappear silently.",
    ],
    limitations: [
      "A sidebar is 300 pixels wide and belongs to one user's view of the spreadsheet.",
      "The list does not update itself when someone else edits the sheet; it reloads after each action.",
      "In the simulator, server calls run against the virtual spreadsheet with a short artificial delay.",
    ],
  },
  requirements: [
    "Actions sheet: ID, Action, Owner, Due, Status (Open or Done).",
    "showSidebar(): Sidebar.html template with the title and the action length limit; Ui.showSidebar().",
    "getOpenActions(owner): open actions, optionally for one owner, oldest due date first, dates as text, plus the owner list.",
    "addAction(form): validates action, owner and an optional due date that is not in the past; appends with the next free ID.",
    "completeAction(id): marks an open action Done; refuses unknown or finished ones.",
    "Sidebar.html: loads the list, filters by owner, adds actions and marks them done, with messages for every result.",
  ],
  entry: "showSidebar",
  functions: [
    { name: "showSidebar", label: "Open the sidebar (server)", file: "Code.gs" },
    { name: "getOpenActions", label: "Called by the sidebar: list open actions", file: "Code.gs" },
    { name: "onOpen", label: "Add the Actions menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupActions", label: "Create the Actions sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: shows the sidebar and answers its calls" },
    { name: "Sidebar.html", path: "solution/Sidebar.html", role: "Browser side: the sidebar's HTML and JavaScript (a template)" },
    { name: "SidebarCss.html", path: "solution/SidebarCss.html", role: "Browser side: the sidebar's styles, included by Sidebar.html" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for validation, items, IDs and sorting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates an Actions sheet with practice actions" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Actions",
  outputSheet: "Actions",
  datasets: {
    sample: ds("Sample (5 actions, 1 overdue, 1 done)", { Actions: ROWS }),
    larger: ds("Larger (spaces and capitals in owners and statuses, an empty row, IDs out of order)", { Actions: LARGER }),
    invalid: ds("Invalid (the sheet is called Action Items)", { "Action Items": ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The sidebar (simulated)", dataset: "sample", run: "showSidebar", text: "A sidebar titled Meeting actions with the list, the owner filter and the Add form.", expect: [SIDEBAR] },
    { label: "What the sidebar receives from getOpenActions()", dataset: "sample", run: "getOpenActions", text: ALL, expect: [{ type: "return", value: ALL_VALUE }] },
  ],
  uiJourneys: [
    { name: "the list loads with the overdue action first", run: "showSidebar", steps: [{ expect: ["#list li", "A-2 Send invitations · Ben · Fri 13 Mar"] }, { expectCount: ["#list li", 4] }, { expect: ["#list li.overdue", "A-2"] }] },
    { name: "filtering by owner", run: "showSidebar", steps: [{ expectCount: ["#list li", 4] }, { select: ["#owner-filter", "Ana"] }, { expectCount: ["#list li", 1] }, { expect: ["#list li", "A-1 Book venue"] }] },
    { name: "adding an action appends A-6", run: "showSidebar", steps: [{ expectCount: ["#list li", 4] }, { fill: ["#action", "Send minutes"] }, { fill: ["#owner", "Ana"] }, { fill: ["#due", "2026-03-20"] }, { click: "#add-btn" }, { expect: ["#msg", "Added A-6: Send minutes"] }, { expectCell: ["Actions", "A7", "A-6"] }, { expectCount: ["#list li", 5] }] },
    { name: "the server refuses an empty form", run: "showSidebar", steps: [{ expectCount: ["#list li", 4] }, { click: "#add-btn" }, { expect: ["#msg.error", "Action is required. Owner is required."] }, { expectCell: ["Actions", "A7", ""] }] },
    { name: "Done marks an action finished", run: "showSidebar", steps: [{ expectCount: ["#list li", 4] }, { click: "#list button[data-id='A-2']" }, { expect: ["#msg", "A-2 is done."] }, { expectCell: ["Actions", "E3", "Done"] }, { expectCount: ["#list li", 3] }] },
  ],
  config: {
    sheets: ["Actions (ID, Action, Owner, Due, Status)"],
    values: [{ key: "title", value: "Meeting actions", note: "SB: the sidebar title" }, { key: "maxLength", value: "80", note: "SB: longest action, used by the browser and the server" }, { key: "dateFormat", value: "EEE d MMM", note: "SB: due dates sent to the browser" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp and Utilities are built-in services; google.script.run is provided to the sidebar by Apps Script.",
  },
  architecture: {
    stages: [
      { id: "show", label: "Show the sidebar", kind: "input", highlight: "h1", input: "Menu click (server)", output: "Sidebar.html in the spreadsheet", methods: ["HtmlService.createTemplateFromFile()", "Ui.showSidebar()"], text: "Template with scriptlets.", errors: "No HTML file named …" },
      { id: "browser", label: "Browser-side JavaScript", kind: "process", highlight: "h2", input: "Clicks and form fields", output: "google.script.run calls", methods: ["google.script.run.withSuccessHandler()"], text: "Runs in the sidebar.", errors: "" },
      { id: "list", label: "List open actions", kind: "data", highlight: "h3", input: "Actions sheet", output: "Plain items", methods: ["Range.getValues()", "Utilities.formatDate()"], text: "Text dates only.", errors: "" },
      { id: "validate", label: "Validate on the server", kind: "process", highlight: "h4", input: "The form object", output: "Errors or clean values", methods: ["RegExp.prototype.exec()"], text: "Never trust the browser.", errors: "Action is required." },
      { id: "write", label: "Add or finish", kind: "output", highlight: "h5", input: "Clean values, an ID", output: "A new row or Status Done", methods: ["Sheet.appendRow()", "Range.setValue()"], text: "Then the list reloads.", errors: "Action … was not found" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Show the sidebar", file: "Code.gs", start: "function showSidebar() {", end: "  SpreadsheetApp.getUi().showSidebar(html);",
      explain: "createTemplateFromFile() reads Sidebar.html as a template. Each property set on the template (title, maxLength) becomes a variable inside its <?= ?> scriptlets. evaluate() runs them on the server and returns HtmlOutput, which showSidebar() opens next to the grid.",
      why: "The page is prepared on the server with values from your configuration, then runs in the browser.",
      input: "SB.title, SB.maxLength", output: "A sidebar titled Meeting actions",
      methods: ["HtmlService.createTemplateFromFile()", "HtmlTemplate.evaluate()", "HtmlOutput.setTitle()", "Ui.showSidebar()"], concepts: ["templates", "server side"],
      risks: "Calling showSidebar() with the template instead of evaluate()'s result fails.",
      modify: "Pass today's date into the template and show it in the heading." },
    { id: "h2", title: "Call the server from the browser", file: "Sidebar.html", start: "      function load() {", end: "          .getOpenActions(filter.value);",
      explain: "This is browser-side JavaScript inside Sidebar.html. google.script.run.getOpenActions(…) asks Apps Script to run the server function. The call returns immediately; when the server answers, render() receives the value, or the failure handler receives the error.",
      why: "The browser cannot read the spreadsheet itself; it asks the server and waits.",
      input: "filter.value = \"\"", output: "render(data) is called later",
      methods: ["google.script.run.withSuccessHandler()", "google.script.run.withFailureHandler()"], concepts: ["asynchronous calls", "client and server"],
      risks: "Writing var data = google.script.run.getOpenActions() gets nothing useful: results only arrive in handlers.",
      modify: "Show \"Loading…\" while waiting." },
    { id: "h3", title: "Plain values for the browser", file: "Code.gs", start: "function toItem(r, today, tz) {", end: "    overdue: !!due && due < today,",
      explain: "Each row becomes a small object of strings and booleans. The due date is formatted as text on the server, because Apps Script cannot send Date objects to the browser: a returned value containing a Date arrives as null.",
      why: "The sidebar receives exactly what it needs, already formatted.",
      input: "A-2, Date 13 Mar", output: "{ id: \"A-2\", due: \"Fri 13 Mar\", overdue: true }",
      methods: ["Utilities.formatDate()"], concepts: ["serialization"],
      risks: "Returning the raw row makes the whole answer null (investigation 1).",
      modify: "Add daysLate to each overdue item." },
    { id: "h4", title: "Validate on the server", file: "Code.gs", start: "function validateAction(form, today) {", end: "  return { errors: errors, value: { action: action, owner: owner, due: due } };",
      explain: "The form object arrives with the input names as keys. Every rule is checked again on the server: a required, tidied action no longer than maxLength, an owner, and an optional real date that is not in the past. All problems are collected and returned together.",
      why: "Anyone can change browser code or call addAction directly; only server checks protect the sheet.",
      input: "{ action: \"\", owner: \"\" }", output: "[\"Action is required.\", \"Owner is required.\"]",
      methods: ["String.prototype.trim()", "RegExp.prototype.exec()"], concepts: ["validation", "security"],
      risks: "Removing a check lets empty rows into the sheet (investigation 2).",
      modify: "Require owners from a fixed list." },
    { id: "h5", title: "Errors reach the failure handler", file: "Code.gs", start: "function addAction(form) {", end: "  return { id: id, message: \"Added \" + id + \": \" + check.value.action };",
      explain: "If validation finds problems, throw new Error() stops the function; google.script.run passes that error to the sidebar's withFailureHandler, which shows its message in red. Otherwise the row is appended with the next free ID and a message is returned.",
      why: "One clear path for success and one for failure.",
      input: "A valid form", output: "{ id: \"A-6\", message: \"Added A-6: Send minutes\" }",
      methods: ["Sheet.appendRow()"], concepts: ["error handling"],
      risks: "IDs from the row count repeat after deletions (investigation 3).",
      modify: "Return the new item so the sidebar can add it without reloading." },
  ],
  buildSteps: [
    { title: "Look at the actions", action: "Open the Data tab and the Actions sheet. Open Sidebar.html in the Code tab.", control: "Data tab", data: "Five actions.", expected: "Which action is overdue?", explain: "A-2, due Friday 13 March.", checkpoint: { label: "The actions are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Actions", rows: 6 }] } },
    { title: "List open actions", action: "Write getOpenActions(). Click Check Step: it calls it the way the sidebar does.", control: "Check Step", code: STAGE2, expected: "Four items, text dates, three owners.", explain: "Plain values only.", checkpoint: { label: "The sidebar gets the right list", cases: [{ dataset: "sample", run: "getOpenActions", client: true, expect: [{ type: "return", value: ALL_VALUE }] }, { dataset: "sample", run: "getOpenActions", args: ["Ana"], client: true, expect: [{ type: "returnIncludes", text: "\"count\":1" }] }] } },
    { title: "Validate and add", action: "Write validateAction(). Click Check Step: it sends a good form and an empty one.", control: "Check Step", code: STAGE3, expected: "A-6 is appended; the empty form is refused.", explain: "Server checks.", checkpoint: { label: "Forms are checked on the server", cases: [{ dataset: "sample", run: "addAction", args: [FORM], client: true, expect: [cell("A7", "A-6"), cell("B7", "Send minutes"), { type: "return", value: { id: "A-6", message: "Added A-6: Send minutes" } }] }, { dataset: "sample", run: "addAction", args: [{ action: "", owner: "" }], client: true, expect: [{ type: "throws", message: "Action is required. Owner is required." }, { type: "rowCount", sheet: "Actions", rows: 6 }] }] } },
    { title: "Finish an action", action: "Write completeAction(). Click Check Step: it finishes A-2, then tries A-2 again.", control: "Check Step", code: STAGE4, expected: "A-2 is Done; the second try is refused.", explain: "Check before writing.", checkpoint: { label: "Actions are finished once", cases: [{ dataset: "sample", run: "completeAction", args: ["A-2"], client: true, expect: [cell("E3", "Done")] }, { dataset: "sample", run: "completeAction", args: ["A-4"], client: true, expect: [{ type: "throws", message: "Action A-4 is already done." }] }] } },
    { title: "Show the sidebar", action: "Write showSidebar(). Click Check Step, then Run Application and use the sidebar above the grid.", control: "Check Step", code: "@solution", expected: "A sidebar titled Meeting actions.", explain: "Template, evaluate, show.", checkpoint: { label: "The sidebar opens", cases: [{ dataset: "sample", run: "showSidebar", expect: [SIDEBAR] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Invitations sent", start: "sample", predict: { question: "A-2 is marked Done in the sheet. How many items does the sidebar get?", choices: ["3", "4"], answer: "3" }, change: "Set Actions!E3 to Done.", ops: [setCell("E3", "Done")], run: "getOpenActions", expected: "A-2 disappears from the list.", expect: [{ type: "returnIncludes", text: "\"count\":3" }, { type: "returnIncludes", text: "Send invitations", not: true }], explain: "The sheet is the source of truth." },
    { id: "e2", title: "A date for the speakers", start: "sample", predict: { question: "A-5 gets the due date 10 March. Which action is first now?", choices: ["A-5", "A-2"], answer: "A-5" }, change: "Set Actions!D6 to 2026-03-10.", ops: [setCell("D6", "2026-03-10")], run: "getOpenActions", expected: "A-5 is first and overdue.", expect: [{ type: "returnIncludes", text: "{\"items\":[{\"id\":\"A-5\",\"action\":\"Confirm speakers\",\"owner\":\"Ben\",\"due\":\"Tue 10 Mar\",\"overdue\":true}" }], explain: "Sorting happens on the server." },
    { id: "e3", title: "A new owner", start: "sample", predict: { question: "Dana gets an open action. How many owners are in the filter?", choices: ["3", "4"], answer: "4" }, change: "Append A-6 Update website, Dana.", ops: [{ op: "appendRow", sheet: "Actions", row: ["A-6", "Update website", "Dana", "", "Open"] }], run: "getOpenActions", expected: "Dana appears in the filter.", expect: [{ type: "returnIncludes", text: "\"owners\":[\"Ana\",\"Ben\",\"Dana\",\"Keiko\"]" }], explain: "Owners come from the open actions." },
    { id: "e4", title: "Another title", start: "sample", predict: { question: "SB.title becomes Team actions. What does the sidebar heading say?", choices: ["Team actions", "Meeting actions"], answer: "Team actions" }, change: "Set SB.title to \"Team actions\".", patches: [{ file: "Code.gs", find: "  title: \"Meeting actions\",", replace: "  title: \"Team actions\"," }], run: "showSidebar", expected: "The template prints the new title.", expect: [{ type: "html", kind: "sidebar", title: "Team actions", includes: "<h2>Team actions</h2>" }], explain: "<?= title ?> is filled on the server." },
    { id: "e5", title: "Longer actions", start: "sample", predict: { question: "SB.maxLength becomes 120. What does the Action input allow?", choices: ["120 characters", "80 characters"], answer: "120 characters" }, change: "Set SB.maxLength to 120.", patches: [{ file: "Code.gs", find: "  maxLength: 80,", replace: "  maxLength: 120," }], run: "showSidebar", expected: "maxlength=\"120\" in the page, and the same limit on the server.", expect: [{ type: "html", kind: "sidebar", includes: "maxlength=\"120\"" }], explain: "One setting for browser and server." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Browser or server?", objective: "Tell browser-side from server-side code.", instructions: "Open Code.gs and Sidebar.html, run the sidebar, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which file has google.script.run?", "Which function reads the sheet?", "What does the failure handler show?"], verify: { answers: [{ q: "In which file does render() run? (file name)", accept: ["Sidebar.html", "sidebar.html", "Sidebar"] }, { q: "Which server function does the Add button call?", accept: ["addAction", "addAction()"] }, { q: "Why are due dates sent as text? (a few words)", accept: ["dates become null", "date objects cannot be sent", "a Date becomes null", "Date objects are not allowed", "null"] }] }, solution: { text: "Sidebar.html (browser); addAction; a returned Date makes the value arrive as null." }, explanation: ".html files run in the browser; .gs files run on Google's servers." },
    { id: "x2", kind: "modify", title: "Another date format", objective: "Change the configuration.", instructions: "Send due dates like 13/03 by changing SB only.", starter: { dataset: "sample", code: "solution" }, expected: "\"due\":\"13/03\" for A-2.", hints: ["Look at the top of Code.gs.", "dateFormat.", "\"dd/MM\"."], verify: { cases: [{ dataset: "sample", run: "getOpenActions", expect: [{ type: "returnIncludes", text: "\"due\":\"13/03\"" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"EEE d MMM\",", replace: "  dateFormat: \"dd/MM\"," }] }, explanation: "Formatting belongs in configuration." },
    { id: "x3", kind: "build", title: "A count for the heading", objective: "Write a server function for the sidebar.", instructions: "Add getActionCount(): it returns { open: 4, overdue: 1 } for the sample data, using rows_(), isDone() and today_().", starter: { dataset: "sample", code: "solution" }, expected: "{ open: 4, overdue: 1 }", hints: ["Filter like getOpenActions().", "Overdue: a Date before today.", "Return plain numbers."], verify: { cases: [{ dataset: "sample", run: "getActionCount", client: true, expect: [{ type: "return", value: { open: 4, overdue: 1 } }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the sidebar with the form: checks it, adds the action and returns its new ID. */", replace: COUNT_FN + "\n\n/** Called from the sidebar with the form: checks it, adds the action and returns its new ID. */" }] }, explanation: "Small server functions feed small parts of the page." },
    { id: "x4", kind: "test", title: "Test the date rule", objective: "Protect validateAction() with a test.", instructions: "Add a test: a due date that is not a real date pattern, such as 20/03/2026, gives \"Due must be a date.\" Verify runs your tests on the real code and on a version without that check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["validateAction({ action: \"a\", owner: \"b\", due: \"20/03/2026\" }, today).errors.", "Expect [\"Due must be a date.\"].", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (!m) errors.push(\"Due must be a date.\");\n    else {", replace: "    if (!m) { /* accepted */ }\n    else {" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a missing date check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"missing fields are explained together\"", replace: "    test_(\"a date in another pattern is refused\", () => {\n      assertEqual_(validateAction({ action: \"a\", owner: \"b\", due: \"20/03/2026\" }, today).errors, [\"Due must be a date.\"]);\n    }),\n    test_(\"missing fields are explained together\"" }] }, explanation: "Server rules deserve tests." },
    { id: "x5", kind: "extend", title: "Only overdue", objective: "Add a parameter to a server function.", instructions: "Give getOpenActions a second parameter overdueOnly; when it is true, only overdue items are returned (A-2 for the sample).", starter: { dataset: "sample", code: "solution" }, expected: "count 1 with overdueOnly = true; 4 without it.", hints: ["function getOpenActions(owner, overdueOnly).", "Filter the items after toItem().", "Owners stay the same."], verify: { cases: [
      { dataset: "sample", run: "getOpenActions", args: ["", true], client: true, expect: [{ type: "returnIncludes", text: ["\"count\":1", "A-2"] }] },
      { dataset: "sample", run: "getOpenActions", client: true, expect: [{ type: "returnIncludes", text: "\"count\":4" }] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "function getOpenActions(owner) {", replace: "function getOpenActions(owner, overdueOnly) {" }, { file: "Code.gs", find: "    .map(r => toItem(r, today, tz));\n", replace: "    .map(r => toItem(r, today, tz))\n    .filter(it => !overdueOnly || it.overdue);\n" }] }, explanation: "The browser can pass several arguments; the server decides what they mean." },
  ],
  investigations: [
    { id: "d1", title: "The sidebar stays empty", scenario: "After a \"simplification\" of toItem(), the sidebar shows nothing and the browser console says Cannot read properties of null (reading 'owners').", start: "sample", patches: [{ file: "Code.gs", find: "    due: due ? Utilities.formatDate(due, tz, SB.dateFormat) : \"\",", replace: "    due: due,", }], run: "getOpenActions", expected: "Items with text dates", actual: "The function runs without an error in the editor, but the sidebar's success handler receives null.", symptoms: ["Works when run in the editor", "null in the browser", "Only since the change to dates"], objective: "Find why the browser receives null.", hints: ["What type is due now?", "What can google.script.run return?", "Run it with Run Selected Function and look at Service calls."], cause: { question: "What is the cause?", options: ["The returned object now contains Date objects, and Apps Script sends null to the browser instead", "getOpenActions() threw an error", "The sheet is empty", "The sidebar was not reloaded"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getOpenActions", client: true, expect: [{ type: "returnIncludes", text: "Fri 13 Mar" }] }] }, explanation: "Values sent to the browser must be primitives, arrays and plain objects. Format dates as text on the server.", prevention: "Keep the test that checks typeof it.due is \"string\"." },
    { id: "d2", title: "Empty rows from the sidebar", scenario: "After a refactor of validateAction(), pressing Add with an empty form adds a blank row with a new ID.", start: "sample", patches: [{ file: "Code.gs", find: "  if (!action) errors.push(\"Action is required.\");\n  else if (action.length", replace: "  if (action.length" }], run: "getOpenActions", expected: "Action is required.", actual: "No error appears; a row with an ID, an empty action and no owner check for the action is added.", symptoms: ["Blank actions", "IDs still increase", "Long actions are still refused"], objective: "Find which rule disappeared.", hints: ["Which messages can validateAction() produce now?", "Compare with the original.", "Does the browser check it?"], cause: { question: "What is the cause?", options: ["The required-action check was removed on the server, and the form has novalidate, so nothing stops it", "appendRow() adds blank rows", "The sidebar sends the wrong form", "nextId() is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "addAction", args: [{ action: "", owner: "Ana" }], client: true, expect: [{ type: "throws", message: "Action is required." }, { type: "rowCount", sheet: "Actions", rows: 6 }] }] }, explanation: "Browser checks are a convenience; server checks are the protection.", prevention: "Keep a test for every server rule." },
    { id: "d3", title: "Two actions called A-6", scenario: "A-5 was deleted last week and A-6 already exists. Adding an action creates a second A-6.", start: "sample", ops: [setCell("A6", "A-6")], patches: [{ file: "Code.gs", find: "  const id = nextId(sh.getDataRange().getValues().slice(1).map(r => r[AC.id]));", replace: "  const id = \"A-\" + sh.getLastRow();" }], run: "getOpenActions", expected: "A-7", actual: "The new row gets A-6, the same ID as an existing action, so Done buttons can finish the wrong one.", symptoms: ["Duplicate IDs", "Only after rows were deleted or renumbered", "The first new action looks fine"], objective: "Find how IDs are chosen.", hints: ["How is the new ID built now?", "What does nextId() do?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The ID comes from the row count instead of the highest ID in use", "appendRow() renumbers rows", "The sidebar sends the ID", "The sheet is sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [setCell("A6", "A-6")], run: "addAction", args: [FORM], client: true, expect: [cell("A7", "A-7")] }] }, explanation: "IDs must stay unique even after deletions; derive them from existing IDs.", prevention: "Keep the nextId() tests with gaps." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Where does the JavaScript inside Sidebar.html run?", options: ["In the user's browser, inside the sidebar", "On Google's servers with the .gs files", "In the spreadsheet's formulas", "Nowhere until deployment"], answer: 0, explain: "Browser side.", misconception: ".html files are not server code.", codeRef: "h2", concept: "Client and server" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the server validate the form again when the page could check it?", options: ["Anything in the browser can be changed or skipped, so only server checks protect the sheet", "Browsers cannot check forms", "Apps Script requires double checks", "To make it slower"], answer: 0, explain: "Never trust the browser.", misconception: "Browser checks are for convenience.", codeRef: "h4", concept: "Security" },
    { id: "q3", category: "method", type: "mc", q: "How does the sidebar get the list of actions?", options: ["google.script.run.withSuccessHandler(render).getOpenActions(owner)", "var data = getOpenActions(owner)", "fetch(\"getOpenActions\")", "SpreadsheetApp.getActive() in the browser"], answer: 0, explain: "An asynchronous call with a handler.", misconception: "The return value arrives in the handler.", codeRef: "h2", concept: "google.script.run" },
    { id: "q4", category: "method", type: "mc", q: "Which call puts the template's output into the sidebar?", options: ["SpreadsheetApp.getUi().showSidebar(template.evaluate())", "SpreadsheetApp.getUi().showSidebar(template)", "HtmlService.showSidebar(\"Sidebar\")", "template.show()"], answer: 0, explain: "Evaluate first.", misconception: "A template is not an HtmlOutput.", codeRef: "h1", concept: "Templates" },
    { id: "q5", category: "prediction", type: "predict", q: "A server function returns { when: new Date() }. What does the success handler receive?", answer: "null", accept: ["null", "nothing"], explain: "A Date anywhere makes the value null.", misconception: "Not a Date or a string.", codeRef: "h3", concept: "Serialization" },
    { id: "q6", category: "prediction", type: "predict", q: "The form is sent with action \"  Send   minutes \". What text is stored?", answer: "Send minutes", accept: ["Send minutes"], explain: "Trimmed and single-spaced.", misconception: "The server tidies input.", codeRef: "h4", concept: "Validation" },
    { id: "q7", category: "debugging", type: "mc", q: "The sidebar shows nothing and the success handler got null. What do you check first?", options: ["Whether the server's return value contains a Date or another type that cannot be sent", "The spreadsheet's sharing", "The CSS", "The menu"], answer: 0, explain: "The classic null.", misconception: "The function itself did not fail.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does addAction() throw an Error instead of returning { ok: false }?", options: ["The thrown error goes to withFailureHandler, keeping success and failure handling separate", "Returning objects is not allowed", "Errors are faster", "To stop the sidebar"], answer: 0, explain: "Two clear paths.", misconception: "Both designs work; this one uses the built-in failure path.", codeRef: "h5", concept: "Error handling" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call: google.script.run.____(onDone).withFailureHandler(onError).completeAction(id);", answer: "withSuccessHandler", accept: ["withSuccessHandler"], explain: "The success callback.", misconception: "Not then().", codeRef: "h2", concept: "google.script.run" },
    { id: "q10", category: "transfer", type: "short", q: "Which sidebar would help in one of your own spreadsheets?", answer: "A lookup panel for customers, a quick form for logging calls, a checklist for a selected row, a status panel for approvals.", rubric: ["Names the sheet", "Names the server functions", "Says what the server validates"], explain: "Any focused task next to data.", misconception: "Sidebars are not only for add-ons.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Google Sheets sidebar", focus: "which code runs in the browser and which on the server, how google.script.run calls work, and why the server validates again",
    planVars: { WHAT: "a customer call log" },
    planTask: "I want a Google Apps Script sidebar for {{WHAT}}: it lists recent items from a sheet, has a form to add one and a button to close one, using google.script.run with success and failure handlers and server-side validation.",
    modifyVars: { FEATURES: "A count in the heading; only overdue items; editing an action's owner" },
    modifyTask: "Add these features: {{FEATURES}}. Keep browser-side and server-side code separate, return only plain values (no Dates), and validate every value on the server.",
    modifyTitle: "Grow the sidebar", modifyWhen: "When the team asks for more in the panel.",
    symptom: "The sidebar's success handler receives null",
    constraints: "Sidebar.html is browser code; Code.gs is server code; google.script.run with success and failure handlers; text dates; server validation; safe DOM updates with textContent",
  }),
  tests: [
    { id: "t1", name: "The sidebar opens from the template", kind: "local", dataset: "sample", run: "showSidebar", expect: [SIDEBAR], explain: "Template, evaluate, show." },
    { id: "t2", name: "The sidebar receives plain items, oldest first", kind: "local", dataset: "sample", run: "getOpenActions", client: true, expect: [{ type: "return", value: ALL_VALUE }], explain: "Text dates." },
    { id: "t3", name: "A good form is added with the next ID", kind: "local", dataset: "sample", run: "addAction", args: [FORM], client: true, expect: [cell("A7", "A-6"), cell("B7", "Send minutes"), cell("E7", "Open")], explain: "Tidied and appended." },
    { id: "t4", name: "Bad forms are refused on the server", kind: "local", dataset: "sample", run: "addAction", args: [{ action: "x", owner: "Ana", due: "2026-03-01" }], client: true, expect: [{ type: "throws", message: "Due cannot be in the past." }, { type: "rowCount", sheet: "Actions", rows: 6 }], explain: "Never trust the browser." },
    { id: "t5", name: "Finished and unknown actions are refused", kind: "local", dataset: "sample", run: "completeAction", args: ["A-99"], client: true, expect: [{ type: "throws", message: "Action A-99 was not found. Reload the sidebar." }], explain: "Clear errors." },
    { id: "t6", name: "Larger data: messy owners and statuses", kind: "local", dataset: "larger", run: "getOpenActions", client: true, expect: [{ type: "returnIncludes", text: ["\"count\":6", "\"owners\":[\"Ana\",\"Ben\",\"Keiko\"]", "A-9"] }, { type: "returnIncludes", text: "Pay deposit", not: true }], explain: "Trimmed; DONE is done." },
    { id: "t7", name: "Larger data: the next ID follows the highest", kind: "local", dataset: "larger", run: "addAction", args: [FORM], client: true, expect: [{ type: "returnIncludes", text: "A-10" }], explain: "IDs out of order." },
    { id: "t8", name: "A missing sheet gives a clear error", kind: "local", dataset: "invalid", run: "getOpenActions", client: true, expect: [{ type: "throws", message: "Missing sheet Actions. Run setupActions() first." }], explain: "The failure handler shows it." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup and the menu work", kind: "local", dataset: "empty", runs: ["setupActions", "setupActions", "onOpen"], expect: [{ type: "menu", name: "Actions", items: MENU }, { type: "rowCount", sheet: "Actions", rows: 5 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Sheets: the sidebar talks to the server", kind: "manual", manual: "Install the script with the three HTML files, run setupActions, reload, choose Actions → Open the sidebar. Add an action, filter by owner, click Done, and submit an empty form to see the server's message. Open the browser console (F12) to see that the sidebar runs in an iframe.", explain: "Checked in a real spreadsheet." },
  ],
  extension: {
    title: "Edit an action",
    brief: "Add an Edit button: the sidebar fills the form with the action's values, and a server function updateAction(id, form) validates and writes them.",
    requirements: ["Reuse validateAction().", "Refuse finished actions.", "Return the updated item as plain values."],
    acceptance: ["Changing A-3's owner to Ana updates C4.", "An empty action is refused.", "All existing tests pass."],
    hints: ["Store the ID in a hidden input.", "One submit handler can call addAction or updateAction.", "Reload the list after success."],
  },
  reflection: ["Which tasks in your sheets would be easier in a panel?", "What must always be checked on the server?", "How should the sidebar tell people something went wrong?", "What should happen when two people edit at once?", "When is a sidebar better than a menu?"],
  reliability: {
    runTwice: "Adding the same form twice creates two actions with different IDs; finishing an action twice is refused with a message.",
    missingData: "Empty or too long actions, missing owners and past or invalid dates are refused on the server; a missing sheet gives an error the sidebar shows.",
    serviceFails: "Every server error reaches the failure handler and is shown in red; the button is re-enabled so the person can try again.",
    permissions: "The current spreadsheet and the container UI (to show the sidebar).",
    resources: "Appends rows to Actions and changes Status to Done. Never deletes rows.",
    recovery: "Edit or delete a wrong row by hand; set Status back to Open to reopen an action.",
  },
  install: webInstall({
    files: ["Code.gs", "Sidebar.html", "SidebarCss.html", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupActions() once: it creates an Actions sheet with four practice actions.",
    run: "setupActions, then reload the spreadsheet and choose Actions → Open the sidebar (or run showSidebar).",
    verify: "A sidebar titled Meeting actions lists the open practice actions; adding and finishing actions changes the sheet.",
    troubleshoot: [
      { problem: "The sidebar shows Loading… forever", fix: "Open the browser console (F12): a server error or a null value from a Date is the usual cause." },
      { problem: "Exception: No HTML file named Sidebar was found", fix: "Create the file with + → HTML and name it Sidebar (without .html)." },
    ],
    reset: "Close the sidebar, delete the Actions sheet and remove the menu if no longer needed.",
  }),
  recording: {
    hook: "In this lesson we'll build an HTML sidebar in Google Sheets that talks to Apps Script on the server with google.script.run.",
    objectives: ["Show a sidebar from a template", "Call the server from the browser", "Return plain values", "Validate on the server"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Actions lost in a sheet.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The actions", show: "Data tab.", click: "Data tab → Actions", type: "", highlight: "", explain: "Five actions.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Show the sidebar", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Template and showSidebar.", expected: "showSidebar highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Open it", show: "Run tab.", click: "Run Application", type: "", highlight: "h1", explain: "The simulated sidebar appears.", expected: "Four actions.", action: { tab: "run", run: "showSidebar", sheet: "Actions" } },
      { title: "Browser to server", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "google.script.run and handlers.", expected: "load() highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Plain values", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Dates as text.", expected: "toItem highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Validate", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Never trust the browser.", expected: "validateAction highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Add and finish", show: "Run tab: the sidebar.", click: "Add an action, then Done on A-2", type: "Send minutes · Ana", highlight: "h5", explain: "The sheet changes.", expected: "A-6 in the sheet.", action: { tab: "run", run: "showSidebar", sheet: "Actions" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → The sidebar stays empty", type: "", highlight: "h3", explain: "Dates become null.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the sidebar", type: "", highlight: "", explain: "Edit buttons.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a sidebar that talks to the server. Next, we'll build a validated data entry dialog.",
    optional: "Show the larger dataset: owners with spaces and a DONE in capitals.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Add Sidebar and SidebarCss as HTML files.", "Run setupActions and reload.", "Open the sidebar from the Actions menu.", "Add and finish actions.", "Open the browser console to see the iframe."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an Interactive Sidebar with google.script.run",
    alt: "Connect an HTML Sidebar to Apps Script on the Server",
    thumbnail: "A Google Sheet with a Meeting actions sidebar and arrows between the browser and the server, text \"Browser ↔ Server\".",
    chapters: ["Actions lost in a sheet", "HtmlService templates", "Showing the sidebar", "Browser-side JavaScript", "google.script.run and handlers", "Plain values and dates", "Server validation", "Debug the null value", "Extend with AI"],
  },
  officialReferences: [
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
    { label: "Class google.script.run (client-side API)", url: "https://developers.google.com/apps-script/guides/html/reference/run" },
    { label: "HTML Service: templated HTML", url: "https://developers.google.com/apps-script/guides/html/templates" },
    { label: "Dialogs and sidebars in Google Workspace documents", url: "https://developers.google.com/apps-script/guides/dialogs" },
  ],
  glossary: [
    ["Sidebar", "An HTML panel shown on the right of a Google Sheets, Docs or Slides file."],
    ["Browser side (client side)", "JavaScript that runs in the person's browser, inside the HTML page."],
    ["Server side", "Apps Script code in .gs files that runs on Google's servers."],
    ["google.script.run", "The browser-side API that calls server functions asynchronously."],
    ["Success handler", "The function that receives a server function's return value."],
    ["Failure handler", "The function that receives the error when a server function throws."],
    ["Scriptlet", "Code in <? ?>, <?= ?> or <?!= ?> that runs when a template is evaluated."],
  ],
};
