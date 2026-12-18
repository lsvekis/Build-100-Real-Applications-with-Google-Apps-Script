// Project 58 — Searchable Document Resource Portal. Authored lesson content.
// Source code lives in collections/06-web-applications/project-058-document-resource-portal/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-058-document-resource-portal/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s58.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { scoreResource: S.scoreResource, safeUrl: S.safeUrl });
const STAGE3 = stubFunctions(SRC, { safeUrl: S.safeUrl });

const H = ["ID", "Title", "Type", "Audience", "Topic", "URL", "Status", "Updated", "Summary"];
const DOC = "https://docs.google.com/document/d/EXAMPLE-";
const ROWS = [H,
  ["R-01", "Expense policy", "Policy", "All staff", "Finance", DOC + "01", "Approved", "2026-02-10", "How to claim travel and meal expenses."],
  ["R-02", "Travel request form", "Form", "All staff", "Travel", "https://docs.google.com/forms/d/EXAMPLE-02", "Approved", "2026-01-20", "Request approval before booking travel."],
  ["R-03", "Budget template", "Template", "Managers", "Finance", "https://docs.google.com/spreadsheets/d/EXAMPLE-03", "Approved", "2026-03-02", "Quarterly budget planning sheet."],
  ["R-04", "Onboarding guide", "Guide", "All staff", "People", DOC + "04", "Approved", "2026-02-25", "First week checklist for new staff and their managers."],
  ["R-05", "Expense policy (old)", "Policy", "All staff", "Finance", DOC + "05", "Retired", "2025-06-01", "Replaced by R-01."],
  ["R-06", "Remote work policy draft", "Policy", "All staff", "People", DOC + "06", "Draft", "2026-03-10", "Under review."],
  ["R-07", "Performance review guide", "Guide", "Managers", "People", DOC + "07", "Approved", "2026-01-12", "How to prepare and run reviews."],
  ["R-08", "Laptop request form", "Form", "All staff", "IT", "http://example.com/laptop", "Approved", "2026-03-05", "Ask for a new or replacement laptop."]];
const MANAGERS = [["Manager email"], ["ana@example.com"], ["Keiko@Example.com"]];
const LARGER = ROWS.concat([
  ["R-09", " Holiday calendar ", "guide", "all staff", "People", " https://drive.google.com/file/d/EXAMPLE-09 ", " approved ", "2026-03-11", "Public holidays and office closures."],
  ["", "", "", "", "", "", "", "", ""],
  ["R-10", "", "Policy", "All staff", "IT", DOC + "10", "Approved", "2026-03-01", "A row without a title."],
  ["R-11", "Security checklist", "Guide", "Contractors", "IT", DOC + "11", "Approved", "2026-02-02", "For an audience nobody has yet."]]);
