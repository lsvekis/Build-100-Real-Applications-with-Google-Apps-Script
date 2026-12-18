/**
 * Project 16 — Automated Business Proposal Builder
 * Builds a draft proposal for each new row in Proposals. The row names a
 * template (looked up in Templates), a list of service codes (looked up in
 * Services) and a discount. Each service gets its own heading and
 * description, and a pricing table with subtotal, discount and total is
 * inserted where the template says {{PRICING}}. Proposals are saved as
 * Google Docs drafts for review; nothing is sent.
 */
const PROP_CONFIG = {
  proposalsSheet: "Proposals",
  servicesSheet: "Services",
  templatesSheet: "Templates",
  proposalColumns: ["Proposal ID", "Client", "Contact", "Template", "Services", "Discount", "Status", "Proposal URL"],
  serviceColumns: ["Code", "Service", "Description", "Price"],
  templateColumns: ["Template", "Document ID"],
  folderProperty: "PROPOSALS_FOLDER_ID",
  doneStatus: "Draft",
  maxDiscount: 0.3,
  validDays: 30,
  currency: "$",
  dateFormat: "MMMM d, yyyy"
};

function buildProposals() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const rows = readTable_(ss, PROP_CONFIG.proposalsSheet);
  const cols = findColumns(rows[0], PROP_CONFIG.proposalColumns, PROP_CONFIG.proposalsSheet);
  const services = readLookup_(ss, PROP_CONFIG.servicesSheet, PROP_CONFIG.serviceColumns, r => ({
    code: String(r[0]).trim().toUpperCase(), name: String(r[1]).trim(), description: String(r[2]).trim(), price: r[3]
  }));
  const templates = readLookup_(ss, PROP_CONFIG.templatesSheet, PROP_CONFIG.templateColumns, r => ({
    code: String(r[0]).trim(), id: String(r[1]).trim()
  }));
  const folder = DriveApp.getFolderById(requireProperty_(PROP_CONFIG.folderProperty));
  const today = new Date();

  const out = [];
  const counts = { created: 0, skipped: 0, done: 0 };
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const keep = [row[cols.Status], row[cols["Proposal URL"]]];
    if (row.every(v => v === "")) { out.push(keep); continue; }
    if (String(row[cols.Status]).indexOf(PROP_CONFIG.doneStatus) === 0) { counts.done++; out.push(keep); continue; }

    const problem = checkProposal(row, cols, services, templates);
    if (problem) {
      counts.skipped++;
      out.push(["Skipped: " + problem, ""]);
      continue;
    }
    const chosen = serviceCodes(row[cols.Services]).map(code => services.get(code));
    const pricing = priceProposal(chosen, Number(row[cols.Discount]) || 0);
    const fields = {
      "Proposal ID": String(row[cols["Proposal ID"]]).trim(),
      Client: String(row[cols.Client]).trim(),
      Contact: String(row[cols.Contact]).trim(),
      Date: Utilities.formatDate(today, tz, PROP_CONFIG.dateFormat),
      "Valid Until": Utilities.formatDate(addDays_(today, PROP_CONFIG.validDays, tz), tz, PROP_CONFIG.dateFormat),
      Total: formatMoney(pricing.total)
    };
    const template = DriveApp.getFileById(templates.get(String(row[cols.Template]).trim()).id);
    const doc = createProposal_(template, folder, fields, chosen, pricing);
    counts.created++;
    out.push([PROP_CONFIG.doneStatus + " " + formatMoney(pricing.total), doc.getUrl()]);
  }

  if (out.length) {
    ss.getSheetByName(PROP_CONFIG.proposalsSheet).getRange(2, cols.Status + 1, out.length, 2).setValues(out);
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done);
  return counts;
}

