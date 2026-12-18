// Project 55 — Spreadsheet-Powered Contact Management Application. Authored lesson content.
// Source code lives in collections/06-web-applications/project-055-contact-management-web-app/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-055-contact-management-web-app/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s55.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { validateContact: S.validateContact, updateContact_: S.updateContact_ });
const STAGE3 = stubFunctions(SRC, { updateContact_: S.updateContact_ });

const H = ["ID", "Name", "Email", "Phone", "Company", "Tags", "Updated"];
const ROWS = [H,
  ["C-1", "Ana Silva", "ana.silva@example.com", "416-555-0101", "Northwind", "client", "2026-03-02"],
  ["C-2", "Ben Okafor", "ben@contoso.example", "", "Contoso", "supplier", "2026-02-20"],
  ["C-3", "Keiko Tanaka", "keiko.t@example.org", "647 555 0199", "Fabrikam", "client, vip", "2026-03-10"],
  ["C-4", "Dana Roy", "dana.roy@example.com", "", "", "partner", "2026-01-15"]];
const LARGER = ROWS.concat([
  ["C-7", " Zoe  Park ", "ZOE.PARK@example.com", "", "Litware", "Client", ""],
  ["", "", "", "", "", "", ""],
  ["", "Unfiled person", "unfiled@example.com", "", "", "", ""],
  ["C-5", "Lee Chen", "lee@example.com", "", "Litware", "partner", "2026-03-11"]]);
