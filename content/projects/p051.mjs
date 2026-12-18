// Project 51 — Interactive Google Sheets Custom Menu. Authored lesson content.
// Source code lives in collections/06-web-applications/project-051-interactive-sheets-custom-menu/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/06-web-applications/project-051-interactive-sheets-custom-menu/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s51.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { compareDue: S.compareDue, summarize: S.summarize, onOpen: S.onOpen });
const STAGE3 = stubFunctions(SRC, { summarize: S.summarize, onOpen: S.onOpen });
const STAGE4 = stubFunctions(SRC, { onOpen: S.onOpen });

const H = ["Task #", "Task", "Owner", "Due", "Status"];
const ROWS = [H,
  ["T-1", "Send agenda", "Ana", "2026-03-13", "Open"],
  ["T-2", "Book room", "Ben", "2026-03-19", "Open"],
  ["T-3", "Order coffee", "Ana", "2026-03-15", "Open"],
  ["T-4", "Print badges", "Ben", "2026-03-12", "Done"],
  ["T-5", "Write thank-you note", "", "", "Open"],
  ["T-6", "Confirm speakers", "Keiko", "2026-03-16", "Open"],
  ["T-7", "Update website", "Keiko", "2026-03-10", "open"]];
const LARGER = ROWS.concat([
  ["t8", "Collect feedback", " Ben ", "2026-03-14", "DONE"],
  ["T-9", "Pay invoice", "Ana", "next week", "Open"],
  ["T-10", "Archive photos", "Keiko", "2026-03-02", " Open "],
  ["", "", "", "", ""]]);
const ds = (label, sheets) => ({ label, sheets });
const RED = "#f4c7c3";
const SUMMARY = "6 open (3 overdue), 1 done. Open by owner: (nobody): 1, Ana: 2, Ben: 1, Keiko: 2.";
const SORTED = [["Task #"], ["T-7"], ["T-4"], ["T-1"], ["T-3"], ["T-6"], ["T-2"], ["T-5"]];
const MENU = ["Highlight overdue tasks→highlightOverdue", "Sort by due date→sortByDue", "Mark a task done…→markTaskDone", "Show summary→showSummary", "Set highlight colour…→setHighlightColour", "Clear highlights→clearHighlights"];
const bg = (a1, value) => ({ type: "format", sheet: "Tasks", a1, key: "background", value });
const cell = (a1, value) => ({ type: "cell", sheet: "Tasks", a1, value });
const setCell = (a1, value) => ({ op: "setCell", sheet: "Tasks", a1, value });
const HIGHLIGHT_CHECK = [bg("A2", RED), bg("E2", RED), bg("A4", RED), bg("A8", RED), bg("A3", null), bg("A7", null), bg("A5", null), { type: "toast", includes: "3 overdue task(s) highlighted." }];
const TODAY_FN = `/** Colours open tasks that are due today light yellow. */
function highlightDueToday() {
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues().slice(1);
  const today = today_();
  let n = 0;
  rows.forEach((r, i) => {
    const due = r[TC.due];
    if (due instanceof Date && due.getTime() === today.getTime() && String(r[TC.status]).trim().toLowerCase() !== "done") {
      sh.getRange(i + 2, 1, 1, r.length).setBackground("#fff2cc");
      n++;
    }
  });
  console.log(n + " task(s) due today.");
  return n;
}`;
const REOPEN_FN = `/** Asks for a task number and sets that task back to Open. */
function reopenTask() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt("Reopen a task", "Task number (for example T-4):", ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const id = normalizeId(answer.getResponseText());
  const sh = tasksSheet_();
  const rows = sh.getDataRange().getValues();
  const i = rows.findIndex((r, k) => k > 0 && normalizeId(r[TC.id]) === id);
  if (i < 0) { ui.alert("No task " + id + " was found."); return "not found"; }
  sh.getRange(i + 1, TC.status + 1).setValue("Open");
  return "reopened";
}`;
const TRACE = JSON.stringify([
  ["onOpen()", "the spreadsheet opens", "Task Tools menu: 4 items, a separator, Settings ▸ 2 items"],
  ["T-1 Send agenda", "due Fri 13 Mar, Open", "overdue: highlighted"],
  ["T-3 Order coffee", "due Sun 15 Mar, Open", "overdue: highlighted"],
  ["T-6 Confirm speakers", "due today", "not overdue"],
  ["T-7 Update website", "due Tue 10 Mar, open (lower case)", "overdue: highlighted"],
  ["T-4 Print badges", "Done", "never overdue"],
  ["T-5 Write thank-you note", "no due date", "sorted last, not overdue"],
]);