/** Returns "" when the row can be built, otherwise the first problem found. */
function checkProposal(row, cols, services, templates) {
  if (!String(row[cols["Proposal ID"]]).trim() || !String(row[cols.Client]).trim()) return "missing proposal ID or client";
  const template = String(row[cols.Template]).trim();
  if (!templates.has(template)) return "unknown template " + (template || "(empty)");
  const codes = serviceCodes(row[cols.Services]);
  if (!codes.length) return "no services";
  const unknown = codes.filter(code => !services.has(code));
  if (unknown.length) return "unknown service " + unknown.join(", ");
  const discount = row[cols.Discount] === "" ? 0 : row[cols.Discount];
  if (typeof discount !== "number" || discount < 0 || discount > PROP_CONFIG.maxDiscount) {
    return "discount must be between 0% and " + Math.round(PROP_CONFIG.maxDiscount * 100) + "%";
  }
  return "";
}

/** "web; seo,ADS" → ["WEB", "SEO", "ADS"]; duplicates are removed, order is kept. */
function serviceCodes(text) {
  const codes = String(text).split(/[;,]/).map(s => s.trim().toUpperCase()).filter(Boolean);
  return codes.filter((code, i) => codes.indexOf(code) === i);
}

/** Lines, subtotal, discount amount and total, rounded to cents. */
function priceProposal(services, discountRate) {
  const lines = services.map(s => ({ name: s.name, amount: round2_(s.price) }));
  const subtotal = round2_(lines.reduce((sum, l) => sum + l.amount, 0));
  const discount = round2_(subtotal * discountRate);
  return { lines, subtotal, rate: discountRate, discount, total: round2_(subtotal - discount) };
}

/** 5445 → "$5,445.00" */
function formatMoney(n) {
  const fixed = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (n < 0 ? "-" : "") + PROP_CONFIG.currency + fixed;
}

/** Adds whole days to a date, counted in the given time zone. */
function addDays_(date, days, tz) {
  const [y, m, d] = Utilities.formatDate(date, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

function round2_(n) {
  return Number(Math.round(n + "e2") + "e-2");
}

/** Copies the chosen template, fills fields, inserts service sections and the pricing table. */
function createProposal_(template, folder, fields, services, pricing) {
  const copy = template.makeCopy("Proposal " + fields["Proposal ID"] + " - " + fields.Client, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));

  const servicesAt = markerIndex_(body, "{{SERVICES}}");
  if (servicesAt >= 0) {
    services.forEach((s, n) => {
      body.insertParagraph(servicesAt + 2 * n, s.name).setHeading(DocumentApp.ParagraphHeading.HEADING2);
      body.insertParagraph(servicesAt + 2 * n + 1, s.description);
    });
    body.getChild(servicesAt + 2 * services.length).removeFromParent();
  }

  const pricingAt = markerIndex_(body, "{{PRICING}}");
  if (pricingAt >= 0) {
    body.insertTable(pricingAt, pricingRows(pricing));
    body.getChild(pricingAt + 1).removeFromParent();
  }
  doc.saveAndClose();
  return doc;
}

/** The pricing table as text: header, one row per service, subtotal, discount (if any) and total. */
function pricingRows(pricing) {
  const rows = [["Service", "Price"]].concat(pricing.lines.map(l => [l.name, formatMoney(l.amount)]));
  rows.push(["Subtotal", formatMoney(pricing.subtotal)]);
  if (pricing.discount > 0) {
    rows.push(["Discount (" + Math.round(pricing.rate * 100) + "%)", formatMoney(-pricing.discount)]);
  }
  rows.push(["Total", formatMoney(pricing.total)]);
  return rows;
}

/** Position of the paragraph that contains the marker, or -1. */
function markerIndex_(body, marker) {
  const hit = body.findText(marker.replace(/[{}]/g, "\\$&"));
  return hit ? body.getChildIndex(hit.getElement().getParent()) : -1;
}

/** Reads a sheet into a Map keyed by the first value that toEntry() returns as code. */
function readLookup_(ss, name, columns, toEntry) {
  const values = readTable_(ss, name);
  const cols = findColumns(values[0], columns, name);
  const map = new Map();
  values.slice(1).forEach(row => {
    const entry = toEntry(columns.map(c => row[cols[c]]));
    if (entry.code) map.set(entry.code, entry);
  });
  return map;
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
    throw new Error("Script Property " + key + " is missing. Run setupProposals() first.");
  }
  return value;
}
