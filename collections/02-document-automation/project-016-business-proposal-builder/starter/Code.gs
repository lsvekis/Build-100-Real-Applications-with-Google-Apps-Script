/**
 * Project 16 — Automated Business Proposal Builder (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read Proposals, Services and Templates.
  // TODO Step 3: check each row and price the chosen services.
  // TODO Step 4: copy the chosen template and insert services and pricing.
  // TODO Step 5: write Status and Proposal URL.
}

/** Returns "" when the row can be built, otherwise the first problem found. */
function checkProposal(row, cols, services, templates) {
  // TODO
  return "";
}

/** "web; seo,ADS" → ["WEB", "SEO", "ADS"]; duplicates are removed, order is kept. */
function serviceCodes(text) {
  // TODO
  return [];
}

/** Lines, subtotal, discount amount and total, rounded to cents. */
function priceProposal(services, discountRate) {
  // TODO
  return { lines: [], subtotal: 0, rate: discountRate, discount: 0, total: 0 };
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
  // TODO
  return null;
}

/** The pricing table as text: header, one row per service, subtotal, discount (if any) and total. */
function pricingRows(pricing) {
  // TODO
  return [];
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
