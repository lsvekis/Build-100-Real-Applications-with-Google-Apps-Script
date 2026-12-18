/**
 * Project 12 — Automated PDF Invoice Builder
 * Builds one invoice per row of the Invoices sheet: line items from the Line
 * Items sheet become a table, subtotal, tax and total are calculated, a Google
 * Doc is filled from the Invoice Template and exported as a PDF into the
 * Invoices folder. Totals, status, PDF link and an Export Log are recorded.
 * The template is never changed and invoices already exported are skipped.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const settings = parseSettings(readSettings(readTable_(ss, INVOICE_CONFIG.settingsSheet)));
  const invoices = readTable_(ss, INVOICE_CONFIG.invoicesSheet);
  const items = readTable_(ss, INVOICE_CONFIG.itemsSheet);
  const cols = findColumns(invoices[0], INVOICE_CONFIG.invoiceColumns, INVOICE_CONFIG.invoicesSheet);
  const itemsById = groupItems(items, findColumns(items[0], INVOICE_CONFIG.itemColumns, INVOICE_CONFIG.itemsSheet));
  const template = DriveApp.getFileById(requireProperty_(INVOICE_CONFIG.templateProperty));
  const folder = DriveApp.getFolderById(requireProperty_(INVOICE_CONFIG.folderProperty));

  const out = [];
  const log = [];
  const counts = { created: 0, skipped: 0, done: 0 };
  for (let i = 1; i < invoices.length; i++) {
    const row = invoices[i];
    const keep = [row[cols.Total], row[cols.Status], row[cols["PDF URL"]]];
    const id = String(row[cols["Invoice #"]]).trim().toUpperCase();
    if (!id) {
      out.push(keep);
      continue;
    }
    if (row[cols.Status] === INVOICE_CONFIG.doneStatus) {
      counts.done++;
      out.push(keep);
      continue;
    }
    const invoice = calculateInvoice(id, row, cols, itemsById.get(id) || [], settings.taxRate, tz);
    if (invoice.problem) {
      counts.skipped++;
      out.push(["", "Skipped: " + invoice.problem, ""]);
      continue;
    }
    const pdf = exportInvoice_(template, folder, invoice, settings);
    counts.created++;
    out.push([invoice.total, INVOICE_CONFIG.doneStatus, pdf.getUrl()]);
    log.push([Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm"), id, invoice.client, invoice.total, pdf.getName()]);
  }

  if (out.length) {
    const sheet = ss.getSheetByName(INVOICE_CONFIG.invoicesSheet);
    sheet.getRange(2, cols.Total + 1, out.length, 1).setValues(out.map(r => [r[0]]));
    sheet.getRange(2, cols.Status + 1, out.length, 2).setValues(out.map(r => [r[1], r[2]]));
  }
  appendLog_(ss, log);
  console.log("PDFs created " + counts.created + ", skipped " + counts.skipped + ", already done " + counts.done);
  return counts;
}

/** Validates Invoice Settings and returns { business, taxRate, taxLabel, currency }. */
function parseSettings(s) {
  const taxRate = s["Tax Rate"];
  if (typeof taxRate !== "number" || taxRate < 0 || taxRate >= 1) {
    throw new Error("Invoice Settings: Tax Rate must be a number between 0 and 1 (for example 0.13).");
  }
  return {
    business: String(s["Business Name"] || "").trim() || "My Business",
    taxRate: taxRate,
    taxLabel: String(s["Tax Label"] || "Tax").trim(),
    currency: String(s.Currency || "$").trim()
  };
}

/** Groups line-item rows by invoice number: Map { "INV-1001" → [[description, qty, price], …] }. */
function groupItems(items, cols) {
  const map = new Map();
  items.slice(1).forEach(row => {
    const id = String(row[cols["Invoice #"]]).trim().toUpperCase();
    if (!id) return;
    if (!map.has(id)) map.set(id, []);
    map.get(id).push([String(row[cols.Description]).trim(), row[cols.Qty], row[cols["Unit Price"]]]);
  });
  return map;
}

/** Calculates line amounts, subtotal, tax, total and due date. Pure: no Docs or Drive calls. */
function calculateInvoice(id, row, cols, items, taxRate, tz) {
  const issue = row[cols["Issue Date"]];
  const days = row[cols["Due Days"]];
  if (!(issue instanceof Date)) return { problem: "invalid issue date" };
  if (typeof days !== "number" || days < 0) return { problem: "invalid due days" };
  if (!items.length) return { problem: "no line items" };
  const lines = [];
  for (let n = 0; n < items.length; n++) {
    const [description, qty, price] = items[n];
    if (!description || typeof qty !== "number" || qty <= 0 || typeof price !== "number" || price < 0) {
      return { problem: "line " + (n + 1) + " is invalid" };
    }
    lines.push({ description, qty, price, amount: round2_(qty * price) });
  }
  const subtotal = round2_(lines.reduce((sum, line) => sum + line.amount, 0));
  const tax = round2_(subtotal * taxRate);
  return {
    id, lines, subtotal, tax,
    client: String(row[cols.Client]).trim(),
    total: round2_(subtotal + tax),
    issue: Utilities.formatDate(issue, tz, INVOICE_CONFIG.dateFormat),
    due: Utilities.formatDate(addDays_(issue, days, tz), tz, INVOICE_CONFIG.dateFormat)
  };
}

/** Copies the template, fills it, adds the line-item table, then saves a PDF in the folder. */
function exportInvoice_(template, folder, invoice, settings) {
  const name = "Invoice " + invoice.id + " - " + invoice.client;
  const copy = template.makeCopy(name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  const money = n => formatMoney(n, settings.currency);
  const fields = {
    Business: settings.business, Invoice: invoice.id, Client: invoice.client,
    "Issue Date": invoice.issue, "Due Date": invoice.due,
    Subtotal: money(invoice.subtotal), "Tax Label": settings.taxLabel,
    "Tax Rate": Math.round(settings.taxRate * 1000) / 10 + "%", Tax: money(invoice.tax), Total: money(invoice.total)
  };
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));

  const marker = body.findText("\\{\\{ITEMS\\}\\}");
  if (!marker) {
    throw new Error("Invoice Template: the {{ITEMS}} line is missing.");
  }
  const paragraph = marker.getElement().getParent();
  const rows = [["Description", "Qty", "Unit price", "Amount"]].concat(
    invoice.lines.map(l => [l.description, String(l.qty), money(l.price), money(l.amount)]));
  body.insertTable(body.getChildIndex(paragraph), rows);
  paragraph.removeFromParent();
  doc.saveAndClose();

  return folder.createFile(doc.getAs(MimeType.PDF));
}

/** 1559.4 → "$1,559.40" */
function formatMoney(n, currency) {
  const fixed = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (n < 0 ? "-" : "") + currency + fixed;
}

/** Adds calendar days in the spreadsheet's time zone, so daylight-saving changes do not shift the date. */
function addDays_(date, days, tz) {
  const [y, m, d] = Utilities.formatDate(date, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

/** Rounds to cents. Shifting with "e2" avoids errors such as Math.round(1.005 * 100) / 100 === 1. */
function round2_(n) {
  return Number(Math.round(n + "e2") + "e-2");
}

function appendLog_(ss, rows) {
  if (!rows.length) return;
  let sheet = ss.getSheetByName(INVOICE_CONFIG.logSheet);
  if (!sheet) {
    sheet = ss.insertSheet(INVOICE_CONFIG.logSheet);
    sheet.appendRow(["Exported", "Invoice #", "Client", "Total", "PDF"]);
  }
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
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

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupInvoiceBuilder() first.");
  }
  return value;
}