export default {
  number: 51,
  difficulty: "Intermediate",
  learningMinutes: 50,
  quickVideoMinutes: 8,
  completeVideoMinutes: 20,
  description: "A Task Tools menu for a shared task list. onOpen() adds it every time the spreadsheet opens: highlight overdue tasks, sort by due date, mark a task done by its number, show a summary, and a Settings submenu to change the highlight colour or clear it. Each item confirms what it did with a toast or an alert.",
  problem: "A team keeps its tasks in a sheet, but the same chores are done by hand every day: scanning for late items, re-sorting rows, finding a task to tick off and counting what is left. People also forget which filter or colour rule to use.",
  audience: "Anyone who shares a spreadsheet with people who should not need to open the script editor: team leads, coordinators, teachers and office staff.",
  value: "Everyday operations become one click in the spreadsheet's own menu bar, with clear feedback, so anyone can use them safely.",
  preview: "With the sample data the Tasks sheet has seven tasks. After onOpen() the Task Tools menu appears. Highlight overdue tasks colours T-1, T-3 and T-7 light red and says \"3 overdue task(s) highlighted.\" Sort by due date puts T-7 first and T-5 (no date) last. Mark a task done… asks for a number such as T-3. Show summary says \"6 open (3 overdue), 1 done.\" with open tasks per owner.",
  prerequisites: ["Project 01 (reading a range with getValues()).", "Project 10 (prompts and alerts with SpreadsheetApp.getUi())."],
  services: ["SpreadsheetApp", "Ui (menus, prompts, alerts)", "PropertiesService"],
  learningObjectives: [
    "Build a custom menu in onOpen() with items, a separator and a submenu.",
    "Connect each menu item to a top-level function by its name.",
    "Ask for input with Ui.prompt() and handle OK, Cancel and wrong input.",
    "Give feedback with toast() and alert() so people know what happened.",
    "Colour and sort rows by writing whole ranges with setBackgrounds() and setValues().",
    "Store a per-spreadsheet setting in Document Properties.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.sort(compare)", text: "compareDue() decides the order of two rows." },
      { name: "Array.prototype.findIndex()", text: "Finds the row of a task number." },
      { name: "new Array(n).fill(v)", text: "Builds one colour per cell for setBackgrounds()." },
      { name: "Regular expressions", text: "normalizeId() and parseColour() accept several spellings." },
      { name: "Small pure helpers", text: "isOverdue(), summarize() and compareDue() are tested without a spreadsheet." },
    ],
    services: [
      { name: "Ui.createMenu(name).addItem(label, functionName)", text: "Menu items call functions by name." },
      { name: "Menu.addSeparator() / addSubMenu(menu)", text: "Group items." },
      { name: "Ui.prompt(title, message, ButtonSet.OK_CANCEL)", text: "Asks for a value." },
      { name: "Spreadsheet.toast(message, title)", text: "A small confirmation that does not block." },
      { name: "PropertiesService.getDocumentProperties()", text: "Settings stored with this spreadsheet." },
    ],
    classes: [
      { name: "Task row", text: "Task #, Task, Owner, Due, Status." },
      { name: "Summary", text: "{ open, overdue, done, byOwner }." },
    ],
    methods: [
      { name: "Ui.createMenu(caption)", returns: "Menu", params: "String", text: "A new menu for the menu bar.", context: "Container-bound scripts", doc: "https://developers.google.com/apps-script/reference/base/ui#createMenu(String)" },
      { name: "Menu.addSubMenu(menu)", returns: "Menu", params: "Menu", text: "Nests another menu.", context: "Container-bound scripts", doc: "https://developers.google.com/apps-script/reference/base/menu#addSubMenu(Menu)" },
      { name: "Ui.prompt(title, prompt, buttons)", returns: "PromptResponse", params: "String, String, ButtonSet", text: "Text input with buttons.", context: "Needs a user at the spreadsheet", doc: "https://developers.google.com/apps-script/reference/base/ui#prompt(String,String,ButtonSet)" },
      { name: "Range.setBackgrounds(colors)", returns: "Range", params: "String[][]", text: "One colour per cell; null clears.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setBackgrounds(String)" },
      { name: "Spreadsheet.toast(msg, title)", returns: "void", params: "String, String", text: "A message in the lower right corner.", context: "Needs a user at the spreadsheet", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#toast(String,String)" },
    ],
    mistakes: [
      "Misspelling a function name in addItem(): the menu shows, but clicking says Script function not found.",
      "Naming menu functions with a trailing _: private functions cannot be run from a menu.",
      "Colouring cell by cell in a loop instead of one setBackgrounds() call.",
      "Sorting with the header row included.",
      "Not handling Cancel in a prompt.",
    ],
    limitations: [
      "onOpen() is a simple trigger: it runs for editors when the file opens and cannot use services that need authorization.",
      "Menus only exist in the bound spreadsheet; viewers do not see them.",
      "The highlight is a snapshot: run it again after editing (or use conditional formatting for live colours).",
    ],
  },
  requirements: [
    "Tasks sheet: Task #, Task, Owner, Due, Status (Open or Done).",
    "onOpen(): a Task Tools menu with four items, a separator and a Settings submenu with two items.",
    "highlightOverdue(): colours open tasks due before today; clears every other row; toast with the count.",
    "sortByDue(): earliest due date first, rows without a date last, header kept.",
    "markTaskDone(): prompt for a task number; Done, not found, already done or cancelled, each with feedback.",
    "showSummary(): an alert with open, overdue and done counts and open tasks per owner.",
    "Settings: setHighlightColour() checks and stores a colour; clearHighlights() removes colours.",
  ],
  entry: "highlightOverdue",
  functions: [
    { name: "highlightOverdue", label: "Highlight overdue tasks", file: "Code.gs" },
    { name: "sortByDue", label: "Sort by due date", file: "Code.gs" },
    { name: "markTaskDone", label: "Mark a task done (asks for a number)", file: "Code.gs", prompt: { message: "Task number (for example T-3):", value: "T-3" } },
    { name: "showSummary", label: "Show summary", file: "Code.gs" },
    { name: "setHighlightColour", label: "Set highlight colour (asks for a colour)", file: "Code.gs", prompt: { message: "A colour like #ffd966 (blank = default):", value: "#ffd966" } },
    { name: "clearHighlights", label: "Clear highlights", file: "Code.gs" },
    { name: "onOpen", label: "Add the Task Tools menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTasks", label: "Create the Tasks sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "The menu and every menu action" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for overdue, sorting, summary, numbers and colours" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a Tasks sheet with practice tasks" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Tasks",
  outputSheet: "Tasks",
  datasets: {
    sample: ds("Sample (7 tasks, 3 overdue)", { Tasks: ROWS }),
    larger: ds("Larger (lower-case ids, DONE in capitals, a due date typed as text, spaces, an empty row)", { Tasks: LARGER }),
    invalid: ds("Invalid (the sheet is called Task List instead of Tasks)", { "Task List": ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Highlighted overdue tasks", dataset: "sample", run: "highlightOverdue", text: "T-1, T-3 and T-7 are light red; toast: 3 overdue task(s) highlighted.", expect: HIGHLIGHT_CHECK },
    { label: "The summary alert", dataset: "sample", run: "showSummary", text: SUMMARY, expect: [{ type: "alert", includes: SUMMARY }] },
  ],
  config: {
    sheets: ["Tasks (Task #, Task, Owner, Due, Status)"],
    values: [{ key: "name", value: "Task Tools", note: "MENU: the menu caption" }, { key: "defaultColour", value: "#f4c7c3", note: "MENU: light red" }, { key: "OVERDUE_COLOUR", value: "(Document Property)", note: "set with Settings ▸ Set highlight colour…" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. SpreadsheetApp, Ui and PropertiesService are built-in services.",
  },
  architecture: {
    stages: [
      { id: "menu", label: "Build the menu", kind: "input", highlight: "h1", input: "The spreadsheet opens", output: "Task Tools menu", methods: ["Ui.createMenu()", "Menu.addSubMenu()"], text: "onOpen() simple trigger.", errors: "Script function not found" },
      { id: "overdue", label: "Find overdue tasks", kind: "process", highlight: "h2", input: "Task rows, today", output: "true or false per row", methods: ["Range.getValues()"], text: "Date before today and not done.", errors: "" },
      { id: "colour", label: "Colour rows", kind: "output", highlight: "h3", input: "One colour per cell", output: "Highlighted rows", methods: ["Range.setBackgrounds()"], text: "One write.", errors: "" },
      { id: "prompt", label: "Ask and confirm", kind: "input", highlight: "h4", input: "A task number", output: "Status Done or an alert", methods: ["Ui.prompt()", "Ui.alert()"], text: "OK, Cancel, not found.", errors: "No task … was found" },
      { id: "summary", label: "Summarize", kind: "output", highlight: "h5", input: "Task rows", output: "An alert", methods: ["Ui.alert()"], text: "Counts per owner.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The menu", file: "Code.gs", start: "function onOpen() {", end: "    .addToUi();",
      explain: "onOpen() is a simple trigger, so Google runs it whenever an editor opens the spreadsheet. Each addItem() pairs a caption with the name of a top-level function as a string. addSeparator() draws a line, and addSubMenu() nests a second menu built the same way.",
      why: "People use the tools from the spreadsheet itself, without opening the script editor.",
      input: "The spreadsheet opens", output: "Task Tools ▸ … ▸ Settings ▸ …",
      methods: ["Ui.createMenu()", "Menu.addItem()", "Menu.addSeparator()", "Menu.addSubMenu()", "Menu.addToUi()"], concepts: ["simple triggers", "menus"],
      risks: "A misspelt function name only fails when someone clicks the item (investigation 3).",
      modify: "Add an item for a new function." },
    { id: "h2", title: "Is it overdue?", file: "Code.gs", start: "function isOverdue(r, today) {", end: "  return due instanceof Date && due < today && String(r[TC.status]).trim().toLowerCase() !== \"done\";",
      explain: "A task is overdue when its Due cell holds a real date before today's midnight and its status is not done, whatever its capitals or spaces. A due date typed as text is not a Date, so it never counts.",
      why: "One small rule used by both the highlight and the summary.",
      input: "Due 13 Mar, Open, today 16 Mar", output: "true",
      methods: ["Date comparison", "String.prototype.toLowerCase()"], concepts: ["dates", "validation"],
      risks: "Comparing with new Date() instead of today's midnight would make tasks due today look overdue in the afternoon.",
      modify: "Treat tasks due within two days as at risk." },
    { id: "h3", title: "Colour in one write", file: "Code.gs", start: "  const colours = rows.map(r => new Array(r.length).fill(isOverdue(r, today) ? colour : null));", end: "  sh.getRange(2, 1, rows.length, rows[0].length).setBackgrounds(colours);",
      explain: "A grid of colours the same size as the data is built in memory: the highlight colour for every cell of an overdue row and null (no colour) for the rest. One setBackgrounds() call writes it.",
      why: "One write is fast, and null clears old highlights, so the result is always current.",
      input: "7 rows", output: "3 coloured rows, 4 cleared",
      methods: ["Range.setBackgrounds()"], concepts: ["batch writes"],
      risks: "Only colouring overdue rows would leave yesterday's colours on tasks that are now done.",
      modify: "Use a different colour for tasks without an owner." },
    { id: "h4", title: "Ask, check and confirm", file: "Code.gs", start: "function markTaskDone() {", end: "  return \"done\";",
      explain: "The prompt has OK and Cancel. Cancel ends quietly. The answer is normalized, so t3, T-3 and T-03 all find T-3. A missing or already finished task gets an alert that says why; otherwise Status becomes Done and a toast confirms it.",
      why: "Every path gives feedback, so people trust the menu.",
      input: "T-3", output: "Status Done; toast",
      methods: ["Ui.prompt()", "PromptResponse.getSelectedButton()", "Ui.alert()"], concepts: ["input handling"],
      risks: "Starting findIndex at the header row would let someone \"finish\" the header.",
      modify: "Ask for confirmation with ButtonSet.YES_NO first." },
    { id: "h5", title: "The summary", file: "Code.gs", start: "function summarize(rows, today) {", end: "  return s;",
      explain: "Each row with a task is counted as done or open; open ones are also checked for overdue and added to their owner's count. A blank owner is shown as (nobody).",
      why: "A quick overview without building a pivot table.",
      input: "7 tasks", output: "6 open (3 overdue), 1 done",
      methods: ["Object keys as counters"], concepts: ["aggregation"],
      risks: "Counting empty rows would inflate the totals.",
      modify: "Add the number of tasks due this week." },
  ],
  buildSteps: [
    { title: "Look at the tasks", action: "Open the Data tab and the Tasks sheet.", control: "Data tab", data: "Seven tasks.", expected: "Which tasks are overdue on Monday 16 March?", explain: "T-1, T-3 and T-7.", checkpoint: { label: "The task list is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Tasks", rows: 8 }] } },
    { title: "Find overdue tasks", action: "Write isOverdue(). Click Check Step: it runs highlightOverdue.", control: "Check Step", code: STAGE2, expected: "Three rows light red, the others cleared.", explain: "Date before today, not done.", checkpoint: { label: "Overdue rows are highlighted", cases: [{ dataset: "sample", run: "highlightOverdue", expect: HIGHLIGHT_CHECK }] } },
    { title: "Sort by due date", action: "Write compareDue(). Click Check Step: it runs sortByDue.", control: "Check Step", code: STAGE3, expected: "T-7 first, T-5 last, header kept.", explain: "A compare function.", checkpoint: { label: "Rows are sorted", cases: [{ dataset: "sample", run: "sortByDue", expect: [{ type: "sheetValues", sheet: "Tasks", range: "A1:A8", values: SORTED }] }] } },
    { title: "The summary", action: "Write summarize(). Click Check Step: it runs showSummary.", control: "Check Step", code: STAGE4, expected: "6 open (3 overdue), 1 done.", explain: "Counts per owner.", checkpoint: { label: "The summary is right", cases: [{ dataset: "sample", run: "showSummary", expect: [{ type: "alert", includes: SUMMARY }] }] } },
    { title: "Build the menu", action: "Write onOpen(). Click Check Step: it runs onOpen, then answers the Mark a task done prompt with t3, T-99 and Cancel.", control: "Check Step", code: "@solution", expected: "Task Tools with six items; T-3 is Done; T-99 is not found; Cancel changes nothing.", explain: "Captions, function names and feedback.", checkpoint: { label: "The menu and its prompts work", cases: [{ dataset: "sample", runs: ["onOpen"], expect: [{ type: "menu", name: "Task Tools", items: MENU }] },
      { dataset: "sample", run: "markTaskDone", prompts: ["t3"], expect: [cell("E4", "Done"), { type: "return", value: "done" }, { type: "toast", includes: "T-3 marked done: Order coffee" }] },
      { dataset: "sample", run: "markTaskDone", prompts: ["T-99"], expect: [{ type: "return", value: "not found" }, { type: "alert", includes: "No task T-99 was found." }] },
      { dataset: "sample", run: "markTaskDone", prompts: [null], expect: [{ type: "return", value: "cancelled" }, cell("E4", "Open")] },
    ] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Speakers confirmed", start: "sample", predict: { question: "T-6 is marked Done. What does the summary start with?", choices: ["5 open (3 overdue), 2 done.", "6 open (3 overdue), 1 done.", "5 open (2 overdue), 2 done."], answer: "5 open (3 overdue), 2 done." }, change: "Set Tasks!E7 to Done.", ops: [setCell("E7", "Done")], run: "showSummary", expected: "One fewer open task.", expect: [{ type: "alert", includes: "5 open (3 overdue), 2 done." }], explain: "Done tasks leave the open count." },
    { id: "e2", title: "The room was due earlier", start: "sample", predict: { question: "T-2 is now due Sat 14 March. How many tasks are highlighted?", choices: ["3", "4"], answer: "4" }, change: "Set Tasks!D3 to 2026-03-14.", ops: [setCell("D3", "2026-03-14")], run: "highlightOverdue", expected: "T-2 is overdue too.", expect: [bg("A3", RED), { type: "toast", includes: "4 overdue task(s)" }], explain: "The date decides." },
    { id: "e3", title: "A date for the note", start: "sample", predict: { question: "T-5 gets the due date 1 March. Where does it go after sorting?", choices: ["First", "Last"], answer: "First" }, change: "Set Tasks!D6 to 2026-03-01.", ops: [setCell("D6", "2026-03-01")], run: "sortByDue", expected: "T-5 is the earliest now.", expect: [cell("A2", "T-5")], explain: "Rows with dates come first." },
    { id: "e4", title: "Website done", start: "sample", predict: { question: "T-7 is Done. How many tasks are highlighted?", choices: ["2", "3"], answer: "2" }, change: "Set Tasks!E8 to Done.", ops: [setCell("E8", "Done")], run: "highlightOverdue", expected: "T-7 is no longer highlighted.", expect: [bg("A8", null), { type: "toast", includes: "2 overdue task(s)" }], explain: "Done tasks are never overdue." },
    { id: "e5", title: "A softer colour", start: "sample", predict: { question: "The default colour becomes #ffd966. What colour is T-1?", choices: ["#ffd966", "#f4c7c3"], answer: "#ffd966" }, change: "Set MENU.defaultColour to \"#ffd966\".", patches: [{ file: "Code.gs", find: "  defaultColour: \"#f4c7c3\",", replace: "  defaultColour: \"#ffd966\"," }], run: "highlightOverdue", expected: "Yellow highlights.", expect: [bg("A2", "#ffd966")], explain: "Settings live in one place." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the menu", objective: "Connect menu items to functions.", instructions: "Run onOpen, open the Task Tools menu in the Data tab, try the items, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at onOpen().", "Which function does Show summary run?", "Why is T-6 not highlighted?"], verify: { answers: [{ q: "Which function does Sort by due date run?", accept: ["sortByDue", "sortByDue()"] }, { q: "Why is T-6 not highlighted? (a few words)", accept: ["due today", "it is due today", "not before today", "today", "due date is today"] }, { q: "How many items does the Settings submenu have?", accept: ["2", "two"] }] }, solution: { text: "sortByDue; it is due today, not before today; two." }, explanation: "A menu item is a caption plus a function name." },
    { id: "x2", kind: "modify", title: "Rename the menu", objective: "Change the configuration.", instructions: "Call the menu Team Tasks by changing MENU only.", starter: { dataset: "sample", code: "solution" }, expected: "A Team Tasks menu.", hints: ["Look at the top of Code.gs.", "MENU.name.", "\"Team Tasks\"."], verify: { cases: [{ dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Team Tasks", items: ["Show summary→showSummary"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  name: \"Task Tools\",", replace: "  name: \"Team Tasks\"," }] }, explanation: "Captions belong in configuration." },
    { id: "x3", kind: "build", title: "Due today", objective: "Write a new menu action.", instructions: "Add highlightDueToday(): it colours open tasks due today #fff2cc and logs \"1 task(s) due today.\"", starter: { dataset: "sample", code: "solution" }, expected: "T-6 is light yellow.", hints: ["Copy the pattern of highlightOverdue().", "Compare due.getTime() with today_().getTime().", "setBackground(\"#fff2cc\") on the row."], verify: { cases: [{ dataset: "sample", run: "highlightDueToday", expect: [bg("A7", "#fff2cc"), { type: "log", equals: "1 task(s) due today." }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** True when a task is not done and its due date is before today. */", replace: TODAY_FN + "\n\n/** True when a task is not done and its due date is before today. */" }] }, explanation: "Small helpers make new menu items quick." },
    { id: "x4", kind: "test", title: "Test messy statuses", objective: "Protect isOverdue() with a test.", instructions: "Add a test: a task with status \" done \" (spaces) is not overdue. Verify runs your tests on the real code and on a version that does not trim the status.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["isOverdue(row(new Date(2026, 2, 13), \" done \"), today).", "Expect false.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return due instanceof Date && due < today && String(r[TC.status]).trim().toLowerCase() !== \"done\";", replace: "  return due instanceof Date && due < today && String(r[TC.status]).toLowerCase() !== \"done\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches untrimmed statuses" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"sorting puts dates first, earliest first\"", replace: "    test_(\"a status with spaces still counts as done\", () => {\n      assertEqual_(isOverdue(row(new Date(2026, 2, 13), \" done \"), today), false);\n    }),\n    test_(\"sorting puts dates first, earliest first\"" }] }, explanation: "Typed data is messy; tests keep the tolerance." },
    { id: "x5", kind: "extend", title: "Reopen a task", objective: "Add a prompt-driven menu item.", instructions: "Add reopenTask() (asks for a task number and sets Status back to Open) and a menu item Reopen a task… after Mark a task done….", starter: { dataset: "sample", code: "solution" }, expected: "T-4 is Open again; the menu has the item.", hints: ["Copy markTaskDone().", "setValue(\"Open\").", "addItem(\"Reopen a task…\", \"reopenTask\")."], verify: { cases: [
      { dataset: "sample", run: "reopenTask", prompts: ["T-4"], expect: [cell("E5", "Open"), { type: "return", value: "reopened" }] },
      { dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Task Tools", items: ["Reopen a task…→reopenTask"] }] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "    .addItem(\"Mark a task done…\", \"markTaskDone\")\n", replace: "    .addItem(\"Mark a task done…\", \"markTaskDone\")\n    .addItem(\"Reopen a task…\", \"reopenTask\")\n" }, { file: "Code.gs", find: "/** Shows the number of open, overdue and done tasks, and open tasks per owner. */", replace: REOPEN_FN + "\n\n/** Shows the number of open, overdue and done tasks, and open tasks per owner. */" }] }, explanation: "Every menu item is a function plus one line in onOpen()." },
  ],
  investigations: [
    { id: "d1", title: "An overdue task stays white", scenario: "Someone typed T-1's due date as 13/03/2026. It is clearly overdue, but Highlight overdue tasks skips it.", start: "sample", ops: [setCell("D2", "13/03/2026")], run: "highlightOverdue", expected: "T-1 highlighted", actual: "Ran without an error, but the toast says 2 overdue task(s) and T-1 is white.", symptoms: ["Only one row", "Its date is left-aligned", "Other dates work"], objective: "Find why the date is not recognised.", hints: ["What does isOverdue() check first?", "Is D2 a Date or text?", "Look at the alignment."], cause: { question: "What is the cause?", options: ["The due date is text, not a Date, so it is never compared", "The task is done", "The colour is wrong", "The menu is missing"], answer: 0 }, fix: { solution: false, ops: [setCell("D2", "2026-03-13")] }, verify: { cases: [{ useCurrentState: true, run: "highlightOverdue", expect: [bg("A2", RED)] }] }, explanation: "Dates typed in a format the spreadsheet's locale does not read stay text. Re-enter them as real dates.", prevention: "Add date validation to the Due column." },
    { id: "d2", title: "The header disappeared", scenario: "After a refactor of sortByDue(), the header row vanished and one task appears twice.", start: "sample", patches: [{ file: "Code.gs", find: "  sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);\n  SpreadsheetApp.getActive().toast(\"Sorted \"", replace: "  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);\n  SpreadsheetApp.getActive().toast(\"Sorted \"" }], run: "sortByDue", expected: "Task # in A1", actual: "Ran without an error, but A1 now says T-7 and the last task appears twice.", symptoms: ["Header overwritten", "A duplicate last row", "Order looks right"], objective: "Find where the sorted rows are written.", hints: ["Which row does the data start on?", "Look at getRange() in sortByDue().", "Compare with the original."], cause: { question: "What is the cause?", options: ["The sorted rows are written from row 1 instead of row 2, over the header", "sort() removes the header", "compareDue() is wrong", "setValues() appends"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "sortByDue", expect: [cell("A1", "Task #"), cell("A8", "T-5")] }] }, explanation: "Data starts on row 2; the write must start there too.", prevention: "Keep a test that sorts and checks the header." },
    { id: "d3", title: "Script function not found", scenario: "After a rename, clicking Sort by due date says \"Script function not found: sortByDate\".", start: "sample", patches: [{ file: "Code.gs", find: "    .addItem(\"Sort by due date\", \"sortByDue\")", replace: "    .addItem(\"Sort by due date\", \"sortByDate\")" }], run: "onOpen", expected: "Sort by due date → sortByDue", actual: "The menu builds fine, but the item points at sortByDate, which does not exist.", symptoms: ["Only one item fails", "The error names a function", "onOpen() ran without errors"], objective: "Find why the item cannot run.", hints: ["Read the error's function name.", "Find it in onOpen().", "Compare with the function's real name."], cause: { question: "What is the cause?", options: ["The menu item names a function that does not exist", "The menu has too many items", "sortByDue() has a bug", "onOpen() did not run"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Task Tools", items: ["Sort by due date→sortByDue"] }] }] }, explanation: "Menu items store function names as text, so a typo is only found when someone clicks.", prevention: "Click every menu item after changing onOpen()." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the menu appear without anyone running a function?", options: ["onOpen() is a simple trigger that runs when an editor opens the spreadsheet", "Menus are saved in the sheet", "Apps Script adds menus for every function", "A time trigger adds it"], answer: 0, explain: "Simple triggers run on events.", misconception: "The function name onOpen is what makes it a trigger.", codeRef: "h1", concept: "Simple triggers" },
    { id: "q2", category: "concept", type: "mc", q: "Why does every action end with a toast or an alert?", options: ["People cannot see the script, so feedback tells them what happened", "Apps Script requires it", "To log the run", "To save the sheet"], answer: 0, explain: "Feedback builds trust.", misconception: "Silence looks like nothing happened.", codeRef: "h4", concept: "Feedback" },
    { id: "q3", category: "method", type: "mc", q: "Which call nests a Settings menu inside Task Tools?", options: ["menu.addSubMenu(ui.createMenu(\"Settings\").addItem(…))", "menu.addMenu(\"Settings\")", "ui.createSubMenu(\"Settings\")", "menu.addItem(\"Settings\", menu2)"], answer: 0, explain: "addSubMenu() takes a Menu.", misconception: "The submenu is built with createMenu().", codeRef: "h1", concept: "Submenus" },
    { id: "q4", category: "method", type: "mc", q: "Which call colours a whole block of cells in one write?", options: ["range.setBackgrounds(colours)", "range.setBackground(colours)", "sheet.colour(range)", "range.fill(colours)"], answer: 0, explain: "A 2D array of colours.", misconception: "setBackground() sets one colour for all cells.", codeRef: "h3", concept: "Batch writes" },
    { id: "q5", category: "prediction", type: "predict", q: "Today is 16 March. A task is due 16 March and Open. Is it overdue? (yes or no)", answer: "no", accept: ["no", "No"], explain: "Due before today only.", misconception: "Due today is not late yet.", codeRef: "h2", concept: "Dates" },
    { id: "q6", category: "prediction", type: "predict", q: "Someone types t03 in the Mark a task done prompt. Which task is found?", answer: "T-3", accept: ["T-3", "t-3"], explain: "normalizeId().", misconception: "Leading zeros are dropped.", codeRef: "h4", concept: "Input handling" },
    { id: "q7", category: "debugging", type: "mc", q: "A menu item says Script function not found. What do you check first?", options: ["The function name in addItem() against the real function name", "The spreadsheet's sharing", "The time zone", "The colour"], answer: 0, explain: "Names are strings.", misconception: "The menu itself built fine.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are isOverdue(), compareDue() and summarize() separate from the menu functions?", options: ["They take plain values, so they can be tested without a spreadsheet or a person clicking", "Menus cannot call long functions", "To use less memory", "Apps Script requires helpers"], answer: 0, explain: "Pure helpers are testable.", misconception: "Menu functions need a user; helpers do not.", codeRef: "h5", concept: "Testable design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the menu line: .addItem(\"Show summary\", \"____\")", answer: "showSummary", accept: ["showSummary"], explain: "The function's name as text.", misconception: "No parentheses.", codeRef: "h1", concept: "Menus" },
    { id: "q10", category: "transfer", type: "short", q: "Which menu would help in one of your own spreadsheets?", answer: "Archive finished rows, send a selection to a report sheet, apply standard formatting, insert a timestamp, refresh imported data.", rubric: ["Names the sheet", "Names two actions", "Says what feedback each gives"], explain: "Any repeated chore.", misconception: "Menus are for everyone, not only developers.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "custom spreadsheet menu", focus: "how onOpen() builds the menu, how each item calls a function, and how prompts and alerts give feedback",
    planVars: { WHAT: "an inventory sheet" },
    planTask: "I want a Google Apps Script custom menu for {{WHAT}} with items to highlight problem rows, sort, update a row by its ID through a prompt and show a summary alert.",
    modifyVars: { FEATURES: "Reopen a task; highlight tasks due this week in yellow; ask for confirmation before marking done" },
    modifyTask: "Add these features: {{FEATURES}}. Keep every action's feedback (toast or alert), handle Cancel, and keep the helpers testable.",
    modifyTitle: "Grow the menu", modifyWhen: "When people ask for more one-click tools.",
    symptom: "A menu item says Script function not found",
    constraints: "Menu built in onOpen(); top-level function names; prompts handle Cancel; feedback for every action; batch reads and writes",
  }),
  tests: [
    { id: "t1", name: "Overdue tasks are highlighted and others cleared", kind: "local", dataset: "sample", run: "highlightOverdue", expect: HIGHLIGHT_CHECK, explain: "One write." },
    { id: "t2", name: "Sorting keeps the header and puts blanks last", kind: "local", dataset: "sample", run: "sortByDue", expect: [{ type: "sheetValues", sheet: "Tasks", range: "A1:A8", values: SORTED }, { type: "toast", includes: "Sorted 7 tasks by due date." }], explain: "Header stays." },
    { id: "t3", name: "The summary alert", kind: "local", dataset: "sample", run: "showSummary", expect: [{ type: "alert", includes: SUMMARY }], explain: "Counts per owner." },
    { id: "t4", name: "Marking the same task twice says it is already done", kind: "local", dataset: "sample", runs: ["markTaskDone", "markTaskDone"], prompts: ["T-3"], expect: [cell("E4", "Done"), { type: "return", value: "already done" }, { type: "alert", includes: "T-3 is already done." }], explain: "A second run says so." },
    { id: "t5", name: "A colour setting is checked and used", kind: "local", dataset: "sample", runs: ["setHighlightColour", "highlightOverdue"], prompts: ["#FFD966"], expect: [bg("A2", "#ffd966")], explain: "Stored per spreadsheet." },
    { id: "t6", name: "A wrong colour is refused", kind: "local", dataset: "sample", run: "setHighlightColour", prompts: ["red"], expect: [{ type: "return", value: "invalid" }, { type: "alert", includes: "That is not a colour." }], explain: "Validate input." },
    { id: "t7", name: "Larger data: capitals, text dates and spaces", kind: "local", dataset: "larger", run: "showSummary", expect: [{ type: "alert", includes: "8 open (4 overdue), 2 done." }], explain: "DONE and \" Open \" are handled; a text date is never overdue." },
    { id: "t8", name: "A missing Tasks sheet stops with a clear message", kind: "local", dataset: "invalid", run: "highlightOverdue", expect: [{ type: "throws", message: "Missing sheet Tasks. Run setupTasks() first." }], explain: "Fail clearly." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup and the menu work", kind: "local", dataset: "empty", runs: ["setupTasks", "setupTasks", "onOpen"], expect: [{ type: "menu", name: "Task Tools", items: MENU }, { type: "rowCount", sheet: "Tasks", rows: 6 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Sheets: the menu appears on open", kind: "manual", manual: "Install the script, run setupTasks, reload the spreadsheet and wait a few seconds: Task Tools appears next to Help. Try every item, including Cancel in the prompts. Then remove the menu by deleting onOpen and reloading.", explain: "Simple triggers only run in a real spreadsheet." },
  ],
  extension: {
    title: "Archive finished tasks",
    brief: "Add Archive done tasks to the menu: after a YES_NO confirmation, move every Done row to an Archive sheet (created if missing) and remove it from Tasks, from the bottom up.",
    requirements: ["Ask first with ButtonSet.YES_NO.", "Append to Archive in one setValues() call.", "Toast how many rows were archived."],
    acceptance: ["T-4 moves to Archive.", "Answering No changes nothing.", "All existing tests pass."],
    hints: ["Delete rows from the bottom so row numbers do not shift.", "insertSheet() when Archive is missing.", "Reuse the status rule from isOverdue()."],
  },
  reflection: ["Which chores in your spreadsheets are repeated every day?", "Which actions should ask for confirmation?", "What feedback would you want after each click?", "When is conditional formatting better than a menu action?", "Who should see the menu, and who should not edit the script?"],
  reliability: {
    runTwice: "Highlighting and sorting give the same result the second time; marking a task done twice says it is already done.",
    missingData: "Rows without a task are ignored; a due date typed as text is never overdue; a missing Tasks sheet stops with a message that names setupTasks().",
    serviceFails: "Each action reads once and writes once, so a failure leaves the sheet as it was or fully updated.",
    permissions: "The current spreadsheet and the container UI (menus, prompts and alerts). No other data is used.",
    resources: "Changes Status, row order and background colours in Tasks, and one Document Property for the colour.",
    recovery: "Clear highlights from the Settings submenu; undo (Ctrl+Z) reverses a sort or a status change.",
  },
  install: webInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupTasks() once: it creates a Tasks sheet with five practice tasks.",
    run: "setupTasks, then reload the spreadsheet; Task Tools appears in the menu bar.",
    verify: "Task Tools shows four items, a separator and Settings ▸ two items; Highlight overdue tasks colours the two overdue practice tasks.",
    troubleshoot: [
      { problem: "The menu does not appear", fix: "Reload the spreadsheet and wait a few seconds; onOpen() only runs for people with edit access." },
      { problem: "Nothing is highlighted", fix: "The Due cells must be real dates; re-enter text dates." },
    ],
    reset: "Clear highlights, delete the Tasks sheet and the script's onOpen() if you no longer want the menu.",
  }),
  recording: {
    hook: "In this lesson we'll add a custom menu to Google Sheets with Apps Script, so anyone can highlight, sort and update tasks with one click.",
    objectives: ["Build a menu in onOpen()", "Connect items to functions", "Ask for input and confirm", "Colour and sort rows"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Daily chores.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The tasks", show: "Data tab.", click: "Data tab → Tasks", type: "", highlight: "", explain: "Seven tasks.", expected: "The sheet.", action: { tab: "data" } },
      { title: "The menu code", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Captions and function names.", expected: "onOpen highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Build the menu", show: "Run tab.", click: "Function menu → onOpen → Run", type: "", highlight: "h1", explain: "Task Tools appears.", expected: "The menu above the grid.", action: { tab: "run", run: "onOpen", sheet: "Tasks" } },
      { title: "Overdue rule", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Before today, not done.", expected: "isOverdue highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Highlight", show: "Run tab.", click: "Run Application", type: "", highlight: "h3", explain: "Three red rows.", expected: "The toast.", action: { tab: "run", run: "highlightOverdue", sheet: "Tasks" } },
      { title: "Ask for input", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "OK, Cancel, not found.", expected: "markTaskDone highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "An experiment", show: "Experiment 2.", click: "Experiments → The room was due earlier", type: "", highlight: "h2", explain: "Dates decide.", expected: "Four rows.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Script function not found", type: "", highlight: "h1", explain: "Names are text.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the menu", type: "", highlight: "", explain: "More tools.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a custom menu. Next, we'll open an HTML sidebar that talks to the script.",
    optional: "Show the larger dataset: a due date typed as text is never overdue.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupTasks.", "Reload the spreadsheet.", "Use Task Tools.", "Try Cancel in a prompt.", "Remove the menu if not needed."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Custom Menu in Google Sheets",
    alt: "Add One-Click Task Tools to Google Sheets with Apps Script",
    thumbnail: "A Google Sheet with an open Task Tools menu and red overdue rows, text \"Your own menu\".",
    chapters: ["Daily chores", "onOpen and simple triggers", "Menu items and submenus", "Finding overdue tasks", "Colouring in one write", "Sorting rows", "Prompts and alerts", "Debug a missing function", "Extend with AI"],
  },
  officialReferences: [
    { label: "Custom menus in Google Workspace", url: "https://developers.google.com/apps-script/guides/menus" },
    { label: "Ui class", url: "https://developers.google.com/apps-script/reference/base/ui" },
    { label: "Dialogs and sidebars (alerts and prompts)", url: "https://developers.google.com/apps-script/guides/dialogs" },
    { label: "Simple triggers", url: "https://developers.google.com/apps-script/guides/triggers" },
  ],
  glossary: [
    ["Custom menu", "A menu added to the menu bar by a script."],
    ["Simple trigger", "A function such as onOpen() that runs automatically on an event."],
    ["Submenu", "A menu nested inside another menu."],
    ["Toast", "A short, non-blocking message in the corner of the spreadsheet."],
    ["Prompt", "A dialog that asks for text with buttons such as OK and Cancel."],
    ["Document Properties", "Key-value settings stored with one document."],
  ],
};
