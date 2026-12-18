// Project 65 — Public Website Metadata Inspector. Authored lesson content.
// Source code lives in collections/07-external-apis/project-065-website-metadata-inspector/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-065-website-metadata-inspector/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s65.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { parseRobots: S.parseRobots, isAllowed: S.isAllowed, findIssues: S.findIssues });
const STAGE3 = stubFunctions(SRC, { findIssues: S.findIssues });

// Sample pages on reserved example domains (example.com, example.org, example.net); written for the lesson.
const ROBOTS = "# robots.txt for www.example.com (sample)\nUser-agent: *\nDisallow: /private/\nAllow: /private/press/\n\nUser-agent: BadBot\nDisallow: /\n";
const page = (lang, head, body) => "<!doctype html>\n<html lang=\"" + lang + "\">\n<head>\n<meta charset=\"utf-8\">\n" + head + "\n</head>\n<body>\n" + body + "\n</body>\n</html>\n";
const HOME = page("en", "<title>Northwind Studio &amp; Friends</title>\n<meta name=\"description\" content=\"Northwind Studio designs simple tools, forms and dashboards for small teams in Toronto and beyond.\">\n<link rel=\"canonical\" href=\"https://www.example.com/\">", "<h1>Design for small teams</h1>\n<p>Sample page for the lesson.</p>");
const ABOUT = page("en", "<title>About Northwind Studio</title>\n<link rel=\"canonical\" href=\"https://www.example.com/about\">", "<h1>About us</h1>\n<p>Founded in 2019.</p>\n<h1>Our team</h1>");
const SHOP = page("en", "<title>Shop all products - Tailspin Toys outlet store - free shipping on orders over $50</title>\n<meta content=\"Toys, games and puzzles for every age, with free shipping on orders over $50.\" name=\"description\">", "<div class=\"hero\">Spring sale</div>\n<p>Sample page for the lesson.</p>");
const PRESS = page("en", "<title>Press kit - Northwind Studio</title>\n<meta name=\"description\" content=\"Logos, photos and facts about Northwind Studio for journalists.\">", "<h1>Press kit</h1>");
const BLOG = page("en", "<title>Blog - Northwind Studio</title>\n<meta name=\"description\" content=\"Notes from Northwind Studio about forms, spreadsheets, dashboards, automation, accessibility, plain language and the small decisions that make everyday tools easier for busy teams to use.\">", "<h1>Blog</h1>");
const W = "https://www.example.com", SHOPO = "https://shop.example.org";
const html = (url, body, note) => ({ url, body, contentType: "text/html; charset=utf-8", note });
const BASE_HTTP = [
  { url: W + "/robots.txt", body: ROBOTS, contentType: "text/plain", note: "robots.txt (sample)" },
  html(W + "/", HOME, "home page (sample)"),
  html(W + "/about", ABOUT, "about page (sample)"),
  { url: SHOPO + "/robots.txt", status: 404, body: "Not Found", contentType: "text/html", note: "no robots.txt on this site" },
  html(SHOPO + "/products", SHOP, "shop page (sample)"),
];
const MORE_HTTP = [
  html(W + "/private/press/kit", PRESS, "press kit (sample)"),
  html(W + "/blog", BLOG, "blog (sample)"),
  { url: SHOPO + "/missing", status: 404, body: "<h1>Not found</h1>", contentType: "text/html", note: "a removed page" },
  { url: W + "/brochure.pdf", body: "%PDF-1.7 (sample bytes)", contentType: "application/pdf", note: "a PDF, not a web page" },
];
const SAMPLE_URLS = [W + "/", W + "/about", W + "/private/report", SHOPO + "/products"];
const LARGER_URLS = SAMPLE_URLS.concat([W + "/private/press/kit", W + "/blog", SHOPO + "/missing", W + "/brochure.pdf"]);
const PAGES = (urls) => [["URL"]].concat(urls.map(u => [u]));
const ds = (label, sheets, http) => ({ label, sheets, http });
const REPORT = [["URL", "Status", "Title", "Title length", "Description length", "Canonical", "H1 count", "Issues"],
  [W + "/", "OK 200", "Northwind Studio & Friends", 26, 98, W + "/", 1, ""],
  [W + "/about", "OK 200", "About Northwind Studio", 22, 0, W + "/about", 2, "No meta description; 2 H1 headings"],
  [W + "/private/report", "Skipped (robots.txt)", "", "", "", "", "", ""],
  [SHOPO + "/products", "OK 200", "Shop all products - Tailspin Toys outlet store - free shipping on orders over $50", 81, 77, "", 0, "Title longer than 60 characters; No H1 heading"]];
const LOG = "Inspected 3 page(s), skipped 1 (robots.txt), 4 issue(s) found.";
const REPORT_CHECK = { type: "sheetValues", sheet: "Page Report", values: REPORT };
const R = (a1, value) => ({ type: "cell", sheet: "Page Report", a1, value });
const setP = (a1, value) => ({ op: "setCell", sheet: "Pages", a1, value });
const MENU = ["Inspect pages→inspectPages"];
const TRACE = JSON.stringify([
  ["Pages", "4 addresses", "2 sites: www.example.com, shop.example.org"],
  ["robots.txt (www)", "Disallow: /private/, Allow: /private/press/", "/private/report is skipped"],
  ["robots.txt (shop)", "404", "no rules: everything allowed"],
  ["UrlFetchApp.fetch × 3 pages", "200 text/html", "title, description, canonical, H1s"],
  ["findIssues", "about: no description, 2 H1s; shop: long title, no H1", "4 issues"],
  ["Page Report", "rewritten", "header + 4 rows"],
]);

