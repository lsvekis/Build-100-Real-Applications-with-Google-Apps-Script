import fs from "node:fs";
import { prompts, stubFunctions, webInstall } from "../kit/common.mjs";

const DIR = "../../collections/10-professional-capstones/project-092-workspace-search-application/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s92.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { rank_: S.rank_, evidence_: S.evidence_, showSearch: S.showSearch });
const STAGE3 = stubFunctions(SRC, { showSearch: S.showSearch });

const D = (iso) => ({ __date: iso });
const NOW = D("2026-03-16T13:00:00.000Z");
const HR = "virtual-folder-hr", FIN = "virtual-folder-finance";
const SOURCES = [["Kind", "Source", "Name", "Allowed"], ["Drive folder", HR, "HR policies", "Yes"], ["Gmail label", "clients", "Client email", "Yes"], ["Drive folder", FIN, "Finance", "No"], ["Gmail label", "personal", "Personal", "No"]];
const L_HEAD = ["Time", "User", "Words", "Results"];
const doc = (id, name, parent, lines) => ({ id, name, parent, updated: "2026-03-10T12:00:00Z", doc: lines.join("\n") });
const LEAVE = doc("virtual-doc-leave", "Leave policy", HR, ["Leave policy", "Every employee has 20 days of paid vacation each year.", "Parental leave: up to 18 weeks of paid parental leave for each parent.", "Sick leave: tell your manager before 9:00 on the first day.", "Requests go through the HR portal."]);
const REMOTE = doc("virtual-doc-remote", "Remote work policy", HR, ["Remote work policy", "You may work from home up to three days a week.", "Home office equipment is covered by the expenses guide.", "Days on leave do not count as remote days."]);
const EXP = { id: "virtual-file-expenses", name: "Expenses guide.txt", parent: HR, updated: "2026-03-05T12:00:00Z", text: ["Expenses guide", "Submit receipts within 30 days.", "Home office equipment: up to 300 dollars per year.", "Travel is booked through the travel desk."].join("\n") };
const BENEFITS = { id: "virtual-file-benefits", name: "Parental benefits overview.pdf", parent: HR, updated: "2026-03-01T12:00:00Z", mimeType: "application/pdf", text: "(PDF)" };
const SALARY = doc("virtual-doc-salary", "Salary bands", FIN, ["Salary bands 2026", "Parental leave is paid through payroll code PL-1."]);
const m = (id, from, subject, date, body) => ({ id, from, to: "team@riverside.example", subject, date, body });
const th = (id, label, msgs) => ({ id, labels: [label], messages: msgs });
const T1 = th("th-cover", "clients", [m("msg-c1", "Sam Rivera <sam@riverside.example>", "Contoso account cover during parental leave", "2026-03-12T14:00:00Z", "While I am on parental leave from April, Priya covers the Contoso account."), m("msg-c2", "Priya Nair <priya@riverside.example>", "Re: Contoso account cover during parental leave", "2026-03-12T15:00:00Z", "Thanks Sam, I have the handover notes.")]);
const T2 = th("th-invoice", "clients", [m("msg-i1", "Ana Silva <ana@birch.example>", "Invoice 4821 question", "2026-03-13T10:00:00Z", "Can you resend invoice 4821?")]);
const T3 = th("th-personal", "personal", [m("msg-p1", "Me <me@riverside.example>", "Leave plans", "2026-03-11T09:00:00Z", "My parental leave starts in April.")]);
const ds = (label, sources, files, threads) => ({ label, sheets: { Sources: sources || SOURCES, "Search Log": [L_HEAD] }, drive: { folders: [{ id: HR, name: "HR policies" }, { id: FIN, name: "Finance" }], files: files || [LEAVE, REMOTE, EXP, BENEFITS, SALARY] }, gmail: { labels: ["clients", "personal"], threads: threads || [T1, T2, T3] } });
const R_LEAVE = { kind: "Drive", source: "HR policies", title: "Leave policy", url: "virtual://docs/virtual-doc-leave", evidence: "Parental leave: up to 18 weeks of paid parental leave for each parent.", score: 14 };
const R_COVER = { kind: "Gmail", source: "Client email", title: "Contoso account cover during parental leave", url: "https://mail.google.com/mail/u/0/#all/th-cover", evidence: "While I am on parental leave from April, Priya covers the Contoso account.", score: 13 };
const R_PDF = { kind: "Drive", source: "HR policies", title: "Parental benefits overview.pdf", url: "virtual://drive/virtual-file-benefits", evidence: "", score: 3 };
const R_REMOTE = { kind: "Drive", source: "HR policies", title: "Remote work policy", url: "virtual://docs/virtual-doc-remote", evidence: "Days on leave do not count as remote days.", score: 1 };
const LEAVE_RESULT = { terms: ["parental", "leave"], results: [R_LEAVE, R_COVER, R_PDF, R_REMOTE], searched: ["HR policies", "Client email"], notAllowed: 2 };
const Q = (query) => ({ run: "search", args: [query], client: true });
const SEARCH_HTML = { type: "html", kind: "sidebar", title: "Workspace search", includes: ["<h2>Workspace search</h2>", "google.script.run", "createTextNode", "Searches only the folders and labels in the Sources sheet."] };
const LOGROW = (words, n) => ({ type: "sheetValues", sheet: "Search Log", values: [L_HEAD, [NOW, "learner@example.com", words, n]] });
const MENU = ["Open Workspace search→showSearch"];
const COUNT_FN = `/** Logs how many searches each user made, most first. */
function searchCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SEARCH.logSheet).getDataRange().getValues().slice(1);
  const n = {};
  rows.forEach(r => { n[r[1]] = (n[r[1]] || 0) + 1; });
  const text = Object.keys(n).sort((a, b) => n[b] - n[a]).map(u => u + " " + n[u]).join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["Sidebar", "parental leave", "only the words are sent"],
  ["terms_", "lower case, no short words", "parental, leave"],
  ["Sources", "2 allowed, 2 not allowed", "Finance and Personal are never searched"],
  ["searchDrive_", "fullText contains, in HR policies", "Leave policy, Remote work policy, a PDF"],
  ["searchGmail_", "label:clients {parental leave}", "one thread"],
  ["rank_ and evidence_", "title 3, text 1, phrase 5", "Leave policy first (14)"],
  ["Search Log", "words and number of results", "not the results"],
]);
const larger = ds("Larger (Finance allowed too, and a second matching client thread)", SOURCES.map(r => r[1] === FIN ? ["Drive folder", FIN, "Finance", "Yes"] : r), null, [T1, T2, T3, th("th-hand", "clients", [m("msg-h1", "Priya Nair <priya@riverside.example>", "Handover checklist", "2026-03-14T09:00:00Z", "Checklist for leave handovers: open deals, renewals, contacts.")])]);

export default {
  number: 92,
  difficulty: "Advanced",
  learningMinutes: 90,
  quickVideoMinutes: 11,
  completeVideoMinutes: 30,
  description: "A search sidebar for Google Sheets that looks through the Drive folders and Gmail labels a Sources sheet allows, and nowhere else. Each result shows its evidence, a passage copied from the file or email that contains the search words, so people can judge a result without opening it. Results are ranked by where and how often the words appear. The browser sends only the words; the server decides what may be searched. Every search is logged by words and count, and nothing is changed.",
  problem: "Answers are spread over policy documents, shared folders and email threads. People search each place separately, open many files to find one sentence, and sometimes search where they should not.",
  audience: "Teams that keep policies, guides and client email in Google Workspace and want one search with clear limits.",
  value: "One search over approved places only, the passage that matters shown at once, ranked results and a log of what was searched.",
  preview: "With the sample data, searching parental leave looks in HR policies and Client email only; Finance and Personal are not allowed, so their matching document and email are never read. The Leave policy comes first with the line about 18 weeks of paid parental leave as evidence, followed by the client thread about cover during parental leave, a PDF that matches by name and the Remote work policy.",
  prerequisites: ["Projects 51–60 (sidebars and google.script.run).", "Projects 21–30 (Drive search queries) and 31–40 (Gmail search)."],
  services: ["HtmlService", "DriveApp", "DocumentApp", "GmailApp", "SpreadsheetApp"],
  learningObjectives: [
    "Limit a search to sources an administrator allows, decided on the server.",
    "Build Drive and Gmail search queries from cleaned search words.",
    "Rank results with a simple, explainable score.",
    "Show evidence copied from the source instead of a generated answer.",
    "Render untrusted text in the browser safely, as text and not HTML.",
    "Log searches without copying the content that was found.",
  ],
  concepts: {
    js: [
      { name: "Unicode regular expressions", text: "/[^\\p{L}\\p{N}\\s-]/gu keeps letters and digits in any language." },
      { name: "Array.sort() with two keys", text: "Score first, then title, so equal scores keep a stable order." },
      { name: "String.split() to count", text: "text.split(word).length - 1 counts occurrences." },
      { name: "document.createTextNode()", text: "Text from documents can never become HTML or script in the sidebar." },
      { name: "event.preventDefault()", text: "The form calls the server instead of reloading the sidebar." },
    ],
    services: [
      { name: "Folder.searchFiles(query)", text: "Drive search inside one folder." },
      { name: "GmailApp.search(query, start, max)", text: "Threads with a label and the words." },
      { name: "google.script.run", text: "The sidebar calls search() on the server." },
    ],
    classes: [
      { name: "Sources row", text: "Kind (Drive folder or Gmail label) | Source (folder ID or label) | Name | Allowed." },
      { name: "Result", text: "{ kind, source, title, url, evidence, score }." },
      { name: "Search Log row", text: "Time | User | Words | Results." },
    ],
    methods: [
      { name: "Folder.searchFiles(params)", returns: "FileIterator", params: "String", text: "fullText contains 'word'.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String)" },
      { name: "GmailApp.search(query, start, max)", returns: "GmailThread[]", params: "String, Integer, Integer", text: "At most maxPerSource threads.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
      { name: "GmailThread.getPermalink()", returns: "String", params: "", text: "The link to the thread.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#getPermalink()" },
      { name: "File.getUrl()", returns: "String", params: "", text: "The link to the file.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#getUrl()" },
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The sidebar.", context: "HTML", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
    ],
    mistakes: [
      "Letting the browser send a folder ID or label, so anyone can search anywhere the script can reach.",
      "Putting text from documents into innerHTML, so a document can inject HTML or script.",
      "Showing a generated summary instead of the passage that is really in the source.",
      "Logging the results, which copies private content into a sheet.",
      "Building a Drive query from raw input, so a quote ends the query early.",
    ],
    limitations: [
      "Ranking counts words; it does not understand meaning or synonyms.",
      "Only Google Docs and text files are read for evidence; other files match by name only.",
      "Drive and Gmail return what the person running the script can see; the Sources sheet narrows that, it does not widen it.",
      "In the lesson Drive and Gmail are simulated with fictional data.",
    ],
  },
  requirements: [
    "search(query) uses only the Sources rows with Allowed set to Yes; the browser sends only the words.",
    "Words are cleaned: lower case, letters, digits and hyphens, at least three letters, no common words, no duplicates, at most five.",
    "Drive results come from Folder.searchFiles() in each allowed folder; Gmail results from label:<label> {words}.",
    "Each result has a score (title 3, each mention 1, exact phrase 5) and evidence copied from the source; the top ten are returned.",
    "Each search adds one Search Log row with the words and the number of results. Nothing in Drive or Gmail is changed.",
  ],
  entry: "showSearch",
  functions: [
    { name: "showSearch", label: "Open Workspace search", file: "Code.gs" },
    { name: "onOpen", label: "Add the Search menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSearch", label: "Create the Sources and Search Log sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Sources, Drive and Gmail search, ranking, evidence and log" },
    { name: "Search.html", path: "solution/Search.html", role: "The sidebar: search box and results" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Drive, no Gmail)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Sources and Search Log" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: read-only scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sources",
  outputSheet: "Search Log",
  datasets: {
    sample: ds("Sample (HR policies and Client email allowed; Finance and Personal not)"),
    larger: larger,
    invalid: ds("Invalid (a Sources row with the kind Shared drive)", SOURCES.concat([["Shared drive", "virtual-drive-team", "Team drive", "Yes"]])),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The search sidebar (simulated)", dataset: "sample", run: "showSearch", text: "A sidebar titled Workspace search with a search box. Searching parental leave lists Leave policy, the Contoso cover thread, the benefits PDF and Remote work policy, each with its evidence.", expect: [SEARCH_HTML] },
    { label: "Tests.gs in the simulator", dataset: "sample", run: "runAllTests", text: "8 passed, 0 failed", expect: [{ type: "log", includes: "8 passed, 0 failed" }] },
  ],
  uiJourneys: [
    { name: "a search lists ranked results with evidence", run: "showSearch", steps: [{ fill: ["#q", "parental leave"] }, { click: "#go" }, { expect: ["#msg", "4 result(s) for parental leave in HR policies, Client email."] }, { expectCount: ["#results li", 4] }, { expect: ["#results li:first-child", "Leave policy"] }, { expect: ["#results li:first-child mark", "Parental"] }] },
    { name: "a short query is refused by the server", run: "showSearch", steps: [{ fill: ["#q", "is it"] }, { click: "#go" }, { expect: ["#msg.error", "Type at least one word of three or more letters."] }] },
    { name: "a search is logged without its results", run: "showSearch", steps: [{ fill: ["#q", "home office"] }, { click: "#go" }, { expectCount: ["#results li", 2] }, { expectCell: ["Search Log", "D2", 2] }] },
  ],
  config: {
    sheets: ["Sources (Kind | Source | Name | Allowed)", "Search Log (Time | User | Words | Results)"],
    values: [{ key: "maxTerms", value: "5", note: "SEARCH: words used from one query" }, { key: "maxPerSource", value: "20", note: "SEARCH: files or threads read per source" }, { key: "maxResults", value: "10", note: "SEARCH: results returned" }, { key: "snippetChars", value: "160", note: "SEARCH: length of the evidence" }],
    scriptProperties: [],
    folderIds: [{ key: "Sources sheet", note: "Folder IDs and labels live in the sheet, never in the browser" }],
    api: "None. DriveApp, DocumentApp and GmailApp read only, and HtmlService.",
  },
  architecture: {
    stages: [
      { id: "ask", label: "Search box", kind: "input", highlight: "h1", input: "Words typed in the sidebar", output: "search(query)", methods: ["google.script.run"], text: "Only the words leave the browser.", errors: "" },
      { id: "clean", label: "Clean the words", kind: "process", highlight: "h2", input: "Query", output: "Up to five words", methods: ["String.prototype.replace()"], text: "No short or common words.", errors: "Type at least one word" },
      { id: "allow", label: "Allowed sources", kind: "data", highlight: "h2", input: "Sources sheet", output: "Allowed folders and labels", methods: ["Range.getValues()"], text: "Decided on the server.", errors: "is not a kind" },
      { id: "find", label: "Search Drive and Gmail", kind: "process", highlight: "h3", input: "Words + sources", output: "Matches", methods: ["Folder.searchFiles()", "GmailApp.search()"], text: "Read only.", errors: "" },
      { id: "rank", label: "Rank and quote", kind: "process", highlight: "h4", input: "Matches", output: "Results with evidence", methods: ["Array.sort()"], text: "Title 3, mention 1, phrase 5.", errors: "" },
      { id: "show", label: "Show safely and log", kind: "output", highlight: "h5", input: "Results", output: "Sidebar list, Search Log row", methods: ["document.createTextNode()", "Sheet.appendRow()"], text: "Text, never HTML.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The server decides where to search", file: "Code.gs", start: "function search(query) {", end: "  return { terms: terms, results: results, searched: sources.allowed.map(s => s.name), notAllowed: sources.notAllowed };",
      explain: "search() receives only the words. It reads the allowed sources from the sheet, searches each one, sorts by score and title, keeps the top ten, logs the words and the count, and returns the results with the names of the places searched.",
      why: "Anything the browser sends can be changed by the person using it. Keeping folder IDs and labels on the server means the Sources sheet really is the limit.",
      input: "parental leave", output: "4 results from HR policies and Client email",
      methods: ["google.script.run", "Sheet.appendRow()"], concepts: ["least privilege", "server-side checks"],
      risks: "A search(query, folderId) parameter would let anyone search any folder the script can open.",
      modify: "Count searches per user (Exercise 3)." },
    { id: "h2", title: "Clean words and allowed sources", file: "Code.gs", start: "function terms_(query) {", end: "    out.allowed.push({ kind: kind, id: String(r[1]).trim(), name: String(r[2]).trim() || String(r[1]).trim() });",
      explain: "Words are lower-cased, stripped of anything but letters, digits and hyphens, and kept only when they have three letters or more, are not common words and are new. The Sources sheet is read row by row: a wrong kind stops the search; only Allowed = Yes rows are kept.",
      why: "Clean words make safe queries and fair scores. A clear refusal beats searching with nothing.",
      input: "What is OUR parental-leave policy??", output: "parental-leave, policy",
      methods: ["String.prototype.replace()", "Array.indexOf()"], concepts: ["input validation", "allow lists"],
      risks: "Treating any non-empty Allowed value as yes would allow a source marked No (Investigation 2).",
      modify: "Add more common words to stopWords." },
    { id: "h3", title: "Search inside one allowed folder", file: "Code.gs", start: "function searchDrive_(source, terms) {", end: "    if (score > 0) out.push({ kind: \"Drive\", source: source.name, title: file.getName(), url: file.getUrl(), evidence: evidence_(text, terms), score: score });",
      explain: "The Drive query asks for files that are not in the trash and contain any of the words. Each file's text is read (Docs and text files) and scored; files with a score above zero become results with a link and evidence.",
      why: "searchFiles() on a folder keeps the search inside that folder, and the cleaned words cannot break the query.",
      input: "HR policies, [parental, leave]", output: "Leave policy (14), Parental benefits overview.pdf (3), Remote work policy (1)",
      methods: ["Folder.searchFiles()", "File.getUrl()"], concepts: ["Drive query language"],
      risks: "Reading every file in a big folder would be slow; the query and maxPerSource keep it small.",
      modify: "Limit results to files changed this year (Experiment 4)." },
    { id: "h4", title: "An explainable score", file: "Code.gs", start: "function rank_(title, text, terms) {", end: "  if (terms.length > 1 && (t + \"\\n\" + body).indexOf(terms.join(\" \")) >= 0) score += 5;",
      explain: "A word in the title counts 3, every mention in the text counts 1, and the exact phrase adds 5 when there is more than one word.",
      why: "People trust results they can explain. The score is shown next to every result.",
      input: "Leave policy", output: "3 + 2 + 4 + 5 = 14",
      methods: ["String.prototype.split()"], concepts: ["ranking"],
      risks: "Counting only titles would bury documents whose title does not repeat the words.",
      modify: "Make the title worth 5 (Experiment 2)." },
    { id: "h5", title: "Evidence, shown as text", file: "Search.html", start: "      function highlight(el, text, terms) {", end: "          i = next + word.length;",
      explain: "The evidence is split into plain text and the search words. Each piece is added with createTextNode() or as the text of a mark element, so the words are highlighted and nothing in the document can become HTML.",
      why: "Documents and emails are written by other people. Showing them as text keeps the sidebar safe.",
      input: "Parental leave: up to 18 weeks…", output: "<mark>Parental</mark> <mark>leave</mark>: up to 18 weeks…",
      methods: ["document.createTextNode()"], concepts: ["XSS prevention", "untrusted content"],
      risks: "innerHTML with document text would run a script hidden in a document.",
      modify: "Show the number of words found in each result." },
  ],
  buildSteps: [
    { title: "Look at the sources", action: "Open Sources, the Drive tab and the Gmail tab.", control: "Data tab", data: "Two allowed sources, two not allowed.", expected: "Which sources may be searched?", explain: "HR policies and Client email.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Sources", a1: "D4", value: "No" }] } },
    { title: "Search the allowed sources", action: "Write searchDrive_() and searchGmail_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Matches from HR policies and Client email only.", explain: "The server picks the sources.", checkpoint: { label: "Only allowed sources are searched", cases: [Object.assign({ dataset: "sample", expect: [{ type: "returnIncludes", text: ["Leave policy", "Contoso account cover during parental leave", "\"notAllowed\":2"] }, { type: "returnIncludes", text: ["Salary bands", "Leave plans"], not: true }] }, Q("parental leave"))] } },
    { title: "Rank and quote", action: "Write rank_() and evidence_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Leave policy first, with its evidence.", explain: "Explainable scores, copied evidence.", checkpoint: { label: "Results are ranked with evidence", cases: [Object.assign({ dataset: "sample", expect: [{ type: "return", value: LEAVE_RESULT }, LOGROW("parental leave", 4)] }, Q("parental leave"))] } },
    { title: "Show the sidebar", action: "Write showSearch(). Click Check Step, then Run Application and search in the simulated sidebar.", control: "Check Step", code: "@solution", expected: "A sidebar titled Workspace search.", explain: "Results are shown as text.", checkpoint: { label: "The sidebar opens", cases: [{ dataset: "sample", run: "showSearch", expect: [SEARCH_HTML] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Allow Finance", start: "sample", predict: { question: "Finance is set to Yes. Which new result appears?", choices: ["Salary bands", "Leave plans", "None"], answer: "Salary bands" }, change: "Set Sources D4 (Finance) to Yes.", ops: [{ op: "setCell", sheet: "Sources", a1: "D4", value: "Yes" }], ...Q("parental leave"), expected: "Salary bands is searched and listed.", expect: [{ type: "returnIncludes", text: ["Salary bands", "\"notAllowed\":1"] }], explain: "The sheet is the limit: change the sheet, change the search." },
    { id: "e2", title: "Titles matter more", start: "sample", predict: { question: "A word in the title now counts 5. What is the PDF's score?", choices: ["5", "3", "8"], answer: "5" }, change: "Change the title weight from 3 to 5.", patches: [{ file: "Code.gs", find: "    if (t.indexOf(w) >= 0) score += 3;", replace: "    if (t.indexOf(w) >= 0) score += 5;" }], ...Q("parental leave"), expected: "Titles weigh more; the order can change.", expect: [{ type: "returnIncludes", text: "\"title\":\"Parental benefits overview.pdf\",\"url\":\"virtual://drive/virtual-file-benefits\",\"evidence\":\"\",\"score\":5" }], explain: "Weights are a choice; keep them visible and tested." },
    { id: "e3", title: "Fewer results", start: "sample", predict: { question: "maxResults is 2. How many results are shown?", choices: ["2", "4", "10"], answer: "2" }, change: "Set SEARCH.maxResults to 2.", patches: [{ file: "Code.gs", find: "  maxResults: 10,", replace: "  maxResults: 2," }], ...Q("parental leave"), expected: "Only the two best results.", expect: [LOGROW("parental leave", 2), { type: "returnIncludes", text: "Remote work policy", not: true }], explain: "Sorting happens before cutting, so the best results are kept." },
    { id: "e4", title: "Only recent files", start: "sample", predict: { question: "The Drive query also asks for modifiedDate > '2026-03-08'. Which Drive result disappears?", choices: ["Parental benefits overview.pdf", "Leave policy", "None"], answer: "Parental benefits overview.pdf" }, change: "Add a modifiedDate condition to the Drive query.", patches: [{ file: "Code.gs", find: "  const q = \"trashed = false and (\" +", replace: "  const q = \"trashed = false and modifiedDate > '2026-03-08' and (\" +" }], ...Q("parental leave"), expected: "The PDF (changed on 1 March) is no longer found.", expect: [{ type: "returnIncludes", text: "Parental benefits overview.pdf", not: true }, { type: "returnIncludes", text: "Leave policy" }], explain: "Drive filters before the script reads anything." },
    { id: "e5", title: "A common word", start: "sample", predict: { question: "\"leave\" is added to the common words. How many words are searched for parental leave?", choices: ["1", "2", "0"], answer: "1" }, change: "Add leave to SEARCH.stopWords.", patches: [{ file: "Code.gs", find: "\"our\", \"are\", \"can\"],", replace: "\"our\", \"are\", \"can\", \"leave\"]," }], ...Q("parental leave"), expected: "Only parental is searched.", expect: [{ type: "returnIncludes", text: "\"terms\":[\"parental\"]" }], explain: "Common words are dropped before searching; choose them with care." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one search", objective: "Explain the result list.", instructions: "Run the application, search parental leave, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the score next to each result.", "Look at the Sources sheet.", "Read the Search Log."], verify: { answers: [{ q: "What is the score of Leave policy?", accept: ["14"] }, { q: "How many sources are not allowed?", accept: ["2", "two"] }, { q: "Does the Search Log keep the evidence? (yes or no)", accept: ["no", "No"] }] }, solution: { text: "14; 2; no." }, explanation: "The log keeps words and counts only." },
    { id: "x2", kind: "modify", title: "Longer evidence", objective: "Change a setting.", instructions: "Show up to 200 characters of evidence instead of 160, so a long policy line is shown whole.", starter: { dataset: "sample", code: "solution" }, expected: "The whole part-time line is the evidence.", hints: ["SEARCH.snippetChars.", "One number.", "evidence_ reads it."], verify: { cases: [Object.assign({ dataset: "sample", ops: [{ op: "addFile", id: "virtual-doc-parttime", name: "Part-time leave", parent: HR, doc: "Part-time leave\nParental leave rules for part-time staff: the 18 weeks are paid at the same weekly rate as your usual hours, and the weeks can be split into two blocks when your manager agrees in writing." }], expect: [{ type: "returnIncludes", text: "\"evidence\":\"Parental leave rules for part-time staff: the 18 weeks are paid at the same weekly rate as your usual hours, and the weeks can be split into two blocks when your manager agrees in writing.\"" }] }, Q("parental leave"))] }, solution: { patches: [{ file: "Code.gs", find: "  snippetChars: 160,", replace: "  snippetChars: 200," }] }, explanation: "Settings live in one object." },
    { id: "x3", kind: "build", title: "Who searches?", objective: "Use the log.", instructions: "Add searchCounts(): after two searches it logs learner@example.com 2", starter: { dataset: "sample", code: "solution" }, expected: "learner@example.com 2", hints: ["Read Search Log.", "Count by column B.", "Sort by count."], verify: { cases: [{ dataset: "sample", runs: ["search", "search", "searchCounts"], args: ["parental leave"], client: true, expect: [{ type: "log", equals: "learner@example.com 2" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function onOpen() {", replace: COUNT_FN + "\n\nfunction onOpen() {" }] }, explanation: "A log you can count is a log you can monitor." },
    { id: "x4", kind: "test", title: "Test the phrase bonus", objective: "Protect the ranking.", instructions: "Add a test: rank_(\"Notes\", \"parental leave\", [\"parental\", \"leave\"]) is 7. Verify runs your tests on the real code and on a version without the phrase bonus.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["1 + 1 + 5 = 7.", "assertEqual_.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (terms.length > 1 && (t + \"\\n\" + body).indexOf(terms.join(\" \")) >= 0) score += 5;", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a missing phrase bonus" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a word in the title counts 3\"", replace: "    test_(\"the exact phrase adds 5\", () => {\n      assertEqual_(rank_(\"Notes\", \"parental leave\", [\"parental\", \"leave\"]), 7);\n    }),\n    test_(\"a word in the title counts 3\"" }] }, explanation: "Every scoring rule deserves a test." },
    { id: "x5", kind: "extend", title: "Search one kind only", objective: "Let people narrow a search.", instructions: "Give search() a second parameter, kind (\"Drive\", \"Gmail\" or empty for both), and search only allowed sources of that kind. The sources still come from the sheet.", starter: { dataset: "sample", code: "solution" }, expected: "search(\"parental leave\", \"Gmail\") returns only the Contoso thread.", hints: ["Filter sources.allowed.", "Drive folder starts with Drive.", "Keep the default for an empty kind."], verify: { cases: [{ dataset: "sample", run: "search", args: ["parental leave", "Gmail"], client: true, expect: [{ type: "returnIncludes", text: ["Contoso account cover during parental leave"] }, { type: "returnIncludes", text: "Leave policy", not: true }] }, Object.assign({ dataset: "sample", expect: [{ type: "returnIncludes", text: ["Leave policy", "Contoso"] }] }, Q("parental leave"))] }, solution: { patches: [{ file: "Code.gs", find: "function search(query) {", replace: "function search(query, kind) {" }, { file: "Code.gs", find: "  sources.allowed.forEach(s => {\n    const found", replace: "  sources.allowed.filter(s => !kind || s.kind.indexOf(kind) === 0).forEach(s => {\n    const found" }] }, explanation: "A narrower search is still limited by the sheet." },
  ],
  investigations: [
    { id: "d1", title: "Search stopped working", scenario: "Since someone added a row to Sources, every search ends with an error.", start: "invalid", expected: "4 results", actual: "Sources: \"Shared drive\" is not a kind. Use Drive folder or Gmail label.", symptoms: ["The error names Shared drive", "The new row is the last one", "No search runs"], objective: "Find the row that stops the search.", hints: ["Read the last Sources row.", "Which kinds does sourcesFrom_ accept?", "Should the search guess?"], cause: { question: "What is the cause?", options: ["A Sources row uses the kind Shared drive, which the search does not know, so it stops instead of guessing", "Drive is down", "The query is too short", "Gmail has no clients label"], answer: 0 }, fix: { solution: false, ops: ["A6", "B6", "C6", "D6"].map(a1 => ({ op: "setCell", sheet: "Sources", a1, value: "" })) }, verify: { cases: [Object.assign({ useCurrentState: true, expect: [{ type: "returnIncludes", text: "Leave policy" }] }, Q("parental leave"))] }, explanation: "Here the row is cleared. To search a folder on a shared drive, add it as a Drive folder with that folder's ID.", prevention: "Add a data-validation drop-down to the Kind column." },
    { id: "d2", title: "Personal email in the results", scenario: "A colleague saw an email from the Personal label in the search results, although Personal is marked No.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(r[3]).trim().toLowerCase() !== \"yes\") {", replace: "    if (!String(r[3]).trim()) {" }], expected: "Only HR policies and Client email are searched", actual: "Finance and Personal are searched too", symptoms: ["Allowed says No", "notAllowed is 0", "Leave plans appears"], objective: "Find why No counts as allowed.", hints: ["Read the Allowed check.", "Is No an empty cell?", "What should count as allowed?"], cause: { question: "What is the cause?", options: ["The check only tests for an empty cell, so No counts as allowed", "Gmail ignored the label", "The person has access to Personal", "The words matched"], answer: 0 }, fix: { solution: true }, verify: { cases: [Object.assign({ dataset: "sample", expect: [{ type: "returnIncludes", text: ["Leave plans", "Salary bands"], not: true }, { type: "returnIncludes", text: "\"notAllowed\":2" }] }, Q("parental leave"))] }, explanation: "An allow list must match one exact value; anything else is not allowed.", prevention: "Test that No and an empty cell are both not allowed." },
    { id: "d3", title: "A document showed a red banner in the sidebar", scenario: "Searching for policy showed a strange red banner inside a result; the document contains HTML in its text.", start: "sample", patches: [{ file: "Search.html", find: "          highlight(ev, r.evidence, data.terms);", replace: "          ev.innerHTML = r.evidence;" }], expected: "The evidence is shown as text", actual: "The evidence is shown as HTML", symptoms: ["Only one result looks wrong", "The document contains < and > characters", "The words are no longer highlighted"], objective: "Find how document text became HTML.", hints: ["How is the evidence added?", "What does innerHTML do with tags?", "What does highlight() use?"], cause: { question: "What is the cause?", options: ["The evidence is put into innerHTML, so tags in a document become real HTML in the sidebar", "The document is broken", "Drive returned HTML", "The search words contain HTML"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "showSearch", expect: [SEARCH_HTML, { type: "html", kind: "sidebar", title: "Workspace search", includes: ["highlight(ev, r.evidence, data.terms);"] }] }] }, explanation: "Text from other people is data: add it with textContent or createTextNode.", prevention: "Never use innerHTML with content you did not write." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the sidebar send only the search words?", options: ["So the server, not the browser, decides which sources may be searched", "To save bandwidth", "Because google.script.run takes one argument", "To hide the results"], answer: 0, explain: "Server-side limits.", misconception: "Hidden fields can still be changed.", codeRef: "h1", concept: "Least privilege" },
    { id: "q2", category: "concept", type: "mc", q: "Why show evidence instead of a generated summary?", options: ["People can see the exact words in the source and judge the result", "Summaries are not allowed in Apps Script", "Evidence is shorter", "Gmail requires it"], answer: 0, explain: "Copied, not invented.", misconception: "A summary can say what the source does not.", codeRef: "h5", concept: "Evidence" },
    { id: "q3", category: "method", type: "mc", q: "Which call searches only inside one folder?", options: ["DriveApp.getFolderById(id).searchFiles(q)", "DriveApp.searchFiles(q)", "DriveApp.getFiles()", "Drive.Files.list()"], answer: 0, explain: "Folder.searchFiles.", misconception: "DriveApp.searchFiles searches all of Drive.", codeRef: "h3", concept: "Drive search" },
    { id: "q4", category: "method", type: "mc", q: "Which Gmail query finds threads labelled clients that mention parental or leave?", options: ["label:clients {parental leave}", "clients parental leave", "label=clients AND (parental OR leave)", "in:clients parental-leave"], answer: 0, explain: "{ } is a group of alternatives.", misconception: "Gmail is not SQL.", codeRef: "h3", concept: "Gmail search" },
    { id: "q5", category: "prediction", type: "predict", q: "What score does rank_(\"Leave policy\", \"no match here\", [\"leave\"]) return?", answer: "3", accept: ["3", "three"], explain: "Title only.", misconception: "The title counts 3, not 1.", codeRef: "h4", concept: "Ranking" },
    { id: "q6", category: "prediction", type: "predict", q: "What does terms_(\"Is it OK?\") do? (returns or throws)", answer: "throws", accept: ["throws", "throw", "throws an error"], explain: "No word of three letters is left.", misconception: "An empty search would search nothing.", codeRef: "h2", concept: "Validation" },
    { id: "q7", category: "debugging", type: "mc", q: "Results come from a source marked No. What do you read first?", options: ["The Allowed check in sourcesFrom_()", "The ranking", "The sidebar CSS", "The Search Log"], answer: 0, explain: "The allow list.", misconception: "The sidebar cannot choose sources.", codeRef: "h2", concept: "Allow lists" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the Search Log keep the words and the count but not the results?", options: ["Copying results would put private content into a sheet more people may read", "Sheets cannot hold links", "To save time", "Results change"], answer: 0, explain: "Log what you need.", misconception: "More logging is not always safer.", codeRef: "h1", concept: "Privacy" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the safe rendering: el.appendChild(document.__(text.slice(i)));", answer: "createTextNode", accept: ["createTextNode"], explain: "Text, never HTML.", misconception: "innerHTML runs tags.", codeRef: "h5", concept: "XSS" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a search your team needs: the allowed sources, the words people use, what counts as evidence and what you would log.", answer: "For example IT support: the Runbooks folder and the it-alerts label; words like VPN or printer; the matching line of a runbook; log the words and count.", rubric: ["Allowed sources", "Words", "Evidence", "Log"], explain: "The same four parts.", misconception: "One search over everything is not the goal.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Workspace search sidebar", focus: "how the allowed sources, the queries, ranking and evidence fit together",
    planVars: { SOURCES: "our HR policy folder and the client email label" },
    planTask: "I want a Google Apps Script sidebar that searches only {{SOURCES}}, listed in a Sources sheet, shows the matching passage from each file or email as evidence and ranks the results.",
    modifyVars: { FEATURES: "A Drive or Gmail filter; results from the last 90 days only; a count of searches per week" },
    modifyTask: "Add these features: {{FEATURES}}. Keep sources decided on the server from the sheet, evidence copied from the source, text rendered with textContent, and a log without results.",
    modifyTitle: "Grow the search", modifyWhen: "When more teams use it.",
    symptom: "Results appear from a source marked No",
    constraints: "Only the words come from the browser; sources from the Sources sheet with Allowed = Yes; cleaned words; evidence copied from the source; createTextNode for document text; Search Log without results; read-only",
  }),
  tests: [
    { id: "t1", name: "parental leave: ranked results with evidence", kind: "local", dataset: "sample", ...Q("parental leave"), expect: [{ type: "return", value: LEAVE_RESULT }, LOGROW("parental leave", 4)], explain: "Leave policy first." },
    { id: "t2", name: "Sources marked No are never searched", kind: "local", dataset: "sample", ...Q("parental leave"), expect: [{ type: "returnIncludes", text: ["Salary bands", "Leave plans"], not: true }], explain: "Both contain the words." },
    { id: "t3", name: "A short query is refused", kind: "local", dataset: "sample", ...Q("is it"), expect: [{ type: "throws", message: "Type at least one word of three or more letters." }, { type: "rowCount", sheet: "Search Log", rows: 1 }], explain: "Nothing is searched or logged." },
    { id: "t4", name: "A wrong kind stops the search", kind: "local", dataset: "invalid", ...Q("parental leave"), expect: [{ type: "throws", message: "Sources: \"Shared drive\" is not a kind." }], explain: "No guessing." },
    { id: "t5", name: "Larger: Finance allowed and a second thread", kind: "local", dataset: "larger", ...Q("leave"), expect: [{ type: "returnIncludes", text: ["Salary bands", "Handover checklist", "\"notAllowed\":1"] }, { type: "returnIncludes", text: "Leave plans", not: true }], explain: "Allowed sources only." },
    { id: "t6", name: "Searching changes nothing in Drive or Gmail", kind: "local", dataset: "sample", ...Q("home office"), expect: [{ type: "driveUnchanged" }, { type: "gmailUnchanged" }, LOGROW("home office", 2)], explain: "Read only." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without Drive or Gmail." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupSearch", "onOpen"], expect: [{ type: "menu", name: "Search", items: MENU }, { type: "cell", sheet: "Sources", a1: "A1", value: "Kind" }, { type: "sheetExists", sheet: "Search Log" }], explain: "Setup adds no source until you choose one." },
    { id: "t9", name: "The real search", kind: "manual", manual: "In a test spreadsheet run setupSearch, add a Drive folder you own and a Gmail label to Sources with Allowed Yes, and one folder with Allowed No. Open the sidebar and search a word that is in files of both folders: only the allowed folder's files appear, each with a line of evidence. Check the Search Log.", explain: "Checked with real Drive and Gmail." },
  ],
  extension: {
    title: "Recent first",
    brief: "Add the last-updated date to each result and, when two results have the same score, show the more recent one first.",
    requirements: ["Dates are shown as yyyy-mm-dd in the script time zone.", "Ranking by score is unchanged.", "Existing tests pass."],
    acceptance: ["Results with equal scores are ordered newest first.", "Each result shows its date.", "All tests pass."],
    hints: ["File.getLastUpdated() and GmailThread.getLastMessageDate().", "Return the date as text.", "Change the sort's second key."],
  },
  reflection: ["Which sources should your team's search include, and who decides?", "Which sources must never be searched?", "When is evidence better than a summary?", "What would you log, and who reads the log?", "How would you explain the score to a colleague?"],
  reliability: {
    runTwice: "Searching changes nothing in Drive or Gmail; each search adds one Search Log row.",
    missingData: "A query without a usable word is refused before anything is searched. Rows without a Source are ignored; a wrong Kind stops the search with a message naming it. A folder or label with no matches adds nothing.",
    serviceFails: "If a folder cannot be opened (for example it was deleted or you lost access), the search stops with Apps Script's error; remove or fix that Sources row.",
    permissions: "The current spreadsheet, Drive read-only, Docs (DocumentApp needs the documents scope to open a Doc; this project only reads), Gmail read-only, your email address for the Search Log, and showing a sidebar.",
    resources: "Reads the files and threads in allowed sources only, at most 20 per source. Writes only the Search Log.",
    recovery: "Fix the Sources sheet and search again. Clear Search Log rows when they are no longer needed.",
  },
  install: webInstall({
    files: ["Code.gs", "Search.html", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupSearch(): it creates Sources and Search Log. Add a Drive folder ID (from the folder's URL) or a Gmail label name per row, with Allowed set to Yes.",
    run: "Reload the spreadsheet and choose Search → Open Workspace search (or run showSearch), then type words and press Search.",
    verify: "Results come only from allowed sources, each with a line of evidence and a link; the Search Log gets one row per search.",
    troubleshoot: [{ problem: "Type at least one word of three or more letters.", fix: "Use longer words; common words like the and and are ignored." }, { problem: "Exception: No HTML file named Search was found", fix: "Create the file with + → HTML and name it Search (without .html)." }],
    reset: "Delete the Sources and Search Log sheets.",
    extraPermissions: ["See your Drive files (drive.readonly), see and edit your Docs (documents; DocumentApp needs it to open a Doc, the project only reads) and read your Gmail (gmail.readonly). Nothing is changed."],
  }),
  recording: {
    hook: "In this capstone lesson we'll build one search for Google Workspace: it looks only where a sheet allows, shows the evidence for every result and keeps document text safe in the sidebar.",
    objectives: ["Allowed sources", "Drive and Gmail queries", "Explainable ranking", "Evidence shown safely"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Answers in many places.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sources", show: "Sources.", click: "Run tab → Sources", type: "", highlight: "h2", explain: "Two allowed, two not.", expected: "The sheet.", action: { tab: "run", sheet: "Sources" } },
      { title: "Search", show: "Run Application.", click: "Run Application → search parental leave", type: "parental leave", highlight: "h1", explain: "Four results.", expected: "The sidebar.", action: { tab: "run", run: "showSearch" } },
      { title: "Ranking", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "3, 1 and 5.", expected: "rank_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Evidence as text", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "createTextNode.", expected: "highlight() highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Allow Finance", show: "Experiment 1.", click: "Experiments → Allow Finance", type: "", highlight: "h2", explain: "The sheet is the limit.", expected: "The experiment.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Personal email in the results", type: "", highlight: "h2", explain: "An allow list must match Yes.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the search", type: "", highlight: "", explain: "Filters and dates.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "One search, clear limits, evidence for every result, and nothing changed.",
    optional: "Show the larger dataset with Finance allowed, and Investigation 3 about HTML inside a document.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Search.html, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupSearch and add your sources.", "Reload, open the sidebar and search."],
  },
  publication: {
    title: "Google Apps Script Capstone — Search Drive and Gmail From One Sidebar With Evidence and Limits",
    alt: "Build a Safe Workspace Search in Google Sheets: Allowed Sources, Ranking and Evidence",
    thumbnail: "A sidebar with a search box and three results, each with a highlighted line of evidence, text \"Search only where allowed\".",
    chapters: ["Answers in many places", "The Sources sheet", "Clean the words", "Search Drive", "Search Gmail", "Rank the results", "Show evidence safely", "Debug an allow list", "Extend with AI"],
  },
  officialReferences: [
    { label: "Folder.searchFiles", url: "https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String)" },
    { label: "Drive search query terms", url: "https://developers.google.com/drive/api/guides/ref-search-terms" },
    { label: "GmailApp.search", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
  ],
  glossary: [
    ["Allow list", "The only values that are permitted; everything else is refused."],
    ["Evidence", "The passage copied from the source that supports a result."],
    ["Ranking", "Ordering results by a score."],
    ["Stop word", "A common word left out of a search."],
    ["XSS", "Cross-site scripting: untrusted text that runs as code in a page."],
    ["Permalink", "A link that always opens the same thread."],
  ],
};
