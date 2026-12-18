/**
 * Project 12 — Automated PDF Invoice Builder (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const INVOICE_CONFIG = {
  invoicesSheet: "Invoices",
  itemsSheet: "Line Items",
  settingsSheet: "Invoice Settings",
  logSheet: "Export Log",
  invoiceColumns: ["Invoice #", "Client", "Issue Date", "Due Days", "Total", "Status", "PDF URL"],
  itemColumns: ["Invoice #", "Description", "Qty", "Unit Price"],
  templateProperty: "TEMPLATE_ID",
  folderProperty: "INVOICE_FOLDER_ID",
  doneStatus: "PDF created",
  dateFormat: "MMMM d, yyyy"
};

function buildInvoices() {
  // TODO Step 2: read the three sheets, validate the settings and group the line items.
  // TODO Step 3: calculate each invoice with calculateInvoice() and skip invalid ones.
  // TODO Step 4: fill the template, add the line-item table and save a PDF.
  // TODO Step 5: write Total, Status and PDF URL back and append to the Export Log.
}

function parseSettings(s) {
  // TODO Step 2: check Tax Rate and return { business, taxRate, taxLabel, currency }.
}

function groupItems(items, cols) {
  // TODO Step 2: return a Map from invoice number to its line items.
  return new Map();
}

function calculateInvoice(id, row, cols, items, taxRate, tz) {
  // TODO Step 3: return { id, client, lines, subtotal, tax, total, issue, due } or { problem }.
  return { problem: "not built yet" };
}

function formatMoney(n, currency) {
  const fixed = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (n < 0 ? "-" : "") + currency + fixed;
}

/** Rounds to cents. Shifting with "e2" avoids errors such as Math.round(1.005 * 100) / 100 === 1. */
function round2_(n) {
  return Number(Math.round(n + "e2") + "e-2");
}

function readSettings(values) {
  const settings = {};
  values.slice(1).forEach(([name, value]) => {
    const key = String(name).trim();
    if (key) settings[key] = value;
  });
  return settings;
}

function findColumns(headers, names, sheetName) {
  const cols = {};
  const clean = headers.map(h => String(h).trim());
  names.forEach(name => {
    const i = clean.indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + sheetName + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
