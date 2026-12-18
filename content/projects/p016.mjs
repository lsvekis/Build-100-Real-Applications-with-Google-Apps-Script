// Project 16 — Automated Business Proposal Builder. Authored lesson content.
// Source code lives in collections/02-document-automation/project-016-business-proposal-builder/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-016-business-proposal-builder/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p016 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (out.length) {\n", "  }\n");
const STAGE4 = swap(SRC, WRITE_BACK, "");
const MAIN = between(SRC, "function buildProposals() {", "\n}\n");
const READ = between(SRC, "  const rows = readTable_(", "    code: String(r[0]).trim(), id: String(r[1]).trim()\n  }));\n");
const STAGE2 = swap(SRC, MAIN, `function buildProposals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
${READ}  console.log((rows.length - 1) + " proposals · services: " + Array.from(services.keys()).join(", ") + " · templates: " + Array.from(templates.keys()).join(", "));
}
`);
const STAGE3 = swap(SRC, MAIN, `function buildProposals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
${READ}  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.every(v => v === "") || String(row[cols.Status]).indexOf(PROP_CONFIG.doneStatus) === 0) continue;
    const problem = checkProposal(row, cols, services, templates);
    if (problem) {
      console.log(row[cols["Proposal ID"]] + ": Skipped: " + problem);
      continue;
    }
    const chosen = serviceCodes(row[cols.Services]).map(code => services.get(code));
    const pricing = priceProposal(chosen, Number(row[cols.Discount]) || 0);
    console.log(row[cols["Proposal ID"]] + ": " + chosen.map(s => s.name).join(" + ") + " = " + formatMoney(pricing.total));
  }
}
`);

const base = extra => "! Proposal for {{Client}}\nPrepared for {{Contact}} · Proposal {{Proposal ID}} · {{Date}}\n# Our understanding\n{{Client}} wants to reach more customers online and measure the results.\n# Services\n{{SERVICES}}\n" + extra + "# Investment\n{{PRICING}}\nTotal investment: {{Total}}. This proposal is valid until {{Valid Until}}.";
const STD = base(""), ENT = base("# Service levels\nA dedicated account manager and a 4-hour response time on business days.\n");
const HEAD = ["Proposal ID", "Client", "Contact", "Template", "Services", "Discount", "Status", "Proposal URL"];
const PROPOSALS = [HEAD,
  ["P-101", "Northwind Traders", "Ana Silva", "Standard", "WEB; SEO", 0.1, "", ""],
  ["P-102", "Blue Harbor Clinic", "Ben Okafor", "Enterprise", "web, seo, ads", "", "", ""],
  ["P-103", "Lakeside Bakery", "Cara Nguyen", "Standard", "SEO; SOCIAL", 0, "", ""],
  ["P-100", "Summit Legal", "Dev Patel", "Standard", "SEO", 0, "Draft $1,250.00", "virtual://docs/earlier-summit"]];
const SERVICES = [["Code", "Service", "Description", "Price"],
  ["WEB", "Website redesign", "A responsive five-page website with your branding, contact form and analytics.", 4800],
  ["SEO", "Search optimization", "Keyword research and on-page improvements for up to 20 pages.", 1250],
  ["ADS", "Ad campaign setup", "One search campaign with three ad groups, conversion tracking and a launch report.", 900]];
const TEMPLATES = [["Template", "Document ID"], ["Standard", "virtual-template-standard"], ["Enterprise", "virtual-template-enterprise"]];
const LARGER = PROPOSALS.concat([
  ["", "", "", "", "", "", "", ""],
  ["P-104", "Harbor Freight Co", "Eve Martin", "Premium", "WEB", 0, "", ""],
  ["P-105", "Maple Dental", "Fay Ortiz", "Standard", "SEO", 0.5, "", ""],
  ["P-106", "Granite Gym", "Gus Lee", "Standard", "", 0, "", ""],
  ["P-107", "Ridgeway School", "Hana Ito", "Standard", "SEO; seo; ADS", 0.05, "", ""],
  ["P-108", "", "Ivan Ross", "Standard", "WEB", 0, "", ""]]);
const PROPS = { PROPOSALS_FOLDER_ID: "virtual-folder-proposals" };
const DRIVE = { folders: [{ id: "virtual-folder-proposals", name: "Proposals" }], files: [{ id: "virtual-template-standard", name: "Proposal Template - Standard", doc: STD }, { id: "virtual-template-enterprise", name: "Proposal Template - Enterprise", doc: ENT }] };
const ds = (label, s) => ({ label, sheets: s, props: PROPS, drive: DRIVE });
const NW = "Proposal P-101 - Northwind Traders", BH = "Proposal P-102 - Blue Harbor Clinic";
const NW_TEXT = "Proposal for Northwind Traders\nPrepared for Ana Silva · Proposal P-101 · March 16, 2026\nOur understanding\nNorthwind Traders wants to reach more customers online and measure the results.\nServices\nWebsite redesign\nA responsive five-page website with your branding, contact form and analytics.\nSearch optimization\nKeyword research and on-page improvements for up to 20 pages.\nInvestment\nService\tPrice\nWebsite redesign\t$4,800.00\nSearch optimization\t$1,250.00\nSubtotal\t$6,050.00\nDiscount (10%)\t-$605.00\nTotal\t$5,445.00\nTotal investment: $5,445.00. This proposal is valid until April 15, 2026.";
const BH_TEXT = "Proposal for Blue Harbor Clinic\nPrepared for Ben Okafor · Proposal P-102 · March 16, 2026\nOur understanding\nBlue Harbor Clinic wants to reach more customers online and measure the results.\nServices\nWebsite redesign\nA responsive five-page website with your branding, contact form and analytics.\nSearch optimization\nKeyword research and on-page improvements for up to 20 pages.\nAd campaign setup\nOne search campaign with three ad groups, conversion tracking and a launch report.\nService levels\nA dedicated account manager and a 4-hour response time on business days.\nInvestment\nService\tPrice\nWebsite redesign\t$4,800.00\nSearch optimization\t$1,250.00\nAd campaign setup\t$900.00\nSubtotal\t$6,950.00\nTotal\t$6,950.00\nTotal investment: $6,950.00. This proposal is valid until April 15, 2026.";
const NW_TABLE = [["Service", "Price"], ["Website redesign", "$4,800.00"], ["Search optimization", "$1,250.00"], ["Subtotal", "$6,050.00"], ["Discount (10%)", "-$605.00"], ["Total", "$5,445.00"]];
const STATUS = [["Status", "Proposal URL"], ["Draft $5,445.00", "virtual://docs/virtual-doc-0001"], ["Draft $6,950.00", "virtual://docs/virtual-doc-0002"], ["Skipped: unknown service SOCIAL", ""], ["Draft $1,250.00", "virtual://docs/earlier-summit"]];
const LOG = "Created 2, skipped 1, already created 1";
const HEADINGS = `(() => { const d = state.drive.items.filter(i => i.name === ${JSON.stringify(NW)}).pop(); if (!d) return false; const h2 = d.doc.body.filter(e => e.t === "p" && e.heading === "HEADING2").map(e => e.text); return h2.join("|") === "Website redesign|Search optimization"; })()`;
const PIPELINE_FN = `/** Number of drafts and their total value per template, in a Pipeline sheet. */
function writePipeline() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = readTable_(ss, PROP_CONFIG.proposalsSheet);
  const cols = findColumns(rows[0], PROP_CONFIG.proposalColumns, PROP_CONFIG.proposalsSheet);
  const services = readLookup_(ss, PROP_CONFIG.servicesSheet, PROP_CONFIG.serviceColumns, r => ({
    code: String(r[0]).trim().toUpperCase(), name: String(r[1]).trim(), description: String(r[2]).trim(), price: r[3]
  }));
  const byTemplate = new Map();
  rows.slice(1).filter(r => String(r[cols.Status]).indexOf(PROP_CONFIG.doneStatus) === 0).forEach(r => {
    const chosen = serviceCodes(r[cols.Services]).map(code => services.get(code)).filter(Boolean);
    const total = priceProposal(chosen, Number(r[cols.Discount]) || 0).total;
    const t = String(r[cols.Template]).trim();
    const entry = byTemplate.get(t) || [0, 0];
    byTemplate.set(t, [entry[0] + 1, round2_(entry[1] + total)]);
  });
  const out = [["Template", "Drafts", "Total value"]].concat(Array.from(byTemplate, ([t, e]) => [t].concat(e)).sort((a, b) => a[0] < b[0] ? -1 : 1));
  let sheet = ss.getSheetByName("Pipeline");
  if (!sheet) sheet = ss.insertSheet("Pipeline");
  sheet.clearContents();
  sheet.getRange(1, 1, out.length, 3).setValues(out);
}`;

