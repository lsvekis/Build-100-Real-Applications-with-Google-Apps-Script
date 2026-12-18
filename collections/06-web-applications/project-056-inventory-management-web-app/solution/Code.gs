/**
 * Project 56 — Interactive Inventory Management Web Application
 * A web app for the Items sheet: search items, show low stock, create new
 * items and record stock movements. Every movement (received, sold, damaged,
 * count correction) changes the quantity and is logged in Movements, so the
 * stock level can always be explained. Writes run under a script lock.
 */
const INV = {
  title: "Inventory",
  itemsSheet: "Items",
  movesSheet: "Movements",
  reasons: ["Received", "Sold", "Damaged", "Count correction"],
  maxChange: 1000,
  lockMs: 10000,
};
// Columns of Items (0-based).
const IC = { sku: 0, name: 1, category: 2, qty: 3, reorder: 4, location: 5 };

/** Runs when someone opens the web app. ?low=1 starts with low stock only. */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile("Inventory");
  template.title = INV.title;
  template.reasons = INV.reasons;
  template.lowOnly = !!(e && e.parameter && e.parameter.low === "1");
  return template.evaluate()
    .setTitle(INV.title)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("InventoryJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the page: items matching the search (SKU, name, category, location), optionally low stock only. */
function searchItems(query, lowOnly) {
  const all = itemRows_().map(toItem);
  const words = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = all
    .filter(it => words.every(w => [it.sku, it.name, it.category, it.location].join(" ").toLowerCase().indexOf(w) >= 0))
    .filter(it => !lowOnly || it.low)
    .sort((a, b) => a.sku.localeCompare(b.sku));
  return { items: items, shown: items.length, total: all.length, low: all.filter(it => it.low).length };
}

/** Called from the page: creates a new item with its opening stock. */
function createItem(form) {
  const check = validateItem(form || {});
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  return withLock_(() => {
    const sh = sheet_(INV.itemsSheet);
    const used = sh.getDataRange().getValues().slice(1).some(r => String(r[IC.sku]).trim().toUpperCase() === v.sku);
    if (used) throw new Error("SKU " + v.sku + " already exists.");
    sh.appendRow([v.sku, v.name, v.category, v.qty, v.reorder, v.location]);
    if (v.qty) logMove_(v.sku, v.qty, "Received", v.qty);
    return { sku: v.sku, message: "Created " + v.sku + ": " + v.name + " (" + v.qty + " in stock)" };
  });
}

/** Called from the page: adds or removes stock for one SKU and logs the movement. */
function adjustStock(form) {
  const check = validateAdjustment(form || {});
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  return withLock_(() => {
    const sh = sheet_(INV.itemsSheet);
    const values = sh.getDataRange().getValues();
    const i = values.findIndex((r, k) => k > 0 && String(r[IC.sku]).trim().toUpperCase() === v.sku);
    if (i < 0) throw new Error("SKU " + v.sku + " was not found.");
    const balance = applyChange(Number(values[i][IC.qty]) || 0, v.change);
    sh.getRange(i + 1, IC.qty + 1).setValue(balance);
    logMove_(v.sku, v.change, v.reason, balance);
    const low = balance <= Number(values[i][IC.reorder]);
    return { sku: v.sku, qty: balance, low: low, message: v.sku + " is now " + balance + (low ? " (low stock)" : "") };
  });
}

/** Checks a new item. Returns { errors: [], value: { sku, name, category, qty, reorder, location } }. */
function validateItem(form) {
  const errors = [];
  const sku = String(form.sku || "").trim().toUpperCase();
  const name = String(form.name || "").trim().replace(/\s+/g, " ");
  if (!/^[A-Z]{2,4}-\d{3}$/.test(sku)) errors.push("SKU must look like ABC-123.");
  if (!name) errors.push("Name is required.");
  const qty = wholeNumber(form.qty, 0);
  const reorder = wholeNumber(form.reorder, 0);
  if (qty === null) errors.push("Opening stock must be a whole number of 0 or more.");
  if (reorder === null) errors.push("Reorder level must be a whole number of 0 or more.");
  return { errors: errors, value: { sku: sku, name: name, category: String(form.category || "").trim(), qty: qty, reorder: reorder, location: String(form.location || "").trim() } };
}

/** Checks a stock movement. Sold and Damaged always remove stock; Received always adds. */
function validateAdjustment(form) {
  const errors = [];
  const sku = String(form.sku || "").trim().toUpperCase();
  const reason = String(form.reason || "").trim();
  const n = Number(String(form.change || "").trim());
  if (!sku) errors.push("SKU is required.");
  if (INV.reasons.indexOf(reason) < 0) errors.push("Choose a reason from the list.");
  if (!String(form.change || "").trim() || !Number.isInteger(n) || n === 0) errors.push("Change must be a whole number other than 0.");
  else if (Math.abs(n) > INV.maxChange) errors.push("Change must be at most " + INV.maxChange + " at a time.");
  let change = n;
  if (reason === "Sold" || reason === "Damaged") change = -Math.abs(n);
  if (reason === "Received") change = Math.abs(n);
  return { errors: errors, value: { sku: sku, change: change, reason: reason } };
}

/** The new quantity; stock can never go below zero. */
function applyChange(qty, change) {
  const balance = qty + change;
  if (balance < 0) throw new Error("Only " + qty + " in stock: cannot remove " + Math.abs(change) + ".");
  return balance;
}

/** A whole number of 0 or more; empty means the default; anything else is null. */
function wholeNumber(value, empty) {
  const text = String(value === undefined || value === null ? "" : value).trim();
  if (!text) return empty;
  return /^\d+$/.test(text) ? Number(text) : null;
}

/** One item as plain values for the browser. */
function toItem(r) {
  const qty = Number(r[IC.qty]) || 0;
  const reorder = Number(r[IC.reorder]) || 0;
  return {
    sku: String(r[IC.sku]).trim().toUpperCase(),
    name: String(r[IC.name]).trim(),
    category: String(r[IC.category]).trim(),
    qty: qty,
    reorder: reorder,
    location: String(r[IC.location]).trim(),
    low: qty <= reorder,
  };
}

function logMove_(sku, change, reason, balance) {
  sheet_(INV.movesSheet).appendRow([new Date(), sku, change, reason, Session.getActiveUser().getEmail(), balance]);
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(INV.lockMs);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function itemRows_() {
  return sheet_(INV.itemsSheet).getDataRange().getValues().slice(1).filter(r => String(r[IC.sku]).trim());
}

function sheet_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupInventory() first.");
  return sh;
}