export default {
  number: 65,
  difficulty: "Intermediate",
  learningMinutes: 55,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "An inspector for public pages you are allowed to check: for each address in a Pages sheet it reads the page's title, meta description, canonical link and H1 headings and reports common problems such as a missing description or a title that is too long. It reads each site's robots.txt first and skips any address the site asks crawlers to avoid, inspects at most 20 pages per run, and pauses between requests. The lesson uses sample pages on the reserved example.com and example.org domains.",
  problem: "A small organization's pages show poorly in search results and link previews. Nobody knows which pages have no description or two main headings, and checking each page's source by hand is slow.",
  audience: "Site owners, marketers and web editors who maintain a modest site.",
  value: "One sheet lists every checked page with its title, description length and problems, so fixes can be shared and tracked.",
  preview: "With the sample data, Inspect pages reads www.example.com's robots.txt (which disallows /private/), skips /private/report, and inspects three pages. The about page has no description and two H1 headings; the shop page's title is 81 characters long and it has no H1. The log reports four issues.",
  prerequisites: ["Project 61 (UrlFetchApp and checking responses).", "Basic HTML: head, title, meta, h1."],
  services: ["UrlFetchApp", "Utilities", "SpreadsheetApp", "Ui (menu)"],
  learningObjectives: [
    "Fetch public pages responsibly: robots.txt, a page limit and pauses.",
    "Parse robots.txt Allow and Disallow rules and apply the longest-match rule.",
    "Extract title, meta description and canonical link from HTML text.",
    "Report problems as plain-language issues people can act on.",
    "Handle non-HTML responses and error codes without stopping the run.",
    "Explain why HTML should not be parsed with regular expressions in general, and when it is acceptable.",
  ],
  concepts: {
    js: [
      { name: "Regular expressions", text: "/<title[^>]*>([\\s\\S]*?)<\\/title>/i captures the title text." },
      { name: "RegExp.exec() in a loop", text: "Reads every name=\"value\" pair in a tag." },
      { name: "Caching in an object", text: "robotsCache[origin] fetches each robots.txt once per run." },
      { name: "String.prototype.indexOf(prefix) === 0", text: "Does a path start with a rule's path?" },
      { name: "Case-insensitive lookups", text: "Header and attribute names can be in any case." },
    ],
    services: [
      { name: "UrlFetchApp.fetch(url, params)", text: "Fetches robots.txt and pages; muteHttpExceptions lets a 404 become a report row." },
      { name: "HTTPResponse.getHeaders()", text: "Content-Type says whether the response is a web page." },
      { name: "Utilities.sleep(ms)", text: "Waits between requests so the site is not flooded." },
    ],
    classes: [
      { name: "Page", text: "{ url, origin, path } or { url, error } for an invalid address." },
      { name: "Meta", text: "{ title, description, canonical, h1Count, lang } from one page." },
    ],
    methods: [
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Makes the request.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
      { name: "HTTPResponse.getHeaders()", returns: "Object", params: "", text: "Response headers as an object.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getHeaders()" },
      { name: "HTTPResponse.getContentText()", returns: "String", params: "", text: "The HTML.", context: "Any", doc: "https://developers.google.com/apps-script/reference/url-fetch/http-response#getContentText()" },
      { name: "Utilities.sleep(milliseconds)", returns: "void", params: "Integer", text: "Pauses the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer)" },
    ],
    mistakes: [
      "Inspecting sites you do not own or have no permission to check.",
      "Ignoring robots.txt, or reading it for every page instead of once per site.",
      "Requesting many pages in a tight loop.",
      "Expecting a regular expression to understand all HTML (comments, scripts, unusual markup).",
      "Stopping the whole run because one page answered 404.",
    ],
    limitations: [
      "Reads the HTML the server sends; content added later by JavaScript is not seen.",
      "robots.txt support is simplified: prefix rules for User-agent: * only (no * or $ patterns inside paths).",
      "Regular expressions handle common markup, not every possible HTML document.",
      "Never follows links; it inspects only the addresses you list.",
      "In the lesson every page is a prepared sample on a reserved example domain.",
    ],
  },
  requirements: [
    "Pages: one https address per row in column A, at most 20.",
    "Read each site's robots.txt once; skip disallowed addresses; treat a 4xx robots.txt as no rules and other failures as unavailable.",
    "For each allowed page: status, title, title length, description length, canonical, H1 count and issues.",
    "Error codes and non-HTML responses become report rows; the run continues.",
    "Pause between page requests.",
  ],
  entry: "inspectPages",
  functions: [
    { name: "inspectPages", label: "Inspect pages", file: "Code.gs" },
    { name: "onOpen", label: "Add the Inspector menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPages", label: "Create Pages", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Addresses, robots.txt, HTML extraction and issues" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Pages" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (add urlFetchWhitelist for your own domain)", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Pages",
  outputSheet: "Page Report",
  datasets: {
    sample: ds("Sample (4 addresses on 2 sample sites, one disallowed)", { Pages: PAGES(SAMPLE_URLS) }, BASE_HTTP),
    larger: ds("Larger (8 addresses: an allowed press page, a long description, a 404 and a PDF)", { Pages: PAGES(LARGER_URLS) }, BASE_HTTP.concat(MORE_HTTP)),
    invalid: ds("Invalid (an address without https://, and a site whose robots.txt answers 503)", { Pages: PAGES(["www.example.com/contact", "https://down.example.net/"]) }, [{ url: "https://down.example.net/robots.txt", status: 503, body: "Service Unavailable", note: "server error" }]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Page Report after inspectPages", dataset: "sample", run: "inspectPages", table: REPORT, expect: [REPORT_CHECK] },
    { label: "Execution log of inspectPages", dataset: "sample", run: "inspectPages", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Pages (URL)", "Page Report (rebuilt by every run)"],
    values: [{ key: "maxPages", value: "20", note: "INSPECT: addresses per run" }, { key: "delayMs", value: "500", note: "INSPECT: pause between page requests" }, { key: "titleMax", value: "60", note: "INSPECT: a common guideline, not a rule" }, { key: "descriptionMax", value: "160", note: "INSPECT: a common guideline, not a rule" }],
    scriptProperties: [],
    folderIds: [],
    api: "No API: ordinary public web pages and their robots.txt files. Inspect only sites you own or may check, within their terms.",
  },
  architecture: {
    stages: [
      { id: "pages", label: "Read the addresses", kind: "data", highlight: "h1", input: "Pages", output: "{ url, origin, path }", methods: ["Range.getValues()"], text: "Invalid addresses are reported, not fetched.", errors: "Invalid address (use a full https address)" },
      { id: "robots", label: "Ask robots.txt", kind: "process", highlight: "h2", input: "Origin", output: "Rules", methods: ["UrlFetchApp.fetch()"], text: "Once per site; longest rule wins.", errors: "Skipped (robots.txt)" },
      { id: "fetch", label: "Fetch politely", kind: "data", highlight: "h5", input: "Allowed address", output: "HTML", methods: ["UrlFetchApp.fetch()", "Utilities.sleep()"], text: "Pause, then fetch; codes and types checked.", errors: "HTTP 404 / Not HTML" },
      { id: "report", label: "Extract and report", kind: "output", highlight: "h3", input: "HTML", output: "Page Report", methods: ["RegExp", "Range.setValues()"], text: "Plain-language issues.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Addresses split, not fetched blindly", file: "Code.gs", start: "function readPages(values) {", end: "    return { url, origin: m[1].toLowerCase(), path: m[2] || \"/\" };",
      explain: "Each address must start with https:// and is split into its origin (scheme and host) and its path. An address that does not match becomes a report row with an error instead of a request. More than maxPages addresses stops the run before anything is fetched.",
      why: "The origin decides which robots.txt applies; the path is what its rules are compared with.",
      input: "https://Shop.example.org/a?b=1", output: "origin https://shop.example.org, path /a?b=1",
      methods: ["String.prototype.match()"], concepts: ["URL structure", "limits"],
      risks: "A long list of addresses on someone else's site is crawling; keep the limit.",
      modify: "Allow up to 50 pages for your own site." },
    { id: "h2", title: "robots.txt: the longest rule wins", file: "Code.gs", start: "function isAllowed(rules, path) {", end: "  return !best || best.allow;",
      explain: "parseRobots() keeps the Allow and Disallow lines of the group for all crawlers (User-agent: *). isAllowed() finds every rule whose path is a prefix of the page's path and picks the longest; Allow wins a tie, and no matching rule means the page is allowed. /private/press/kit matches both /private/ (Disallow) and /private/press/ (Allow); the longer Allow wins.",
      why: "This is the matching rule described in the Robots Exclusion Protocol (RFC 9309); following it is how a well-behaved tool respects the site owner's wishes.",
      input: "/private/report", output: "false (Disallow: /private/)",
      methods: ["String.prototype.indexOf()"], concepts: ["robots.txt", "politeness"],
      risks: "robots.txt is a request, not security; but ignoring it is impolite and can break a site's terms.",
      modify: "Support * inside paths." },
    { id: "h3", title: "Reading the head of the page", file: "Code.gs", start: "function extractMeta(html) {", end: "  return { title: decodeEntities(title || \"\").replace(/\\s+/g, \" \").trim(), description: decodeEntities(description).trim(), canonical, h1Count, lang };",
      explain: "The title is captured between <title> and </title>. Every <meta> and <link> tag is split into attributes with attributes(), so the order of name and content does not matter. H1 headings are counted, and &amp; and similar entities are decoded so the length is the length people see.",
      why: "Apps Script has no HTML parser for arbitrary pages; for these few, well-known tags, careful regular expressions are enough.",
      input: "<meta content=\"Toys…\" name=\"description\">", output: "description \"Toys…\"",
      methods: ["String.prototype.match()", "RegExp.prototype.exec()"], concepts: ["text extraction"],
      risks: "Tags inside comments or scripts can confuse regular expressions; that is why this is limited to the head tags.",
      modify: "Read og:title too." },
    { id: "h4", title: "Issues people can act on", file: "Code.gs", start: "function findIssues(meta) {", end: "  else if (meta.h1Count > 1) issues.push(meta.h1Count + \" H1 headings\");",
      explain: "Each check adds a short sentence: no title or a title over 60 characters, no description or one over 160, no H1 or more than one. The limits are common guidelines, kept in INSPECT so you can change them.",
      why: "A list of sentences is something an editor can fix; raw numbers need interpretation.",
      input: "about page", output: "No meta description; 2 H1 headings",
      methods: ["Array.prototype.push()"], concepts: ["reporting"],
      risks: "Guidelines are not rules of search engines; present them as suggestions.",
      modify: "Flag a missing lang attribute." },
    { id: "h5", title: "Polite, resilient fetching", file: "Code.gs", start: "function inspectPages() {", end: "    const meta = extractMeta(response.getContentText());",
      explain: "robots.txt is fetched once per site and kept in robotsCache. Disallowed and unavailable pages are skipped. Between page requests the script waits delayMs. A code other than 200 or a Content-Type that is not HTML becomes a row in the report and the run continues.",
      why: "A report should describe every page, including the broken ones; one 404 should not hide the rest.",
      input: "/missing answers 404", output: "Row: HTTP 404",
      methods: ["Utilities.sleep()", "HTTPResponse.getHeaders()"], concepts: ["resilience", "rate"],
      risks: "Removing the pause and the limit turns an inspector into a crawler.",
      modify: "Change delayMs." },
  ],
  buildSteps: [
    { title: "Look at the addresses", action: "Open Pages and the Requests tab.", control: "Data tab", data: "Four addresses on two sites; prepared pages and robots.txt files.", expected: "Which path does robots.txt disallow?", explain: "/private/", checkpoint: { label: "Pages are loaded", noCode: true, expect: [{ type: "cell", sheet: "Pages", a1: "A3", value: W + "/about" }] } },
    { title: "Read the head", action: "Write extractMeta(). Click Check Step: it inspects the three public pages.", control: "Check Step", code: STAGE2, expected: "Titles, lengths and H1 counts.", explain: "Regular expressions for a few tags.", checkpoint: { label: "Meta is extracted", cases: [{ dataset: "sample", ops: [setP("A4", "")], run: "inspectPages", expect: [R("C2", "Northwind Studio & Friends"), R("E2", 98), R("G3", 2), R("D4", 81)] }] } },
    { title: "Respect robots.txt", action: "Write parseRobots() and isAllowed(). Click Check Step: it includes the disallowed address.", control: "Check Step", code: STAGE3, expected: "/private/report is skipped.", explain: "Longest rule wins.", checkpoint: { label: "Disallowed pages are skipped", cases: [{ dataset: "sample", run: "inspectPages", expect: [R("B4", "Skipped (robots.txt)"), { type: "requestCount", count: 5 }] }] } },
    { title: "Issues", action: "Write findIssues(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Four issues.", explain: "Plain-language problems.", checkpoint: { label: "The report is right", cases: [{ dataset: "sample", run: "inspectPages", expect: [REPORT_CHECK, { type: "log", equals: LOG }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A shorter title limit", start: "sample", predict: { question: "titleMax becomes 20. Does the home page (26 characters) get an issue?", choices: ["Yes", "No"], answer: "Yes" }, change: "Change INSPECT.titleMax to 20.", patches: [{ file: "Code.gs", find: "  titleMax: 60,", replace: "  titleMax: 20," }], run: "inspectPages", expected: "H2 says Title longer than 20 characters.", expect: [R("H2", "Title longer than 20 characters")], explain: "Guidelines are configuration." },
    { id: "e2", title: "The press kit", start: "sample", predict: { question: "/private/press/kit is listed. robots.txt has Disallow: /private/ and Allow: /private/press/. Is it inspected?", choices: ["Yes, the longer Allow wins", "No, /private/ is disallowed"], answer: "Yes, the longer Allow wins" }, change: "Put the press kit address in Pages!A4 (a prepared press page is added).", ops: [setP("A4", W + "/private/press/kit"), { op: "addFixture", fixture: html(W + "/private/press/kit", PRESS, "press kit (sample)") }], run: "inspectPages", expected: "B4 is OK 200.", expect: [R("B4", "OK 200"), R("C4", "Press kit - Northwind Studio")], explain: "The most specific rule decides." },
    { id: "e3", title: "A site with no robots.txt", start: "sample", predict: { question: "shop.example.org has no robots.txt (404). Is /products inspected?", choices: ["Yes: no rules means allowed", "No: no rules means disallowed"], answer: "Yes: no rules means allowed" }, change: "Add a second shop address, /products?page=2 (prepared), in A6.", ops: [setP("A6", SHOPO + "/products?page=2"), { op: "addFixture", fixture: html(SHOPO + "/products?page=2", SHOP, "shop page 2 (sample)") }], run: "inspectPages", expected: "B6 is OK 200; shop's robots.txt is read once.", expect: [R("B6", "OK 200"), { type: "requestCount", count: 6 }], explain: "A 4xx robots.txt means no restrictions; the cache keeps it to one request per site." },
    { id: "e4", title: "Everything disallowed", start: "sample", predict: { question: "www.example.com's robots.txt becomes Disallow: / for everyone. How many www pages are inspected?", choices: ["0", "2", "3"], answer: "0" }, change: "Replace the prepared robots.txt with User-agent: * / Disallow: /.", ops: [{ op: "setFixture", url: W + "/robots.txt", set: { body: "User-agent: *\nDisallow: /\n" } }], run: "inspectPages", expected: "Inspected 1 page(s), skipped 3 …", expect: [{ type: "log", includes: "Inspected 1 page(s), skipped 3" }], explain: "The owner decides." },
    { id: "e5", title: "A PDF", start: "sample", predict: { question: "The about address now returns a PDF. What is in B3?", choices: ["Not HTML (application/pdf)", "OK 200", "HTTP 415"], answer: "Not HTML (application/pdf)" }, change: "Make the about page's prepared response a PDF.", ops: [{ op: "setFixture", url: W + "/about", set: { body: "%PDF-1.7", contentType: "application/pdf" } }], run: "inspectPages", expected: "B3 is Not HTML (application/pdf).", expect: [R("B3", "Not HTML (application/pdf)")], explain: "Check what you received before reading it as HTML." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the requests", objective: "Connect robots.txt to the report.", instructions: "Run Inspect pages, open the Requests tab and Page Report, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the requests.", "Which address was skipped?", "Which code did shop's robots.txt return?"], verify: { answers: [{ q: "How many requests does one run send?", accept: ["5", "five"] }, { q: "Which path was skipped because of robots.txt?", accept: ["/private/report", "https://www.example.com/private/report"] }, { q: "Which status code did shop.example.org's robots.txt return?", accept: ["404"] }] }, solution: { text: "5; /private/report; 404." }, explanation: "Two robots.txt files, three pages." },
    { id: "x2", kind: "modify", title: "A longer pause", objective: "Change politeness settings.", instructions: "Make the pause between pages one second.", starter: { dataset: "sample", code: "solution" }, expected: "Utilities.sleep(1000) in the trace.", hints: ["INSPECT.delayMs.", "Milliseconds.", "1000."], verify: { cases: [{ dataset: "sample", run: "inspectPages", expect: [{ type: "traceIncludes", text: "1000 ms" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  delayMs: 500,", replace: "  delayMs: 1000," }] }, explanation: "Slower is kinder to small sites." },
    { id: "x3", kind: "build", title: "A language check", objective: "Add an issue.", instructions: "Add the issue \"No lang attribute\" when the html tag has no lang. Test it by giving the about page a prepared response without lang.", starter: { dataset: "sample", code: "solution" }, expected: "H3 ends with No lang attribute.", hints: ["meta.lang is already extracted.", "Push the issue in findIssues().", "Put it last."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setFixture", url: W + "/about", set: { body: ABOUT.replace(" lang=\"en\"", "") } }], run: "inspectPages", expect: [R("H3", "No meta description; 2 H1 headings; No lang attribute")] }, { dataset: "sample", run: "inspectPages", expect: [REPORT_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "  else if (meta.h1Count > 1) issues.push(meta.h1Count + \" H1 headings\");", replace: "  else if (meta.h1Count > 1) issues.push(meta.h1Count + \" H1 headings\");\n  if (!meta.lang) issues.push(\"No lang attribute\");" }] }, explanation: "Screen readers use lang to choose a voice." },
    { id: "x4", kind: "test", title: "Test a tie", objective: "Protect the robots.txt rule with a test.", instructions: "Add a test: with Disallow: /a and Allow: /a (same length), /a/b is allowed. Verify runs your tests on the real code and on a version where Disallow wins ties.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["isAllowed([{ allow: false, path: \"/a\" }, { allow: true, path: \"/a\" }], \"/a/b\").", "The standard says the least restrictive rule wins a tie.", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "(r.path.length === best.path.length && r.allow)", replace: "(r.path.length === best.path.length && !r.allow)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a wrong tie-break" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an empty Disallow allows everything\"", replace: "    test_(\"Allow wins a tie\", () => {\n      assertEqual_(isAllowed([{ allow: false, path: \"/a\" }, { allow: true, path: \"/a\" }], \"/a/b\"), true);\n    }),\n    test_(\"an empty Disallow allows everything\"" }] }, explanation: "Edge cases of a standard deserve tests." },
    { id: "x5", kind: "extend", title: "Duplicate titles", objective: "Compare pages with each other.", instructions: "After inspecting, add the issue \"Same title as another page\" to every inspected page whose title is shared. Test it by making the about page's title the same as the home page's.", starter: { dataset: "sample", code: "solution" }, expected: "H2 and H3 mention the shared title.", hints: ["Count titles of OK rows after map().", "Append to column H (index 7).", "Recount issues for the log."], verify: { cases: [{ dataset: "sample", ops: [{ op: "setFixture", url: W + "/about", set: { body: ABOUT.replace("About Northwind Studio", "Northwind Studio &amp; Friends") } }], run: "inspectPages", expect: [R("H2", "Same title as another page"), R("H3", "No meta description; 2 H1 headings; Same title as another page")] }, { dataset: "sample", run: "inspectPages", expect: [REPORT_CHECK] }] }, solution: { patches: [{ file: "Code.gs", find: "  writeReport_(ss, rows);\n  const message = \"Inspected \"", replace: "  const titleCount = {};\n  rows.forEach(r => { if (r[1] === \"OK 200\" && r[2]) titleCount[r[2]] = (titleCount[r[2]] || 0) + 1; });\n  rows.forEach(r => {\n    if (r[1] === \"OK 200\" && titleCount[r[2]] > 1) { r[7] = r[7] ? r[7] + \"; Same title as another page\" : \"Same title as another page\"; issues++; }\n  });\n  writeReport_(ss, rows);\n  const message = \"Inspected \"" }] }, explanation: "Some problems only show across pages." },
  ],
  investigations: [
    { id: "d1", title: "Two rows say Invalid address", scenario: "A colleague pasted addresses from a document. One row says Invalid address and the other was skipped.", start: "invalid", expected: "Both pages inspected or clearly explained", actual: "Row 2: Invalid address (use a full https address); row 3: Skipped (robots.txt unavailable)", symptoms: ["Row 2 has no https://", "down.example.net's robots.txt answered 503", "Only one request was sent"], objective: "Explain both rows and fix the address.", hints: ["Read row 2's address.", "Look at the robots.txt request.", "What does the code do with a 5xx robots.txt?"], cause: { question: "What explains the two rows?", options: ["Row 2 has no https://; row 3's site could not provide robots.txt (503), so the inspector does not assume permission", "The API key is missing", "Both sites are down", "The sheet is protected"], answer: 0 }, fix: { solution: false, ops: [setP("A2", W + "/"), { op: "addFixture", fixture: { url: W + "/robots.txt", body: ROBOTS, contentType: "text/plain" } }, { op: "addFixture", fixture: html(W + "/", HOME, "home page (sample)") }] }, verify: { cases: [{ useCurrentState: true, run: "inspectPages", expect: [R("B2", "OK 200"), R("B3", "Skipped (robots.txt unavailable)")] }] }, explanation: "When a site cannot tell you its rules because of a server error, the safe choice is to wait.", prevention: "Paste full addresses; try a skipped site again later." },
    { id: "d2", title: "Every description is empty", scenario: "After a refactor, Description length is 0 for every page and every page has the No meta description issue.", start: "sample", patches: [{ file: "Code.gs", find: "    if ((a.name || \"\").toLowerCase() === \"description\") description = a.content || \"\";", replace: "    if (a.name === \"Description\") description = a.content || \"\";" }], expected: "E2 is 99", actual: "E2 is 0", symptoms: ["The home page clearly has a description", "Titles are still right", "Only descriptions are affected"], objective: "Find why no description is found.", hints: ["Look at the description line in extractMeta().", "Which case does the page use?", "HTML attribute values are not case-sensitive here."], cause: { question: "What is the cause?", options: ["The comparison expects \"Description\" with a capital D, but the pages use \"description\"", "The pages have no descriptions", "attributes() is broken", "The response is not HTML"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "inspectPages", expect: [R("E2", 98)] }] }, explanation: "Compare names case-insensitively.", prevention: "Keep the test with name=\"Description\"." },
    { id: "d3", title: "The private report was fetched", scenario: "A colleague \"simplified\" isAllowed(). Now /private/report shows OK 200 in the report — or rather, the run stops trying to fetch it.", start: "sample", patches: [{ file: "Code.gs", find: "  return !best || best.allow;", replace: "  return !best || !best.allow;" }], expected: "Row 4: Skipped (robots.txt)", actual: "Exception: Address unavailable: https://www.example.com/private/report (the simulator has no prepared response for this address and never contacts the internet)", symptoms: ["The Requests tab shows a request to /private/report", "The robots rules are parsed correctly", "Allowed pages would now be skipped"], objective: "Find why a disallowed page is requested.", hints: ["Look at the return line of isAllowed().", "What should a Disallow rule return?", "Compare with the original."], cause: { question: "What is the cause?", options: ["isAllowed() returns the opposite of the matching rule, so Disallow means allowed", "robots.txt was not fetched", "The page limit is too high", "The cache is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "inspectPages", expect: [R("B4", "Skipped (robots.txt)")] }] }, explanation: "The simulator has no response for the disallowed page on purpose, so the mistake shows as a failed request.", prevention: "Keep the longest-rule test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the inspector read robots.txt before each site's pages?", options: ["To respect which addresses the site owner asks automated tools to avoid", "To log in", "To speed up the page", "To get the title"], answer: 0, explain: "Politeness and terms.", misconception: "robots.txt is not security, but it is the owner's request.", codeRef: "h2", concept: "robots.txt" },
    { id: "q2", category: "concept", type: "mc", q: "robots.txt answers 503. What does the inspector do with that site?", options: ["Skips its pages for now", "Inspects everything", "Stops the whole run", "Guesses the rules"], answer: 0, explain: "Unknown rules: do not assume permission.", misconception: "A 404 (no file) is different from a 503 (cannot tell).", codeRef: "h2", concept: "robots.txt" },
    { id: "q3", category: "method", type: "mc", q: "Which call pauses the script between requests?", options: ["Utilities.sleep(500)", "setTimeout(500)", "ScriptApp.wait(500)", "UrlFetchApp.delay(500)"], answer: 0, explain: "setTimeout does not exist in Apps Script.", misconception: "Apps Script is not a browser.", codeRef: "h5", concept: "Rate" },
    { id: "q4", category: "method", type: "mc", q: "Which call gives the Content-Type of a response?", options: ["response.getHeaders()", "response.getType()", "response.contentType", "response.getMime()"], answer: 0, explain: "Then look up Content-Type (any case).", misconception: "There is no getType().", codeRef: "h5", concept: "HTTPResponse" },
    { id: "q5", category: "prediction", type: "predict", q: "Rules Disallow: /shop and Allow: /shop/sale. Is /shop/sale/hats allowed?", answer: "Yes", accept: ["yes", "Yes", "allowed", "true"], explain: "Longest match is the Allow.", misconception: "Order in the file does not matter.", codeRef: "h2", concept: "Longest match" },
    { id: "q6", category: "prediction", type: "predict", q: "findIssues({ title: \"Hi\", description: \"x\", h1Count: 0 }) returns what?", answer: "[\"No H1 heading\"]", accept: ["[\"No H1 heading\"]", "No H1 heading"], explain: "Only the H1 check fails.", misconception: "A short title is not an issue here.", codeRef: "h4", concept: "Issues" },
    { id: "q7", category: "debugging", type: "mc", q: "A page in the report shows OK 200 but no title, although the browser shows one. What do you suspect first?", options: ["The title is set later by JavaScript, which UrlFetchApp does not run", "UrlFetchApp is broken", "The sheet is too small", "The time zone"], answer: 0, explain: "Server HTML only.", misconception: "UrlFetchApp is not a browser.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does a 404 page become a report row instead of stopping the run?", options: ["The report should describe every page, including broken ones", "Errors cannot be thrown", "It is faster", "Sheets requires it"], answer: 0, explain: "Resilience.", misconception: "All-or-nothing fits dashboards, not audits.", codeRef: "h5", concept: "Resilience" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check: if (type && type.indexOf(\"____\") < 0) return … \"Not HTML\"", answer: "text/html", accept: ["text/html"], explain: "The HTML media type.", misconception: "Not html alone.", codeRef: "h5", concept: "Media types" },
    { id: "q10", category: "transfer", type: "short", q: "Which pages of a site you manage would you check first, and which extra issue would you add?", answer: "For example the home page and top landing pages; add missing lang, missing og:image or duplicate titles.", rubric: ["Names own pages", "Adds an issue", "Mentions permission or robots.txt"], explain: "Same tool, your site.", misconception: "Only sites you may inspect.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "website metadata inspector", focus: "how robots.txt rules are applied and how the head tags are extracted",
    planVars: { API: "public pages of my own website" },
    planTask: "I want a Google Apps Script that inspects {{API}} listed in a sheet: it reads robots.txt first, pauses between requests, and reports title, description, canonical and H1 problems.",
    modifyVars: { FEATURES: "A lang check; duplicate titles; og:title and og:image" },
    modifyTask: "Add these features: {{FEATURES}}. Keep robots.txt, the page limit and the pause.",
    modifyTitle: "Grow the inspector", modifyWhen: "When you audit your site regularly.",
    symptom: "Every page shows No meta description although the pages have one",
    constraints: "Only sites I own or may check; robots.txt (longest match, 5xx means skip); at most 20 pages, a pause between requests; never follow links; no data sent anywhere",
  }),
  tests: [
    { id: "t1", name: "The report is right", kind: "local", dataset: "sample", run: "inspectPages", expect: [REPORT_CHECK, { type: "log", equals: LOG }], explain: "Three pages, one skipped." },
    { id: "t2", name: "robots.txt once per site, no request for the disallowed page", kind: "local", dataset: "sample", run: "inspectPages", expect: [{ type: "requestCount", count: 5 }, { type: "requestCount", count: 0, urlIncludes: "/private/" }, { type: "requestCount", count: 2, urlIncludes: "robots.txt" }], explain: "Polite." },
    { id: "t3", name: "Pauses between pages", kind: "local", dataset: "sample", run: "inspectPages", expect: [{ type: "traceIncludes", text: "500 ms" }], explain: "Utilities.sleep." },
    { id: "t4", name: "Invalid address and unavailable robots.txt", kind: "local", dataset: "invalid", run: "inspectPages", expect: [R("B2", "Invalid address (use a full https address)"), R("B3", "Skipped (robots.txt unavailable)"), { type: "requestCount", count: 1 }], explain: "Reported, not fetched." },
    { id: "t5", name: "Larger: Allow, long description, 404 and PDF", kind: "local", dataset: "larger", run: "inspectPages", expect: [R("B6", "OK 200"), R("H7", "Description longer than 160 characters"), R("B8", "HTTP 404"), R("B9", "Not HTML (application/pdf)"), { type: "log", equals: "Inspected 5 page(s), skipped 1 (robots.txt), 5 issue(s) found." }], explain: "The run continues past errors." },
    { id: "t6", name: "Too many addresses stop before any request", kind: "local", dataset: "sample", patches: [{ file: "Code.gs", find: "  maxPages: 20,", replace: "  maxPages: 3," }], run: "inspectPages", expect: [{ type: "throws", message: "at most 3 addresses" }, { type: "requestCount", count: 0 }], explain: "A hard limit." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupPages", "setupPages", "onOpen"], expect: [{ type: "menu", name: "Inspector", items: MENU }, { type: "rowCount", sheet: "Pages", rows: 3 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real pages: your own site", kind: "manual", manual: "In a test spreadsheet run setupPages, replace the addresses with two or three pages of a site you own, run inspectPages and allow access. Compare the report with each page's source (View page source).", explain: "Checked on real pages you may inspect." },
  ],
  extension: {
    title: "Link previews",
    brief: "Add Open Graph checks (og:title, og:description, og:image) so you can see how pages will look when shared.",
    requirements: ["Read property=\"og:…\" meta tags.", "Report a missing og:image.", "Keep robots.txt, the limit and the pause."],
    acceptance: ["A page with og tags shows them in new columns.", "A page without og:image gets an issue.", "All existing tests pass."],
    hints: ["attributes() already reads property.", "Add columns to the header and rows.", "Do not fetch the image itself."],
  },
  reflection: ["Which pages of your site matter most?", "Who may you inspect, and what do their terms say?", "What does your own robots.txt ask?", "Which issues would you fix first?", "How often should the check run?"],
  reliability: {
    runTwice: "Each run rewrites Page Report with the current state of the pages; running twice gives the same report if the pages have not changed.",
    missingData: "Invalid addresses, error codes and non-HTML responses become report rows; missing tags become issues.",
    serviceFails: "A page that fails is reported and the run continues; a site whose robots.txt fails with a server error is skipped.",
    permissions: "The current spreadsheet and external requests. Add urlFetchWhitelist with your own site's address to limit where it can connect.",
    resources: "Rewrites Page Report. Sends only GET requests to the listed sites; no spreadsheet data is sent.",
    recovery: "Fix the address or wait for the site, then run again.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPages() once and replace the example addresses with pages of a site you own or may inspect.",
    run: "inspectPages (or Inspector → Inspect pages after reloading).",
    verify: "Page Report has one row per address with its title, lengths and issues.",
    troubleshoot: [{ problem: "Skipped (robots.txt)", fix: "The site asks automated tools not to visit that address. Respect it; if it is your site, change your robots.txt deliberately." }],
    reset: "Delete the Page Report and Pages sheets.",
    apis: [{ name: "Your own website (and its robots.txt)", docs: "https://www.rfc-editor.org/rfc/rfc9309", endpoint: "https://your-site.example/robots.txt", terms: "Inspect only sites you own or have permission to check, and follow their terms of use. The Robots Exclusion Protocol (RFC 9309) describes how robots.txt rules are matched." }],
  }),
  recording: {
    hook: "In this lesson we'll check titles and descriptions of web pages from Google Sheets with Apps Script, politely: robots.txt first, a page limit and pauses.",
    objectives: ["Respect robots.txt", "Fetch politely", "Extract head tags", "Report issues"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Poor previews, unknown causes.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Addresses", show: "Pages.", click: "Run tab → Pages", type: "", highlight: "h1", explain: "Two sites.", expected: "Four addresses.", action: { tab: "run", sheet: "Pages" } },
      { title: "robots.txt", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Longest rule wins.", expected: "isAllowed highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Inspect", show: "Run tab.", click: "Function menu → Inspect pages → Run", type: "", highlight: "h5", explain: "One skipped, four issues.", expected: "Page Report.", action: { tab: "run", run: "inspectPages", sheet: "Page Report" } },
      { title: "Requests", show: "Requests tab.", click: "Run tab → Requests", type: "", highlight: "", explain: "No request to /private/.", expected: "Five requests.", action: { tab: "run", sheet: "@web" } },
      { title: "Head tags", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Attributes in any order.", expected: "extractMeta highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Press kit", show: "Experiment 2.", click: "Experiments → The press kit", type: "", highlight: "h2", explain: "Allow beats Disallow.", expected: "OK 200.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → The private report was fetched", type: "", highlight: "h2", explain: "An inverted rule.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the inspector", type: "", highlight: "", explain: "lang and og tags.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We inspect pages politely now. Next, we'll combine several APIs into one report.",
    optional: "Show the larger dataset: a 404, a PDF and the press kit.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest and add your site to urlFetchWhitelist.", "Run setupPages and enter your own pages.", "Run inspectPages and allow access.", "Compare with View page source."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Check Page Titles and Meta Descriptions from Google Sheets",
    alt: "A Polite SEO Metadata Inspector in Apps Script (robots.txt, Titles, Descriptions, H1)",
    thumbnail: "A page with its head tags highlighted next to a sheet of issues, text \"Polite page checks\".",
    chapters: ["Poor previews", "Permission and terms", "robots.txt", "Longest rule wins", "Fetching politely", "Reading head tags", "Issues in words", "Errors as rows", "Debug an inverted rule", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "HTTPResponse", url: "https://developers.google.com/apps-script/reference/url-fetch/http-response" },
    { label: "Utilities.sleep", url: "https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer)" },
    { label: "RFC 9309: Robots Exclusion Protocol", url: "https://www.rfc-editor.org/rfc/rfc9309" },
  ],
  glossary: [
    ["robots.txt", "A file at the root of a site that tells automated tools which addresses to avoid."],
    ["Origin", "The scheme and host of an address, such as https://www.example.com."],
    ["Meta description", "A short summary in the page head, often shown in search results."],
    ["Canonical link", "The address the site says is the main version of a page."],
    ["H1", "The main heading of a page; usually one per page."],
    ["Content-Type", "A response header that says what kind of content was sent, such as text/html."],
  ],
};