const ds = (label, sheets) => ({ label, sheets });
const item = (id, title, type, topic, summary, url, updated) => ({ id, title, type, topic, summary, url, updated });
const R01 = item("R-01", "Expense policy", "Policy", "Finance", "How to claim travel and meal expenses.", DOC + "01", "10 Feb 2026");
const R02 = item("R-02", "Travel request form", "Form", "Travel", "Request approval before booking travel.", "https://docs.google.com/forms/d/EXAMPLE-02", "20 Jan 2026");
const R04 = item("R-04", "Onboarding guide", "Guide", "People", "First week checklist for new staff and their managers.", DOC + "04", "25 Feb 2026");
const R08 = item("R-08", "Laptop request form", "Form", "IT", "Ask for a new or replacement laptop.", "", "5 Mar 2026");
const ALL = { items: [R01, R08, R04, R02], shown: 4, total: 4, types: ["Form", "Guide", "Policy"], role: "staff" };
const TRAVEL = { items: [R02, R01], shown: 2, total: 4, types: ["Form", "Guide", "Policy"], role: "staff" };
const PAGE = { type: "html", kind: "webapp", title: "Resource portal", includes: ["<h1>Resource portal</h1>", "id=\"results\"", "google.script.run"] };
const RECENT_FN = `/** Called from the page: titles of visible resources updated in the last 30 days, newest first. */
function getRecentlyUpdated() {
  const role = roleFor(Session.getActiveUser().getEmail(), managers_());
  const now = new Date();
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
  return rows_().filter(r => isVisible(r, role) && r[RC.updated] instanceof Date && r[RC.updated] >= since)
    .sort((a, b) => b[RC.updated] - a[RC.updated])
    .map(r => String(r[RC.title]).trim());
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens the portal", "doGet() returns Portal.html; the script calls searchResources(\"\", \"\")"],
  ["Server", "Session.getActiveUser()", "learner@example.com is not in Managers → role staff"],
  ["Server", "isVisible()", "8 rows → 4 visible: drafts, retired and Managers resources are never sent"],
  ["Server", "safeUrl()", "R-08's http://example.com link is withheld: \"Link pending review\""],
  ["Browser", "Types travel", "scoreResource(): Travel request form 6, Expense policy 1 → 2 results"],
  ["Server (ana@example.com)", "role manager", "6 visible, including Budget template and Performance review guide"],
]);

export default {
  number: 58,
  difficulty: "Intermediate",
  learningMinutes: 70,
  quickVideoMinutes: 11,
  completeVideoMinutes: 26,
  description: "A searchable portal for approved documents listed in a Resources sheet. The server decides what each person may see: only Approved resources, Managers resources only for people in the Managers sheet, and links only when they point to Google Docs or Drive. Results are ranked by where the search words appear (title, topic, summary). The browser never receives drafts, retired documents or resources for other audiences, so nothing can leak through the page.",
  problem: "Staff search shared drives and old emails for the right policy or form, find outdated copies and drafts, and managers' documents sit in the same folder as everyone else's.",
  audience: "Teams, schools and organizations that keep an index of official documents in a sheet.",
  value: "One place to find the current, approved version of a document, filtered on the server by status and audience.",
  preview: "With the sample data the Resources sheet lists eight documents. A staff member sees four: Expense policy, Laptop request form, Onboarding guide and Travel request form. The Laptop form's link is withheld (\"Link pending review\") because it is not a Google Docs or Drive address. Searching travel ranks Travel request form first. ana@example.com, listed in Managers, also sees the Budget template and the Performance review guide.",
  prerequisites: ["Project 55 (search in a web app).", "Project 54 (deployment and who has access)."],
  services: ["HtmlService", "SpreadsheetApp", "Session", "Utilities", "google.script.run (browser side)"],
  learningObjectives: [
    "Filter data on the server by status and audience before anything reaches the browser.",
    "Decide a person's role from Session.getActiveUser() and a list in the sheet.",
    "Rank search results with weighted matches.",
    "Allow only safe link addresses in a page.",
    "Explain why hiding something with CSS or browser code is not access control.",
    "Pre-fill a search from ?q= and ?type=.",
  ],
  concepts: {
    js: [
      { name: "Weighted scoring", text: "Title 3, topic 2, summary 1 per word." },
      { name: "for … of with early return", text: "A word found nowhere ends the scoring at 0." },
      { name: "Sorting with a tie-breaker", text: "Score first, then title." },
      { name: "Array.prototype.some()", text: "Is the link one of the allowed prefixes?" },
      { name: "rel=\"noopener\" (browser side)", text: "Opens documents in a new tab safely." },
    ],
    services: [
      { name: "Session.getActiveUser().getEmail()", text: "Who is asking, for the role." },
      { name: "Range.getValues()", text: "Resources and Managers." },
      { name: "Utilities.formatDate()", text: "Updated dates as text." },
      { name: "google.script.run", text: "Searches without reloading." },
    ],
    classes: [
      { name: "Resource row", text: "ID, Title, Type, Audience, Topic, URL, Status, Updated, Summary." },
      { name: "Item sent to the browser", text: "Only id, title, type, topic, summary, a safe url and updated." },
    ],
    methods: [
      { name: "Session.getActiveUser()", returns: "User", params: "", text: "The person using the app, when available.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
      { name: "User.getEmail()", returns: "String", params: "", text: "Their email address, or \"\" when policy does not allow it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/user#getEmail()" },
      { name: "Range.getValues()", returns: "Object[][]", params: "", text: "Reads the index.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Updated as text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The portal page.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
    ],
    mistakes: [
      "Sending every row and hiding drafts in the browser: anyone can read the network response.",
      "Trusting a role sent by the page instead of asking Session on the server.",
      "Comparing emails or statuses without normalizing capitals and spaces.",
      "Checking links with indexOf(prefix) >= 0, which accepts any address that merely contains it.",
      "Treating an empty email as a manager.",
    ],
    limitations: [
      "The portal lists documents; people still need sharing permission on each document to open it.",
      "Session.getActiveUser() returns an email only when the deployment and domain allow it; everyone else is treated as staff.",
      "In the simulator the visitor is learner@example.com unless a test sets another user.",
    ],
  },
  requirements: [
    "Resources sheet: ID, Title, Type, Audience (All staff or Managers), Topic, URL, Status, Updated, Summary. Managers sheet: emails in column A.",
    "roleFor(email, managers): manager or staff.",
    "isVisible(r, role): Approved only; Managers resources only for managers.",
    "scoreResource(r, words): weighted, every word required.",
    "safeUrl(url): only Google Docs and Drive addresses.",
    "searchResources(query, type): visible, matching, ranked items with types, counts and the role.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the portal (?q= and ?type=)", file: "Code.gs" },
    { name: "searchResources", label: "Called by the page: search", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupResources", label: "Create the Resources and Managers sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: roles, visibility, ranking and safe links" },
    { name: "Portal.html", path: "solution/Portal.html", role: "The page: search box, type filter and results" },
    { name: "PortalJs.html", path: "solution/PortalJs.html", role: "Browser side: searching and drawing results" },
    { name: "PortalCss.html", path: "solution/PortalCss.html", role: "Browser side: styles" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for roles, visibility, scores and links" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates practice Resources and a Managers list" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and web app settings", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Resources",
  outputSheet: "Resources",
  datasets: {
    sample: ds("Sample (8 resources, 2 managers)", { Resources: ROWS, Managers: MANAGERS }),
    larger: ds("Larger (spaces and lower case, an empty row, a row without a title, an unknown audience)", { Resources: LARGER, Managers: MANAGERS }),
    invalid: ds("Invalid (the sheet is called Documents)", { Documents: ROWS, Managers: MANAGERS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The portal (simulated web app)", dataset: "sample", run: "doGet", text: "Resource portal with a search box, a type filter and the results list.", expect: [PAGE] },
    { label: "What a staff member's page receives", dataset: "sample", run: "searchResources", text: JSON.stringify(ALL), expect: [{ type: "return", value: ALL }] },
  ],
  uiJourneys: [
    { name: "staff see four approved resources", run: "doGet", steps: [{ expect: ["#count", "4 of 4 resources"] }, { expect: ["#role", "Staff"] }, { expectCount: ["#results li", 4] }, { expect: ["#results li", "Link pending review"] }] },
    { name: "searching ranks the best match first", run: "doGet", steps: [{ expectCount: ["#results li", 4] }, { fill: ["#q", "travel"] }, { expect: ["#count", "2 of 4 resources"] }, { expect: ["#results li:first-child", "Travel request form"] }] },
    { name: "the type filter", run: "doGet", steps: [{ expectCount: ["#results li", 4] }, { select: ["#type", "Form"] }, { expect: ["#count", "2 of 4 resources"] }] },
    { name: "?q= and ?type= pre-fill the search", run: "doGet", query: "q=expense&type=policy", steps: [{ expect: ["#count", "1 of 4 resources"] }, { expect: ["#results li", "Expense policy"] }] },
    { name: "a missing sheet is reported", run: "doGet", dataset: "invalid", steps: [{ expect: ["#count.error", "Missing sheet Resources. Run setupResources() first."] }] },
  ],
  config: {
    sheets: ["Resources (ID, Title, Type, Audience, Topic, URL, Status, Updated, Summary)", "Managers (column A: manager emails)"],
    values: [{ key: "allowedLinks", value: "https://docs.google.com/, https://drive.google.com/", note: "RP: link prefixes that may be shown" }, { key: "weights", value: "title 3, topic 2, summary 1", note: "RP: ranking" }, { key: "dateFormat", value: "d MMM yyyy", note: "RP: Updated as text" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp, Session and Utilities are built-in services. The documents themselves are not opened by the script.",
  },
  architecture: {
    stages: [
      { id: "who", label: "Who is asking?", kind: "input", highlight: "h1", input: "Session.getActiveUser()", output: "staff or manager", methods: ["Session.getActiveUser()"], text: "Decided on the server.", errors: "" },
      { id: "visible", label: "What may they see?", kind: "process", highlight: "h2", input: "Status and Audience", output: "Visible rows only", methods: ["String.prototype.toLowerCase()"], text: "Drafts never leave the server.", errors: "" },
      { id: "rank", label: "Rank the matches", kind: "process", highlight: "h3", input: "Search words", output: "Scores", methods: ["Array.prototype.sort()"], text: "Title matches first.", errors: "" },
      { id: "links", label: "Safe links", kind: "data", highlight: "h4", input: "URL cells", output: "Allowed links or \"\"", methods: ["Array.prototype.some()"], text: "Prefix check.", errors: "" },
      { id: "show", label: "Show results", kind: "output", highlight: "h5", input: "Plain items", output: "The list", methods: ["google.script.run"], text: "textContent and noopener.", errors: "Missing sheet Resources" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The role comes from the server", file: "Code.gs", start: "function roleFor(email, managers) {", end: "  return e && managers.indexOf(e) >= 0 ? \"manager\" : \"staff\";",
      explain: "searchResources() asks Session.getActiveUser() for the visitor's email on the server and compares it, lower-cased, with the Managers list. The page never says who it is or what role it has, so nobody can claim to be a manager by changing browser code. An empty email is always staff.",
      why: "Access decisions must use information the visitor cannot change.",
      input: "\"ana@example.com\"", output: "\"manager\"",
      methods: ["Session.getActiveUser()", "String.prototype.toLowerCase()"], concepts: ["identity", "access control"],
      risks: "A Managers entry typed with capitals is missed if the list is not lower-cased (investigation 2).",
      modify: "Read roles from a column instead of a separate sheet." },
    { id: "h2", title: "Filter before sending", file: "Code.gs", start: "function isVisible(r, role) {", end: "  return audience === \"all staff\" || (audience === \"managers\" && role === \"manager\");",
      explain: "A row is visible only when its Status is Approved and its Audience is All staff, or Managers for a manager. Unknown audiences are visible to nobody. Rows that fail are dropped on the server, so drafts and other audiences never appear in any response.",
      why: "Anything sent to the browser can be read with the developer tools, hidden or not.",
      input: "R-06 Draft, R-03 Managers", output: "Both hidden from staff",
      methods: ["String.prototype.trim()"], concepts: ["access control", "least privilege"],
      risks: "Removing the status check publishes drafts (investigation 1).",
      modify: "Add an IT audience for a third role." },
    { id: "h3", title: "Weighted ranking", file: "Code.gs", start: "function scoreResource(r, words) {", end: "  return total;",
      explain: "Each search word adds 3 if it is in the title, 2 in the topic and 1 in the summary. A word that appears nowhere makes the score 0, so every word must match. Results are sorted by score, then by title, so the most relevant documents come first.",
      why: "People expect the document named after their search to be at the top.",
      input: "[\"travel\"]", output: "Travel request form 6, Expense policy 1",
      methods: ["String.prototype.indexOf()"], concepts: ["search", "ranking"],
      risks: "Adding scores without requiring every word returns too much.",
      modify: "Give exact title matches a bonus." },
    { id: "h4", title: "Only safe links", file: "Code.gs", start: "function safeUrl(url) {", end: "  return RP.allowedLinks.some(prefix => u.indexOf(prefix) === 0) ? u : \"\";",
      explain: "A link is passed to the page only when it starts with an allowed prefix: Google Docs or Drive. Anything else, including http:// links and javascript: addresses, becomes \"\" and the page shows Link pending review.",
      why: "A sheet edited by many people could otherwise send visitors anywhere.",
      input: "\"http://example.com/laptop\"", output: "\"\"",
      methods: ["Array.prototype.some()"], concepts: ["allow lists", "security"],
      risks: "indexOf(prefix) >= 0 accepts any address that only contains the prefix (investigation 3).",
      modify: "Allow your intranet's address too." },
    { id: "h5", title: "Draw results safely", file: "PortalJs.html", start: "    data.items.forEach(function (it) {", end: "      results.appendChild(li);",
      explain: "Browser-side code builds each result with textContent, so titles from the sheet cannot become HTML. Links open in a new tab with rel=\"noopener\", and a resource without a safe link shows its title as plain text with Link pending review.",
      why: "The page shows exactly what the server sent, nothing more.",
      input: "R-08 with url \"\"", output: "Plain title and a note",
      methods: ["document.createElement()", "Node.textContent"], concepts: ["browser side", "safe DOM"],
      risks: "innerHTML with titles from the sheet could run injected markup.",
      modify: "Highlight the search words in titles." },
  ],
  buildSteps: [
    { title: "Look at the index", action: "Open the Data tab: Resources and Managers. Open Portal.html in the Code tab.", control: "Data tab", data: "Eight resources, two managers.", expected: "Which resources should staff see?", explain: "R-01, R-02, R-04 and R-08.", checkpoint: { label: "The index is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Resources", rows: 9 }, { type: "rowCount", sheet: "Managers", rows: 3 }] } },
    { title: "Who sees what", action: "Write isVisible(). Click Check Step: it searches as staff and as ana@example.com.", control: "Check Step", code: STAGE2, expected: "4 for staff, 6 for a manager, never a draft.", explain: "Filter on the server.", checkpoint: { label: "Each role gets the right resources", cases: [{ dataset: "sample", run: "searchResources", client: true, expect: [{ type: "returnIncludes", text: "\"shown\":4,\"total\":4" }, { type: "returnIncludes", text: ["Remote work", "Budget template"], not: true }] }, { dataset: "sample", run: "searchResources", user: "ana@example.com", client: true, expect: [{ type: "returnIncludes", text: ["\"total\":6", "Budget template", "\"role\":\"manager\""] }] }] } },
    { title: "Rank the results", action: "Write scoreResource(). Click Check Step: it searches for travel.", control: "Check Step", code: STAGE3, expected: "Travel request form first, then Expense policy.", explain: "Weighted matches.", checkpoint: { label: "The best match comes first", cases: [{ dataset: "sample", run: "searchResources", args: ["travel"], client: true, expect: [{ type: "returnIncludes", text: ["{\"items\":[{\"id\":\"R-02\"", "\"shown\":2,"] }] }] } },
    { title: "Safe links", action: "Write safeUrl(). Click Check Step, then Run Application and search the simulated portal.", control: "Check Step", code: "@solution", expected: "R-08's link is withheld.", explain: "An allow list.", checkpoint: { label: "Only safe links reach the page", cases: [{ dataset: "sample", run: "searchResources", client: true, expect: [{ type: "return", value: ALL }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "The draft is approved", start: "sample", predict: { question: "R-06's Status becomes Approved. How many resources do staff see?", choices: ["5", "4"], answer: "5" }, change: "Set Resources!G7 to Approved.", ops: [{ op: "setCell", sheet: "Resources", a1: "G7", value: "Approved" }], run: "searchResources", expected: "\"total\":5", expect: [{ type: "returnIncludes", text: "\"shown\":5,\"total\":5" }], explain: "Publishing is a change in the sheet." },
    { id: "e2", title: "A Drive link for the laptop form", start: "sample", predict: { question: "R-08's URL becomes a drive.google.com address. Is the link shown?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Resources!F9 to https://drive.google.com/file/d/EXAMPLE-08.", ops: [{ op: "setCell", sheet: "Resources", a1: "F9", value: "https://drive.google.com/file/d/EXAMPLE-08" }], run: "searchResources", expected: "The link is passed to the page.", expect: [{ type: "returnIncludes", text: "\"url\":\"https://drive.google.com/file/d/EXAMPLE-08\"" }], explain: "It starts with an allowed prefix." },
    { id: "e3", title: "Another title", start: "sample", predict: { question: "RP.title becomes \"Policy library\". What is the heading?", choices: ["Policy library", "Resource portal"], answer: "Policy library" }, change: "Set RP.title to \"Policy library\".", patches: [{ file: "Code.gs", find: "  title: \"Resource portal\",", replace: "  title: \"Policy library\"," }], run: "doGet", expected: "Policy library.", expect: [{ type: "html", kind: "webapp", title: "Policy library", includes: "<h1>Policy library</h1>" }], explain: "Template values." },
    { id: "e4", title: "The budget for everyone", start: "sample", predict: { question: "R-03's Audience becomes All staff. Do staff see the Budget template?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Resources!D4 to All staff.", ops: [{ op: "setCell", sheet: "Resources", a1: "D4", value: "All staff" }], run: "searchResources", expected: "Budget template appears.", expect: [{ type: "returnIncludes", text: "Budget template" }], explain: "Audience is data." },
    { id: "e5", title: "Allow example.com", start: "sample", predict: { question: "\"http://example.com/\" is added to RP.allowedLinks. Is R-08's link shown?", choices: ["Yes", "No"], answer: "Yes" }, change: "Add http://example.com/ to RP.allowedLinks.", patches: [{ file: "Code.gs", find: "  allowedLinks: [\"https://docs.google.com/\", \"https://drive.google.com/\"],", replace: "  allowedLinks: [\"https://docs.google.com/\", \"https://drive.google.com/\", \"http://example.com/\"]," }], run: "searchResources", expected: "\"url\":\"http://example.com/laptop\"", expect: [{ type: "returnIncludes", text: "\"url\":\"http://example.com/laptop\"" }], explain: "The allow list is configuration; keep it short." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Where access is decided", objective: "Explain server-side access control.", instructions: "Read Code.gs and PortalJs.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which function drops drafts?", "Where does the email come from?", "What does the page show without a safe link?"], verify: { answers: [{ q: "Which function decides whether a row may be sent to the page?", accept: ["isVisible", "isVisible()"] }, { q: "Which service tells the server who the visitor is?", accept: ["Session", "Session.getActiveUser()", "getActiveUser"] }, { q: "Would hiding drafts with CSS be safe? (yes or no)", accept: ["no", "No"] }] }, solution: { text: "isVisible; Session.getActiveUser(); no — the data would still reach the browser." }, explanation: "Access control happens before sending, on the server." },
    { id: "x2", kind: "modify", title: "ISO dates", objective: "Change the configuration.", instructions: "Show Updated as 2026-02-10 by changing RP only.", starter: { dataset: "sample", code: "solution" }, expected: "\"updated\":\"2026-02-10\"", hints: ["Look at the top of Code.gs.", "dateFormat.", "\"yyyy-MM-dd\"."], verify: { cases: [{ dataset: "sample", run: "searchResources", expect: [{ type: "returnIncludes", text: "\"updated\":\"2026-02-10\"" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"d MMM yyyy\",", replace: "  dateFormat: \"yyyy-MM-dd\"," }] }, explanation: "Formatting is configuration." },
    { id: "x3", kind: "build", title: "Recently updated", objective: "Write a role-aware server function.", instructions: "Add getRecentlyUpdated(): titles of resources this person may see that were updated in the last 30 days, newest first. Staff get [\"Laptop request form\", \"Onboarding guide\"].", starter: { dataset: "sample", code: "solution" }, expected: "Two titles for staff.", hints: ["Use roleFor() and isVisible() like searchResources().", "30 days before today_ at midnight.", "Sort by the Updated date, newest first."], verify: { cases: [{ dataset: "sample", run: "getRecentlyUpdated", client: true, expect: [{ type: "return", value: ["Laptop request form", "Onboarding guide"] }] }, { dataset: "sample", run: "getRecentlyUpdated", user: "ana@example.com", client: true, expect: [{ type: "return", value: ["Laptop request form", "Budget template", "Onboarding guide"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** \"manager\" when the email is in the Managers list (any capitals); otherwise \"staff\". */", replace: RECENT_FN + "\n\n/** \"manager\" when the email is in the Managers list (any capitals); otherwise \"staff\". */" }] }, explanation: "Every server function that returns data must apply the same visibility rules." },
    { id: "x4", kind: "test", title: "Test a disguised link", objective: "Protect safeUrl() with a test.", instructions: "Add a test: \"https://evil.example/?next=https://docs.google.com/\" gives \"\". Verify runs your tests on the real code and on a version that only checks whether the prefix appears somewhere.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(safeUrl(\"https://evil.example/?next=https://docs.google.com/\"), \"\").", "The prefix must be at the start.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "u.indexOf(prefix) === 0", replace: "u.indexOf(prefix) >= 0" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches disguised links" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"items are plain text values\"", replace: "    test_(\"a link that only contains an allowed address is refused\", () => {\n      assertEqual_(safeUrl(\"https://evil.example/?next=https://docs.google.com/\"), \"\");\n    }),\n    test_(\"items are plain text values\"" }] }, explanation: "Security rules need tests for the tricky cases." },
    { id: "x5", kind: "extend", title: "Filter by topic", objective: "Add a server-side filter.", instructions: "Give searchResources() a third parameter topic (any capitals): finance gives only the Expense policy for staff.", starter: { dataset: "sample", code: "solution" }, expected: "shown 1 for finance.", hints: ["function searchResources(query, type, topic).", "Filter like type.", "Keep total unchanged."], verify: { cases: [
      { dataset: "sample", run: "searchResources", args: ["", "", "finance"], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":1,\"total\":4", "Expense policy"] }] },
      { dataset: "sample", run: "searchResources", args: ["", "", "People"], client: true, expect: [{ type: "returnIncludes", text: "\"shown\":1," }] },
    ] }, solution: { patches: [
      { file: "Code.gs", find: "function searchResources(query, type) {", replace: "function searchResources(query, type, topic) {" },
      { file: "Code.gs", find: "    .filter(r => !wanted || String(r[RC.type]).trim().toLowerCase() === wanted)\n", replace: "    .filter(r => !wanted || String(r[RC.type]).trim().toLowerCase() === wanted)\n    .filter(r => !topic || String(r[RC.topic]).trim().toLowerCase() === String(topic).trim().toLowerCase())\n" },
    ] }, explanation: "Filters run after visibility, never before." },
  ],
  investigations: [
    { id: "d1", title: "Drafts in the portal", scenario: "After a refactor of isVisible(), staff can see \"Remote work policy draft\" and the old expense policy.", start: "sample", patches: [{ file: "Code.gs", find: "  if (String(r[RC.status]).trim().toLowerCase() !== \"approved\") return false;\n", replace: "" }], run: "searchResources", expected: "4 approved resources", actual: "6 resources, including a Draft and a Retired one.", symptoms: ["Drafts and retired documents appear", "Managers resources are still hidden", "No error"], objective: "Find which rule disappeared.", hints: ["Which column says a document is official?", "Read isVisible() line by line.", "Compare with the solution."], cause: { question: "What is the cause?", options: ["The Status check was removed, so every status is visible", "The Managers list is empty", "The search is too broad", "The CSS shows hidden rows"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "searchResources", client: true, expect: [{ type: "returnIncludes", text: ["Remote work policy draft", "Expense policy (old)"], not: true }] }] }, explanation: "Visibility rules are security rules: each one needs a test.", prevention: "Keep the test \"only approved resources are visible\"." },
    { id: "d2", title: "Keiko is not a manager", scenario: "Keiko is in the Managers sheet (typed as Keiko@Example.com) but sees only staff resources since managers_() was changed.", start: "sample", patches: [{ file: "Code.gs", find: "  return sh.getDataRange().getValues().slice(1).map(r => String(r[0]).trim().toLowerCase()).filter(Boolean);", replace: "  return sh.getDataRange().getValues().slice(1).map(r => String(r[0]).trim()).filter(Boolean);" }], run: "searchResources", expected: "role manager for keiko@example.com", actual: "role staff: the Budget template is missing for Keiko.", symptoms: ["Only managers typed with capitals", "ana@example.com still works", "No error"], objective: "Find why the comparison fails.", hints: ["How is the visitor's email prepared?", "How is the list prepared now?", "Compare Keiko@Example.com with keiko@example.com."], cause: { question: "What is the cause?", options: ["The Managers list is no longer lower-cased, so Keiko@Example.com never equals keiko@example.com", "Keiko is not signed in", "The Budget template is a draft", "Session is not available"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "searchResources", user: "keiko@example.com", client: true, expect: [{ type: "returnIncludes", text: "\"role\":\"manager\"" }] }] }, explanation: "Normalize both sides of every identity comparison.", prevention: "Add a test with a capitalized Managers entry." },
    { id: "d3", title: "A suspicious link", scenario: "Someone changed the Expense policy link to https://evil.example/login?next=https://docs.google.com/ and, since a change to safeUrl(), the portal shows it.", start: "sample", ops: [{ op: "setCell", sheet: "Resources", a1: "F2", value: "https://evil.example/login?next=https://docs.google.com/" }], patches: [{ file: "Code.gs", find: "u.indexOf(prefix) === 0", replace: "u.indexOf(prefix) >= 0" }], run: "searchResources", expected: "\"url\":\"\" for the Expense policy", actual: "The evil.example link is sent to the page.", symptoms: ["Only links that contain a Google address somewhere", "Plain bad links are still blocked", "No error"], objective: "Find how links are checked.", hints: ["Where must the prefix appear?", "What does indexOf() >= 0 accept?", "Try the address in safeUrl()."], cause: { question: "What is the cause?", options: ["The check accepts the prefix anywhere in the address instead of only at the start", "The sheet is wrong", "Links are never checked", "noopener is missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", useCurrentState: true, run: "searchResources", client: true, expect: [{ type: "returnIncludes", text: "evil.example", not: true }] }] }, explanation: "Allow lists must match from the start of the address.", prevention: "Keep a test with a disguised link (exercise 4)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are drafts removed on the server instead of hidden in the page?", options: ["Anything sent to the browser can be read, even if it is hidden", "The browser cannot hide elements", "It is faster to draw", "Apps Script requires it"], answer: 0, explain: "Access control before sending.", misconception: "Hidden is not secret.", codeRef: "h2", concept: "Security" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the server ask Session for the email instead of reading it from the page?", options: ["The visitor could change anything the page sends", "Pages cannot know emails", "Session is faster", "Emails are private"], answer: 0, explain: "Trust only server-side identity.", misconception: "Never trust a role sent by the browser.", codeRef: "h1", concept: "Identity" },
    { id: "q3", category: "method", type: "mc", q: "Which check accepts https://docs.google.com/document/d/X but not https://evil.example/?u=https://docs.google.com/?", options: ["u.indexOf(prefix) === 0", "u.indexOf(prefix) >= 0", "u.includes(prefix)", "u.length > prefix.length"], answer: 0, explain: "At the start only.", misconception: "includes() is the same as >= 0.", codeRef: "h4", concept: "Allow lists" },
    { id: "q4", category: "method", type: "mc", q: "How are results ordered?", options: ["By score, highest first, then by title", "By ID", "By Updated date", "In sheet order"], answer: 0, explain: "Relevance, then alphabetical.", misconception: "Sheet order is not relevance.", codeRef: "h3", concept: "Ranking" },
    { id: "q5", category: "prediction", type: "predict", q: "A resource's title, topic and summary all contain \"budget\". What is its score for the search budget?", answer: "6", accept: ["6"], explain: "3 + 2 + 1.", misconception: "Every field counts.", codeRef: "h3", concept: "Ranking" },
    { id: "q6", category: "prediction", type: "predict", q: "Session returns an empty email. Which role does roleFor() give?", answer: "staff", accept: ["staff"], explain: "Empty is never a manager.", misconception: "\"\" is not in the list check.", codeRef: "h1", concept: "Identity" },
    { id: "q7", category: "debugging", type: "mc", q: "A manager sees only staff resources. What do you check first?", options: ["Whether their email and the Managers list are compared in the same form (trimmed, lower case)", "The CSS", "The search words", "The deployment URL"], answer: 0, explain: "Normalization.", misconception: "The list is probably right; the comparison is not.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are roles kept in a Managers sheet instead of the code?", options: ["The owner can change who is a manager without editing or redeploying the script", "Code cannot hold emails", "Sheets are faster", "Apps Script forbids lists"], answer: 0, explain: "Configuration as data.", misconception: "A code change would need a new version.", codeRef: "h1", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check so only approved rows pass: if (String(r[RC.status]).trim().toLowerCase() !== \"____\") return false;", answer: "approved", accept: ["approved"], explain: "Lower case after toLowerCase().", misconception: "Not Approved with a capital.", codeRef: "h2", concept: "Visibility" },
    { id: "q10", category: "transfer", type: "short", q: "Which documents in your organization should be in a portal, and which audiences would you need?", answer: "Policies for everyone; templates for managers; procedures for IT; forms for students.", rubric: ["Names the statuses", "Names at least two audiences", "Says where links may point"], explain: "Any official document set.", misconception: "A portal lists; sharing still controls opening.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "document resource portal", focus: "how the server decides who sees what, how ranking works, and why links are checked",
    planVars: { WHAT: "school policies and forms" },
    planTask: "I want a Google Apps Script web app portal for {{WHAT}} listed in a sheet: only Approved rows, audiences decided from Session.getActiveUser() and a list in the sheet, weighted search ranking, an allow list for links, and only plain values sent to the page.",
    modifyVars: { FEATURES: "Recently updated; a topic filter; a third audience" },
    modifyTask: "Add these features: {{FEATURES}}. Apply isVisible() in every function that returns data, keep identity on the server and keep the link allow list.",
    modifyTitle: "Grow the portal", modifyWhen: "When more teams publish documents.",
    symptom: "A manager sees only staff resources",
    constraints: "Visibility decided on the server before sending; identity from Session, never from the page; allow-listed links; textContent in the browser; access to the web app limited to the organization",
  }),
  tests: [
    { id: "t1", name: "The portal opens", kind: "local", dataset: "sample", run: "doGet", expect: [PAGE], explain: "doGet and the template." },
    { id: "t2", name: "Staff receive exactly the approved staff resources", kind: "local", dataset: "sample", run: "searchResources", client: true, expect: [{ type: "return", value: ALL }], explain: "Visibility on the server." },
    { id: "t3", name: "A manager receives manager resources too", kind: "local", dataset: "sample", run: "searchResources", user: "ana@example.com", client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":6,\"total\":6", "Budget template", "Performance review guide", "\"types\":[\"Form\",\"Guide\",\"Policy\",\"Template\"],\"role\":\"manager\""] }], explain: "Role from Session." },
    { id: "t4", name: "A Managers entry in capitals still counts", kind: "local", dataset: "sample", run: "searchResources", user: "keiko@example.com", client: true, expect: [{ type: "returnIncludes", text: "\"role\":\"manager\"" }], explain: "Normalized." },
    { id: "t5", name: "Search ranks by weighted matches", kind: "local", dataset: "sample", run: "searchResources", args: ["travel"], client: true, expect: [{ type: "return", value: TRAVEL }], explain: "Title 3, topic 2, summary 1." },
    { id: "t6", name: "Type and query together", kind: "local", dataset: "sample", run: "searchResources", args: ["request", "FORM"], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":2,", "Laptop request form", "Travel request form"] }], explain: "Both filters." },
    { id: "t7", name: "Larger data: tidy values, no title, unknown audience", kind: "local", dataset: "larger", run: "searchResources", client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":5,\"total\":5", "\"title\":\"Holiday calendar\",\"type\":\"guide\"", "\"url\":\"https://drive.google.com/file/d/EXAMPLE-09\""] }, { type: "returnIncludes", text: ["Security checklist", "A row without a title"], not: true }], explain: "Trimmed and filtered." },
    { id: "t8", name: "A missing sheet gives a clear error", kind: "local", dataset: "invalid", run: "searchResources", client: true, expect: [{ type: "throws", message: "Missing sheet Resources. Run setupResources() first." }], explain: "The page shows it." },
    { id: "t9", name: "?q= and ?type= reach the page", kind: "local", dataset: "sample", run: "doGet", query: "q=expense&type=Policy", expect: [{ type: "html", kind: "webapp", includes: ["value=\"expense\"", "data-initial=\"Policy\""] }], explain: "e.parameter, escaped." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t11", name: "Setup creates the sheets once", kind: "local", dataset: "empty", runs: ["setupResources", "setupResources"], expect: [{ type: "rowCount", sheet: "Resources", rows: 5 }, { type: "rowCount", sheet: "Managers", rows: 2 }], explain: "Idempotent setup." },
    { id: "t12", name: "Real deployment: two accounts", kind: "manual", manual: "Install the files, run setupResources (it adds your email to Managers), replace the placeholder links with real document links and deploy for Anyone within your organization. Open the /exec URL yourself and with a colleague's account: you see the Budget template, they do not. Open the browser's network panel: the draft is not in any response.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "Report a broken link",
    brief: "Add a Report button to each result: reportLink(id, note) appends a row to a Reports sheet with the resource, the note, the reporter's email and the time, and refuses resources the person cannot see.",
    requirements: ["Check visibility again on the server.", "Limit the note to 200 characters.", "Return a thank-you message."],
    acceptance: ["Reporting R-01 adds a row.", "Reporting R-06 (a draft) is refused.", "All existing tests pass."],
    hints: ["Find the row by ID.", "Use isVisible() with the visitor's role.", "Use a lock if many people report at once."],
  },
  reflection: ["Which documents do people in your team struggle to find?", "Who should see what, and how would you know who is asking?", "Where may links point?", "What should happen to old versions?", "How would you check that nothing leaks?"],
  reliability: {
    runTwice: "Searching is read-only and safe to repeat.",
    missingData: "Rows without an ID or title are skipped; unknown audiences and statuses are hidden; unsafe links are withheld; a missing Managers sheet means everyone is staff; a missing Resources sheet gives a clear error.",
    serviceFails: "Errors reach the failure handler and replace the count in red.",
    permissions: "The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; visitors never see the sheet.",
    resources: "Reads Resources and Managers only. Never writes and never opens the listed documents.",
    recovery: "Change a Status back to Draft to withdraw a document immediately.",
  },
  install: webInstall({
    files: ["Code.gs", "Portal.html", "PortalJs.html", "PortalCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupResources() once: it creates practice Resources (with placeholder links to replace) and a Managers sheet with your email.",
    run: "Deploy → Test deployments → Web app → open the /dev URL. Add ?q=expense to start with a search.",
    verify: "Approved resources appear; drafts do not; your email in Managers shows the manager resources.",
    troubleshoot: [
      { problem: "Everyone is Staff, even managers", fix: "Session.getActiveUser() is empty for people outside your organization when the app runs as you; deploy for your organization, or check the spelling in Managers." },
      { problem: "Link pending review", fix: "The link does not start with https://docs.google.com/ or https://drive.google.com/; fix it in the sheet or add the address to RP.allowedLinks." },
    ],
    reset: "Archive the deployment, then delete the Resources and Managers sheets if they only hold practice data.",
    webApp: { executeAs: "me", access: "Anyone within your organization, so Session.getActiveUser() can identify people.", notes: "searchResources() applies isVisible() before returning anything, so drafts and other audiences never leave the server." },
    ui: false,
    email: true,
  }),
  recording: {
    hook: "In this lesson we'll build a document portal where the server decides who sees which approved documents.",
    objectives: ["Decide roles on the server", "Filter before sending", "Rank search results", "Allow only safe links"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Old copies and drafts everywhere.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The index", show: "Data tab.", click: "Data tab → Resources", type: "", highlight: "", explain: "Statuses and audiences.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the portal", show: "Run tab.", click: "Run Application", type: "", highlight: "h5", explain: "Four resources for staff.", expected: "4 of 4 resources.", action: { tab: "run", run: "doGet", sheet: "Resources" } },
      { title: "Roles", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Session on the server.", expected: "roleFor highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Visibility", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Filter before sending.", expected: "isVisible highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Ranking", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Weighted words.", expected: "scoreResource highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Safe links", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "An allow list.", expected: "safeUrl highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Search live", show: "Run tab.", click: "Type travel", type: "travel", highlight: "h3", explain: "Best match first.", expected: "Travel request form first.", action: { tab: "run", run: "doGet", sheet: "Resources" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → A suspicious link", type: "", highlight: "h4", explain: "Prefix at the start.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the portal", type: "", highlight: "", explain: "Recently updated.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a role-aware portal. Next, we'll build a request portal where people see only their own requests.",
    optional: "Show the test with ana@example.com: six resources and the Manager badge.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add Portal, PortalJs and PortalCss as HTML files.", "Run setupResources and replace the placeholder links.", "Deploy for Anyone within your organization.", "Open it yourself and with a colleague.", "Compare what each of you sees.", "Check the network panel for drafts."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Role-Aware Document Portal Web App",
    alt: "Server-Side Access Control and Search in Apps Script",
    thumbnail: "A portal with search results and a Manager badge, text \"Only what you may see\".",
    chapters: ["Documents everywhere", "The resource index", "Who is asking?", "Filter before sending", "Weighted search", "Safe links", "Drawing results", "Debug the suspicious link", "Extend with AI"],
  },
  officialReferences: [
    { label: "Class Session", url: "https://developers.google.com/apps-script/reference/base/session" },
    { label: "Web Apps: permissions", url: "https://developers.google.com/apps-script/guides/web#permissions" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
    { label: "Web Apps (Apps Script guide)", url: "https://developers.google.com/apps-script/guides/web" },
  ],
  glossary: [
    ["Access control", "Deciding on the server what each person may see or do."],
    ["Least privilege", "Giving each person only the access they need."],
    ["Role", "A group of people with the same access, such as staff or managers."],
    ["Allow list", "A list of permitted values; everything else is refused."],
    ["Relevance score", "A number that orders search results by how well they match."],
    ["noopener", "A link attribute that stops the opened page from controlling the portal's tab."],
  ],
};