const ds = (label, sheets) => ({ label, sheets });
const item = (id, name, email, phone, company, tags, updated) => ({ id, name, email, phone, company, tags, updated });
const ANA = item("C-1", "Ana Silva", "ana.silva@example.com", "416-555-0101", "Northwind", "client", "2 Mar 2026");
const BEN = item("C-2", "Ben Okafor", "ben@contoso.example", "", "Contoso", "supplier", "20 Feb 2026");
const DANA = item("C-4", "Dana Roy", "dana.roy@example.com", "", "", "partner", "15 Jan 2026");
const KEIKO = item("C-3", "Keiko Tanaka", "keiko.t@example.org", "647 555 0199", "Fabrikam", "client, vip", "10 Mar 2026");
const ALL = { items: [ANA, BEN, DANA, KEIKO], shown: 4, total: 4 };
const CLIENTS = { items: [ANA, KEIKO], shown: 2, total: 4 };
const NEW = { name: "Lee Chen", email: "LEE@Example.com", phone: "", company: "Litware", tags: "Client, client" };
const EDIT = { id: "C-2", name: "Ben Okafor", email: "ben@contoso.example", phone: "416-555-0142", company: "Contoso", tags: "supplier" };
const DUP = { name: "A Silva", email: "Ana.Silva@example.com" };
const cell = (a1, value) => ({ type: "cell", sheet: "Contacts", a1, value });
const rows = n => ({ type: "rowCount", sheet: "Contacts", rows: n });
const PAGE = { type: "html", kind: "webapp", title: "Contacts", includes: ["<h1>Contacts</h1>", "id=\"contact-form\"", "maxlength=\"60\"", "google.script.run"] };
const TAGS_FN = `/** Called from the page: every tag in use, once, sorted. */
function getTags() {
  const tags = rows_().map(r => normalizeTags(r[CC.tags])).join(", ").split(", ").filter(Boolean);
  return Array.from(new Set(tags)).sort();
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens the web app", "doGet() returns App.html; AppJs calls listContacts(\"\")"],
  ["Server", "listContacts(\"\")", "4 contacts sorted by name, dates as text"],
  ["Browser", "Types client in Search", "listContacts(\"client\") → Showing 2 of 4 contacts"],
  ["Browser", "Saves Lee Chen", "saveContact(form) → validateContact() → lower-case email, tags client"],
  ["Server", "LockService.getScriptLock()", "waitLock → no duplicate email → addContact_() → C-5"],
  ["Browser", "Edit C-2, new phone", "saveContact(form with id C-2) → updateContact_() writes row 3"],
]);

export default {
  number: 55,
  difficulty: "Intermediate",
  learningMinutes: 75,
  quickVideoMinutes: 12,
  completeVideoMinutes: 28,
  description: "A contact manager web app on top of a Contacts sheet. The page searches as you type, lists the matching contacts and has one form for adding and editing. The server tidies every field, refuses invalid emails and phones, refuses an email that another contact already uses, and writes under a script lock so two people saving at once cannot take the same ID. Private helpers end in an underscore so the browser cannot call them.",
  problem: "A shared contact sheet collects duplicates, emails in capitals, phone numbers with letters and rows edited halfway. People with view access to the sheet also see columns they should not change.",
  audience: "Small teams that keep clients, suppliers, volunteers or members in a sheet and want a simple, safe way to search and edit them.",
  value: "A search-and-edit app that keeps the sheet tidy and unique, with server-side rules no visitor can skip.",
  preview: "With the sample data the Contacts sheet has four contacts. The app shows Showing 4 of 4 contacts, sorted by name. Typing client shows Ana Silva and Keiko Tanaka. Saving Lee Chen with LEE@Example.com and tags \"Client, client\" adds C-5 with lee@example.com and the tag client. Editing Ben Okafor's phone updates row 3. Saving a new contact with Ana's email in capitals is refused: \"ana.silva@example.com is already used by C-1 Ana Silva.\"",
  prerequisites: ["Project 54 (doGet, templates and deployment).", "Project 52 (google.script.run with handlers)."],
  services: ["HtmlService", "SpreadsheetApp", "LockService", "Utilities", "google.script.run (browser side)"],
  learningObjectives: [
    "Build a single-page web app that loads its data with google.script.run after the page opens.",
    "Use one form and one server function for both adding and editing records.",
    "Validate, normalize and de-duplicate data on the server.",
    "Protect writes with LockService so simultaneous saves cannot collide.",
    "Keep helper functions private with a trailing underscore.",
    "Search across several columns with every word required.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.every()", text: "All search words must match." },
      { name: "Array.prototype.find()", text: "Another contact with the same email." },
      { name: "try … finally", text: "The lock is always released, even after an error." },
      { name: "Debouncing (browser side)", text: "setTimeout waits 250 ms after typing before searching." },
      { name: "Set", text: "Unique tags." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "One save at a time for everyone using the app." },
      { name: "Lock.waitLock(ms)", text: "Waits for the lock or throws after the timeout." },
      { name: "Range.setValues()", text: "Updates a contact's cells in one call." },
      { name: "google.script.run", text: "Search and save without reloading the page." },
    ],
    classes: [
      { name: "Contact row", text: "ID, Name, Email, Phone, Company, Tags, Updated." },
      { name: "Item sent to the browser", text: "The same fields as text; Updated formatted." },
    ],
    methods: [
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "A lock shared by all users of the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Lock.waitLock(timeoutInMillis)", returns: "void", params: "Integer", text: "Waits for the lock; throws if it cannot get it in time.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock#waitLock(Integer)" },
      { name: "Lock.releaseLock()", returns: "void", params: "", text: "Lets the next save run.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock#releaseLock()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes several cells at once.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "google.script.run", returns: "google.script.run", params: "", text: "Calls listContacts() and saveContact().", context: "HTML Service pages", doc: "https://developers.google.com/apps-script/guides/html/reference/run" },
    ],
    mistakes: [
      "Comparing emails without lower-casing them, so Ana@ and ana@ become two contacts.",
      "Trusting the hidden id field: the server must check that it exists.",
      "Forgetting to release the lock after an error (use finally).",
      "Naming helpers without _ so visitors can call them directly.",
      "Searching for the whole query as one string instead of word by word.",
    ],
    limitations: [
      "The list is reloaded after each save; it does not update when someone else edits the sheet.",
      "Contacts are personal data: everyone who can open the app can read all of them, so choose Who has access carefully.",
      "In the simulator the lock always succeeds immediately because there is only one user.",
    ],
  },
  requirements: [
    "Contacts sheet: ID, Name, Email, Phone, Company, Tags, Updated.",
    "doGet(e): App.html with an optional ?q= search.",
    "listContacts(query): contacts with an ID and a name matching every word, sorted by name, plus shown and total counts.",
    "validateContact(form): required name and email, email format, phone with at least 7 digits and no letters, tidy tags.",
    "saveContact(form): under a script lock, refuse an email used by another contact, then add (no id) or update (id).",
    "App.html: search as you type, a list with Edit buttons, one form for new and edited contacts, messages for every result.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the web app (?q= to search)", file: "Code.gs" },
    { name: "listContacts", label: "Called by the page: search contacts", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupContacts", label: "Create the Contacts sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: search, validation, locking and writes" },
    { name: "App.html", path: "solution/App.html", role: "The page: search, list and form" },
    { name: "AppJs.html", path: "solution/AppJs.html", role: "Browser side: JavaScript for searching, editing and saving" },
    { name: "AppCss.html", path: "solution/AppCss.html", role: "Browser side: styles (two columns on wide screens)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for validation, tags, search and IDs" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a Contacts sheet with practice contacts" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scope and web app settings (only myself)", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Contacts",
  outputSheet: "Contacts",
  datasets: {
    sample: ds("Sample (4 contacts)", { Contacts: ROWS }),
    larger: ds("Larger (spaces, capitals, an empty row, a row without an ID, IDs out of order)", { Contacts: LARGER }),
    invalid: ds("Invalid (the sheet is called People)", { People: ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The app (simulated web app)", dataset: "sample", run: "doGet", text: "Contacts with a search box, the list and the New contact form.", expect: [PAGE] },
    { label: "What the page receives from listContacts()", dataset: "sample", run: "listContacts", text: JSON.stringify(ALL), expect: [{ type: "return", value: ALL }] },
  ],
  uiJourneys: [
    { name: "the list loads sorted by name", run: "doGet", steps: [{ expect: ["#count", "Showing 4 of 4 contacts"] }, { expectCount: ["#list li", 4] }, { expect: ["#list li", "Ana Silva · ana.silva@example.com · Northwind"] }] },
    { name: "searching as you type", run: "doGet", steps: [{ expectCount: ["#list li", 4] }, { fill: ["#q", "client"] }, { expect: ["#count", "Showing 2 of 4 contacts"] }, { expectCount: ["#list li", 2] }] },
    { name: "?q= starts with a search", run: "doGet", query: "q=fabrikam", steps: [{ expect: ["#count", "Showing 1 of 4 contacts"] }, { expect: ["#list li", "Keiko Tanaka"] }] },
    { name: "adding a contact tidies it", run: "doGet", steps: [{ expectCount: ["#list li", 4] }, { fill: ["#name", "Lee Chen"] }, { fill: ["#email", "LEE@Example.com"] }, { fill: ["#tags", "Client, client"] }, { click: "#save-btn" }, { expect: ["#msg.ok", "Added C-5: Lee Chen"] }, { expectCell: ["Contacts", "C6", "lee@example.com"] }, { expectCell: ["Contacts", "F6", "client"] }, { expectCount: ["#list li", 5] }] },
    { name: "editing updates the same row", run: "doGet", steps: [{ expectCount: ["#list li", 4] }, { click: "#list button[data-id='C-2']" }, { expect: ["#form-title", "Edit C-2"] }, { fill: ["#phone", "416-555-0142"] }, { click: "#save-btn" }, { expect: ["#msg.ok", "Updated C-2: Ben Okafor"] }, { expectCell: ["Contacts", "D3", "416-555-0142"] }, { expectCell: ["Contacts", "A6", ""] }] },
    { name: "a used email is refused", run: "doGet", steps: [{ expectCount: ["#list li", 4] }, { fill: ["#name", "A Silva"] }, { fill: ["#email", "Ana.Silva@example.com"] }, { click: "#save-btn" }, { expect: ["#msg.error", "ana.silva@example.com is already used by C-1 Ana Silva."] }, { expectCell: ["Contacts", "A6", ""] }] },
  ],
  config: {
    sheets: ["Contacts (ID, Name, Email, Phone, Company, Tags, Updated)"],
    values: [{ key: "maxName", value: "60", note: "CM: longest name, for the page and the server" }, { key: "dateFormat", value: "d MMM yyyy", note: "CM: Updated as text" }, { key: "lockMs", value: "10000", note: "CM: how long a save waits for the lock" }, { key: "webapp", value: "USER_DEPLOYING, MYSELF", note: "appsscript.json: personal data, so only you until you decide otherwise" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp, LockService and Utilities are built-in services.",
  },
  architecture: {
    stages: [
      { id: "page", label: "Serve the page", kind: "input", highlight: "h1", input: "A visit, maybe ?q=", output: "App.html", methods: ["doGet(e)", "HtmlTemplate.evaluate()"], text: "The page loads its data afterwards.", errors: "" },
      { id: "search", label: "Search on the server", kind: "data", highlight: "h2", input: "The search text", output: "Plain items with counts", methods: ["Range.getValues()", "Array.prototype.every()"], text: "Every word must match.", errors: "Missing sheet Contacts" },
      { id: "validate", label: "Validate and tidy", kind: "process", highlight: "h3", input: "The form", output: "Errors or clean values", methods: ["RegExp.prototype.test()"], text: "Lower-case emails, unique tags.", errors: "Email must look like …" },
      { id: "lock", label: "Lock and check duplicates", kind: "process", highlight: "h4", input: "Clean values", output: "Permission to write", methods: ["LockService.getScriptLock()", "Lock.waitLock()"], text: "One save at a time.", errors: "… is already used by …" },
      { id: "write", label: "Add or update", kind: "output", highlight: "h5", input: "Values and an optional ID", output: "A new or changed row", methods: ["Sheet.appendRow()", "Range.setValues()"], text: "Private helpers.", errors: "Contact … was not found" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A page that loads its own data", file: "AppJs.html", start: "  function load() {", end: "      .listContacts(q.value);",
      explain: "doGet() only sends the empty page. As soon as it opens, this browser-side function asks the server for the contacts with google.script.run, and again whenever the search changes or a save succeeds. The search box starts with ?q= from the address, filled in by the template.",
      why: "The page opens quickly and updates parts of itself without reloading.",
      input: "q.value = \"client\"", output: "render({ items, shown: 2, total: 4 })",
      methods: ["google.script.run.withSuccessHandler()"], concepts: ["single-page app", "asynchronous calls"],
      risks: "Without a failure handler a missing sheet would leave Loading… forever.",
      modify: "Show a spinner while loading." },
    { id: "h2", title: "Search every word", file: "Code.gs", start: "function matches(r, query) {", end: "  return words.every(w => text.indexOf(w) >= 0);",
      explain: "The search is split into words and every word must appear somewhere in the name, email, company or tags, ignoring capitals. \"fabrikam vip\" finds Keiko even though the two words are in different columns. An empty search matches everyone.",
      why: "People type a few words they remember, in any order.",
      input: "\"FABRIKAM vip\"", output: "true for Keiko Tanaka",
      methods: ["String.prototype.split()", "Array.prototype.every()"], concepts: ["search"],
      risks: "Searching for the whole text as one string fails for two words (investigation 3).",
      modify: "Also search the phone number." },
    { id: "h3", title: "Validate and normalize", file: "Code.gs", start: "function validateContact(form) {", end: "  } };",
      explain: "Names lose extra spaces, emails are lower-cased and checked for a name@domain.tld shape, phones need at least 7 digits and no letters, and tags are tidied by normalizeTags(). The hidden id field is kept as text; it decides between adding and updating.",
      why: "Normalized data makes duplicates detectable and the sheet consistent.",
      input: "\" LEE@Example.com \", \"Client, client\"", output: "\"lee@example.com\", \"client\"",
      methods: ["String.prototype.toLowerCase()", "RegExp.prototype.test()"], concepts: ["validation", "normalization"],
      risks: "Keeping capitals in emails lets duplicates through (investigation 1).",
      modify: "Require a company for contacts tagged client." },
    { id: "h4", title: "Lock, then check for duplicates", file: "Code.gs", start: "  const lock = LockService.getScriptLock();", end: "    lock.releaseLock();",
      explain: "waitLock() makes saves from different people run one after another. Inside the lock the sheet is read fresh, an email used by another contact is refused, and the add or update happens. finally releases the lock even when an error is thrown.",
      why: "Without a lock two people adding at the same second could both get C-5.",
      input: "Two saves at once", output: "One waits for the other",
      methods: ["LockService.getScriptLock()", "Lock.waitLock()", "Lock.releaseLock()"], concepts: ["concurrency", "duplicates"],
      risks: "Reading the rows before taking the lock would check stale data.",
      modify: "Use tryLock() and tell the person to try again." },
    { id: "h5", title: "Private helpers write the row", file: "Code.gs", start: "function updateContact_(sh, rows, v) {", end: "  return { id: v.id, message: \"Updated \" + v.id + \": \" + v.name };",
      explain: "Functions whose names end in _ cannot be called with google.script.run, so the only way to change a contact is through saveContact(), which validates and locks first. updateContact_() checks the ID exists and writes the six cells in one setValues() call, with a new Updated time.",
      why: "The browser gets two doors (list and save), not five.",
      input: "{ id: \"C-2\", phone: \"416-555-0142\" }", output: "Row 3 updated",
      methods: ["Range.setValues()"], concepts: ["private functions", "security"],
      risks: "An unknown ID from an old page is refused instead of writing somewhere random.",
      modify: "Keep the previous values in a History sheet." },
  ],
  buildSteps: [
    { title: "Look at the contacts", action: "Open the Data tab and the Contacts sheet. Open App.html and AppJs.html in the Code tab.", control: "Data tab", data: "Four contacts.", expected: "Which contacts are clients?", explain: "Ana Silva and Keiko Tanaka.", checkpoint: { label: "The contacts are loaded", noCode: true, expect: [rows(5)] } },
    { title: "Search and list", action: "Write listContacts(). Click Check Step: it lists everyone, then searches for client.", control: "Check Step", code: STAGE2, expected: "4 contacts by name; 2 clients.", explain: "Plain items with counts.", checkpoint: { label: "The page gets the right contacts", cases: [{ dataset: "sample", run: "listContacts", client: true, expect: [{ type: "return", value: ALL }] }, { dataset: "sample", run: "listContacts", args: ["client"], client: true, expect: [{ type: "return", value: CLIENTS }] }] } },
    { title: "Validate and add", action: "Write validateContact(). Click Check Step: it adds Lee Chen and tries Ana's email again.", control: "Check Step", code: STAGE3, expected: "C-5 with a lower-case email; the duplicate is refused.", explain: "Normalize, then compare.", checkpoint: { label: "New contacts are clean and unique", cases: [{ dataset: "sample", run: "saveContact", args: [NEW], client: true, expect: [cell("A6", "C-5"), cell("C6", "lee@example.com"), cell("F6", "client"), { type: "return", value: { id: "C-5", message: "Added C-5: Lee Chen" } }] }, { dataset: "sample", run: "saveContact", args: [DUP], client: true, expect: [{ type: "throws", message: "ana.silva@example.com is already used by C-1 Ana Silva." }, rows(5)] }] } },
    { title: "Edit a contact", action: "Write updateContact_(). Click Check Step, then Run Application and edit Ben Okafor in the simulated web app.", control: "Check Step", code: "@solution", expected: "Row 3 gets the new phone; no new row.", explain: "Find by ID, write in one call.", checkpoint: { label: "Edits change the same row", cases: [{ dataset: "sample", run: "saveContact", args: [EDIT], client: true, expect: [cell("D3", "416-555-0142"), rows(5), { type: "return", value: { id: "C-2", message: "Updated C-2: Ben Okafor" } }] }, { dataset: "sample", run: "saveContact", args: [Object.assign({}, EDIT, { id: "C-9", email: "c9@example.com" })], client: true, expect: [{ type: "throws", message: "Contact C-9 was not found. Reload the page." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Ana becomes a VIP", start: "sample", predict: { question: "Ana's tags become \"client, vip\". Does she appear for the search vip?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Contacts!F2 to client, vip.", ops: [{ op: "setCell", sheet: "Contacts", a1: "F2", value: "client, vip" }], run: "listContacts", expected: "Ana's item carries the new tags.", expect: [{ type: "returnIncludes", text: "\"company\":\"Northwind\",\"tags\":\"client, vip\"" }], explain: "The sheet is the source of truth." },
    { id: "e2", title: "A row without a name", start: "sample", predict: { question: "Dana's name is cleared. What is the total now?", choices: ["3", "4"], answer: "3" }, change: "Clear Contacts!B5.", ops: [{ op: "setCell", sheet: "Contacts", a1: "B5", value: "" }], run: "listContacts", expected: "\"total\":3", expect: [{ type: "returnIncludes", text: "\"shown\":3,\"total\":3" }], explain: "Rows need an ID and a name." },
    { id: "e3", title: "A new first name", start: "sample", predict: { question: "Ana Silva is renamed Zara Silva. Who is first in the list?", choices: ["Ben Okafor", "Zara Silva"], answer: "Ben Okafor" }, change: "Set Contacts!B2 to Zara Silva.", ops: [{ op: "setCell", sheet: "Contacts", a1: "B2", value: "Zara Silva" }], run: "listContacts", expected: "Ben first, Zara last.", expect: [{ type: "returnIncludes", text: "{\"items\":[{\"id\":\"C-2\"" }], explain: "Sorted by name on the server." },
    { id: "e4", title: "Another title", start: "sample", predict: { question: "CM.title becomes \"Client contacts\". What does the page heading say?", choices: ["Client contacts", "Contacts"], answer: "Client contacts" }, change: "Set CM.title to \"Client contacts\".", patches: [{ file: "Code.gs", find: "  title: \"Contacts\",", replace: "  title: \"Client contacts\"," }], run: "doGet", expected: "Heading and tab title change.", expect: [{ type: "html", kind: "webapp", title: "Client contacts", includes: "<h1>Client contacts</h1>" }], explain: "Template values." },
    { id: "e5", title: "ISO dates", start: "sample", predict: { question: "CM.dateFormat becomes \"yyyy-MM-dd\". How does Ana's Updated value read?", choices: ["2026-03-02", "2 Mar 2026"], answer: "2026-03-02" }, change: "Set CM.dateFormat to \"yyyy-MM-dd\".", patches: [{ file: "Code.gs", find: "  dateFormat: \"d MMM yyyy\",", replace: "  dateFormat: \"yyyy-MM-dd\"," }], run: "listContacts", expected: "\"updated\":\"2026-03-02\"", expect: [{ type: "returnIncludes", text: "\"updated\":\"2026-03-02\"" }], explain: "Formatting on the server." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Doors into the sheet", objective: "Explain what the browser can and cannot call.", instructions: "Read Code.gs and AppJs.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which functions does AppJs.html call?", "What does a trailing _ mean?", "Which service makes saves wait?"], verify: { answers: [{ q: "Which server function does the Save button call?", accept: ["saveContact", "saveContact()"] }, { q: "Can the browser call addContact_() directly? (yes or no)", accept: ["no", "No"] }, { q: "Which service makes two saves run one after another?", accept: ["LockService", "LockService.getScriptLock()", "lock service"] }] }, solution: { text: "saveContact; no (names ending in _ are private); LockService." }, explanation: "Only two server functions are open to the page." },
    { id: "x2", kind: "modify", title: "Shorter names", objective: "Change a limit through configuration.", instructions: "Allow names of at most 40 characters by changing CM only.", starter: { dataset: "sample", code: "solution" }, expected: "A 45-character name is refused.", hints: ["Look at the top of Code.gs.", "maxName.", "40."], verify: { cases: [{ dataset: "sample", run: "saveContact", args: [{ name: "Alexandra Catherine Montgomery-Fitzgerald Jr", email: "alex@example.com" }], client: true, expect: [{ type: "throws", message: "Name must be at most 40 characters." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxName: 60,", replace: "  maxName: 40," }] }, explanation: "The template's maxlength uses the same value." },
    { id: "x3", kind: "build", title: "Tag suggestions", objective: "Write a server function for the page.", instructions: "Add getTags(): every tag in use once, sorted. The sample gives [\"client\", \"partner\", \"supplier\", \"vip\"].", starter: { dataset: "sample", code: "solution" }, expected: "Four tags.", hints: ["rows_() and CC.tags.", "normalizeTags() tidies each cell.", "Join, split, Set, sort."], verify: { cases: [{ dataset: "sample", run: "getTags", client: true, expect: [{ type: "return", value: ["client", "partner", "supplier", "vip"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the page with the form: adds a contact (no id) or updates one (with id). */", replace: TAGS_FN + "\n\n/** Called from the page with the form: adds a contact (no id) or updates one (with id). */" }] }, explanation: "A <datalist> could offer these while typing." },
    { id: "x4", kind: "test", title: "Test letters in phones", objective: "Protect the phone rule with a test.", instructions: "Add a test: the phone \"416-555-0101 ext 5\" (enough digits, but letters) is refused with \"Phone must have at least 7 digits and no letters.\" Verify runs your tests on the real code and on a version that only counts digits.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["validateContact({ name: \"a\", email: \"a@example.com\", phone: \"416-555-0101 ext 5\" }).errors.", "Expect one error.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (phone && (!/^[+()\\d\\s.-]+$/.test(phone) || phone.replace", replace: "  if (phone && (phone.replace" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches letters in phones" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"tags are trimmed, lower-cased and unique\"", replace: "    test_(\"letters in a phone are refused\", () => {\n      assertEqual_(validateContact({ name: \"a\", email: \"a@example.com\", phone: \"416-555-0101 ext 5\" }).errors, [\"Phone must have at least 7 digits and no letters.\"]);\n    }),\n    test_(\"tags are trimmed, lower-cased and unique\"" }] }, explanation: "Both halves of a rule need a test." },
    { id: "x5", kind: "extend", title: "Filter by tag", objective: "Add a second search parameter.", instructions: "Give listContacts() a second parameter tag: when it is set, only contacts that have exactly that tag are listed (vip → Keiko only). The page could offer it as a select.", starter: { dataset: "sample", code: "solution" }, expected: "shown 1 for vip; 4 without a tag.", hints: ["function listContacts(query, tag).", "r[CC.tags] split by commas, normalized.", "Leave total unchanged."], verify: { cases: [
      { dataset: "sample", run: "listContacts", args: ["", "VIP"], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":1", "Keiko Tanaka"] }] },
      { dataset: "sample", run: "listContacts", args: ["", "client"], client: true, expect: [{ type: "returnIncludes", text: "\"shown\":2" }] },
    ] }, solution: { patches: [
      { file: "Code.gs", find: "function listContacts(query) {", replace: "function listContacts(query, tag) {" },
      { file: "Code.gs", find: "  const items = all.filter(r => matches(r, query))\n", replace: "  const wanted = normalizeTags(tag);\n  const items = all.filter(r => matches(r, query))\n    .filter(r => !wanted || normalizeTags(r[CC.tags]).split(\", \").indexOf(wanted) >= 0)\n" },
    ] }, explanation: "Exact filters complement free-text search." },
  ],
  investigations: [
    { id: "d1", title: "Two Ana Silvas", scenario: "After a change to validateContact(), someone saved Ana.Silva@example.com and the sheet now has two contacts for Ana.", start: "sample", patches: [{ file: "Code.gs", find: "  const email = String(form.email || \"\").trim().toLowerCase();", replace: "  const email = String(form.email || \"\").trim();" }], run: "listContacts", expected: "ana.silva@example.com is already used by C-1 Ana Silva.", actual: "The contact is saved as C-5 with Ana.Silva@example.com.", symptoms: ["Only emails typed with capitals", "Exact copies are still refused", "No error"], objective: "Find why the duplicate check missed it.", hints: ["What does the sheet side of the comparison look like?", "And the form side?", "Which line used to lower-case it?"], cause: { question: "What is the cause?", options: ["The form's email is no longer lower-cased, so it never equals the lower-cased sheet value", "The lock was not taken", "Emails cannot be compared", "The sheet is sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "saveContact", args: [DUP], client: true, expect: [{ type: "throws", message: "ana.silva@example.com is already used by C-1 Ana Silva." }] }] }, explanation: "Normalize before comparing, and store the normalized value.", prevention: "Keep the test that expects lee@example.com from LEE@Example.com." },
    { id: "d2", title: "Ben's own email is \"already used\"", scenario: "After a refactor, editing Ben Okafor fails with \"ben@contoso.example is already used by C-2 Ben Okafor.\" New contacts still work.", start: "sample", patches: [{ file: "Code.gs", find: "    id: String(form.id || \"\").trim(),", replace: "    id: \"\"," }], run: "listContacts", expected: "Updated C-2: Ben Okafor", actual: "ben@contoso.example is already used by C-2 Ben Okafor.", symptoms: ["Only when editing", "The message names the same contact", "Adding works"], objective: "Find why an edit looks like a new contact.", hints: ["What decides between add and update?", "Is the hidden id still in the value?", "How does the duplicate check skip the contact itself?"], cause: { question: "What is the cause?", options: ["validateContact() drops the id, so the edit is treated as a new contact whose email belongs to C-2", "The email is invalid", "The lock timed out", "Ben's row is missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "saveContact", args: [EDIT], client: true, expect: [cell("D3", "416-555-0142")] }] }, explanation: "The id travels from the hidden field through validation to the update; losing it changes the meaning of the save.", prevention: "Add a test that validateContact keeps the id." },
    { id: "d3", title: "Two-word searches find nothing", scenario: "After the search was \"simplified\", typing keiko finds Keiko, but keiko vip finds nobody.", start: "sample", patches: [{ file: "Code.gs", find: "  return words.every(w => text.indexOf(w) >= 0);", replace: "  return text.indexOf(String(query || \"\").toLowerCase()) >= 0;" }], run: "listContacts", expected: "Showing 1 of 4 contacts", actual: "Showing 0 of 4 contacts for keiko vip.", symptoms: ["One word works", "Two words in different columns fail", "No error"], objective: "Find how the search compares.", hints: ["Is \"keiko vip\" a substring of the combined text?", "What did words.every() do?", "Try fabrikam vip too."], cause: { question: "What is the cause?", options: ["The whole query is searched as one string, so words from different columns never match together", "vip is not a tag", "The search is case-sensitive", "The sheet is empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "listContacts", args: ["keiko vip"], client: true, expect: [{ type: "returnIncludes", text: "\"shown\":1" }] }] }, explanation: "Split the query into words and require each one.", prevention: "Keep the matches() test with \"FABRIKAM vip\"." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the page call listContacts() after it opens instead of doGet() printing the list?", options: ["The same call can refresh the list after a search or a save without reloading the page", "doGet() cannot read sheets", "Templates cannot loop", "It is required for web apps"], answer: 0, explain: "One data path for every update.", misconception: "Both work; this one avoids reloads.", codeRef: "h1", concept: "Single-page apps" },
    { id: "q2", category: "concept", type: "mc", q: "What does LockService.getScriptLock() protect against here?", options: ["Two people saving at the same moment and taking the same ID or email", "Visitors reading the sheet", "Invalid emails", "Slow searches"], answer: 0, explain: "Concurrency.", misconception: "Locks do not validate.", codeRef: "h4", concept: "Locks" },
    { id: "q3", category: "method", type: "mc", q: "How do you make sure the lock is released when saveContact() throws?", options: ["Release it in a finally block", "Call releaseLock() before throwing in every branch", "Locks release themselves immediately", "Use waitLock(0)"], answer: 0, explain: "try … finally.", misconception: "Locks are held until released or the script ends.", codeRef: "h4", concept: "Error handling" },
    { id: "q4", category: "method", type: "mc", q: "Which name keeps a server function from being called with google.script.run?", options: ["addContact_", "_addContact", "privateAddContact", "addContactPrivate"], answer: 0, explain: "A trailing underscore.", misconception: "Leading underscores are not private.", codeRef: "h5", concept: "Private functions" },
    { id: "q5", category: "prediction", type: "predict", q: "The form has tags \" VIP ,client,, vip\". What is stored?", answer: "vip, client", accept: ["vip, client"], explain: "Trimmed, lower-cased, unique, in order.", misconception: "Order follows first use.", codeRef: "h3", concept: "Normalization" },
    { id: "q6", category: "prediction", type: "predict", q: "With the sample data, how many contacts does the search \"example.com\" show?", answer: "2", accept: ["2", "two"], explain: "Ana and Dana; Ben and Keiko use other domains.", misconception: "Email is part of the searched text.", codeRef: "h2", concept: "Search" },
    { id: "q7", category: "debugging", type: "mc", q: "Editing a contact says its own email is already used by itself. What do you check first?", options: ["Whether the id reaches the server, so the duplicate check can skip the contact itself", "The phone format", "The lock timeout", "The search box"], answer: 0, explain: "The id decides add or update.", misconception: "The email is fine.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the web app deployed with access Only myself by default?", options: ["Contacts are personal data; widen access only when you have decided who may see them", "Web apps cannot be shared", "It runs faster", "Locks need it"], answer: 0, explain: "Privacy first.", misconception: "Anyone with access sees every contact.", codeRef: "h1", concept: "Security" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so a save waits up to 10 seconds: lock.____(10000);", answer: "waitLock", accept: ["waitLock"], explain: "Lock.waitLock().", misconception: "tryLock() returns false instead of throwing.", codeRef: "h4", concept: "Locks" },
    { id: "q10", category: "transfer", type: "short", q: "Which list in your own work would benefit from a search-and-edit web app?", answer: "Volunteers, members, suppliers, equipment, students, rooms.", rubric: ["Names the unique field", "Names the normalization", "Says who should have access"], explain: "Any list edited by several people.", misconception: "Not only contacts.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "contact manager web app", focus: "how searching, validation, the lock and the private helpers work together, and which code runs in the browser",
    planVars: { WHAT: "volunteers" },
    planTask: "I want a Google Apps Script web app to manage {{WHAT}} in a sheet: search as you type across several columns, one form for adding and editing, server-side validation and normalization, unique emails, LockService around writes, private helpers ending in _, and plain values for the browser.",
    modifyVars: { FEATURES: "Tag suggestions; a tag filter; a History sheet of changes" },
    modifyTask: "Add these features: {{FEATURES}}. Keep every write inside saveContact() under the lock, keep helpers private, and return only plain values.",
    modifyTitle: "Grow the contact manager", modifyWhen: "When the team relies on it daily.",
    symptom: "Editing a contact says its own email is already used",
    constraints: "Browser code in AppJs.html; server code in Code.gs; google.script.run with handlers; normalized emails and tags; LockService with finally; private helpers end in _; access limited to the people who need it",
  }),
  tests: [
    { id: "t1", name: "The app opens", kind: "local", dataset: "sample", run: "doGet", expect: [PAGE], explain: "doGet and the template." },
    { id: "t2", name: "The page receives every contact, sorted", kind: "local", dataset: "sample", run: "listContacts", client: true, expect: [{ type: "return", value: ALL }], explain: "Plain items." },
    { id: "t3", name: "Search needs every word", kind: "local", dataset: "sample", run: "listContacts", args: ["FABRIKAM vip"], client: true, expect: [{ type: "return", value: { items: [KEIKO], shown: 1, total: 4 } }], explain: "Across columns." },
    { id: "t4", name: "A new contact is tidied and gets the next ID", kind: "local", dataset: "sample", run: "saveContact", args: [NEW], client: true, expect: [cell("A6", "C-5"), cell("B6", "Lee Chen"), cell("C6", "lee@example.com"), cell("F6", "client")], explain: "Normalized." },
    { id: "t5", name: "An edit changes only its row", kind: "local", dataset: "sample", run: "saveContact", args: [EDIT], client: true, expect: [cell("D3", "416-555-0142"), cell("C3", "ben@contoso.example"), rows(5)], explain: "Update by ID." },
    { id: "t6", name: "A used email is refused in any capitals", kind: "local", dataset: "sample", run: "saveContact", args: [DUP], client: true, expect: [{ type: "throws", message: "ana.silva@example.com is already used by C-1 Ana Silva." }, rows(5)], explain: "Unique emails." },
    { id: "t7", name: "Larger data: rows without an ID or name are skipped", kind: "local", dataset: "larger", run: "listContacts", args: ["client"], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":3,\"total\":6", "\"name\":\"Zoe Park\""] }, { type: "returnIncludes", text: "Unfiled person", not: true }], explain: "Clean list." },
    { id: "t8", name: "Larger data: the next ID follows the highest", kind: "local", dataset: "larger", run: "saveContact", args: [{ name: "Max Weber", email: "max@example.com" }], client: true, expect: [{ type: "returnIncludes", text: "Added C-8: Max Weber" }], explain: "IDs out of order." },
    { id: "t9", name: "A missing sheet gives a clear error", kind: "local", dataset: "invalid", run: "listContacts", client: true, expect: [{ type: "throws", message: "Missing sheet Contacts. Run setupContacts() first." }], explain: "The failure handler shows it." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t11", name: "Setup creates the contacts once", kind: "local", dataset: "empty", runs: ["setupContacts", "setupContacts"], expect: [rows(4)], explain: "Idempotent setup." },
    { id: "t12", name: "Real deployment: search, add and edit", kind: "manual", manual: "Install the files, run setupContacts, open Deploy → Test deployments → /dev. Search, add a contact, edit one, and try a used email in capitals. Then open the app in two browser windows and save in both at nearly the same time: both rows get different IDs.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "Archive instead of delete",
    brief: "Add an Archive button: archiveContact(id) sets a Status column to Archived, and listContacts() hides archived contacts unless ?archived=1 is used.",
    requirements: ["Never delete rows.", "Run under the same lock.", "Show archived contacts in grey when listed."],
    acceptance: ["Archiving C-4 hides Dana Roy.", "?archived=1 shows her again.", "All existing tests pass."],
    hints: ["Add Status as column H.", "Treat an empty Status as Active.", "Keep archiveContact public and its helper private."],
  },
  reflection: ["Which of your lists has duplicates today, and which field would make them unique?", "Who should be able to see and change the data?", "What happens when two people edit the same record?", "Which server functions should the browser be able to call?", "How will you undo a wrong edit?"],
  reliability: {
    runTwice: "Saving the same new contact twice is refused the second time (same email); saving the same edit twice simply writes the same values.",
    missingData: "Missing or invalid names, emails and phones are refused with messages; rows without an ID or a name are skipped in the list; a missing sheet gives a clear error.",
    serviceFails: "If the lock cannot be taken in 10 seconds waitLock() throws and the page shows the error; nothing is written.",
    permissions: "Only the current spreadsheet. The web app runs as you; visitors never get access to the spreadsheet itself.",
    resources: "Appends rows and updates contact rows in Contacts. Never deletes rows.",
    recovery: "Use File → Version history in the spreadsheet to restore earlier values.",
  },
  install: webInstall({
    files: ["Code.gs", "App.html", "AppJs.html", "AppCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupContacts() once: it creates a Contacts sheet with three practice contacts at example addresses.",
    run: "Deploy → Test deployments → Web app → open the /dev URL. Add ?q=client to start with a search.",
    verify: "The practice contacts are listed; searching, adding and editing change the sheet; a used email is refused.",
    troubleshoot: [
      { problem: "Lock timeout: another process was holding the lock for too long", fix: "Someone else was saving; try again. Raise CM.lockMs only if saves are slow." },
      { problem: "The page shows Loading… forever", fix: "Open the browser console (F12): a server error or a Date in a returned value is the usual cause." },
    ],
    reset: "Archive the deployment, then delete the Contacts sheet if it only holds practice data.",
    webApp: { executeAs: "me", access: "Only myself. Contacts are personal data: widen access to Anyone within your organization only for the people who need it.", notes: "listContacts() returns every contact to anyone who can open the app, so access is the real privacy control." },
    ui: false,
  }),
  recording: {
    hook: "In this lesson we'll build a contact manager web app on a Google Sheet, with search, editing, validation and locking.",
    objectives: ["Load data with google.script.run", "Search every word", "Validate and normalize", "Lock writes"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Duplicates and messy contacts.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The contacts", show: "Data tab.", click: "Data tab → Contacts", type: "", highlight: "", explain: "Four contacts.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the app", show: "Run tab.", click: "Run Application", type: "", highlight: "h1", explain: "The page loads its own data.", expected: "Showing 4 of 4 contacts.", action: { tab: "run", run: "doGet", sheet: "Contacts" } },
      { title: "Loading data", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "google.script.run after the page opens.", expected: "load() highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Search", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Every word.", expected: "matches highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Validate", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Normalize first.", expected: "validateContact highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Lock", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "One save at a time.", expected: "The lock highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Add and edit", show: "Run tab.", click: "Add Lee Chen, edit Ben", type: "LEE@Example.com", highlight: "h5", explain: "Private helpers write.", expected: "Rows 6 and 3 change.", action: { tab: "run", run: "doGet", sheet: "Contacts" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Ben's own email is already used", type: "", highlight: "h3", explain: "The missing id.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the contact manager", type: "", highlight: "", explain: "Tags and history.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a contact manager. Next, we'll manage inventory with stock movements and low-stock alerts.",
    optional: "Show the larger dataset: a row without an ID and capitals in an email.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add App, AppJs and AppCss as HTML files.", "Run setupContacts.", "Deploy → Test deployments → open /dev.", "Search, add and edit.", "Try a used email in capitals.", "Deploy for Only myself."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Contact Manager Web App on Google Sheets",
    alt: "Search, Add and Edit Sheet Records Safely with Apps Script",
    thumbnail: "A two-column web app with a contact list and an edit form, text \"Search · Edit · Lock\".",
    chapters: ["Messy shared contacts", "A page that loads its data", "Searching every word", "One form for add and edit", "Validation and normalization", "Unique emails", "LockService", "Private helpers", "Extend with AI"],
  },
  officialReferences: [
    { label: "Lock Service", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "HTML Service: communicate with server functions (private functions)", url: "https://developers.google.com/apps-script/guides/html/communication#private_functions" },
    { label: "Web Apps (Apps Script guide)", url: "https://developers.google.com/apps-script/guides/web" },
    { label: "Class Range: setValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
  ],
  glossary: [
    ["Single-page app", "A page that loads once and updates parts of itself with server calls."],
    ["Normalization", "Storing values in one standard form, such as lower-case emails."],
    ["Script lock", "A lock shared by everyone using the script, so critical code runs one at a time."],
    ["Private function", "A server function whose name ends in _, which google.script.run cannot call."],
    ["Debounce", "Waiting until typing pauses before acting."],
    ["Upsert", "One operation that adds a record or updates it if it exists."],
  ],
};
