// Project 12 — Automated PDF Invoice Builder. Authored lesson content.
// Source code lives in collections/02-document-automation/project-012-automated-pdf-invoice-builder/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-012-automated-pdf-invoice-builder/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p012 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (out.length) {\n", "  appendLog_(ss, log);\n");
const EXPORT = between(SRC, "    const pdf = exportInvoice_(", "pdf.getName()]);\n");
// Step 4: export PDFs, without writing back or logging
const STAGE4 = swap(SRC, WRITE_BACK, "");
// Step 3: calculate only
const STAGE3 = swap(swap(STAGE4, EXPORT, "    const pdf = null;\n    counts.created++;\n    console.log(id + \" \" + invoice.client + \" total \" + invoice.total + \" due \" + invoice.due);\n"), "console.log(\"PDFs created \" + counts.created", "console.log(\"Ready \" + counts.created");
// Step 2: read, validate and group
const MAIN = between(SRC, "function buildInvoices() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function buildInvoices() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = parseSettings(readSettings(readTable_(ss, INVOICE_CONFIG.settingsSheet)));
  const invoices = readTable_(ss, INVOICE_CONFIG.invoicesSheet);
  const items = readTable_(ss, INVOICE_CONFIG.itemsSheet);
  findColumns(invoices[0], INVOICE_CONFIG.invoiceColumns, INVOICE_CONFIG.invoicesSheet);
  const itemsById = groupItems(items, findColumns(items[0], INVOICE_CONFIG.itemColumns, INVOICE_CONFIG.itemsSheet));
  console.log((invoices.length - 1) + " invoices · line items for " + Array.from(itemsById.keys()).join(", ") + " · tax " + settings.taxRate);
}
`);

const TEMPLATE = "! INVOICE\n{{Business}}\nInvoice number: {{Invoice}}\nBilled to: {{Client}}\nIssue date: {{Issue Date}}\nDue date: {{Due Date}}\n{{ITEMS}}\nSubtotal: {{Subtotal}}\n{{Tax Label}} ({{Tax Rate}}): {{Tax}}\nTotal due: {{Total}}\nThank you for your business.";
const INVOICES = [["Invoice #", "Client", "Issue Date", "Due Days", "Total", "Status", "PDF URL"],
  ["INV-1001", "Acme Co", "2026-03-02", 30, "", "", ""],
  ["INV-1002", "Birch Ltd", "2026-03-09", 14, "", "", ""],
  ["INV-1003", "Cedar Inc", "2026-03-10", 30, "", "", ""],
  ["INV-1004", "Delta LLC", "2026-03-12", 30, 1412.5, "PDF created", "virtual://drive/earlier-inv-1004"],
  ["INV-1005", "Echo Arts", "2026-03-16", 7, "", "", ""]];
const ITEMS = [["Invoice #", "Description", "Qty", "Unit Price"],
  ["INV-1001", "Website design", 1, 1200], ["INV-1001", "Hosting (months)", 12, 15],
  ["INV-1002", "Logo refresh", 1, 450], ["INV-1002", "Business cards (boxes)", 3, 39.99],
  ["INV-1004", "Consulting (hours)", 10, 125],
  ["INV-1005", "Workshop", 1, 800], ["INV-1005", "Travel", 1, 86.5]];
const SETTINGS = [["Setting", "Value"], ["Business Name", "Northwind Studio"], ["Tax Rate", 0.13], ["Tax Label", "HST"], ["Currency", "$"]];
const LARGER_I = INVOICES.concat([["", "", "", "", "", "", ""], [" inv-1006 ", "Fjord AS", "2026-03-13", 30, "", "", ""], ["INV-1007", "Gamma Pty", "2026-03-14", 30, "", "", ""], ["INV-1008", "Hotel SA", "2026-03-15", "", "", "", ""]]);
const LARGER_L = ITEMS.concat([["INV-1006", "Photography (hours)", 4, 95], ["INV-1007", "Printing", "two", 20], ["INV-1008", "Translation (pages)", 5, 30]]);
const PROPS = { TEMPLATE_ID: "virtual-template-invoice", INVOICE_FOLDER_ID: "virtual-folder-invoices" };
const DRIVE = { folders: [{ id: "virtual-folder-invoices", name: "Invoices" }], files: [{ id: "virtual-template-invoice", name: "Invoice Template", doc: TEMPLATE }] };
const sheets = (inv, items, settings) => ({ Invoices: inv, "Line Items": items, "Invoice Settings": settings });
const ds = (label, s, extra = {}) => Object.assign({ label, sheets: s, props: PROPS, drive: DRIVE }, extra);
const PDF1 = "INVOICE\nNorthwind Studio\nInvoice number: INV-1001\nBilled to: Acme Co\nIssue date: March 2, 2026\nDue date: April 1, 2026\nDescription\tQty\tUnit price\tAmount\nWebsite design\t1\t$1,200.00\t$1,200.00\nHosting (months)\t12\t$15.00\t$180.00\nSubtotal: $1,380.00\nHST (13%): $179.40\nTotal due: $1,559.40\nThank you for your business.";
const STATUS = [["Total", "Status", "PDF URL"], [1559.4, "PDF created", "virtual://drive/virtual-pdf-0002"], [644.07, "PDF created", "virtual://drive/virtual-pdf-0004"], ["", "Skipped: no line items", ""], [1412.5, "PDF created", "virtual://drive/earlier-inv-1004"], [1001.75, "PDF created", "virtual://drive/virtual-pdf-0006"]];
const EXPORT_LOG = [["Exported", "Invoice #", "Client", "Total", "PDF"], ["2026-03-16 09:00", "INV-1001", "Acme Co", 1559.4, "Invoice INV-1001 - Acme Co.pdf"], ["2026-03-16 09:00", "INV-1002", "Birch Ltd", 644.07, "Invoice INV-1002 - Birch Ltd.pdf"], ["2026-03-16 09:00", "INV-1005", "Echo Arts", 1001.75, "Invoice INV-1005 - Echo Arts.pdf"]];
const TABLE2 = [["Description", "Qty", "Unit price", "Amount"], ["Logo refresh", "1", "$450.00", "$450.00"], ["Business cards (boxes)", "3", "$39.99", "$119.97"]];
const LOG = "PDFs created 3, skipped 1, already done 1";
const FOLDER = "Invoices";
const PDF_NAME = "Invoice INV-1001 - Acme Co.pdf";
const CLIENT_TOTALS_FN = `/** Writes one row per client with the number and total of exported invoices, largest first. */
function writeClientTotals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const invoices = readTable_(ss, INVOICE_CONFIG.invoicesSheet);
  const cols = findColumns(invoices[0], INVOICE_CONFIG.invoiceColumns, INVOICE_CONFIG.invoicesSheet);
  const totals = new Map();
  invoices.slice(1).forEach(row => {
    if (row[cols.Status] !== INVOICE_CONFIG.doneStatus) return;
    const client = String(row[cols.Client]).trim();
    const t = totals.get(client) || { count: 0, total: 0 };
    t.count++;
    t.total = round2_(t.total + row[cols.Total]);
    totals.set(client, t);
  });
  const rows = Array.from(totals, ([client, t]) => [client, t.count, t.total]).sort((a, b) => b[2] - a[2]);
  let sheet = ss.getSheetByName("Client Totals");
  if (!sheet) sheet = ss.insertSheet("Client Totals");
  sheet.clearContents();
  const out = [["Client", "Invoices", "Total"]].concat(rows);
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 12,
  difficulty: "Beginner",
  learningMinutes: 65,
  quickVideoMinutes: 9,
  completeVideoMinutes: 20,
  description: "Build invoices from two sheets: line items become a table in a Google Docs invoice, subtotal, tax and total are calculated to the cent, the invoice is exported as a PDF into an Invoices folder, and totals, status, PDF links and an Export Log are written back to the spreadsheet.",
  problem: "Small businesses copy last month's invoice, retype the client and items, recalculate tax by hand and save a PDF. Totals drift by a cent, due dates are miscounted, an invoice is sent twice or not at all, and nobody can list what was exported.",
  audience: "Freelancers, small business owners, office managers and bookkeepers who invoice from a spreadsheet.",
  value: "Every invoice is calculated the same way, looks the same, lands in the same folder as a PDF and is logged. Invoices with problems are skipped with a reason, and exported invoices are never exported again.",
  preview: "With the sample data, three PDFs appear in the Invoices folder (INV-1001 Acme Co $1,559.40, INV-1002 Birch Ltd $644.07, INV-1005 Echo Arts $1,001.75). INV-1003 is skipped because it has no line items, INV-1004 was exported earlier, and the Export Log lists the three new PDFs.",
  prerequisites: ["Project 11 (copy a template and fill placeholders).", "Project 08 or 09 for settings sheets and totals."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Group line items by invoice number with a Map.",
    "Calculate line amounts, subtotal, tax and total with correct rounding to cents.",
    "Count due dates in calendar days in the spreadsheet's time zone.",
    "Replace a marker paragraph with a table using findText(), insertTable() and removeFromParent().",
    "Export a document as a PDF with getAs(MimeType.PDF) and save it with Folder.createFile().",
    "Record totals, status and an export log so every PDF can be traced.",
  ],
  concepts: {
    js: [
      { name: "Map of arrays", text: "groupItems() collects every line item under its invoice number, ready for one lookup per invoice." },
      { name: "Rounding money", text: "round2_() shifts the decimal point with exponent notation (n + \"e2\"), so 1.005 rounds to 1.01; Math.round(1.005 * 100) / 100 gives 1." },
      { name: "Number formatting", text: "toFixed(2) and a regular expression add cents and thousands separators: 1559.4 → $1,559.40." },
      { name: "Destructuring", text: "const [description, qty, price] = items[n] names the three values of a line." },
      { name: "Pure functions", text: "calculateInvoice() only calculates; it never touches Docs or Drive, so it is easy to test." },
      { name: "Early return with a reason", text: "Invalid invoices return { problem } instead of throwing, so one bad invoice does not stop the rest." },
    ],
    services: [
      { name: "DocumentApp", text: "openById(), Body.replaceText(), findText(), insertTable() and getAs() build and export each invoice." },
      { name: "DriveApp", text: "makeCopy() creates the invoice document; Folder.createFile(blob) saves the PDF." },
      { name: "MimeType", text: "MimeType.PDF names the export format." },
      { name: "Utilities", text: "formatDate() for issue and due dates and the export timestamp." },
    ],
    classes: [
      { name: "Blob", text: "The PDF data returned by getAs(); createFile() turns it into a Drive file." },
      { name: "RangeElement", text: "What findText() returns: the matched text and where it is." },
    ],
    methods: [
      { name: "Body.findText(searchPattern)", returns: "RangeElement or null", params: "regular expression String", text: "Finds the {{ITEMS}} marker.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#findText(String)" },
      { name: "Body.insertTable(childIndex, cells)", returns: "Table", params: "Integer, String[][]", text: "Inserts the line-item table where the marker paragraph is.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][])" },
      { name: "Paragraph.removeFromParent()", returns: "Paragraph", params: "none", text: "Removes the marker paragraph once the table is in place.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/paragraph#removeFromParent()" },
      { name: "Document.getAs(contentType)", returns: "Blob", params: "String (MimeType.PDF)", text: "Converts the saved document to PDF data.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/document#getAs(String)" },
      { name: "Folder.createFile(blob)", returns: "File", params: "BlobSource", text: "Saves the PDF in the Invoices folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
      { name: "Body.getChildIndex(child)", returns: "Integer", params: "Element", text: "Position of the marker paragraph in the body.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#getChildIndex(Element)" },
    ],
    mistakes: [
      "Rounding only the total: line amounts and tax then disagree with the printed total by a cent.",
      "Adding days as 24-hour blocks: across a daylight-saving change the due date can move by a day.",
      "Typing the tax rate as 13% text instead of 0.13.",
      "Exporting the PDF before saveAndClose(): in real Apps Script the PDF can miss the latest changes.",
      "Exporting again for invoices that already have a PDF, so clients receive duplicates.",
    ],
    limitations: [
      "One tax rate for the whole invoice; per-line tax rates are an extension.",
      "The PDF preview in the simulator shows the document's text and layout, not a real PDF file.",
      "Table styling (column widths, bold header) is kept simple; Body.insertTable() accepts cell text only.",
      "Currency is a symbol prefix; other formats (1.559,40 €) need a different formatMoney().",
    ],
  },
  requirements: [
    "Read Invoices (Invoice #, Client, Issue Date, Due Days, Total, Status, PDF URL), Line Items (Invoice #, Description, Qty, Unit Price) and Invoice Settings (Business Name, Tax Rate, Tax Label, Currency).",
    "Tax Rate must be a number from 0 to less than 1, otherwise stop with an Invoice Settings message.",
    "Skip blank rows and rows with Status \"PDF created\"; skip invoices with no line items, an invalid line, an invalid issue date or invalid due days, writing the reason in Status.",
    "Line amount = Qty × Unit Price; subtotal, tax and total rounded to cents; due date = issue date + Due Days in calendar days.",
    "Copy the Invoice Template into the Invoices folder, fill it, replace the {{ITEMS}} line with a table, save it and export a PDF to the same folder.",
    "Write Total, Status and PDF URL, append one Export Log row per PDF, and never change the template.",
  ],
  entry: "buildInvoices",
  functions: [
    { name: "buildInvoices", label: "Build and export every new invoice", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInvoiceBuilder", label: "Create the template, folder and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Groups items, calculates, fills the template, exports PDFs, logs" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for totals, rounding, dates, settings and grouping" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Invoice Template, Invoices folder, sheets and Script Properties" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Invoices",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (5 invoices, 7 line items)", sheets(INVOICES, ITEMS, SETTINGS)),
    larger: ds("Larger (9 rows: blank row, lower-case number, bad quantity, missing due days)", sheets(LARGER_I, LARGER_L, SETTINGS)),
    invalid: ds("Invalid settings (Tax Rate typed as 13%)", sheets(INVOICES, ITEMS, SETTINGS.map(r => r[0] === "Tax Rate" ? ["Tax Rate", "13%"] : r))),
    noMarker: ds("Template without the {{ITEMS}} line", sheets(INVOICES, ITEMS, SETTINGS), { hidden: true, drive: { folders: DRIVE.folders, files: [{ id: "virtual-template-invoice", name: "Invoice Template", doc: TEMPLATE.replace("{{ITEMS}}\n", "") }] } }),
    noItems: ds("Line Items sheet missing", { Invoices: INVOICES, "Invoice Settings": SETTINGS }, { hidden: true }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "PDF for INV-1001 (simulated export)", dataset: "sample", run: "buildInvoices", doc: PDF_NAME, expect: [{ type: "docText", doc: PDF_NAME, equals: PDF1 }] },
    { label: "Invoices after the run", dataset: "sample", run: "buildInvoices", table: STATUS, expect: [{ type: "sheetValues", sheet: "Invoices", range: "E1:G6", values: STATUS }] },
    { label: "Export Log", dataset: "sample", run: "buildInvoices", table: EXPORT_LOG, expect: [{ type: "sheetValues", sheet: "Export Log", values: EXPORT_LOG }] },
    { label: "Execution log", dataset: "sample", run: "buildInvoices", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Invoices (input and status)", "Line Items (input)", "Invoice Settings (business name, tax, currency)", "Export Log (generated, appended)"],
    values: [{ key: "Invoice Settings", value: "Business Name, Tax Rate, Tax Label, Currency", note: "edited by users" }, { key: "INVOICE_CONFIG.doneStatus", value: "PDF created", note: "rows with this status are skipped" }, { key: "INVOICE_CONFIG.dateFormat", value: "MMMM d, yyyy", note: "issue and due dates" }],
    scriptProperties: [{ key: "TEMPLATE_ID", value: "ID of the Invoice Template document", note: "set by setupInvoiceBuilder()" }, { key: "INVOICE_FOLDER_ID", value: "ID of the Invoices folder", note: "set by setupInvoiceBuilder()" }],
    templateIds: [{ key: "TEMPLATE_ID", note: "Script Property; the template must contain a line with only {{ITEMS}}" }],
    folderIds: [{ key: "INVOICE_FOLDER_ID", note: "Script Property; invoice documents and PDFs are saved here" }],
    api: "None. Docs, Drive and PDF conversion are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Settings and items", kind: "data", highlight: "h2", input: "Invoices, Line Items, Invoice Settings", output: "Validated settings, Map of line items", methods: ["getValues()", "Map"], text: "Validate the tax rate and group line items by invoice number.", errors: "Invoice Settings: Tax Rate must be a number…" },
      { id: "calculate", label: "Calculate", kind: "process", highlight: "h3", input: "One invoice row and its items", output: "Lines, subtotal, tax, total, due date", methods: ["reduce()", "round2_()", "addDays_()"], text: "Pure arithmetic, rounded to cents.", errors: "Skipped: no line items · line 2 is invalid" },
      { id: "fill", label: "Fill the template", kind: "process", highlight: "h4", input: "Template, invoice, settings", output: "Filled invoice document", methods: ["makeCopy()", "replaceText()"], text: "Same copy-then-fill pattern as Project 11.", errors: "Template not found" },
      { id: "table", label: "Table and PDF", kind: "process", highlight: "h5", input: "{{ITEMS}} marker, line items", output: "Table in the document, PDF in the folder", methods: ["findText()", "insertTable()", "getAs()", "createFile()"], text: "Replace the marker with a table, save, then export.", errors: "Invoice Template: the {{ITEMS}} line is missing." },
      { id: "record", label: "Record and log", kind: "output", highlight: "h6", input: "Totals, statuses, PDF links", output: "Updated Invoices columns, Export Log rows", methods: ["setValues()", "appendRow()"], text: "Every PDF can be traced back to a run.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Validate the settings", file: "Code.gs", start: "function parseSettings(s) {", end: "    throw new Error(\"Invoice Settings: Tax Rate",
      explain: "The tax rate must be a real number between 0 and 1. A value typed as 13% is stored by Sheets as text in this sheet, so typeof is \"string\" and the run stops before any document is created, with a message that shows the expected format. The other settings have defaults: My Business, Tax, $.",
      why: "A wrong tax rate would put wrong totals on every invoice. Checking it once, first, is the cheapest place to catch it.",
      input: "{ \"Business Name\": \"Northwind Studio\", \"Tax Rate\": 0.13, \"Tax Label\": \"HST\", Currency: \"$\" }", output: "{ business: \"Northwind Studio\", taxRate: 0.13, taxLabel: \"HST\", currency: \"$\" }",
      methods: ["typeof", "String.prototype.trim()"], concepts: ["settings validation", "defaults"],
      risks: "Accepting 13 instead of 0.13 would charge 1300% tax; the upper limit prevents it.",
      modify: "Allow 13% by converting text ending in % to a number." },
    { id: "h2", title: "Group line items by invoice", file: "Code.gs", start: "function groupItems(items, cols) {", end: "  return map;",
      explain: "Each line-item row is filed under its invoice number. The number is trimmed and upper-cased, so \" inv-1006 \" and INV-1006 are the same invoice. Map.get(id) || [] later returns the items for one invoice, or an empty list when there are none.",
      why: "One pass over Line Items, then one fast lookup per invoice, instead of filtering the whole sheet for every invoice.",
      input: "[\"INV-1001\", \"Website design\", 1, 1200], [\"INV-1001\", \"Hosting (months)\", 12, 15], …", output: "Map { \"INV-1001\" → [[\"Website design\", 1, 1200], [\"Hosting (months)\", 12, 15]], … }",
      methods: ["Map.prototype.set()", "Map.prototype.get()", "String.prototype.toUpperCase()"], concepts: ["grouping", "normalizing keys"],
      risks: "Without normalizing, a lower-case invoice number has \"no line items\" and is skipped.",
      modify: "Count line items per invoice and add an Items column to Invoices." },
    { id: "h3", title: "Calculate to the cent", file: "Code.gs", start: "function calculateInvoice(id, row, cols, items, taxRate, tz) {", end: "  const tax = round2_(subtotal * taxRate);",
      explain: "The issue date must be a Date and Due Days a non-negative number. Every line must have a description, a quantity above zero and a price of zero or more, or the invoice returns { problem } and is skipped. Each line amount is rounded to cents, the subtotal is their sum, and tax is the subtotal times the rate, rounded again. INV-1001: 1 × 1200 + 12 × 15 = 1380; 13% tax = 179.40; total 1559.40.",
      why: "Rounding each step the same way a person would gives totals that add up on paper.",
      input: "INV-1001 with 2 lines, tax rate 0.13", output: "{ subtotal: 1380, tax: 179.4, total: 1559.4, due: \"April 1, 2026\" }",
      methods: ["Array.prototype.reduce()", "Math.round()", "Number.EPSILON"], concepts: ["money arithmetic", "validation results"],
      risks: "Rounding only the final total lets line amounts, tax and total disagree on paper by a cent.",
      modify: "Add an optional Discount Rate before tax (exercise 3)." },
    { id: "h4", title: "Fill the invoice template", file: "Code.gs", start: "function exportInvoice_(template, folder, invoice, settings) {", end: "  Object.keys(fields).forEach(key => body.replaceText(",
      explain: "The template is copied into the Invoices folder with a name such as \"Invoice INV-1001 - Acme Co\", then the copy is opened and every {{Key}} is replaced. Money values pass through formatMoney() and the rate is shown as 13%. The keys contain only letters and spaces, so they are safe inside the pattern.",
      why: "The layout, logo and wording stay in the template, where a non-programmer can change them.",
      input: "invoice INV-1001, settings", output: "Copy with Northwind Studio, INV-1001, Acme Co, March 2, 2026, April 1, 2026, $1,380.00 …",
      methods: ["File.makeCopy()", "DocumentApp.openById()", "Body.replaceText()"], concepts: ["templates", "formatting for people"],
      risks: "Replacing values without formatMoney() prints 1559.4 instead of $1,559.40.",
      modify: "Add {{Client Email}} to the template and the fields." },
    { id: "h5", title: "Replace {{ITEMS}} with a table, then export", file: "Code.gs", start: "  const marker = body.findText(", end: "  return folder.createFile(doc.getAs(MimeType.PDF));",
      explain: "findText() finds the {{ITEMS}} text; getElement().getParent() is the paragraph that holds it, and getChildIndex() its position in the body. insertTable() puts a table with a header row and one row per line at that position, and the marker paragraph is removed. saveAndClose() saves the document; getAs(MimeType.PDF) converts it, and createFile() saves the PDF next to it.",
      why: "replaceText() can only replace text; a variable number of rows needs a real table built at the right place.",
      input: "Paragraph \"{{ITEMS}}\" at index 6, 2 lines", output: "Table: Description | Qty | Unit price | Amount, 2 rows · Invoice INV-1001 - Acme Co.pdf",
      methods: ["Body.findText()", "Body.insertTable()", "Paragraph.removeFromParent()", "Document.getAs()", "Folder.createFile()"], concepts: ["document structure", "marker paragraphs", "PDF export"],
      risks: "Forgetting removeFromParent() leaves {{ITEMS}} in the PDF (investigation 3).",
      modify: "Change the table's header labels (exercise 2)." },
    { id: "h6", title: "Totals, status and the export log", file: "Code.gs", start: "  if (out.length) {", end: "  appendLog_(ss, log);",
      explain: "out has one [Total, Status, PDF URL] entry per row, including rows that were kept as they were. Total is written in one call, Status and PDF URL in another (they are next to each other). appendLog_() adds one Export Log row per new PDF with the time, number, client, total and file name, creating the sheet with headers the first time.",
      why: "The sheet answers \"was this invoice sent, for how much, and where is the file?\" without opening Drive.",
      input: "out (5 rows), log (3 rows)", output: "Invoices E2:G6 updated; Export Log + 3 rows",
      methods: ["Range.setValues()", "Sheet.getLastRow()", "Sheet.appendRow()"], concepts: ["audit log", "batch writes"],
      risks: "Clearing the log each run would lose the history of earlier exports.",
      modify: "Add a Due Date column to the Export Log." },
    { id: "h7", title: "Calendar days and rounding", file: "Code.gs", start: "function addDays_(date, days, tz) {", end: "  return Number(Math.round(n + \"e2\") + \"e-2\");",
      explain: "addDays_() reads the year, month and day in the spreadsheet's time zone and builds a new date with day + days; JavaScript rolls the month over (March 32 is April 1). This avoids adding 30 × 24 hours, which crosses the March daylight-saving change. round2_() rounds to cents by shifting the decimal point in text (\"115.245e2\" is exactly 11524.5), which avoids binary floating-point surprises such as 1.005 × 100 = 100.49999….",
      why: "Dates and money are where invoices are most often wrong by \"just one\".",
      input: "March 2, 2026 + 30 days · 1.005", output: "April 1, 2026 · 1.01",
      methods: ["Utilities.formatDate()", "new Date(y, m, d)", "Math.round()"], concepts: ["calendar arithmetic", "floating point"],
      risks: "JavaScript months start at 0: new Date(y, m, d) with the month from the text (3 for March) gives April (investigation 2).",
      modify: "Skip weekends: move a due date that falls on Saturday or Sunday to Monday." },
  ],
  buildSteps: [
    { title: "Load invoices, items and settings", action: "Open the Data tab and click Load Sample Data. Look at the Invoice Template in the Drive and Docs tab.", control: "Load Sample Data", data: "5 invoices, 7 line items, 4 settings and a template with a {{ITEMS}} line.", expected: "Three sheets and the template.", explain: "Which invoice has no line items?", checkpoint: { label: "Sheets and template are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Line Items", rows: 8 }, { type: "docText", doc: "Invoice Template", includes: "{{ITEMS}}" }] } },
    { title: "Read, validate and group", action: "Validate the settings and group the line items. Click Check Step.", control: "Check Step", code: STAGE2, expected: "5 invoices · line items for INV-1001, INV-1002, INV-1004, INV-1005 · tax 0.13; Tax Rate 13% is rejected.", explain: "Bad settings stop everything; grouping prepares the lookup.", checkpoint: { label: "Settings validated and items grouped", cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "log", equals: "5 invoices · line items for INV-1001, INV-1002, INV-1004, INV-1005 · tax 0.13" }] }, { dataset: "invalid", run: "buildInvoices", expect: [{ type: "throws", message: "Invoice Settings: Tax Rate must be a number between 0 and 1" }] }] } },
    { title: "Calculate each invoice", action: "Write calculateInvoice() and skip invalid invoices. Click Check Step.", control: "Check Step", code: STAGE3, expected: "INV-1001 total 1559.4 due April 1, 2026; INV-1005 total 1001.75; no files yet.", explain: "Pure arithmetic first.", checkpoint: { label: "Totals and due dates are correct", cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "log", includes: ["INV-1001 Acme Co total 1559.4 due April 1, 2026", "INV-1005 Echo Arts total 1001.75 due March 23, 2026", "Ready 3, skipped 1, already done 1"] }, { type: "fileCount", folder: FOLDER, count: 0 }] }] } },
    { title: "Fill, add the table and export", action: "Write exportInvoice_(): fill the copy, replace {{ITEMS}} with a table and save a PDF. Click Check Step.", control: "Check Step", code: STAGE4, expected: "3 documents and 3 PDFs in Invoices; INV-1001's PDF matches the expected text.", explain: "Marker paragraph → table → PDF.", checkpoint: { label: "PDFs are exported", cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "fileCount", folder: FOLDER, mime: "pdf", count: 3 }, { type: "docText", doc: PDF_NAME, equals: PDF1 }, { type: "docUnchanged", doc: "Invoice Template" }] }] } },
    { title: "Record totals and log exports", action: "Write Total, Status and PDF URL and append to the Export Log. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Statuses and links recorded; the second run exports nothing.", explain: "The spreadsheet is the record.", checkpoint: { label: "Recorded and safe to rerun", cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "sheetValues", sheet: "Invoices", range: "E1:G6", values: STATUS }, { type: "sheetValues", sheet: "Export Log", values: EXPORT_LOG }] }, { dataset: "sample", runs: ["buildInvoices", "buildInvoices"], expect: [{ type: "fileCount", folder: FOLDER, mime: "pdf", count: 3 }, { type: "rowCount", sheet: "Export Log", rows: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const I = sheets.Invoices || [], L = sheets["Line Items"] || [];
  const items = {};
  L.slice(1).forEach(r => { const id = String(r[0]).trim().toUpperCase(); if (id) (items[id] = items[id] || []).push(r); });
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const steps = [{ label: "Line items grouped", detail: Object.keys(items).map(k => k + " × " + items[k].length).join(", "), state: "tax 13%" }];
  I.slice(1).forEach((r, i) => {
    const id = String(r[0]).trim().toUpperCase();
    if (!id) return steps.push({ label: "Row " + (i + 2), detail: "blank row, kept", state: "" });
    if (r[5] === "PDF created") return steps.push({ label: id, detail: "already exported", state: "" });
    const list = items[id] || [];
    if (!list.length) return steps.push({ label: id, detail: "✗ no line items", state: "skipped" });
    const bad = list.findIndex(x => typeof x[2] !== "number" || typeof x[3] !== "number");
    if (bad >= 0) return steps.push({ label: id, detail: "✗ line " + (bad + 1) + " is invalid", state: "skipped" });
    const sub = r2(list.reduce((s, x) => s + r2(x[2] * x[3]), 0)), tax = r2(sub * 0.13);
    steps.push({ label: id + " " + r[1], detail: list.map(x => x[2] + " × " + x[3]).join(" + ") + " = " + sub + "; tax " + tax, state: "total " + r2(sub + tax) });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "A lower tax rate", start: "sample", predict: { question: "Set Tax Rate to 0.05. What is INV-1001's total?", choices: ["1449", "1380", "1559.4", "1311"], answer: "1449" }, change: "Set Invoice Settings!B3 to 0.05.", ops: [{ op: "setCell", sheet: "Invoice Settings", a1: "B3", value: 0.05 }], run: "buildInvoices", expected: "1380 + 69 = 1,449.00.", expect: [{ type: "cell", sheet: "Invoices", a1: "E2", value: 1449 }], explain: "One setting changes every new invoice; exported ones keep the rate they were made with." },
    { id: "e2", title: "Add a line item", start: "sample", predict: { question: "Add a line for INV-1003 (2 hours at 60). Is a PDF made for Cedar Inc?", choices: ["Yes", "No"], answer: "Yes" }, change: "Append INV-1003 | Bookkeeping (hours) | 2 | 60 to Line Items.", ops: [{ op: "appendRow", sheet: "Line Items", row: ["INV-1003", "Bookkeeping (hours)", 2, 60] }], run: "buildInvoices", expected: "Invoice INV-1003 - Cedar Inc.pdf, total 135.60.", expect: [{ type: "docExists", doc: "Invoice INV-1003 - Cedar Inc.pdf", folder: FOLDER, mime: "pdf" }, { type: "cell", sheet: "Invoices", a1: "E4", value: 135.6 }], explain: "Skipped invoices are retried once their data is fixed." },
    { id: "e3", title: "Change the currency", start: "sample", predict: { question: "Set Currency to €. How does the total line read?", choices: ["Total due: €1,559.40", "Total due: $1,559.40", "Total due: 1559.4 €"], answer: "Total due: €1,559.40" }, change: "Set Invoice Settings!B5 to €.", ops: [{ op: "setCell", sheet: "Invoice Settings", a1: "B5", value: "€" }], run: "buildInvoices", expected: "Every amount starts with €.", expect: [{ type: "docText", doc: PDF_NAME, includes: "Total due: €1,559.40" }], explain: "formatMoney() puts the symbol in one place." },
    { id: "e4", title: "Longer payment terms", start: "sample", predict: { question: "Change INV-1001's Due Days to 45. What is the due date?", choices: ["April 16, 2026", "April 15, 2026", "April 1, 2026"], answer: "April 16, 2026" }, change: "Set Invoices!D2 to 45.", ops: [{ op: "setCell", sheet: "Invoices", a1: "D2", value: 45 }], run: "buildInvoices", expected: "Due date: April 16, 2026.", expect: [{ type: "docText", doc: PDF_NAME, includes: "Due date: April 16, 2026" }], explain: "March has 31 days: March 2 + 45 days is April 16." },
    { id: "e5", title: "Shorter file names", start: "sample", predict: { question: "Name documents \"INV-1001 Acme Co\" instead. What is the PDF called?", choices: ["INV-1001 Acme Co.pdf", "Invoice INV-1001 - Acme Co.pdf", "INV-1001 Acme Co"], answer: "INV-1001 Acme Co.pdf" }, change: "Change the name line in exportInvoice_().", patches: [{ file: "Code.gs", find: "  const name = \"Invoice \" + invoice.id + \" - \" + invoice.client;", replace: "  const name = invoice.id + \" \" + invoice.client;" }], run: "buildInvoices", expected: "INV-1001 Acme Co.pdf in Invoices.", expect: [{ type: "docExists", doc: "INV-1001 Acme Co.pdf", folder: FOLDER }], explain: "getAs(MimeType.PDF) names the PDF after the document and adds .pdf." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the invoice builder", objective: "Follow one invoice through the code.", instructions: "Use the trace, the PDF preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the INV-1001 step in the trace.", "Find INV-1003 in Line Items.", "Which Document method returns the PDF data?"], verify: { answers: [{ q: "What is the total of INV-1001?", accept: ["1559.40", "1559.4", "$1,559.40", "1,559.40"] }, { q: "Why is INV-1003 skipped?", accept: ["no line items", "it has no line items", "no items", "no lines"] }, { q: "Which method converts the document to PDF?", accept: ["getAs", "getAs()", "doc.getAs", "getas", "getAs(MimeType.PDF)"] }] }, solution: { text: "1,559.40; it has no line items; Document.getAs(MimeType.PDF)." }, explanation: "The trace shows every calculation before any file is created." },
    { id: "x2", kind: "modify", title: "Rename the table columns", objective: "Change the generated table.", instructions: "Use the header row Item | Quantity | Price | Line total in the line-item table.", starter: { dataset: "sample", code: "solution" }, expected: "The first table row reads Item, Quantity, Price, Line total.", hints: ["The header row is the first array in rows.", "It is in exportInvoice_().", "Only the labels change."], verify: { cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "docTable", doc: "Invoice INV-1002 - Birch Ltd", values: [["Item", "Quantity", "Price", "Line total"], ["Logo refresh", "1", "$450.00", "$450.00"], ["Business cards (boxes)", "3", "$39.99", "$119.97"]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  const rows = [[\"Description\", \"Qty\", \"Unit price\", \"Amount\"]].concat(", replace: "  const rows = [[\"Item\", \"Quantity\", \"Price\", \"Line total\"]].concat(" }] }, explanation: "The table is built from arrays, so its labels are ordinary strings." },
    { id: "x3", kind: "build", title: "Add an early-payment discount", objective: "Add an optional setting that changes the calculation.", instructions: "Support an optional Discount Rate setting (blank = 0) applied to the subtotal before tax: total = subtotal − discount + tax on (subtotal − discount). Verify adds Discount Rate 0.05 and checks INV-1001's total.", starter: { dataset: "sample", code: "solution" }, expected: "INV-1001: 1380 − 69 = 1311; tax 170.43; total 1,481.43.", hints: ["parseSettings() returns discountRate (0 when missing).", "Pass settings.discountRate to calculateInvoice() as a new last parameter.", "Calculate discount, then tax on subtotal − discount."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Invoice Settings", row: ["Discount Rate", 0.05] }], run: "buildInvoices", expect: [{ type: "cell", sheet: "Invoices", a1: "E2", value: 1481.43 }] }, { dataset: "sample", run: "buildInvoices", expect: [{ type: "cell", sheet: "Invoices", a1: "E2", value: 1559.4, label: "Without the setting nothing changes" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "    currency: String(s.Currency || \"$\").trim()\n", replace: "    currency: String(s.Currency || \"$\").trim(),\n    discountRate: typeof s[\"Discount Rate\"] === \"number\" ? s[\"Discount Rate\"] : 0\n" },
      { file: "Code.gs", find: "itemsById.get(id) || [], settings.taxRate, tz);", replace: "itemsById.get(id) || [], settings.taxRate, tz, settings.discountRate);" },
      { file: "Code.gs", find: "function calculateInvoice(id, row, cols, items, taxRate, tz) {", replace: "function calculateInvoice(id, row, cols, items, taxRate, tz, discountRate) {" },
      { file: "Code.gs", find: "  const tax = round2_(subtotal * taxRate);", replace: "  const discount = round2_(subtotal * (discountRate || 0));\n  const tax = round2_((subtotal - discount) * taxRate);" },
      { file: "Code.gs", find: "    total: round2_(subtotal + tax),", replace: "    total: round2_(subtotal - discount + tax)," },
    ] }, explanation: "A new rule touches settings, the call and the calculation, and nothing else. Defaulting to 0 keeps old spreadsheets working." },
    { id: "x4", kind: "test", title: "Test the zero-quantity rule", objective: "Protect line validation with a unit test.", instructions: "Add a test: a line with quantity 0 makes the invoice invalid (\"line 1 is invalid\"). Verify runs your tests on the real code and on a version that accepts zero.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the version that accepts 0 fails.", hints: ["Copy the \"a quantity typed as text is rejected\" test.", "Use [[\"Design\", 0, 100]] as the items.", "Expect .problem to be \"line 1 is invalid\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "typeof qty !== \"number\" || qty <= 0 ||", replace: "typeof qty !== \"number\" || qty < 0 ||" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a line with quantity 0" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an invoice without line items is rejected\"", replace: "    test_(\"a line with quantity 0 is rejected\", () => {\n      assertEqual_(calculateInvoice(\"INV-1\", row, INV_COLS, [[\"Design\", 0, 100]], 0.13, tz).problem, \"line 1 is invalid\");\n    }),\n    test_(\"an invoice without line items is rejected\"" }] }, explanation: "No existing test used a zero quantity, so changing <= to < would have gone unnoticed. A test fixes the rule in place." },
    { id: "x5", kind: "extend", title: "Client totals", objective: "Summarize exported invoices.", instructions: "Add writeClientTotals(): for rows with Status \"PDF created\", write Client | Invoices | Total to a Client Totals sheet, largest total first.", starter: { dataset: "sample", code: "solution" }, expected: "After buildInvoices: Acme Co 1559.4, Delta LLC 1412.5, Echo Arts 1001.75, Birch Ltd 644.07.", hints: ["Read Invoices with readTable_() and findColumns().", "Use a Map from client to { count, total }.", "Sort with (a, b) => b[2] - a[2]."], verify: { cases: [{ dataset: "sample", runs: ["buildInvoices", "writeClientTotals"], expect: [{ type: "sheetValues", sheet: "Client Totals", values: [["Client", "Invoices", "Total"], ["Acme Co", 1, 1559.4], ["Delta LLC", 1, 1412.5], ["Echo Arts", 1, 1001.75], ["Birch Ltd", 1, 644.07]] }] }] }, solution: { patches: [{ file: "Code.gs", append: CLIENT_TOTALS_FN }] }, explanation: "The Invoices sheet already holds the totals the builder recorded, so a summary needs no Docs or Drive calls." },
  ],
  investigations: [
    { id: "d1", title: "Nothing is exported", scenario: "After the bookkeeper updated the settings, buildInvoices stops immediately with a message about the tax rate.", start: "sample", ops: [{ op: "setCell", sheet: "Invoice Settings", a1: "B3", value: "13%" }], expected: "Three PDFs, INV-1001 total 1,559.40.", actual: "Exception: Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).", symptoms: ["No files are created", "The message names Invoice Settings", "Tax Rate shows 13% (left-aligned text)"], objective: "Find why the settings check rejects the tax rate, and correct the setting or the rule that reads it.", hints: ["Read Invoice Settings!B3.", "Is 13% a number or text in that cell?", "The code expects 0.13."], cause: { question: "What is the cause?", options: ["Tax Rate was typed as the text 13% instead of the number 0.13", "The template is missing", "The Line Items sheet is empty", "parseSettings() has a bug"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Invoice Settings", a1: "B3", value: 0.13 }] }, verify: { cases: [{ useCurrentState: true, run: "buildInvoices", expect: [{ type: "ok" }, { type: "cell", sheet: "Invoices", a1: "E2", value: 1559.4 }] }] }, explanation: "The validation did its job: it stopped before 13 could be used as 1300%. The fix is in the data.", prevention: "Format the Tax Rate cell as a percentage in the real sheet, so 13% is stored as 0.13." },
    { id: "d2", title: "Every invoice is due a month late", scenario: "Acme Co asks why their 30-day invoice from March 2 is due on May 1.", start: "sample", patches: [{ file: "Code.gs", find: "  return new Date(y, m - 1, d + days);", replace: "  return new Date(y, m, d + days);" }], expected: "Due date: April 1, 2026.", actual: "Ran without an error, but every due date is one month too late (INV-1001: May 1, 2026).", symptoms: ["Totals are correct", "Every due date is exactly one month late", "Issue dates are correct"], objective: "Find which date calculation adds a month instead of the payment terms in days.", hints: ["Compare an issue date and its due date.", "Look at addDays_().", "In JavaScript, new Date(2026, 3, 1) is April 1: months start at 0."], cause: { question: "What is the cause?", options: ["The month from formatDate() (3 for March) is passed to new Date() without subtracting 1", "Due Days is read from the wrong column", "The time zone is wrong", "formatDate() uses the wrong pattern"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "docText", doc: PDF_NAME, includes: "Due date: April 1, 2026" }] }] }, explanation: "formatDate() gives months as 1–12, but new Date(year, month, day) counts months from 0. Subtract 1 when going from text to a Date.", prevention: "Keep the unit test that checks one known due date (\"the due date counts calendar days…\")." },
    { id: "d3", title: "{{ITEMS}} printed on the invoice", scenario: "The PDFs have the table, but a line reading {{ITEMS}} is still under it.", start: "sample", patches: [{ file: "Code.gs", find: "  paragraph.removeFromParent();\n", replace: "" }], expected: "No placeholder text in any PDF.", actual: "Ran without an error, but every PDF still contains the line {{ITEMS}} after the table.", symptoms: ["The table is in the right place", "The marker line follows it", "Every invoice has the problem"], objective: "Find why the line-item marker is printed instead of being replaced by the items table.", hints: ["Open a PDF in the Drive and Docs tab.", "insertTable() adds a table; does it remove anything?", "Look for removeFromParent()."], cause: { question: "What is the cause?", options: ["The marker paragraph is never removed after the table is inserted", "insertTable() is called twice", "findText() finds the wrong text", "The template has two {{ITEMS}} lines"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildInvoices", expect: [{ type: "docText", doc: PDF_NAME, notIncludes: "{{ITEMS}}" }] }] }, explanation: "insertTable() inserts before the marker; the marker stays until you remove it.", prevention: "Test that no exported text contains {{ (test t1 compares the whole PDF text)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does calculateInvoice() return { problem } instead of throwing an error?", options: ["So one bad invoice is skipped with a reason and the others are still exported", "Because errors cannot be thrown in Apps Script", "To make the code shorter", "Because Docs cannot handle errors"], answer: 0, explain: "Errors in settings stop the run; problems with one invoice only skip that invoice.", misconception: "Not every problem should stop the whole run.", codeRef: "h3", concept: "Error handling" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the line-item table built with insertTable() instead of replaceText()?", options: ["The number of rows varies; replaceText() can only replace text inside a paragraph", "replaceText() is slower", "Tables cannot contain placeholders", "PDF export ignores replaced text"], answer: 0, explain: "A marker paragraph shows where the table goes.", misconception: "Placeholders work for single values, not for repeating structures.", codeRef: "h5", concept: "Document structure" },
    { id: "q3", category: "method", type: "mc", q: "What does doc.getAs(MimeType.PDF) return?", options: ["A Blob with the PDF data", "A Drive File", "The PDF's URL", "A Document"], answer: 0, explain: "Folder.createFile(blob) turns the Blob into a File.", misconception: "Converting and saving are two steps.", codeRef: "h5", concept: "Blobs" },
    { id: "q4", category: "method", type: "mc", q: "What is marker.getElement().getParent() in exportInvoice_()?", options: ["The paragraph that contains {{ITEMS}}", "The body", "The template file", "The table"], answer: 0, explain: "findText() returns a RangeElement whose element is Text; its parent is the Paragraph.", misconception: "The match is the text inside the paragraph, not the paragraph itself.", codeRef: "h5", concept: "Document elements" },
    { id: "q5", category: "prediction", type: "predict", q: "What is INV-1002's subtotal (Logo refresh 1 × 450, Business cards 3 × 39.99)?", answer: "569.97", accept: ["569.97", "$569.97"], explain: "450 + 119.97.", misconception: "Each line is rounded before adding.", codeRef: "h3", concept: "Line amounts" },
    { id: "q6", category: "prediction", type: "predict", q: "INV-1005 is issued March 16 with 7 Due Days. What is its due date?", answer: "March 23, 2026", accept: ["march 23, 2026", "march 23", "2026-03-23", "23 march 2026"], explain: "16 + 7 = 23.", misconception: "Calendar days, not business days.", codeRef: "h7", concept: "Dates" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with \"Invoice Template: the {{ITEMS}} line is missing.\" What do you check?", options: ["That the template has a paragraph containing {{ITEMS}}", "The tax rate", "The PDF folder", "The Line Items sheet"], answer: 0, explain: "findText() returned null because the marker is not in the template.", misconception: "The message is about the template, not the data.", codeRef: "h5", concept: "Template contracts" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are totals written back to the Invoices sheet?", options: ["So reports and summaries can use them without opening any document", "Apps Script requires it", "PDFs cannot show totals", "To slow down reruns"], answer: 0, explain: "Exercise 5 summarizes clients from the sheet alone.", misconception: "The sheet is the system of record; documents are outputs.", codeRef: "h6", concept: "System of record" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that saves the PDF: folder.____(doc.getAs(MimeType.PDF));", answer: "createFile", accept: ["createfile", "createFile"], explain: "Folder.createFile(blob).", misconception: "saveFile() and addFile() do not take a Blob.", codeRef: "h5", concept: "Drive methods" },
    { id: "q10", category: "transfer", type: "short", q: "What else in your work has line items, totals and a PDF?", answer: "Quotes and estimates, purchase orders, receipts, expense claims, packing slips, course registration confirmations.", rubric: ["Names a document with repeating rows", "Says which totals are calculated", "Says how duplicates are prevented"], explain: "The marker-table pattern works for any repeating rows.", misconception: "The calculation must stay testable without Docs.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Invoice builder", focus: "how line items become a table and how totals are rounded",
    planVars: { DOCUMENT: "invoices with line items, tax and a PDF copy" },
    planTask: "I want a Google Apps Script that builds {{DOCUMENT}} from an Invoices sheet and a Line Items sheet, using a Google Docs template, and logs every export.",
    modifyVars: { FEATURES: "A per-line tax rate; a Paid column that stops reminders; a Notes field printed under the table" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More invoice rules", modifyWhen: "When your invoices need more than one tax rate or extra fields.",
    symptom: "One invoice total is one cent lower than the client's calculation",
    constraints: "Never change the template; never export an invoice twice; totals must match the sample to the cent",
  }),
  tests: [
    { id: "t1", name: "INV-1001's PDF has the exact expected text", kind: "local", dataset: "sample", run: "buildInvoices", expect: [{ type: "docText", doc: PDF_NAME, equals: PDF1 }], explain: "Fields, dates, money formatting and the table." },
    { id: "t2", name: "Total, Status and PDF URL are recorded", kind: "local", dataset: "sample", run: "buildInvoices", expect: [{ type: "sheetValues", sheet: "Invoices", range: "E1:G6", values: STATUS }, { type: "log", equals: LOG }], explain: "Created, skipped and already exported rows." },
    { id: "t3", name: "Export Log lists each new PDF", kind: "local", dataset: "sample", run: "buildInvoices", expect: [{ type: "sheetValues", sheet: "Export Log", values: EXPORT_LOG }], explain: "Audit trail." },
    { id: "t4", name: "The line-item table is built correctly", kind: "local", dataset: "sample", run: "buildInvoices", expect: [{ type: "docTable", doc: "Invoice INV-1002 - Birch Ltd", values: TABLE2 }, { type: "fileCount", folder: FOLDER, mime: "doc", count: 3 }], explain: "insertTable() at the marker." },
    { id: "t5", name: "An invalid tax rate stops the run before any file is made", kind: "local", dataset: "invalid", run: "buildInvoices", expect: [{ type: "throws", message: "Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13)." }, { type: "fileCount", folder: FOLDER, count: 0 }], explain: "Settings validation." },
    { id: "t6", name: "A template without {{ITEMS}} gives a clear message", kind: "local", dataset: "noMarker", run: "buildInvoices", expect: [{ type: "throws", message: "Invoice Template: the {{ITEMS}} line is missing." }], explain: "Template contract." },
    { id: "t7", name: "Running twice exports nothing new", kind: "local", dataset: "sample", runs: ["buildInvoices", "buildInvoices"], expect: [{ type: "fileCount", folder: FOLDER, mime: "pdf", count: 3 }, { type: "rowCount", sheet: "Export Log", rows: 4 }, { type: "log", equals: "PDFs created 0, skipped 1, already done 4" }], explain: "Idempotency." },
    { id: "t8", name: "The template is never modified", kind: "local", dataset: "sample", run: "buildInvoices", expect: [{ type: "docUnchanged", doc: "Invoice Template" }], explain: "Copy then fill." },
    { id: "t9", name: "Larger data: blank row, lower-case number, bad quantity, missing due days", kind: "local", dataset: "larger", run: "buildInvoices", expect: [{ type: "log", equals: "PDFs created 4, skipped 3, already done 1" }, { type: "cell", sheet: "Invoices", a1: "E8", value: 429.4 }, { type: "cell", sheet: "Invoices", a1: "F9", value: "Skipped: line 1 is invalid" }, { type: "cell", sheet: "Invoices", a1: "F10", value: "Skipped: invalid due days" }, { type: "unchanged", sheet: "Line Items" }], explain: "Normalizing and validation." },
    { id: "t10", name: "A missing Line Items sheet stops the run", kind: "local", dataset: "noItems", run: "buildInvoices", expect: [{ type: "throws", message: "Line Items sheet not found." }], explain: "Missing input." },
    { id: "t11", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests." },
    { id: "t12", name: "Setup creates everything in a new spreadsheet and skips when it exists", kind: "local", dataset: "empty", runs: ["setupInvoiceBuilder", "setupInvoiceBuilder"], expect: [{ type: "return", value: "skipped" }, { type: "docText", doc: "Invoice Template", includes: ["{{ITEMS}}", "Total due: {{Total}}"] }, { type: "js", expr: "!!state.props.script.TEMPLATE_ID && !!state.props.script.INVOICE_FOLDER_ID", label: "Script Properties saved" }, { type: "rowCount", sheet: "Line Items", rows: 7 }], explain: "Setup is idempotent." },
    { id: "t13", name: "Real Docs: PDF layout", kind: "manual", manual: "Install the script, run setupInvoiceBuilder and buildInvoices, and open Invoice INV-1001 - Acme Co.pdf from the Invoices folder. Confirm the table sits between Due date and Subtotal, the amounts are right-aligned enough to read, and the PDF matches the Google Doc.", explain: "PDF rendering can only be checked in real Google Drive." },
  ],
  extension: {
    title: "Per-line tax and payment tracking",
    brief: "Give each line its own tax rate (with the settings rate as the default) and add a Paid Date column; invoices with a Paid Date are listed separately in Client Totals.",
    requirements: ["Line Items gets an optional Tax Rate column; blank uses the settings rate.", "The table shows tax per line and the totals add up to the cent.", "A Paid Date column on Invoices is never overwritten by the builder.", "Client Totals shows Paid and Unpaid totals per client."],
    acceptance: ["The sample data gives the same totals when no line has its own rate.", "A line with rate 0 has no tax.", "All existing tests still pass."],
    hints: ["Return the tax per line from calculateInvoice().", "Round tax per line or per invoice, but decide and test which.", "Read Paid Date with the other columns but never write it."],
  },
  reflection: ["Which invoice detail do you most often get wrong by hand?", "Where should the master copy of an invoice live: the PDF, the Doc or the sheet?", "Who should be able to change the tax rate?", "What would you do if a client disputes a total?", "How long must you keep exported invoices?"],
  reliability: {
    runTwice: "Invoices with Status \"PDF created\" are skipped and the Export Log only grows by new PDFs (test t7).",
    missingData: "Missing sheets, columns or Script Properties, an invalid tax rate or a template without {{ITEMS}} stop the run before anything is created. Invoices with no or invalid line items, a bad issue date or due days are skipped with a reason.",
    serviceFails: "If a run fails after some PDFs were created, their rows are not marked yet and would be exported again. Check the Invoices folder before rerunning, or write each status immediately (Project 20 shows how).",
    permissions: "Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.",
    resources: "Creates one Google Doc and one PDF per new invoice in the Invoices folder, writes Total, Status and PDF URL, and appends to Export Log. Never modifies the template, Line Items or Invoice Settings.",
    recovery: "Fix the data named in Status and run again. To re-export an invoice, clear its Status (the old PDF stays in Drive; remove it yourself if needed).",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupInvoiceBuilder() once: it creates the Invoices, Line Items and Invoice Settings sheets with sample data, an Invoice Template document with a {{ITEMS}} line and an Invoices folder, and saves their IDs in Script Properties.",
    run: "buildInvoices",
    verify: "Three Google Docs and three PDFs appear in the Invoices folder; Invoices shows totals 1,559.40, 644.07 and 1,001.75 with PDF links; Export Log has three rows.",
    troubleshoot: [
      { problem: "Exception: Invoice Settings: Tax Rate must be a number…", fix: "Type 0.13 (or format the cell as a percentage and type 13%)." },
      { problem: "Exception: Invoice Template: the {{ITEMS}} line is missing.", fix: "Add a paragraph containing only {{ITEMS}} where the table should go." },
      { problem: "A total is one cent different from your calculator", fix: "Check whether your calculator rounded each line; the builder rounds each line, the subtotal and the tax." },
    ],
    reset: "Clear Total, Status and PDF URL to export again. Delete the Export Log sheet to start a new log. The script never deletes documents or PDFs.",
  }),
  recording: {
    hook: "In this lesson we'll build an invoice generator in Google Apps Script that calculates totals to the cent, builds a line-item table in Google Docs, exports a PDF and logs every export.",
    objectives: ["Group line items with a Map", "Calculate money and dates correctly", "Insert a table at a marker paragraph", "Export and log PDFs"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Retyped invoices, wrong cents, duplicates.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the data", show: "Invoices and Line Items.", click: "Data tab", type: "", highlight: "", explain: "Two sheets joined by Invoice #.", expected: "5 invoices, 7 lines.", action: { tab: "data", sheet: "Line Items" } },
      { title: "Show the template", show: "Invoice Template.", click: "Run tab → Drive and Docs", type: "", highlight: "", explain: "{{ITEMS}} marks where the table goes.", expected: "The template.", action: { tab: "run", sheet: "@drive" } },
      { title: "Group the items", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "One Map, one lookup per invoice.", expected: "groupItems highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Calculate", show: "Card 3 and the trace.", click: "Card 3, Step Through Example", type: "", highlight: "h3", explain: "Ask: what is INV-1001's total? (1,559.40)", expected: "Calculations per invoice.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Table at the marker", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "findText, insertTable, removeFromParent.", expected: "Table code highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open the PDF preview.", expected: "Three PDFs in Invoices.", action: { tab: "run", run: "buildInvoices", sheet: "@drive" } },
      { title: "The record", show: "Invoices and Export Log.", click: "Export Log tab", type: "", highlight: "h6", explain: "Totals, links and a log.", expected: "Three log rows.", action: { tab: "run", sheet: "Export Log" } },
      { title: "Change a setting", show: "Experiment 3.", click: "Experiments → Change the currency", type: "", highlight: "", explain: "€ everywhere, no code change.", expected: "Total due: €1,559.40.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More invoice rules", type: "", highlight: "", explain: "Ask for per-line tax, verify with the tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an invoice builder that calculates to the cent, builds a table in a Google Doc, exports a PDF and keeps a log. Point it at your own template and settings and it works the same way.",
    optional: "Show investigation 2: the zero-based month bug that makes every invoice due a month late.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupInvoiceBuilder and complete the authorization (Sheets, Docs and Drive).", "Open the Invoice Template and point out the {{ITEMS}} line.", "Run buildInvoices.", "Open the Invoices folder and open Invoice INV-1001 - Acme Co.pdf.", "Return to the sheet: show Total, Status, PDF URL and the Export Log.", "Run buildInvoices again and show that nothing new is exported."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build PDF Invoices from Google Sheets with Line Items and Tax",
    alt: "Automated Invoice PDFs with Google Docs Templates and Apps Script",
    thumbnail: "A Line Items sheet beside a PDF invoice with a table and total, text \"Invoices to the cent\".",
    chapters: ["Invoices by hand", "Invoices, items and settings", "Validate the tax rate", "Group line items", "Calculate to the cent", "Due dates", "Table at a marker", "Export the PDF", "Log and rerun", "Debug the due date"],
  },
  officialReferences: [
    { label: "Body.insertTable()", url: "https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][])" },
    { label: "Body.findText()", url: "https://developers.google.com/apps-script/reference/document/body#findText(String)" },
    { label: "Document.getAs()", url: "https://developers.google.com/apps-script/reference/document/document#getAs(String)" },
    { label: "Folder.createFile(blob)", url: "https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource)" },
  ],
  glossary: [
    ["Line item", "One row of an invoice: description, quantity and unit price."],
    ["Subtotal", "The sum of the line amounts before tax."],
    ["Marker paragraph", "A paragraph such as {{ITEMS}} that shows where generated content goes."],
    ["Blob", "Binary data in Apps Script, such as the PDF returned by getAs()."],
    ["MIME type", "A label for a file format, such as application/pdf."],
    ["Export log", "A sheet that records every file the script produced."],
    ["Floating point", "How computers store decimals; some values, like 0.1, are not exact."],
    ["Calendar days", "Days counted on the calendar, regardless of hours or daylight saving."],
  ],
};
