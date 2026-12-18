// Project 60 — Complete Business Management Web Application. Authored lesson content.
// Source code lives in collections/06-web-applications/project-060-business-management-web-app/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-060-business-management-web-app/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s60.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { priceOrder: S.priceOrder, getReport: S.getReport });
const STAGE3 = stubFunctions(SRC, { getReport: S.getReport });

const USERS = [["Email", "Role"], ["learner@example.com", "staff"], ["ana@example.com", "admin"], ["ben@example.com", "viewer"]];
const SETTINGS = [["Key", "Value"], ["businessName", "Northwind Studio"], ["taxRate", 0.13], ["currency", "$"]];
const PRODUCTS = [["Code", "Name", "Price", "Active"], ["P-100", "Logo design", 450, "Yes"], ["P-200", "Website audit", 300, "Yes"], ["P-300", "Social media pack", 120, "Yes"], ["P-900", "Print flyers", 80, "No"]];
const OH = ["Order", "Date", "Customer", "Product", "Qty", "Unit price", "Subtotal", "Tax", "Total", "Status", "By"];
const ORDERS = [OH,
  ["O-1001", "2026-03-02", "Lakeside Café", "P-100", 1, 450, 450, 58.5, 508.5, "Paid", "ana@example.com"],
  ["O-1002", "2026-03-05", "Riverside Gym", "P-300", 3, 120, 360, 46.8, 406.8, "Invoiced", "learner@example.com"],
  ["O-1003", "2026-03-10", "Lakeside Café", "P-200", 1, 300, 300, 39, 339, "Draft", "learner@example.com"]];