export default {
  number: 16,
  difficulty: "Intermediate",
  learningMinutes: 70,
  quickVideoMinutes: 9,
  completeVideoMinutes: 20,
  description: "Build draft proposals from a sheet: each row picks a template and a list of service codes, the script looks up descriptions and prices, inserts a section per service and a pricing table with subtotal, discount and total, and records the draft link and value for review.",
  problem: "Sales staff assemble proposals by copying an old one, pasting service descriptions from different files and recalculating prices by hand. Proposals end up with outdated descriptions, wrong totals or a discount that was never approved.",
  audience: "Agencies, consultants, freelancers and small sales teams.",
  value: "Every proposal uses the current service catalogue and price list, totals are always right, discounts stay within an approved limit and nothing is sent until someone has reviewed the draft.",
  preview: "With the sample data, two drafts are created in Proposals. Northwind Traders (Standard template) gets two service sections and a table with a 10% discount: $6,050.00 − $605.00 = $5,445.00. Blue Harbor Clinic (Enterprise template, codes typed as \"web, seo, ads\") gets three services, an extra Service levels section and no discount row. Lakeside Bakery is skipped because SOCIAL is not in Services.",
  prerequisites: ["Project 12 (tables and money in Docs) and Project 14 (inserting elements at a placeholder)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Choose a template per row by looking up its document ID in a sheet.",
    "Turn a list of codes into catalogue entries, normalizing case, separators and duplicates.",
    "Validate a row fully before creating any file, with one clear reason.",
    "Price a proposal with a capped discount and consistent rounding.",
    "Insert headed sections and a table where placeholder paragraphs are, then remove the placeholders.",
    "Format money with a currency sign, thousands separators and cents.",
  ],
  concepts: {
    js: [
      { name: "Lookup helper", text: "readLookup_() turns any sheet into a Map with a function that shapes each row." },
      { name: "De-duplicating", text: "codes.filter((c, i) => codes.indexOf(c) === i) keeps the first of each code." },
      { name: "reduce()", text: "Adds up the line amounts into a subtotal." },
      { name: "Regular expression lookahead", text: "\\B(?=(\\d{3})+(?!\\d)) finds where thousands separators go." },
      { name: "Early return", text: "checkProposal() returns the first problem it finds." },
    ],
    services: [
      { name: "DriveApp", text: "getFileById() opens whichever template the row chose; makeCopy() puts the draft in Proposals." },
      { name: "DocumentApp", text: "insertParagraph(), setHeading(), insertTable() and getChild()." },
      { name: "Utilities", text: "formatDate() for today and the valid-until date." },
    ],
    classes: [
      { name: "Body", text: "insertParagraph() and insertTable() place elements at a child index." },
      { name: "Table", text: "Built from a 2D array of strings." },
    ],
    methods: [
      { name: "Body.insertParagraph(childIndex, text)", returns: "Paragraph", params: "Integer, String", text: "Inserts a paragraph at a position.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#insertParagraph(Integer,String)" },
      { name: "Body.insertTable(childIndex, cells)", returns: "Table", params: "Integer, String[][]", text: "Inserts a table at a position.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][])" },
      { name: "Paragraph.setHeading(heading)", returns: "Paragraph", params: "DocumentApp.ParagraphHeading", text: "Makes each service name a HEADING2.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/paragraph#setHeading(ParagraphHeading)" },
      { name: "Body.getChild(childIndex)", returns: "Element", params: "Integer", text: "Finds the placeholder paragraph after the insertions.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/body#getChild(Integer)" },
      { name: "DriveApp.getFileById(id)", returns: "File", params: "String", text: "Opens the template chosen for this proposal.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFileById(String)" },
      { name: "Number.prototype.toFixed(digits)", returns: "String", params: "Number", text: "Always shows two decimals.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed" },
    ],
    mistakes: [
      "Typing a discount as 10 (meaning 10%) instead of 0.1.",
      "Removing the placeholder by its old index after inserting elements before it.",
      "Inserting the heading and the description at index + n, which interleaves services.",
      "Formatting negative money as $-605.00.",
      "Showing 7.000000000000001% because 0.07 × 100 is not exactly 7.",
    ],
    limitations: [
      "Each template must contain {{SERVICES}} and {{PRICING}} on their own lines.",
      "Prices are single amounts; quantities and recurring fees are left to the extension.",
      "Drafts are Google Docs for review; exporting or sending them is a separate, deliberate step.",
      "The simulated clock fixes today at March 16, 2026; in real Apps Script the date is the day you run it.",
    ],
  },
  requirements: [
    "Read Proposals (Proposal ID, Client, Contact, Template, Services, Discount, Status, Proposal URL), Services (Code, Service, Description, Price) and Templates (Template, Document ID).",
    "Skip blank rows and drafts already created; skip rows with a missing ID or client, an unknown template, no services, an unknown service code or a discount outside 0–30%, with the reason in Status.",
    "Accept service codes in any case, separated by semicolons or commas; ignore duplicates.",
    "Copy the chosen template into Proposals as \"Proposal <ID> - <Client>\", fill Client, Contact, Proposal ID, Date, Valid Until (today + 30 days) and Total.",
    "Replace {{SERVICES}} with a HEADING2 and a description per service, and {{PRICING}} with a table: one row per service, Subtotal, Discount (only when there is one) and Total.",
    "Write Status (\"Draft $total\") and Proposal URL; never change templates or send anything.",
  ],
  entry: "buildProposals",
  functions: [
    { name: "buildProposals", label: "Build draft proposals", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupProposals", label: "Create templates, folder and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Lookups, validation, pricing, service sections and pricing table" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for codes, pricing and money formatting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates two templates, the Proposals folder and the sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Proposals",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (4 proposals, 3 services, 2 templates)", { Proposals: PROPOSALS, Services: SERVICES, Templates: TEMPLATES }),
    larger: ds("Larger (10 rows: unknown template, 50% discount, no services, duplicates, missing client)", { Proposals: LARGER, Services: SERVICES, Templates: TEMPLATES }),
    invalid: ds("Invalid Services sheet (Price column missing)", { Proposals: PROPOSALS, Services: SERVICES.map(r => r.slice(0, 3)), Templates: TEMPLATES }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Northwind Traders proposal (Standard, 10% discount, simulated Google Doc)", dataset: "sample", run: "buildProposals", doc: NW, expect: [{ type: "docText", doc: NW, equals: NW_TEXT }] },
    { label: "Blue Harbor Clinic proposal (Enterprise, no discount)", dataset: "sample", run: "buildProposals", doc: BH, expect: [{ type: "docText", doc: BH, equals: BH_TEXT }] },
    { label: "Proposals after the run", dataset: "sample", run: "buildProposals", table: STATUS, expect: [{ type: "sheetValues", sheet: "Proposals", range: "G1:H5", values: STATUS }] },
    { label: "Execution log", dataset: "sample", run: "buildProposals", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Proposals (one row per proposal)", "Services (catalogue and prices)", "Templates (template name → document ID)"],
    values: [{ key: "PROP_CONFIG.maxDiscount", value: "0.3", note: "highest discount allowed (30%)" }, { key: "PROP_CONFIG.validDays", value: "30", note: "days the proposal is valid" }, { key: "PROP_CONFIG.currency", value: "$", note: "currency sign" }],
    scriptProperties: [{ key: "PROPOSALS_FOLDER_ID", value: "ID of the Proposals folder", note: "set by setupProposals()" }],
    templateIds: [{ key: "Templates sheet, Document ID column", note: "one row per template" }],
    folderIds: [{ key: "PROPOSALS_FOLDER_ID", note: "Script Property" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Catalogues", kind: "data", highlight: "h1", input: "Services, Templates", output: "Two Maps", methods: ["getValues()", "Map"], text: "Codes and template names become keys.", errors: "Missing column in Services: Price" },
      { id: "check", label: "Validate the row", kind: "validate", highlight: "h2", input: "One proposal row", output: "\"\" or a reason", methods: ["Map.prototype.has()"], text: "Everything is checked before any file is made.", errors: "unknown service SOCIAL" },
      { id: "price", label: "Price", kind: "process", highlight: "h3", input: "Services, discount", output: "Lines, subtotal, discount, total", methods: ["reduce()", "round2_()"], text: "Round each step to cents.", errors: "" },
      { id: "sections", label: "Service sections", kind: "process", highlight: "h5", input: "Chosen services", output: "Heading + description each", methods: ["insertParagraph()", "setHeading()"], text: "Two elements per service.", errors: "Interleaved sections" },
      { id: "table", label: "Pricing table", kind: "output", highlight: "h6", input: "Pricing", output: "A table at {{PRICING}}", methods: ["insertTable()", "removeFromParent()"], text: "Insert, then remove the placeholder.", errors: "{{PRICING}} left in the draft" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One lookup helper for every catalogue", file: "Code.gs", start: "function readLookup_(ss, name, columns, toEntry) {", end: "  return map;",
      explain: "readLookup_() reads a sheet, checks the named columns exist and calls toEntry() with the row's values in the order of those columns. toEntry() returns an object with a code; the Map is keyed by that code. Services use the upper-cased Code; Templates use the template name.",
      why: "Two catalogues, one tested function. Adding a third (for example Terms) is one more call.",
      input: "Services rows", output: "Map { \"WEB\" → { name, description, price: 4800 }, … }",
      methods: ["Map.prototype.set()", "Array.prototype.map()"], concepts: ["higher-order functions", "lookup tables"],
      risks: "Codes typed in lower case in the catalogue would not match without toUpperCase().",
      modify: "Skip catalogue rows whose Price is not a number." },
    { id: "h2", title: "Validate before creating anything", file: "Code.gs", start: "function checkProposal(row, cols, services, templates) {", end: "  return \"\";",
      explain: "The checks run in order: ID and client, template, at least one service, every service known, discount a number between 0 and the maximum (an empty cell means no discount). The first problem is returned as text and becomes the Status; \"\" means the row can be built.",
      why: "A half-built proposal in Drive is worse than a clear Skipped status in the sheet.",
      input: "P-103 with services SEO; SOCIAL", output: "\"unknown service SOCIAL\"",
      methods: ["Map.prototype.has()", "Array.prototype.filter()", "typeof"], concepts: ["validation", "guard clauses"],
      risks: "A discount typed as 10 (meaning 10%) is rejected on purpose, not silently treated as 1000%.",
      modify: "Require a Contact as well." },
    { id: "h3", title: "Pricing with rounding", file: "Code.gs", start: "function priceProposal(services, discountRate) {", end: "  return { lines, subtotal, rate: discountRate, discount, total: round2_(subtotal - discount) };",
      explain: "Each service becomes a line rounded to cents. reduce() adds them into the subtotal. The discount is the subtotal times the rate, rounded, and the total is the subtotal minus the rounded discount, so the numbers in the table always add up exactly.",
      why: "Rounding at each step means what is printed is what is added.",
      input: "WEB 4800, SEO 1250, rate 0.1", output: "subtotal 6050, discount 605, total 5445",
      methods: ["Array.prototype.reduce()", "Math.round()"], concepts: ["money arithmetic", "rounding"],
      risks: "Rounding only the total can make printed lines disagree with it by a cent.",
      modify: "Add a tax line after the discount." },
    { id: "h4", title: "Money and percentages for people", file: "Code.gs", start: "function formatMoney(n) {", end: "  return (n < 0 ? \"-\" : \"\") + PROP_CONFIG.currency + fixed;",
      explain: "toFixed(2) always shows cents. The regular expression inserts a comma at every position that is followed by groups of exactly three digits up to the decimal point. The sign is handled separately so −605 becomes -$605.00, not $-605.00.",
      why: "Clients read the total first; it must look exactly right.",
      input: "-605", output: "\"-$605.00\"",
      methods: ["Number.prototype.toFixed()", "String.prototype.replace()", "Math.abs()"], concepts: ["formatting", "regular expressions"],
      risks: "Without Math.abs() the minus sign ends up after the currency sign.",
      modify: "Support a currency that goes after the amount, such as 5 445,00 €." },
    { id: "h5", title: "A section per service", file: "Code.gs", start: "  const servicesAt = markerIndex_(body, \"{{SERVICES}}\");", end: "    body.getChild(servicesAt + 2 * services.length).removeFromParent();",
      explain: "markerIndex_() finds the paragraph that holds {{SERVICES}}. Each service adds two paragraphs, so service n goes to servicesAt + 2n (its HEADING2 name) and servicesAt + 2n + 1 (its description). After all insertions the placeholder has moved down by 2 × the number of services, which is where it is removed.",
      why: "Each service keeps its heading and description together, in the order the row lists them.",
      input: "WEB, SEO at index 5", output: "Elements 5–8: Website redesign, description, Search optimization, description",
      methods: ["Body.insertParagraph()", "Paragraph.setHeading()", "Body.getChild()"], concepts: ["element positions", "placeholders"],
      risks: "Using index + n for both elements interleaves headings and descriptions (investigation 2).",
      modify: "Add the price under each description." },
    { id: "h6", title: "The pricing table", file: "Code.gs", start: "function pricingRows(pricing) {", end: "  return rows;",
      explain: "The table is plain text in a 2D array: a header, one row per service, Subtotal, a Discount row only when there is a discount (its label shows the rounded percentage) and Total. In createProposal_() the table is inserted at the {{PRICING}} paragraph's index, which pushes that paragraph to index + 1, where it is removed.",
      why: "Building rows as data first makes the table easy to test without a document.",
      input: "pricing for Northwind", output: "6 rows from Service/Price to Total/$5,445.00",
      methods: ["Array.prototype.concat()", "Body.insertTable()"], concepts: ["data before layout", "conditional rows"],
      risks: "Removing the child at the old index deletes the new table and leaves {{PRICING}} (investigation 3).",
      modify: "Add a Payment terms row." },
  ],
  buildSteps: [
    { title: "Load proposals and catalogues", action: "Open the Data tab and click Load Sample Data. Look at both templates in the Drive and Docs tab.", control: "Load Sample Data", data: "4 proposals, 3 services, 2 templates and a Proposals folder.", expected: "Proposals, Services and Templates sheets.", explain: "What makes the Enterprise template different?", checkpoint: { label: "Data and templates are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Proposals", rows: 5 }, { type: "docText", doc: "Proposal Template - Enterprise", includes: ["{{SERVICES}}", "{{PRICING}}", "Service levels"] }] } },
    { title: "Read the catalogues", action: "Read Proposals and build the Services and Templates Maps. Click Check Step.", control: "Check Step", code: STAGE2, expected: "4 proposals · services: WEB, SEO, ADS · templates: Standard, Enterprise.", explain: "Catalogues become lookups.", checkpoint: { label: "Catalogues are read", cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "log", equals: "4 proposals · services: WEB, SEO, ADS · templates: Standard, Enterprise" }] }, { dataset: "invalid", run: "buildProposals", expect: [{ type: "throws", message: "Missing column in Services: Price" }] }] } },
    { title: "Validate and price", action: "Write checkProposal(), serviceCodes() and priceProposal(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "P-101 = $5,445.00, P-102 = $6,950.00, P-103 skipped.", explain: "Decide and calculate before creating files.", checkpoint: { label: "Rows are validated and priced", cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "log", includes: ["P-101: Website redesign + Search optimization = $5,445.00", "P-102: Website redesign + Search optimization + Ad campaign setup = $6,950.00", "P-103: Skipped: unknown service SOCIAL"] }, { type: "fileCount", folder: "Proposals", count: 0 }] }] } },
    { title: "Build the drafts", action: "Write createProposal_() and pricingRows(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "Two drafts with service sections and a pricing table.", explain: "Insert at the placeholder, then remove it.", checkpoint: { label: "Drafts are complete", cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "docText", doc: NW, equals: NW_TEXT }, { type: "docText", doc: BH, equals: BH_TEXT }, { type: "js", expr: HEADINGS, label: "Service names are HEADING2" }] }] } },
    { title: "Record drafts", action: "Write Status and Proposal URL. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Draft and value recorded; the second run creates nothing.", explain: "The sheet shows the value of every draft.", checkpoint: { label: "Status written and reruns are safe", cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "sheetValues", sheet: "Proposals", range: "G1:H5", values: STATUS }] }, { dataset: "sample", runs: ["buildProposals", "buildProposals"], expect: [{ type: "fileCount", folder: "Proposals", count: 2 }, { type: "log", equals: "Created 0, skipped 1, already created 3" }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets.Proposals || [], S = sheets.Services || [], T = sheets.Templates || [];
  const price = {}; S.slice(1).forEach(r => { price[String(r[0]).trim().toUpperCase()] = r; });
  const templates = T.slice(1).map(r => String(r[0]).trim());
  const steps = [{ label: "Catalogue", detail: Object.keys(price).join(", "), state: "templates: " + templates.join(", ") }];
  P.slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    if (String(r[6]).indexOf("Draft") === 0) { steps.push({ label: r[0] + " · " + r[1], detail: "already drafted", state: "" }); return; }
    const codes = String(r[4]).split(/[;,]/).map(s => s.trim().toUpperCase()).filter(Boolean).filter((c, i, a) => a.indexOf(c) === i);
    const unknown = codes.filter(c => !price[c]);
    if (!templates.includes(String(r[3]).trim())) { steps.push({ label: r[0] + " · " + r[1], detail: "✗ unknown template " + r[3], state: "" }); return; }
    if (unknown.length) { steps.push({ label: r[0] + " · " + r[1], detail: "✗ unknown service " + unknown.join(", "), state: "" }); return; }
    const sub = codes.reduce((s, c) => s + price[c][3], 0);
    const disc = Math.round(sub * (Number(r[5]) || 0) * 100) / 100;
    steps.push({ label: r[0] + " · " + r[1], detail: "✓ " + codes.join(" + ") + " = " + sub + (disc ? " − " + disc : ""), state: "total " + (sub - disc).toFixed(2) });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Offer Blue Harbor a discount", start: "sample", predict: { question: "Set P-102's discount to 0.15. What does its Status show?", choices: ["Draft $5,907.50", "Draft $6,950.00", "Skipped: discount must be between 0% and 30%"], answer: "Draft $5,907.50" }, change: "Set Proposals!F3 to 0.15.", ops: [{ op: "setCell", sheet: "Proposals", a1: "F3", value: 0.15 }], run: "buildProposals", expected: "$6,950.00 − $1,042.50 = $5,907.50, with a Discount (15%) row.", expect: [{ type: "cell", sheet: "Proposals", a1: "G3", value: "Draft $5,907.50" }, { type: "docText", doc: BH, includes: "Discount (15%)\t-$1,042.50" }], explain: "The discount row appears only when there is a discount." },
    { id: "e2", title: "Add a service to the catalogue", start: "sample", predict: { question: "Add SOCIAL to Services at $700. What happens to Lakeside Bakery?", choices: ["Its draft is created for $1,950.00", "It is still skipped", "Only SEO is included"], answer: "Its draft is created for $1,950.00" }, change: "Append SOCIAL | Social media plan | A three-month content calendar for two networks. | 700.", ops: [{ op: "appendRow", sheet: "Services", row: ["SOCIAL", "Social media plan", "A three-month content calendar for two networks.", 700] }], run: "buildProposals", expected: "P-103 · Draft $1,950.00.", expect: [{ type: "cell", sheet: "Proposals", a1: "G4", value: "Draft $1,950.00" }], explain: "The catalogue is data; the code needs no change." },
    { id: "e3", title: "Switch template", start: "sample", predict: { question: "Change P-101's template to Enterprise. What appears in its draft?", choices: ["A Service levels section", "Nothing changes", "An error"], answer: "A Service levels section" }, change: "Set Proposals!D2 to Enterprise.", ops: [{ op: "setCell", sheet: "Proposals", a1: "D2", value: "Enterprise" }], run: "buildProposals", expected: "Northwind's draft includes Service levels.", expect: [{ type: "docText", doc: NW, includes: "Service levels\nA dedicated account manager" }], explain: "The row chooses the template by name; the ID comes from Templates." },
    { id: "e4", title: "Shorter validity", start: "sample", predict: { question: "Set validDays to 14. Until when is the proposal valid?", choices: ["March 30, 2026", "April 15, 2026", "March 31, 2026"], answer: "March 30, 2026" }, change: "Set PROP_CONFIG.validDays to 14.", patches: [{ file: "Code.gs", find: "  validDays: 30,", replace: "  validDays: 14," }], run: "buildProposals", expected: "valid until March 30, 2026.", expect: [{ type: "docText", doc: NW, includes: "valid until March 30, 2026." }], explain: "March 16 + 14 days." },
    { id: "e5", title: "Another currency", start: "sample", predict: { question: "Set currency to \"CA$\". How is the Northwind total written?", choices: ["CA$5,445.00", "$5,445.00 CA", "5,445.00"], answer: "CA$5,445.00" }, change: "Set PROP_CONFIG.currency to CA$.", patches: [{ file: "Code.gs", find: "  currency: \"$\",", replace: "  currency: \"CA$\"," }], run: "buildProposals", expected: "Total investment: CA$5,445.00.", expect: [{ type: "docText", doc: NW, includes: "Total investment: CA$5,445.00." }], explain: "One setting changes every amount." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the proposal builder", objective: "Follow validation and pricing for the sample data.", instructions: "Use the trace, the drafts and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the ✓ rows in the trace.", "Read P-103's Services.", "Which Body method places the pricing table?"], verify: { answers: [{ q: "How many drafts does one run create with the sample data?", accept: ["2", "two"] }, { q: "Which service code makes P-103 skip?", accept: ["SOCIAL", "social"] }, { q: "Which Body method inserts the pricing table?", accept: ["insertTable", "insertTable()", "body.insertTable"] }] }, solution: { text: "2; SOCIAL; Body.insertTable()." }, explanation: "The trace uses the same rules as checkProposal()." },
    { id: "x2", kind: "modify", title: "Client first in the file name", objective: "Change the draft name.", instructions: "Name drafts \"<Client> - Proposal <ID>\".", starter: { dataset: "sample", code: "solution" }, expected: "Northwind Traders - Proposal P-101.", hints: ["The name is set in createProposal_().", "fields.Client and fields[\"Proposal ID\"].", "Swap the order."], verify: { cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "docExists", doc: "Northwind Traders - Proposal P-101", folder: "Proposals" }] }] }, solution: { patches: [{ file: "Code.gs", find: "template.makeCopy(\"Proposal \" + fields[\"Proposal ID\"] + \" - \" + fields.Client, folder)", replace: "template.makeCopy(fields.Client + \" - Proposal \" + fields[\"Proposal ID\"], folder)" }] }, explanation: "Client-first names group a client's proposals together in Drive." },
    { id: "x3", kind: "build", title: "A scope line", objective: "Add a computed field.", instructions: "Provide {{Scope}}: the chosen service names joined with \", \". Verify adds \"Scope: {{Scope}}\" under the details line.", starter: { dataset: "sample", code: "solution" }, expected: "Scope: Website redesign, Search optimization.", hints: ["fields is built in buildProposals().", "chosen holds the service objects.", "chosen.map(s => s.name).join(\", \")"], verify: { cases: [{ dataset: "sample", ops: [{ op: "editDoc", doc: "Proposal Template - Standard", find: "· {{Date}}", replace: "· {{Date}}\nScope: {{Scope}}" }], run: "buildProposals", expect: [{ type: "docText", doc: NW, includes: "Scope: Website redesign, Search optimization" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      Total: formatMoney(pricing.total)\n", replace: "      Total: formatMoney(pricing.total),\n      Scope: chosen.map(s => s.name).join(\", \")\n" }] }, explanation: "Computed fields are built from the same data as the sections." },
    { id: "x4", kind: "test", title: "Test the discount label", objective: "Protect the percentage label with a unit test.", instructions: "Add a test: the discount row label for a 7% discount is \"Discount (7%)\". Verify runs your tests on the real code and on a version without Math.round().", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without rounding fails.", hints: ["pricingRows(priceProposal([seo], 0.07)) gives the rows.", "The discount row is index 3.", "Compare rows[3][0]."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "Math.round(pricing.rate * 100)", replace: "pricing.rate * 100" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches 7.000000000000001%" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"discounts are rounded to cents\"", replace: "    test_(\"the discount label shows a whole percentage\", () => {\n      assertEqual_(pricingRows(priceProposal([seo], 0.07))[3][0], \"Discount (7%)\");\n    }),\n    test_(\"discounts are rounded to cents\"" }] }, explanation: "0.07 × 100 is 7.000000000000001 in floating point; the existing test uses 0.1, which happens to give exactly 10." },
    { id: "x5", kind: "extend", title: "Pipeline by template", objective: "Summarize drafts.", instructions: "Add writePipeline(): a Pipeline sheet with Template, Drafts and Total value for every row whose Status starts with Draft, sorted by template.", starter: { dataset: "sample", code: "solution" }, expected: "After buildProposals: Enterprise 1 6950; Standard 2 6695 (P-101 and the earlier P-100).", hints: ["Filter rows whose Status starts with Draft.", "Reprice each with serviceCodes() and priceProposal().", "Group in a Map by template."], verify: { cases: [{ dataset: "sample", runs: ["buildProposals", "writePipeline"], expect: [{ type: "sheetValues", sheet: "Pipeline", values: [["Template", "Drafts", "Total value"], ["Enterprise", 1, 6950], ["Standard", 2, 6695]] }] }] }, solution: { patches: [{ file: "Code.gs", append: PIPELINE_FN }] }, explanation: "Repricing from the catalogue keeps the summary consistent with the drafts." },
  ],
  investigations: [
    { id: "d1", title: "Northwind's discount is refused", scenario: "The sales lead approved 10% off for Northwind and typed it in. The proposal was not created.", start: "sample", ops: [{ op: "setCell", sheet: "Proposals", a1: "F2", value: 10 }], expected: "A draft for $5,445.00.", actual: "Ran without an error, but Status says \"Skipped: discount must be between 0% and 30%\".", symptoms: ["Only Northwind is affected", "The discount looks like 10", "Other proposals are created"], objective: "Find which validation rule refuses a discount that is within the allowed limit.", hints: ["Look at Proposals!F2.", "Is 10 a rate or a percentage?", "Rates are fractions: 10% is 0.1."], cause: { question: "What is the cause?", options: ["The discount was typed as 10 instead of 0.1, so it reads as 1000%", "The maximum discount is too low", "Northwind's template is wrong", "Discounts are not supported on Standard"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Proposals", a1: "F2", value: 0.1 }] }, verify: { cases: [{ useCurrentState: true, run: "buildProposals", expect: [{ type: "cell", sheet: "Proposals", a1: "G2", value: "Draft $5,445.00" }] }] }, explanation: "The validation protected the client from a 1000% discount; the data needed fixing, not the code.", prevention: "Format the Discount column as a percentage so 10% is stored as 0.1." },
    { id: "d2", title: "Service descriptions are mixed up", scenario: "In Blue Harbor's draft, headings and descriptions are out of order and a description sits under the wrong service.", start: "sample", patches: [{ file: "Code.gs", find: "      body.insertParagraph(servicesAt + 2 * n, s.name)", replace: "      body.insertParagraph(servicesAt + n, s.name)" }, { file: "Code.gs", find: "      body.insertParagraph(servicesAt + 2 * n + 1, s.description);", replace: "      body.insertParagraph(servicesAt + n + 1, s.description);" }], expected: "Each heading followed by its own description.", actual: "Ran without an error, but the Services section interleaves headings and descriptions incorrectly.", symptoms: ["Proposals with one service look fine", "With two or more services the order breaks", "The pricing table is correct"], objective: "Find why headings and descriptions are inserted in the wrong order in the Services section.", hints: ["Compare Northwind (2 services) and a one-service proposal.", "How many elements does each service add?", "Where should service n start?"], cause: { question: "What is the cause?", options: ["Each service adds two paragraphs, but the code moves forward by one position per service", "insertParagraph() appends at the end", "The catalogue is sorted", "setHeading() moves paragraphs"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "docText", doc: NW, includes: "Services\nWebsite redesign\nA responsive five-page website with your branding, contact form and analytics.\nSearch optimization\nKeyword research" }] }] }, explanation: "Positions must advance by the number of elements inserted per item: 2n and 2n + 1.", prevention: "Test with at least two services and compare the whole text (test t1)." },
    { id: "d3", title: "The pricing table is missing", scenario: "Drafts show the text {{PRICING}} under Investment and no table.", start: "sample", patches: [{ file: "Code.gs", find: "    body.getChild(pricingAt + 1).removeFromParent();", replace: "    body.getChild(pricingAt).removeFromParent();" }], expected: "A pricing table under Investment.", actual: "Ran without an error, but every draft shows {{PRICING}} and no table.", symptoms: ["Totals in the text are right", "Services are right", "Only the table is gone"], objective: "Find why the pricing table is not inserted where the marker is.", hints: ["Open a draft's Investment section.", "Where is the placeholder after insertTable()?", "insertTable() pushes the placeholder down by one."], cause: { question: "What is the cause?", options: ["The code removes the element at the old index, which is now the new table, instead of the placeholder at index + 1", "insertTable() failed", "The template has no {{PRICING}}", "The table has no rows"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildProposals", expect: [{ type: "docTable", doc: NW, index: 0, values: NW_TABLE }, { type: "docText", doc: NW, notIncludes: "{{PRICING}}" }] }] }, explanation: "Inserting before an element shifts it down; remove it at its new position.", prevention: "Check drafts for leftover {{ in a test (t3)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are template IDs stored in a Templates sheet rather than in the code?", options: ["Staff can add or swap templates without editing the script", "Code cannot hold IDs", "Drive requires it", "IDs change every day"], answer: 0, explain: "The row names a template; the sheet maps names to IDs.", misconception: "Configuration that changes often belongs in data.", codeRef: "h1", concept: "Configuration as data" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the whole row validated before any file is created?", options: ["So a bad row never leaves a half-built draft in Drive", "Validation is faster after", "Drive needs the status first", "To use fewer variables"], answer: 0, explain: "checkProposal() runs before makeCopy().", misconception: "Fail before side effects.", codeRef: "h2", concept: "Validate first" },
    { id: "q3", category: "method", type: "mc", q: "What happens to the {{PRICING}} paragraph when body.insertTable(pricingAt, rows) runs?", options: ["It moves to pricingAt + 1", "It is replaced", "It is deleted", "It stays at pricingAt"], answer: 0, explain: "Inserting before an element shifts it down.", misconception: "insert does not replace.", codeRef: "h6", concept: "Element positions" },
    { id: "q4", category: "method", type: "mc", q: "What does (1234567.5).toFixed(2) return?", options: ["\"1234567.50\"", "1234567.5", "\"1,234,567.50\"", "\"1234567.5\""], answer: 0, explain: "toFixed() returns a string with exactly two decimals; separators are added afterwards.", misconception: "toFixed() does not add thousands separators.", codeRef: "h4", concept: "Number formatting" },
    { id: "q5", category: "prediction", type: "predict", q: "What does serviceCodes(\"SEO; seo; ADS\") return?", answer: "[\"SEO\", \"ADS\"]", accept: ["[\"SEO\", \"ADS\"]", "SEO, ADS", "[\"SEO\",\"ADS\"]", "SEO ADS"], explain: "Upper-cased, then duplicates removed.", misconception: "Case differences do not create new services.", codeRef: "h2", concept: "Normalizing lists" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows does the pricing table have for a proposal with one service and no discount?", answer: "4", accept: ["4", "four"], explain: "Header, service, Subtotal, Total.", misconception: "No discount, no discount row.", codeRef: "h6", concept: "Conditional rows" },
    { id: "q7", category: "debugging", type: "error", q: "A draft still contains {{SERVICES}}. What do you check first?", options: ["That the placeholder is removed at its position after the insertions (servicesAt + 2 × services)", "The discount", "The Templates sheet", "The currency"], answer: 0, explain: "Insertions shift the placeholder down.", misconception: "The original index is no longer the placeholder.", codeRef: "h5", concept: "Shifting positions" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are drafts left as Google Docs with Status Draft instead of being emailed?", options: ["A person must review prices and wording before anything reaches a client", "Apps Script cannot send email", "PDFs cannot be attached", "Drafts are smaller"], answer: 0, explain: "Automation prepares; a person approves.", misconception: "Generating and sending are separate decisions.", codeRef: "h2", concept: "Human review" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that makes a service name a level-2 heading: p.setHeading(DocumentApp.ParagraphHeading.____)", answer: "HEADING2", accept: ["heading2", "HEADING2"], explain: "HEADING1 to HEADING6, TITLE, SUBTITLE and NORMAL.", misconception: "H2 is not a valid name.", codeRef: "h5", concept: "Headings" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be assembled from a catalogue and a template the same way?", answer: "Quotes, statements of work, course syllabi from modules, event packages, insurance summaries from coverage options.", rubric: ["Names a document", "Names the catalogue", "Names the calculated part"], explain: "Catalogue + template + calculation is a common pattern.", misconception: "Only the catalogue changes.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Proposal builder", focus: "how services and the pricing table are inserted and why positions shift",
    planVars: { DOCUMENT: "client proposals from a service catalogue" },
    planTask: "I want a Google Apps Script that builds {{DOCUMENT}}: each row picks a template and services, and the draft gets a section per service and a pricing table with a capped discount.",
    modifyVars: { FEATURES: "Quantities per service; a tax line; a Payment terms row" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More pricing options", modifyWhen: "When proposals need quantities, tax or terms.",
    symptom: "Drafts show {{PRICING}} and no table",
    constraints: "Never send, share or export drafts automatically; never change templates; discounts above the limit must be refused",
  }),
  tests: [
    { id: "t1", name: "Northwind draft has the exact expected text", kind: "local", dataset: "sample", run: "buildProposals", expect: [{ type: "docText", doc: NW, equals: NW_TEXT }], explain: "Fields, sections, table and dates." },
    { id: "t2", name: "Blue Harbor uses the Enterprise template and normalized codes", kind: "local", dataset: "sample", run: "buildProposals", expect: [{ type: "docText", doc: BH, equals: BH_TEXT }], explain: "Template choice and no discount row." },
    { id: "t3", name: "Pricing table rows and no leftover placeholders", kind: "local", dataset: "sample", run: "buildProposals", expect: [{ type: "docTable", doc: NW, index: 0, values: NW_TABLE }, { type: "docText", doc: NW, notIncludes: "{{" }, { type: "js", expr: HEADINGS, label: "Service names are HEADING2" }], explain: "Insert and remove at the right positions." },
    { id: "t4", name: "Status shows the draft value", kind: "local", dataset: "sample", run: "buildProposals", expect: [{ type: "sheetValues", sheet: "Proposals", range: "G1:H5", values: STATUS }, { type: "log", equals: LOG }], explain: "Created, skipped and already created." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "buildProposals", expect: [{ type: "throws", message: "Missing column in Services: Price" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice creates nothing new", kind: "local", dataset: "sample", runs: ["buildProposals", "buildProposals"], expect: [{ type: "fileCount", folder: "Proposals", count: 2 }, { type: "log", equals: "Created 0, skipped 1, already created 3" }], explain: "Idempotency." },
    { id: "t7", name: "Templates are never modified", kind: "local", dataset: "sample", run: "buildProposals", expect: [{ type: "docUnchanged", doc: "Proposal Template - Standard" }, { type: "docUnchanged", doc: "Proposal Template - Enterprise" }], explain: "Copy then fill." },
    { id: "t8", name: "Larger data: every validation rule and duplicates", kind: "local", dataset: "larger", run: "buildProposals", expect: [{ type: "log", equals: "Created 3, skipped 5, already created 1" }, { type: "cell", sheet: "Proposals", a1: "G7", value: "Skipped: unknown template Premium" }, { type: "cell", sheet: "Proposals", a1: "G8", value: "Skipped: discount must be between 0% and 30%" }, { type: "cell", sheet: "Proposals", a1: "G9", value: "Skipped: no services" }, { type: "cell", sheet: "Proposals", a1: "G10", value: "Draft $2,042.50" }, { type: "cell", sheet: "Proposals", a1: "G11", value: "Skipped: missing proposal ID or client" }], explain: "Validation order and de-duplication." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupProposals", "setupProposals"], expect: [{ type: "return", value: "skipped" }, { type: "rowCount", sheet: "Templates", rows: 3 }, { type: "docText", doc: "Proposal Template - Enterprise", includes: ["{{SERVICES}}", "{{PRICING}}", "Service levels"] }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Docs: headings and table", kind: "manual", manual: "Install the script, run setupProposals and buildProposals, then open both drafts from the Proposal URL column. Confirm each service has a heading and description in order, the pricing table adds up and no {{placeholder}} is left.", explain: "Layout can only be checked in real Google Docs." },
  ],
  extension: {
    title: "Quantities and recurring fees",
    brief: "Let each service be ordered in a quantity (WEB×1, SEO×2) and mark some services as monthly, shown in a separate Monthly fees table.",
    requirements: ["Codes may carry a quantity: \"SEO×2\" or \"SEO*2\".", "Line amounts are price × quantity.", "Services with Unit = month go into a second table and are not part of the one-time total.", "All existing tests still pass."],
    acceptance: ["\"WEB; SEO*2\" with no discount totals $7,300.00.", "A monthly CARE service at $150 appears only in Monthly fees.", "Drafts have no leftover placeholders."],
    hints: ["Parse codes with /^([A-Z]+)\\s*[×*]\\s*(\\d+)$/.", "Add a Unit column to Services.", "Add a {{MONTHLY}} placeholder to the templates."],
  },
  reflection: ["What should a person check before a proposal is sent?", "Who should be allowed to change prices in the catalogue?", "Which discounts need approval in your organization?", "How would you keep old proposals consistent when prices change?", "Which parts of a proposal should never be generated automatically?"],
  reliability: {
    runTwice: "Rows whose Status starts with Draft are skipped (test t6).",
    missingData: "Missing sheets, columns or the folder property stop the run. Rows with a missing ID or client, an unknown template or service, no services or a discount outside 0–30% are skipped with the reason in Status.",
    serviceFails: "If a template ID in Templates is wrong, the run stops at that row with \"No item with the given ID could be found\"; earlier drafts exist but their Status is not written yet. Fix the ID and check Proposals before rerunning.",
    permissions: "Spreadsheets, Google Docs and Google Drive access. It never deletes, shares, exports or emails files.",
    resources: "Creates one Google Doc per new proposal in Proposals and writes Status and Proposal URL.",
    recovery: "Fix the data named in Status and run again. To rebuild a draft, clear its Status; the old draft stays in Drive.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupProposals() once: it creates the Proposals, Services and Templates sheets with sample data, two proposal templates and a Proposals folder. Template IDs are written to the Templates sheet and the folder ID to Script Properties.",
    run: "buildProposals",
    verify: "Proposals (the folder) holds two drafts; the Proposals sheet shows Draft $5,445.00 and Draft $6,950.00 with links.",
    troubleshoot: [
      { problem: "Status says Skipped: discount must be between 0% and 30%", fix: "Type discounts as fractions (0.1) or format the column as a percentage." },
      { problem: "Status says Skipped: unknown template", fix: "The Template must match a name in the Templates sheet exactly." },
      { problem: "A draft still shows {{SERVICES}} or {{PRICING}}", fix: "Each placeholder must be alone in its own paragraph in the template." },
    ],
    reset: "Clear Status and Proposal URL to rebuild drafts. The script never deletes drafts.",
    resourceIds: "setupProposals() creates the templates and folder. Template IDs live in the Templates sheet; the folder ID is in Script Properties. You can paste your own IDs instead.",
  }),
  recording: {
    hook: "In this lesson we'll build a proposal builder in Google Apps Script that picks a template, adds a section per service and inserts a pricing table that always adds up.",
    objectives: ["Choose a template per row", "Validate before creating files", "Price with a capped discount", "Insert sections and a table at placeholders"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copy-pasted proposals with wrong totals.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the catalogues", show: "Services and Templates.", click: "Data tab → Services", type: "", highlight: "", explain: "Codes, descriptions and prices.", expected: "Three services.", action: { tab: "data", sheet: "Services" } },
      { title: "Validation", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "First problem becomes the status.", expected: "checkProposal highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: what is Northwind's total? ($5,445.00)", expected: "✓ and ✗ rows with totals.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Service sections", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "Two elements per service.", expected: "Insertion code highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Pricing table", show: "Card 6.", click: "Card 6", type: "", highlight: "h6", explain: "Rows as data, then insertTable().", expected: "pricingRows highlighted.", action: { tab: "code", highlight: "h6" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open both drafts.", expected: "Two drafts in Proposals.", action: { tab: "run", run: "buildProposals", sheet: "@drive" } },
      { title: "The status", show: "Proposals sheet.", click: "Proposals tab", type: "", highlight: "", explain: "Draft values and the skipped row.", expected: "Draft $5,445.00.", action: { tab: "run", sheet: "Proposals" } },
      { title: "Change the catalogue", show: "Experiment 2.", click: "Experiments → Add a service to the catalogue", type: "", highlight: "", explain: "Lakeside is no longer skipped.", expected: "Draft $1,950.00.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More pricing options", type: "", highlight: "", explain: "Quantities and tax, verified by tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a proposal builder that uses your current catalogue, keeps discounts within limits and produces drafts that add up. Adapt the templates and services to your own offer.",
    optional: "Show investigation 3: why the placeholder is removed at index + 1.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupProposals and complete the authorization (Sheets, Docs and Drive).", "Show the two templates and the Templates sheet.", "Run buildProposals.", "Open the Proposals folder in Drive.", "Open Northwind's draft and check the table.", "Return to the Proposals sheet and show the statuses."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build Client Proposals from a Service Catalogue",
    alt: "Automated Business Proposals in Google Docs with Apps Script",
    thumbnail: "A proposal with a pricing table next to a services sheet, text \"Proposals that add up\".",
    chapters: ["Proposals by hand", "Catalogue and templates", "Validating rows", "Pricing and rounding", "Formatting money", "Service sections", "The pricing table", "Drafts and status", "Debug a missing table", "Extend with AI"],
  },
  officialReferences: [
    { label: "Body.insertParagraph()", url: "https://developers.google.com/apps-script/reference/document/body#insertParagraph(Integer,String)" },
    { label: "Body.insertTable()", url: "https://developers.google.com/apps-script/reference/document/body#insertTable(Integer,String[][])" },
    { label: "Paragraph.setHeading()", url: "https://developers.google.com/apps-script/reference/document/paragraph#setHeading(ParagraphHeading)" },
    { label: "File.makeCopy()", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
  ],
  glossary: [
    ["Proposal", "A document offering services to a client, with scope and price."],
    ["Catalogue", "The list of services with descriptions and prices."],
    ["Service code", "A short key, such as SEO, used to refer to a service."],
    ["Discount rate", "A fraction of the subtotal taken off, such as 0.1 for 10%."],
    ["Subtotal", "The sum of the lines before the discount."],
    ["Placeholder paragraph", "A paragraph such as {{PRICING}} that marks where elements are inserted."],
    ["Draft", "A document waiting for review before it is sent."],
    ["De-duplicate", "Remove repeated values from a list."],
  ],
};