const BASE = { Users: USERS, Settings: SETTINGS, Products: PRODUCTS, Orders: ORDERS };
const LARGER = {
  Users: USERS.concat([[" Keiko@Example.com ", " Admin "], ["dana@example.com", "owner"], ["", "staff"]]),
  Settings: SETTINGS,
  Products: PRODUCTS.concat([[" p-400 ", "Brand workshop", 900, " yes "], ["P-500", "Free consultation", 0, "Yes"]]),
  Orders: ORDERS.concat([["", "", "", "", "", "", "", "", "", "", ""], ["O-1007", "2026-03-12", "Harbour Books", "P-400", 1, 900, 900, 117, 1017, "", "keiko@example.com"]]),
};
const ds = (label, sheets) => ({ label, sheets });
const REPORT = { business: "Northwind Studio", orders: 3, revenue: "$1,254.30", byStatus: [{ label: "Draft", count: 1, total: "$339.00" }, { label: "Invoiced", count: 1, total: "$406.80" }, { label: "Paid", count: 1, total: "$508.50" }], byProduct: [{ label: "Logo design", total: "$508.50" }, { label: "Social media pack", total: "$406.80" }, { label: "Website audit", total: "$339.00" }] };
const FORM = { customer: "Harbour Books", product: "P-200", qty: "2" };
const order = (a1, value) => ({ type: "cell", sheet: "Orders", a1, value });
const rows = n => ({ type: "rowCount", sheet: "Orders", rows: n });
const URL_ = "https://script.google.com/macros/s/VIRTUAL-DEPLOYMENT/exec";
const html = (title, includes, extra = {}) => Object.assign({ type: "html", kind: "webapp", title, includes }, extra);
const DASH = html("Dashboard · Northwind Studio", ["<strong>Northwind Studio</strong>", "id=\"k-revenue\"", "learner@example.com · staff", URL_ + "?page=orders"], { notIncludes: "?page=settings" });
const STATUS_FN = `/** Called from the Orders page: staff and admins move an order to the next status. */
function setOrderStatus(id, status) {
  requirePage_("orders");
  const allowed = ["Draft", "Invoiced", "Paid", "Cancelled"];
  if (allowed.indexOf(status) < 0) throw new Error("Choose a status from the list.");
  const sh = sheet_(APP.sheets.orders);
  const values = sh.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[OC.id]).trim() === String(id || "").trim());
  if (i < 0) throw new Error("Order " + id + " was not found.");
  sh.getRange(i + 1, OC.status + 1).setValue(status);
  return id + " is now " + status + ".";
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens …/exec", "doGet(): Session → learner@example.com → Users → staff → Dashboard with 2 links"],
  ["Browser", "Dashboard loads", "getReport() → requirePage_(\"dashboard\") passes → 3 orders, $1,254.30"],
  ["Browser", "Orders → Create order", "createOrder({ Harbour Books, P-200, 2 }) → requirePage_(\"orders\") passes"],
  ["Server", "validateOrder() and priceOrder()", "Price 300 from Products, tax 13% from Settings → $678.00; O-1004 appended"],
  ["Browser (ben, viewer)", "…/exec?page=orders", "pageFor() → denied: Not available"],
  ["Browser (ben) calls createOrder from the console", "requirePage_(\"orders\")", "Your role (viewer) cannot use orders."],
]);

export default {
  number: 60,
  difficulty: "Advanced",
  learningMinutes: 90,
  quickVideoMinutes: 14,
  completeVideoMinutes: 34,
  description: "The collection's capstone: a small business management web app for a design studio. It has navigation between a Dashboard (reporting), an Orders page (data entry with validation) and a Settings page (configuration), with access controls from a Users sheet: viewers see the dashboard, staff also create orders, admins also change settings. The page only shows the links a role may use, but every server function checks the role again, and prices and tax are always calculated on the server from the Products and Settings sheets.",
  problem: "The studio keeps orders, prices and the tax rate in one shared spreadsheet. Anyone can change anything, totals are typed by hand, and the owner cannot give the bookkeeper read-only numbers without showing the whole sheet.",
  audience: "Small businesses, clubs and teams that run a process from a spreadsheet and need different people to do different things.",
  value: "One app that combines everything from this collection: routing, templates, server calls, validation, locking, reporting, configuration and role-based access.",
  preview: "With the sample data learner@example.com is staff. The app opens on the Dashboard: 3 orders and $1,254.30 revenue, by status and by product, with links to Dashboard and Orders only. On Orders, creating an order for Harbour Books (Website audit × 2) stores O-1004 with $600 + $78 tax = $678.00, using the price from Products even if the form says otherwise. ben@example.com (viewer) gets \"Not available\" for ?page=orders and an error if he calls createOrder() directly. ana@example.com (admin) can change the tax rate in Settings.",
  prerequisites: ["Projects 54–59 (web apps, locks, dashboards and access control)."],
  services: ["HtmlService", "ScriptApp (web app URL)", "SpreadsheetApp", "Session", "LockService", "Utilities", "google.script.run (browser side)"],
  learningObjectives: [
    "Combine routing, templates, server calls, validation and reporting in one web app.",
    "Design role-based access with a permissions map and enforce it in every server function.",
    "Show only permitted navigation, while never relying on hidden links for security.",
    "Calculate prices and tax on the server from configuration sheets.",
    "Keep configuration in a Settings sheet that admins edit through the app.",
    "Plan deployment, testing and updates for an app other people depend on.",
  ],
  concepts: {
    js: [
      { name: "Permission maps", text: "APP.perms: role → pages." },
      { name: "Guard functions", text: "requirePage_() at the top of every action." },
      { name: "Rounding money", text: "Math.round(x * 100) / 100 for cents." },
      { name: "toFixed() and a thousands regex", text: "$1,254.30." },
      { name: "hasOwnProperty", text: "Roles and pages from data never match inherited names." },
    ],
    services: [
      { name: "Session.getActiveUser()", text: "Who is using the app." },
      { name: "ScriptApp.getService().getUrl()", text: "Navigation links." },
      { name: "LockService.getScriptLock()", text: "Order numbers stay unique." },
      { name: "HtmlTemplate", text: "Pages, product lists and settings filled on the server." },
      { name: "google.script.run", text: "Report, list, create and save." },
    ],
    classes: [
      { name: "Users", text: "Email, Role (admin, staff, viewer)." },
      { name: "Settings", text: "Key/Value rows: businessName, taxRate, currency." },
      { name: "Order", text: "Order, Date, Customer, Product, Qty, Unit price, Subtotal, Tax, Total, Status, By." },
    ],
    methods: [
      { name: "Session.getActiveUser()", returns: "User", params: "", text: "The visitor, when available.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
      { name: "ScriptApp.getService().getUrl()", returns: "String", params: "", text: "The web app URL for links.", context: "Web apps", doc: "https://developers.google.com/apps-script/reference/script/service#getUrl()" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "One order number at a time.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The page layout.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
      { name: "Range.setValue(value)", returns: "Range", params: "Object", text: "Saves a setting.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValue(Object)" },
    ],
    mistakes: [
      "Hiding a link and assuming the page behind it is protected.",
      "Checking the role in doGet() but not in the functions the page calls.",
      "Taking the price or total from the form.",
      "Hard-coding the tax rate in the code.",
      "Treating unknown roles in the Users sheet as valid.",
    ],
    limitations: [
      "Roles come from a sheet: whoever can edit the spreadsheet can change roles, so keep its sharing tight.",
      "People outside your organization have no email in Session when the app runs as you, so they get No access.",
      "In the simulator the visitor is learner@example.com (staff) unless a test sets another user.",
    ],
  },
  requirements: [
    "Users, Settings, Products and Orders sheets.",
    "can(role, page) from APP.perms; roleFor(email, users); pageFor(e, role) with denied and noaccess pages.",
    "requirePage_(page) at the start of getReport, listOrders, createOrder and saveSettings.",
    "createOrder(form): validate, price from Products, tax from Settings, lock, append a Draft with the visitor's email.",
    "getReport(): orders, revenue, by status and by product, formatted with the currency from Settings.",
    "saveSettings(form): admins only; business name and a tax rate between 0 and 0.25.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the app (?page=dashboard|orders|settings)", file: "Code.gs" },
    { name: "getReport", label: "Called by the Dashboard: the report", file: "Code.gs" },
    { name: "listOrders", label: "Called by Orders: the order list", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupBusiness", label: "Create the four sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: access, orders, settings and reports" },
    { name: "App.html", path: "solution/App.html", role: "The layout and all pages (a template)" },
    { name: "AppJs.html", path: "solution/AppJs.html", role: "Browser side: loading and submitting for each page" },
    { name: "AppCss.html", path: "solution/AppCss.html", role: "Browser side: styles" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for permissions, roles, pages, orders and money" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Users (you as admin), Settings, Products and Orders" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and web app settings", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Orders",
  outputSheet: "Orders",
  datasets: {
    sample: ds("Sample (3 users, 4 products, 3 orders)", BASE),
    larger: ds("Larger (a capitalized admin, an unknown role, a blank email, a lower-case product, a free product, an order without status)", LARGER),
    invalid: ds("Invalid (no Users sheet)", { Settings: SETTINGS, Products: PRODUCTS, Orders: ORDERS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The Dashboard for staff (simulated web app)", dataset: "sample", run: "doGet", text: "Northwind Studio with Dashboard and Orders links (no Settings), the tiles and the two lists.", expect: [DASH] },
    { label: "What the Dashboard receives from getReport()", dataset: "sample", run: "getReport", text: JSON.stringify(REPORT), expect: [{ type: "return", value: REPORT }] },
  ],
  uiJourneys: [
    { name: "the dashboard report", run: "doGet", steps: [{ expect: ["#k-revenue", "$1,254.30"] }, { expect: ["#k-orders", "3"] }, { expectCount: ["#by-status li", 3] }, { expect: ["#by-product li", "Logo design: $508.50"] }, { expectCount: ["nav a", 2] }] },
    { name: "navigating to Orders", run: "doGet", steps: [{ click: "nav a:has-text('Orders')" }, { expect: ["h1", "Orders"] }, { expectCount: ["#orders tr", 3] }, { expect: ["#orders tr", "O-1003"] }] },
    { name: "creating an order prices it on the server", run: "doGet", query: "page=orders", steps: [{ expectCount: ["#orders tr", 3] }, { fill: ["#customer", "Harbour Books"] }, { select: ["#product", "P-200"] }, { fill: ["#qty", "2"] }, { click: "#save-btn" }, { expect: ["#msg.ok", "Created O-1004 for Harbour Books: $678.00"] }, { expectCell: ["Orders", "I5", "678"] }, { expectCell: ["Orders", "K5", "learner@example.com"] }, { expectCount: ["#orders tr", 4] }] },
    { name: "invalid orders are refused", run: "doGet", query: "page=orders", steps: [{ expectCount: ["#orders tr", 3] }, { fill: ["#qty", "0"] }, { click: "#save-btn" }, { expect: ["#msg.error", "Customer is required. Choose an active product. Quantity must be a whole number from 1 to 100."] }, { expectCell: ["Orders", "A5", ""] }] },
    { name: "staff cannot open Settings", run: "doGet", query: "page=settings", steps: [{ expect: ["h1", "Not available"] }, { expect: ["main", "Your role (staff) cannot use this page."] }] },
  ],
  config: {
    sheets: ["Users (Email, Role)", "Settings (Key, Value: businessName, taxRate, currency)", "Products (Code, Name, Price, Active)", "Orders (Order … By)"],
    values: [{ key: "perms", value: "viewer: dashboard; staff: + orders; admin: + settings", note: "APP: what each role may use" }, { key: "maxQty", value: "100", note: "APP: largest quantity per order" }, { key: "maxTaxRate", value: "0.25", note: "APP: highest tax rate an admin may set" }, { key: "taxRate", value: "0.13", note: "Settings sheet: edited in the app by admins" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, ScriptApp, SpreadsheetApp, Session, LockService and Utilities are built-in services.",
  },
  architecture: {
    stages: [
      { id: "route", label: "Route by role", kind: "input", highlight: "h1", input: "?page= and the visitor", output: "A permitted page, denied or noaccess", methods: ["doGet(e)", "Session.getActiveUser()"], text: "Links only for permitted pages.", errors: "" },
      { id: "guard", label: "Guard every action", kind: "process", highlight: "h2", input: "A server call", output: "Allowed or an error", methods: ["requirePage_()"], text: "Hidden links are not security.", errors: "Your role (viewer) cannot use orders." },
      { id: "entry", label: "Order entry", kind: "process", highlight: "h3", input: "The order form", output: "A priced Draft order", methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], text: "Prices from Products, tax from Settings.", errors: "Choose an active product." },
      { id: "config", label: "Configuration", kind: "data", highlight: "h4", input: "The Settings form", output: "Updated Settings rows", methods: ["Range.setValue()"], text: "Admins only, validated.", errors: "Tax rate must be between 0 and 0.25." },
      { id: "report", label: "Reporting", kind: "output", highlight: "h5", input: "Orders", output: "Totals by status and product", methods: ["Range.getValues()"], text: "Any known user.", errors: "Missing sheet Users" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Pages by role", file: "Code.gs", start: "function pageFor(e, role) {", end: "  return can(role, key) ? key : \"denied\";",
      explain: "doGet() finds the visitor's role in the Users sheet and asks pageFor() which page to show. Unknown people get the No access page, unknown page names fall back to the Dashboard, and a page the role may not use becomes Not available. The navigation only lists the pages can() allows.",
      why: "People see a clean app with only what they may use.",
      input: "?page=orders, viewer", output: "\"denied\"",
      methods: ["Object.prototype.hasOwnProperty()"], concepts: ["routing", "access control"],
      risks: "This only controls what is shown; the server functions must check again (investigation 1).",
      modify: "Send viewers who ask for Orders to the Dashboard with a message." },
    { id: "h2", title: "Every action checks the role", file: "Code.gs", start: "function requirePage_(page) {", end: "  return email;",
      explain: "Any visitor can call any public server function from the browser console, whatever links the page shows. So getReport(), listOrders(), createOrder() and saveSettings() all start with requirePage_(), which looks up the role again on the server and throws for unknown people and roles without that page. It ends in _, so the browser cannot call it.",
      why: "The server is the only place where access control is real.",
      input: "ben (viewer) → createOrder", output: "Your role (viewer) cannot use orders.",
      methods: ["Session.getActiveUser()"], concepts: ["authorization", "defense in depth"],
      risks: "One function without the guard is enough to bypass everything (investigation 1).",
      modify: "Log refused calls to a sheet for the owner." },
    { id: "h3", title: "Prices from the server", file: "Code.gs", start: "function createOrder(form) {", end: "    return { id: id, message: \"Created \" + id + \" for \" + v.customer + \": \" + money(p.total, s.currency) };",
      explain: "The form only supplies a customer, a product code and a quantity. The unit price comes from the active product in Products and the tax rate from Settings; priceOrder() rounds subtotal, tax and total to cents. The order number is chosen under the lock and the visitor's email is stored as By.",
      why: "A price typed or changed in the browser can never reach the sheet.",
      input: "Harbour Books, P-200 × 2 (form price \"1\" ignored)", output: "O-1004: $600 + $78 = $678.00",
      methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], concepts: ["trust boundaries", "money"],
      risks: "Reading the price from the form lets anyone set their own price (investigation 2).",
      modify: "Add a discount that only admins may apply." },
    { id: "h4", title: "Configuration in a sheet, edited by admins", file: "Code.gs", start: "function saveSettings(form) {", end: "  return \"Settings saved: \" + name + \", tax \" + Math.round(rate * 10000) / 100 + \"%.\";",
      explain: "Only admins pass requirePage_(\"settings\"). The business name must be present and short, and the tax rate a number between 0 and maxTaxRate. Each key is updated in place in the Settings sheet (or added if missing), so the next order and the next report use the new values without a code change or a new deployment.",
      why: "Business rules change more often than code.",
      input: "{ businessName: \"Northwind Design\", taxRate: \"0.15\" }", output: "Settings B2 and B3 updated",
      methods: ["Range.setValue()", "Sheet.appendRow()"], concepts: ["configuration", "validation"],
      risks: "Accepting 13 instead of 0.13 would charge 1300% tax; the range check stops it.",
      modify: "Let admins change the currency too." },
    { id: "h5", title: "The report", file: "Code.gs", start: "function getReport() {", end: "    byProduct: Object.keys(byProduct).sort((a, b) => byProduct[b] - byProduct[a]).map(k => ({ label: k, total: money(byProduct[k], s.currency) })),",
      explain: "Any known user may see the report. Orders are totalled overall, by status (with counts) and by product name looked up in Products. Money is formatted on the server with the currency from Settings; empty statuses count as Draft.",
      why: "The bookkeeper gets the numbers without seeing or changing the sheet.",
      input: "3 orders", output: "$1,254.30; Draft, Invoiced, Paid; Logo design first",
      methods: ["Range.getValues()"], concepts: ["reporting", "aggregation"],
      risks: "Unknown product codes would show as codes; that is visible rather than hidden.",
      modify: "Add revenue by customer." },
  ],
  buildSteps: [
    { title: "Look at the four sheets", action: "Open the Data tab: Users, Settings, Products and Orders. Open App.html in the Code tab.", control: "Data tab", data: "Three users with three roles.", expected: "What may ben@example.com do?", explain: "He is a viewer: Dashboard only.", checkpoint: { label: "The business data is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Users", rows: 4 }, rows(4)] } },
    { title: "Permissions", action: "Write can(). Click Check Step: a viewer asks for Orders and calls createOrder() directly.", control: "Check Step", code: STAGE2, expected: "Not available, and the call is refused.", explain: "Route and guard.", checkpoint: { label: "Roles are enforced", cases: [{ dataset: "sample", run: "doGet", query: "page=orders", user: "ben@example.com", expect: [html("Not available · Northwind Studio", "Your role (viewer) cannot use this page.")] }, { dataset: "sample", run: "createOrder", args: [FORM], user: "ben@example.com", client: true, expect: [{ type: "throws", message: "Your role (viewer) cannot use orders." }, rows(4)] }] } },
    { title: "Price orders", action: "Write priceOrder(). Click Check Step: it creates Harbour Books' order with a forged price in the form.", control: "Check Step", code: STAGE3, expected: "$600 + $78 = $678.00 from Products and Settings.", explain: "Never from the form.", checkpoint: { label: "Orders are priced on the server", cases: [{ dataset: "sample", run: "createOrder", args: [Object.assign({ price: "1", total: "1" }, FORM)], client: true, expect: [order("A5", "O-1004"), order("F5", 300), order("G5", 600), order("H5", 78), order("I5", 678), order("J5", "Draft"), { type: "return", value: { id: "O-1004", message: "Created O-1004 for Harbour Books: $678.00" } }] }] } },
    { title: "The report", action: "Write getReport(). Click Check Step, then Run Application and move between the pages.", control: "Check Step", code: "@solution", expected: "3 orders, $1,254.30, by status and by product.", explain: "Reporting for every known user.", checkpoint: { label: "The dashboard gets its report", cases: [{ dataset: "sample", run: "getReport", client: true, expect: [{ type: "return", value: REPORT }] }, { dataset: "sample", run: "getReport", user: "ben@example.com", client: true, expect: [{ type: "returnIncludes", text: "\"revenue\":\"$1,254.30\"" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "An invoice is paid", start: "sample", predict: { question: "O-1002's Status becomes Paid. How many Paid orders are in the report?", choices: ["2", "1"], answer: "2" }, change: "Set Orders!J3 to Paid.", ops: [{ op: "setCell", sheet: "Orders", a1: "J3", value: "Paid" }], run: "getReport", expected: "Paid: 2 · $915.30", expect: [{ type: "returnIncludes", text: "{\"label\":\"Paid\",\"count\":2,\"total\":\"$915.30\"}" }], explain: "The report follows the sheet." },
    { id: "e2", title: "A new name in Settings", start: "sample", predict: { question: "Settings!B2 becomes \"Northwind Design\". What does the header show?", choices: ["Northwind Design", "Northwind Studio"], answer: "Northwind Design" }, change: "Set Settings!B2 to Northwind Design.", ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: "Northwind Design" }], run: "doGet", expected: "The header and title change, no code edited.", expect: [{ type: "html", kind: "webapp", title: "Dashboard · Northwind Design", includes: "<strong>Northwind Design</strong>" }], explain: "Configuration as data." },
    { id: "e3", title: "Promote the learner", start: "sample", predict: { question: "learner's role becomes admin in Users. How many links appear?", choices: ["3", "2"], answer: "3" }, change: "Set Users!B2 to admin.", ops: [{ op: "setCell", sheet: "Users", a1: "B2", value: "admin" }], run: "doGet", expected: "A Settings link appears.", expect: [{ type: "html", kind: "webapp", includes: URL_ + "?page=settings" }], explain: "Roles live in the sheet." },
    { id: "e4", title: "Rename a page", start: "sample", predict: { question: "APP.pages.orders becomes \"Sales\". What does the second link read?", choices: ["Sales", "Orders"], answer: "Sales" }, change: "Change APP.pages.orders to \"Sales\".", patches: [{ file: "Code.gs", find: "  pages: { dashboard: \"Dashboard\", orders: \"Orders\", settings: \"Settings\" },", replace: "  pages: { dashboard: \"Dashboard\", orders: \"Sales\", settings: \"Settings\" }," }], run: "doGet", expected: "The navigation shows Sales; the page key stays orders.", expect: [{ type: "html", kind: "webapp", includes: ">Sales</a>" }, { type: "html", kind: "webapp", includes: "?page=orders" }], explain: "Labels are configuration; keys stay stable for links and permissions." },
    { id: "e5", title: "Euros", start: "sample", predict: { question: "Settings currency becomes €. How does revenue read?", choices: ["€1,254.30", "$1,254.30"], answer: "€1,254.30" }, change: "Set Settings!B4 to €.", ops: [{ op: "setCell", sheet: "Settings", a1: "B4", value: "€" }], run: "getReport", expected: "\"revenue\":\"€1,254.30\"", expect: [{ type: "returnIncludes", text: "\"revenue\":\"€1,254.30\"" }], explain: "Formatting uses Settings." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Where access is enforced", objective: "Explain the two layers of access control.", instructions: "Read Code.gs and App.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which function decides the links?", "Which function stops direct calls?", "Where do prices come from?"], verify: { answers: [{ q: "Which helper do all page actions call first to check the role?", accept: ["requirePage_", "requirePage_()"] }, { q: "Is hiding the Settings link enough to protect saveSettings()? (yes or no)", accept: ["no", "No"] }, { q: "Which sheet supplies the unit price?", accept: ["Products"] }] }, solution: { text: "requirePage_; no; Products." }, explanation: "Navigation is convenience; the guard is security." },
    { id: "x2", kind: "modify", title: "Smaller orders", objective: "Change a limit through configuration.", instructions: "Allow at most 20 per order by changing APP only.", starter: { dataset: "sample", code: "solution" }, expected: "A quantity of 25 is refused.", hints: ["Look at the top of Code.gs.", "maxQty.", "20."], verify: { cases: [{ dataset: "sample", run: "createOrder", args: [{ customer: "Harbour Books", product: "P-300", qty: "25" }], client: true, expect: [{ type: "throws", message: "Quantity must be a whole number from 1 to 20." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxQty: 100,", replace: "  maxQty: 20," }] }, explanation: "The message uses the same setting." },
    { id: "x3", kind: "build", title: "Change an order's status", objective: "Add a guarded action.", instructions: "Add setOrderStatus(id, status): staff and admins may set Draft, Invoiced, Paid or Cancelled; viewers are refused by requirePage_(\"orders\"); unknown IDs give \"Order … was not found.\"", starter: { dataset: "sample", code: "solution" }, expected: "O-1003 becomes Invoiced; Ben is refused.", hints: ["Start with requirePage_(\"orders\").", "Check the status against a list.", "Find the row by ID and write column J."], verify: { cases: [
      { dataset: "sample", run: "setOrderStatus", args: ["O-1003", "Invoiced"], client: true, expect: [order("J4", "Invoiced"), { type: "return", value: "O-1003 is now Invoiced." }] },
      { dataset: "sample", run: "setOrderStatus", args: ["O-1003", "Paid"], user: "ben@example.com", client: true, expect: [{ type: "throws", message: "Your role (viewer) cannot use orders." }, order("J4", "Draft")] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the Settings page: validates and saves the business name and tax rate. Admins only. */", replace: STATUS_FN + "\n\n/** Called from the Settings page: validates and saves the business name and tax rate. Admins only. */" }] }, explanation: "Every new action starts with the guard." },
    { id: "x4", kind: "test", title: "Test the tax rounding", objective: "Protect priceOrder() with a test.", instructions: "Add a test: priceOrder(1, 0.05, 0.13) gives { subtotal: 0.05, tax: 0.01, total: 0.06 } (0.0065 rounds up). Verify runs your tests on the real code and on a version that rounds tax down.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["assertEqual_(priceOrder(1, 0.05, 0.13), { subtotal: 0.05, tax: 0.01, total: 0.06 }).", "Cents are where money bugs hide.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  const tax = Math.round(subtotal * taxRate * 100) / 100;", replace: "  const tax = Math.floor(subtotal * taxRate * 100) / 100;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches tax rounded down" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"money and order numbers\"", replace: "    test_(\"half a cent of tax rounds up\", () => {\n      assertEqual_(priceOrder(1, 0.05, 0.13), { subtotal: 0.05, tax: 0.01, total: 0.06 });\n    }),\n    test_(\"money and order numbers\"" }] }, explanation: "Money rules need tests at the cent level." },
    { id: "x5", kind: "extend", title: "A bookkeeper role", objective: "Extend the permission map.", instructions: "Add a bookkeeper role that may use the dashboard and settings but not orders. Change only APP.perms; the Users sheet decides who has it.", starter: { dataset: "sample", code: "solution" }, expected: "A bookkeeper can save settings but cannot create orders.", hints: ["Add bookkeeper: [\"dashboard\", \"settings\"].", "roleFor() accepts any role in APP.perms.", "No other code changes."], verify: { cases: [
      { dataset: "sample", run: "saveSettings", args: [{ businessName: "Northwind Studio", taxRate: "0.15" }], user: "ben@example.com", ops: [{ op: "setCell", sheet: "Users", a1: "B4", value: "bookkeeper" }], client: true, expect: [{ type: "cell", sheet: "Settings", a1: "B3", value: 0.15 }] },
      { dataset: "sample", run: "createOrder", args: [FORM], user: "ben@example.com", ops: [{ op: "setCell", sheet: "Users", a1: "B4", value: "bookkeeper" }], client: true, expect: [{ type: "throws", message: "Your role (bookkeeper) cannot use orders." }] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "admin: [\"dashboard\", \"orders\", \"settings\"] },", replace: "admin: [\"dashboard\", \"orders\", \"settings\"], bookkeeper: [\"dashboard\", \"settings\"] }," }] }, explanation: "A good permission map makes new roles a one-line change." },
  ],
  investigations: [
    { id: "d1", title: "A viewer created an order", scenario: "Ben is a viewer and has no Orders link, yet an order with By = ben@example.com appeared. He called createOrder() from the browser console after someone \"cleaned up\" the function.", start: "sample", patches: [{ file: "Code.gs", find: "  const email = requirePage_(\"orders\");\n  const products = activeProducts_();", replace: "  const email = email_();\n  const products = activeProducts_();" }], run: "getReport", expected: "Your role (viewer) cannot use orders.", actual: "The order is created for a viewer.", symptoms: ["The Orders link is still hidden for viewers", "Only direct calls get through", "No error"], objective: "Find which layer of access control is missing.", hints: ["What does the page hide, and what does the server check?", "Which helper should createOrder() call first?", "Compare with listOrders()."], cause: { question: "What is the cause?", options: ["createOrder() no longer calls requirePage_(), so any visitor can call it directly even without the link", "Ben's role is wrong in Users", "The lock failed", "The page shows the Orders link"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createOrder", args: [FORM], user: "ben@example.com", client: true, expect: [{ type: "throws", message: "Your role (viewer) cannot use orders." }] }] }, explanation: "Hidden navigation is not access control. Every server function checks the role itself.", prevention: "Add a test case per action that calls it as a viewer." },
    { id: "d2", title: "A $1 website audit", scenario: "After a change to createOrder(), an order for two website audits was stored with a unit price of 1. The form had been edited in the browser.", start: "sample", patches: [{ file: "Code.gs", find: "  const p = priceOrder(v.qty, v.product.price, s.taxRate);", replace: "  const p = priceOrder(v.qty, Number(form.price) || v.product.price, s.taxRate);" }, { file: "Code.gs", find: "    sh.appendRow([id, new Date(), v.customer, v.product.code, v.qty, v.product.price, p.subtotal, p.tax, p.total, \"Draft\", email]);", replace: "    sh.appendRow([id, new Date(), v.customer, v.product.code, v.qty, Number(form.price) || v.product.price, p.subtotal, p.tax, p.total, \"Draft\", email]);" }], run: "getReport", expected: "Unit price 300, total $678.00", actual: "Unit price 1, total $2.26.", symptoms: ["Only when the form carries a price", "Normal orders look fine", "No error"], objective: "Find where the price comes from.", hints: ["Which values should the form be able to set?", "Where is the unit price read?", "What does the Products sheet say?"], cause: { question: "What is the cause?", options: ["The price is taken from the form when present, so anyone can set their own price", "Products has the wrong price", "Tax is wrong", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createOrder", args: [Object.assign({ price: "1" }, FORM)], client: true, expect: [order("F5", 300), order("I5", 678)] }] }, explanation: "Prices, totals and anything with money are calculated on the server from trusted data.", prevention: "Keep the test that sends a forged price." },
    { id: "d3", title: "Keiko lost admin rights", scenario: "Keiko is listed as \" Keiko@Example.com \" with role \" Admin \". Since users_() was changed she only gets No access.", start: "larger", patches: [{ file: "Code.gs", find: "  return rowsOf_(APP.sheets.users).map(r => ({ email: String(r[0]).trim().toLowerCase(), role: String(r[1]).trim().toLowerCase() }))", replace: "  return rowsOf_(APP.sheets.users).map(r => ({ email: String(r[0]).trim().toLowerCase(), role: String(r[1]) }))" }], run: "getReport", expected: "Keiko is an admin", actual: "Keiko gets No access: You do not have access to this application.", symptoms: ["Only Keiko's row", "Other users work", "No error for others"], objective: "Find why her role is not recognized.", hints: ["What is her role cell exactly?", "Which roles does APP.perms know?", "How is the role cleaned now?"], cause: { question: "What is the cause?", options: ["The role is no longer trimmed and lower-cased, so \" Admin \" is not a key of APP.perms and her row is dropped", "Her email is wrong", "Admins cannot see the dashboard", "The sheet is missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "doGet", query: "page=settings", user: "keiko@example.com", expect: [{ type: "html", kind: "webapp", title: "Settings · Northwind Studio" }] }] }, explanation: "Normalize every value read from a sheet before comparing it with code constants.", prevention: "Keep a Users row with spaces and capitals in your test data." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why must createOrder() check the role if viewers never see the Orders link?", options: ["Any visitor can call public server functions directly, for example from the browser console", "Links can break", "Apps Script requires it", "To make it slower"], answer: 0, explain: "Defense in depth.", misconception: "Hidden is not protected.", codeRef: "h2", concept: "Security" },
    { id: "q2", category: "concept", type: "mc", q: "Why are the tax rate and business name in a Settings sheet?", options: ["Admins can change them in the app without editing code or publishing a new version", "Code cannot hold numbers", "Sheets are faster", "To hide them"], answer: 0, explain: "Configuration as data.", misconception: "A code change needs a new deployment version.", codeRef: "h4", concept: "Configuration" },
    { id: "q3", category: "method", type: "mc", q: "Where does createOrder() get the unit price?", options: ["From the active product in the Products sheet", "From the form", "From the Settings sheet", "From the last order"], answer: 0, explain: "Trusted data only.", misconception: "The form is never trusted for money.", codeRef: "h3", concept: "Trust boundaries" },
    { id: "q4", category: "method", type: "mc", q: "What does pageFor() return for a viewer asking for ?page=settings?", options: ["\"denied\"", "\"settings\"", "\"dashboard\"", "\"noaccess\""], answer: 0, explain: "Known page, not permitted.", misconception: "noaccess is for unknown people.", codeRef: "h1", concept: "Routing" },
    { id: "q5", category: "prediction", type: "predict", q: "3 × Social media pack (120) with tax 0.13. What is the total?", answer: "406.80", accept: ["406.80", "406.8", "$406.80"], explain: "360 + 46.80.", misconception: "Tax on the subtotal.", codeRef: "h3", concept: "Money" },
    { id: "q6", category: "prediction", type: "predict", q: "dana@example.com is not in Users. Which page does she get?", answer: "noaccess", accept: ["noaccess", "No access"], explain: "Unknown people get nothing.", misconception: "Not the dashboard.", codeRef: "h1", concept: "Access control" },
    { id: "q7", category: "debugging", type: "mc", q: "An order was stored with a unit price that is not in Products. What do you check first?", options: ["Whether createOrder() reads any money value from the form", "The CSS", "The Users sheet", "The deployment URL"], answer: 0, explain: "Trust boundary.", misconception: "Products is probably fine.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does one APP.perms map control both the links and the guards?", options: ["Navigation and enforcement can never disagree", "It is shorter", "Apps Script requires one map", "To support more pages"], answer: 0, explain: "One source of truth.", misconception: "Two lists drift apart.", codeRef: "h2", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the first line of a new staff action: const email = ____(\"orders\");", answer: "requirePage_", accept: ["requirePage_"], explain: "The guard.", misconception: "Not can(), which only answers.", codeRef: "h2", concept: "Authorization" },
    { id: "q10", category: "transfer", type: "short", q: "Which process in your work could become an app like this, and which roles would it need?", answer: "Event bookings (viewer, organizer, admin); equipment loans (borrower, technician, manager); timesheets (employee, approver, payroll).", rubric: ["Names the pages", "Names three roles and what each may do", "Names the configuration"], explain: "Any multi-person process.", misconception: "Not only orders.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "business management web app", focus: "how routing, the permission map, the server-side guard, server pricing and the Settings sheet work together",
    planVars: { WHAT: "equipment loans" },
    planTask: "I want a Google Apps Script web app for {{WHAT}} with a dashboard, a data entry page and a settings page; roles from a Users sheet and one permission map for links and server checks; validation and calculations on the server; settings editable by admins; LockService for IDs; and deployment advice for my organization.",
    modifyVars: { FEATURES: "Order status changes; a bookkeeper role; revenue by customer" },
    modifyTask: "Add these features: {{FEATURES}}. Start every new server action with requirePage_(), keep money calculations on the server, and keep roles and settings in sheets.",
    modifyTitle: "Grow the business app", modifyWhen: "When the business adds a new process.",
    symptom: "A viewer was able to create an order",
    constraints: "One permission map; requirePage_() in every action; prices from Products and tax from Settings; validation on the server; private helpers end in _; Execute as me for my organization",
  }),
  tests: [
    { id: "t1", name: "Staff see the dashboard without Settings", kind: "local", dataset: "sample", run: "doGet", expect: [DASH], explain: "Links by role." },
    { id: "t2", name: "The dashboard report", kind: "local", dataset: "sample", run: "getReport", client: true, expect: [{ type: "return", value: REPORT }], explain: "Reporting." },
    { id: "t3", name: "Orders are priced on the server", kind: "local", dataset: "sample", run: "createOrder", args: [Object.assign({ price: "1" }, FORM)], client: true, expect: [order("A5", "O-1004"), order("F5", 300), order("H5", 78), order("I5", 678), order("K5", "learner@example.com")], explain: "A forged price is ignored." },
    { id: "t4", name: "Viewers are refused by the server", kind: "local", dataset: "sample", run: "createOrder", args: [FORM], user: "ben@example.com", client: true, expect: [{ type: "throws", message: "Your role (viewer) cannot use orders." }, rows(4)], explain: "The guard." },
    { id: "t5", name: "Unknown people get no access anywhere", kind: "local", dataset: "sample", run: "getReport", user: "dana@example.com", client: true, expect: [{ type: "throws", message: "You do not have access to this application. Ask an administrator to add you to Users." }], explain: "Unknown = nothing." },
    { id: "t6", name: "Admins save validated settings", kind: "local", dataset: "sample", run: "saveSettings", args: [{ businessName: " Northwind   Design ", taxRate: "0.15" }], user: "ana@example.com", client: true, expect: [{ type: "cell", sheet: "Settings", a1: "B2", value: "Northwind Design" }, { type: "cell", sheet: "Settings", a1: "B3", value: 0.15 }, { type: "return", value: "Settings saved: Northwind Design, tax 15%." }], explain: "Configuration." },
    { id: "t7", name: "Bad settings and non-admins are refused", kind: "local", dataset: "sample", run: "saveSettings", args: [{ businessName: "X", taxRate: "13" }], user: "ana@example.com", client: true, expect: [{ type: "throws", message: "Tax rate must be between 0 and 0.25." }, { type: "cell", sheet: "Settings", a1: "B3", value: 0.13 }], explain: "Range check." },
    { id: "t8", name: "Staff cannot save settings", kind: "local", dataset: "sample", run: "saveSettings", args: [{ businessName: "X", taxRate: "0.1" }], client: true, expect: [{ type: "throws", message: "Your role (staff) cannot use settings." }], explain: "Admins only." },
    { id: "t9", name: "Larger data: tidy roles and products, unknown roles ignored", kind: "local", dataset: "larger", run: "doGet", query: "page=orders", user: "keiko@example.com", expect: [{ type: "html", kind: "webapp", title: "Orders · Northwind Studio", includes: ["<option value=\"P-400\">Brand workshop (900)</option>", "?page=settings"], notIncludes: "Free consultation" }], explain: "Normalized users and active, priced products." },
    { id: "t10", name: "Larger data: an unknown role gets no access", kind: "local", dataset: "larger", run: "doGet", user: "dana@example.com", expect: [{ type: "html", kind: "webapp", title: "Not available · Northwind Studio", includes: "<h1>No access</h1>" }], explain: "owner is not a role." },
    { id: "t11", name: "A missing Users sheet gives a clear error", kind: "local", dataset: "invalid", run: "getReport", client: true, expect: [{ type: "throws", message: "Missing sheet Users. Run setupBusiness() first." }], explain: "Clear error." },
    { id: "t12", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t13", name: "Setup creates the four sheets once", kind: "local", dataset: "empty", runs: ["setupBusiness", "setupBusiness"], expect: [{ type: "rowCount", sheet: "Users", rows: 2 }, { type: "rowCount", sheet: "Products", rows: 4 }, rows(1)], explain: "Idempotent setup." },
    { id: "t14", name: "Real deployment: three roles", kind: "manual", manual: "Install the files, run setupBusiness (you become admin), add two colleagues to Users as staff and viewer, and deploy as me for Anyone within your organization. Each of you opens the /exec URL: check the links, create an order as staff, change the tax rate as admin, and ask the viewer to try createOrder from the browser console (it must be refused). Then change code, test with /dev, and publish a new version.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "An audit log",
    brief: "Record every change (orders created, statuses changed, settings saved) in an Audit sheet with time, email, action and details, and show the last 20 entries to admins on a new Audit page.",
    requirements: ["One private helper audit_(action, details).", "A new page key audit for admins in APP.perms.", "Never let staff or viewers read the log."],
    acceptance: ["Creating O-1004 adds an Audit row.", "Staff get Not available for ?page=audit.", "All existing tests pass."],
    hints: ["Call audit_() inside the lock where there is one.", "Reuse requirePage_(\"audit\").", "Dates as text for the page."],
  },
  reflection: ["Which process in your team runs on a shared spreadsheet that everyone can edit?", "Which roles does it need, and what may each do?", "Which values must only ever be calculated on the server?", "What should admins be able to change without a developer?", "How will you test a new version before people use it?"],
  reliability: {
    runTwice: "Creating the same order twice creates two orders with different numbers; saving the same settings twice writes the same values; reading is safe to repeat.",
    missingData: "Missing customers, inactive or unknown products, bad quantities, empty names and out-of-range tax rates are refused; unknown roles and blank emails get no access; a missing sheet gives a clear message.",
    serviceFails: "Errors reach the failure handler and appear in red; if the lock times out nothing is written.",
    permissions: "The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; nobody else needs access to the spreadsheet.",
    resources: "Appends Orders rows and updates Settings values. Never deletes rows.",
    recovery: "Fix orders or settings directly in the sheet; File → Version history restores earlier values; archive the deployment to take the app offline.",
  },
  install: webInstall({
    files: ["Code.gs", "App.html", "AppJs.html", "AppCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupBusiness() once: it creates Users (you as admin), Settings, three Products and an empty Orders sheet.",
    run: "Deploy → Test deployments → open /dev while building; then Deploy → New deployment → Web app, Execute as Me, Who has access: Anyone within your organization.",
    verify: "You see Dashboard, Orders and Settings; a colleague added as viewer sees only the Dashboard.",
    troubleshoot: [
      { problem: "No access", fix: "Add the person's email to Users with admin, staff or viewer, and make sure they open the app with that account." },
      { problem: "Your role (…) cannot use …", fix: "That is the guard working; change their role in Users if they need more." },
      { problem: "Changes do not appear at /exec", fix: "Deploy → Manage deployments → edit → Version: New version." },
    ],
    reset: "Archive the deployment, then delete the four sheets if they only hold practice data.",
    webApp: { executeAs: "me", access: "Anyone within your organization. Roles in the Users sheet then decide what each person may do.", notes: "Because the app runs as you, everyone who can open it acts through your permissions; requirePage_() in every action is what keeps viewers from writing. Keep the spreadsheet itself shared only with the people who manage roles." },
    ui: false,
    email: true,
  }),
  recording: {
    hook: "In this capstone we'll build a complete business web app with navigation, data entry, reporting, settings and role-based access.",
    objectives: ["Route pages by role", "Guard every server action", "Price orders on the server", "Edit configuration safely"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "One sheet, everyone can change everything.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Four sheets", show: "Data tab.", click: "Data tab → Users", type: "", highlight: "", explain: "Users, Settings, Products, Orders.", expected: "The sheets.", action: { tab: "data" } },
      { title: "Open the app", show: "Run tab.", click: "Run Application", type: "", highlight: "h1", explain: "Staff see two links.", expected: "Dashboard.", action: { tab: "run", run: "doGet", sheet: "Orders" } },
      { title: "Pages by role", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "denied and noaccess.", expected: "pageFor highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The guard", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Hidden links are not security.", expected: "requirePage_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Server prices", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Products and Settings.", expected: "createOrder highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Create an order", show: "Run tab: Orders.", click: "Orders → Create order", type: "Harbour Books · Website audit · 2", highlight: "h3", explain: "$678.00.", expected: "O-1004.", action: { tab: "run", run: "doGet", sheet: "Orders" } },
      { title: "Settings", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Admins only, validated.", expected: "saveSettings highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → A viewer created an order", type: "", highlight: "h2", explain: "The missing guard.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the business app", type: "", highlight: "", explain: "An audit log.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a complete business web app and finished the User Interfaces and Web Apps collection. Next comes Workshop 6, where you'll design one of your own.",
    optional: "Run the tests as ben@example.com and ana@example.com to compare the three roles.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add App, AppJs and AppCss as HTML files.", "Run setupBusiness.", "Add colleagues to Users.", "Deploy as me for your organization.", "Try each role.", "Publish a new version after a change."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Complete Business Web App with Roles, Orders and Reports",
    alt: "Role-Based Access, Data Entry and Reporting in One Apps Script Web App",
    thumbnail: "A web app with Dashboard, Orders and Settings tabs and three role badges, text \"Viewer · Staff · Admin\".",
    chapters: ["One sheet for everything", "Four sheets, three roles", "Pages by role", "Guarding every action", "Orders priced on the server", "Settings without code", "The report", "Deploying and updating", "Debug the viewer's order", "Extend with AI"],
  },
  officialReferences: [
    { label: "Web Apps (Apps Script guide)", url: "https://developers.google.com/apps-script/guides/web" },
    { label: "Create and manage deployments", url: "https://developers.google.com/apps-script/concepts/deployments" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
    { label: "Class Session", url: "https://developers.google.com/apps-script/reference/base/session" },
    { label: "Lock Service", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
  ],
  glossary: [
    ["Role-based access control", "Permissions given to roles, and roles given to people."],
    ["Permission map", "A table of which role may use which page or action."],
    ["Guard", "A check at the start of a function that stops it when the caller is not allowed."],
    ["Defense in depth", "Several layers of protection, so one mistake does not expose everything."],
    ["Trust boundary", "The line between data you control (sheets, server) and data anyone can change (the browser)."],
    ["Configuration", "Values that change how the app behaves, kept outside the code."],
  ],
};
