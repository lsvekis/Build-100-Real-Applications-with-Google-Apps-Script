/**
 * Project 60 — Complete Business Management Web Application
 * A small order-management app for a studio: a dashboard (reporting), an
 * Orders page (data entry with validation) and a Settings page
 * (configuration), with access decided by the Users sheet. Every server
 * function checks the visitor's role again; prices and tax are always
 * calculated on the server from the Products and Settings sheets.
 */
const APP = {
  sheets: { orders: "Orders", products: "Products", settings: "Settings", users: "Users" },
  pages: { dashboard: "Dashboard", orders: "Orders", settings: "Settings" },
  perms: { viewer: ["dashboard"], staff: ["dashboard", "orders"], admin: ["dashboard", "orders", "settings"] },
  maxQty: 100,
  maxTaxRate: 0.25,
  lockMs: 10000,
  dateFormat: "d MMM yyyy",
};
// Columns of Orders (0-based).
const OC = { id: 0, date: 1, customer: 2, product: 3, qty: 4, price: 5, subtotal: 6, tax: 7, total: 8, status: 9, by: 10 };

/** Runs when someone opens the web app. ?page=dashboard|orders|settings */
function doGet(e) {
  const email = email_();
  const role = roleFor(email, users_());
  const page = pageFor(e, role);
  const settings = settings_();
  const url = ScriptApp.getService().getUrl();
  const template = HtmlService.createTemplateFromFile("App");
  template.business = settings.businessName;
  template.email = email;
  template.role = role;
  template.page = page;
  template.links = Object.keys(APP.pages).filter(p => can(role, p))
    .map(p => ({ key: p, label: APP.pages[p], href: url + "?page=" + p, current: p === page }));
  template.products = page === "orders" ? activeProducts_() : [];
  template.settings = page === "settings" ? settings : {};
  return template.evaluate()
    .setTitle((APP.pages[page] || "Not available") + " · " + settings.businessName)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("AppJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** The page to show: the requested one if this role may use it, "denied" if not, "noaccess" for unknown people. */
function pageFor(e, role) {
  if (role === "none") return "noaccess";
  const key = String((e && e.parameter && e.parameter.page) || "dashboard").trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(APP.pages, key)) return "dashboard";
  return can(role, key) ? key : "denied";
}

/** May this role use this page? Unknown roles may use nothing. */
function can(role, page) {
  const allowed = Object.prototype.hasOwnProperty.call(APP.perms, role) ? APP.perms[role] : [];
  return allowed.indexOf(page) >= 0;
}

/** "admin", "staff" or "viewer" from the Users sheet (email in any capitals), or "none". */
function roleFor(email, users) {
  const e = String(email || "").trim().toLowerCase();
  const u = users.find(x => x.email === e);
  return e && u ? u.role : "none";
}

/** Called from the dashboard: totals for the report. Any known user. */
function getReport() {
  requirePage_("dashboard");
  const s = settings_();
  const names = productNames_();
  const rows = orderRows_();
  const byStatus = {}, byProduct = {};
  let revenue = 0;
  rows.forEach(r => {
    const total = Number(r[OC.total]) || 0;
    const status = String(r[OC.status]).trim() || "Draft";
    const product = names[String(r[OC.product]).trim()] || String(r[OC.product]).trim();
    revenue += total;
    byStatus[status] = byStatus[status] || { label: status, count: 0, value: 0 };
    byStatus[status].count++;
    byStatus[status].value += total;
    byProduct[product] = (byProduct[product] || 0) + total;
  });
  return {
    business: s.businessName,
    orders: rows.length,
    revenue: money(revenue, s.currency),
    byStatus: Object.keys(byStatus).sort().map(k => ({ label: k, count: byStatus[k].count, total: money(byStatus[k].value, s.currency) })),
    byProduct: Object.keys(byProduct).sort((a, b) => byProduct[b] - byProduct[a]).map(k => ({ label: k, total: money(byProduct[k], s.currency) })),
  };
}

/** Called from the Orders page: all orders, newest first, as text values. Staff and admins. */
function listOrders() {
  requirePage_("orders");
  const s = settings_();
  const names = productNames_();
  const tz = Session.getScriptTimeZone();
  return orderRows_().slice().reverse().map(r => ({
    id: String(r[OC.id]).trim(),
    date: r[OC.date] instanceof Date ? Utilities.formatDate(r[OC.date], tz, APP.dateFormat) : "",
    customer: String(r[OC.customer]).trim(),
    product: names[String(r[OC.product]).trim()] || String(r[OC.product]).trim(),
    qty: Number(r[OC.qty]) || 0,
    total: money(Number(r[OC.total]) || 0, s.currency),
    status: String(r[OC.status]).trim() || "Draft",
  }));
}

/** Called from the Orders page: validates, prices on the server and appends a Draft order. Staff and admins. */
function createOrder(form) {
  const email = requirePage_("orders");
  const products = activeProducts_();
  const check = validateOrder(form || {}, products);
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  const s = settings_();
  const p = priceOrder(v.qty, v.product.price, s.taxRate);
  const lock = LockService.getScriptLock();
  lock.waitLock(APP.lockMs);
  try {
    const sh = sheet_(APP.sheets.orders);
    const id = nextOrderId(sh.getDataRange().getValues().slice(1).map(r => r[OC.id]));
    sh.appendRow([id, new Date(), v.customer, v.product.code, v.qty, v.product.price, p.subtotal, p.tax, p.total, "Draft", email]);
    return { id: id, message: "Created " + id + " for " + v.customer + ": " + money(p.total, s.currency) };
  } finally {
    lock.releaseLock();
  }
}

/** Called from the Settings page: validates and saves the business name and tax rate. Admins only. */
function saveSettings(form) {
  requirePage_("settings");
  const f = form || {};
  const errors = [];
  const name = String(f.businessName || "").trim().replace(/\s+/g, " ");
  const rateText = String(f.taxRate === undefined ? "" : f.taxRate).trim();
  const rate = Number(rateText);
  if (!name) errors.push("Business name is required.");
  else if (name.length > 60) errors.push("Business name must be at most 60 characters.");
  if (!rateText || isNaN(rate) || rate < 0 || rate > APP.maxTaxRate) errors.push("Tax rate must be between 0 and " + APP.maxTaxRate + ".");
  if (errors.length) throw new Error(errors.join(" "));
  const sh = sheet_(APP.sheets.settings);
  const values = sh.getDataRange().getValues();
  [["businessName", name], ["taxRate", rate]].forEach(kv => {
    const i = values.findIndex((r, k) => k > 0 && String(r[0]).trim() === kv[0]);
    if (i > 0) sh.getRange(i + 1, 2).setValue(kv[1]);
    else sh.appendRow(kv);
  });
  return "Settings saved: " + name + ", tax " + Math.round(rate * 10000) / 100 + "%.";
}

/** Checks an order form against the active products. Prices from the form are ignored. */
function validateOrder(form, products) {
  const errors = [];
  const customer = String(form.customer || "").trim().replace(/\s+/g, " ");
  const code = String(form.product || "").trim().toUpperCase();
  const product = products.find(p => p.code === code) || null;
  const qtyText = String(form.qty || "").trim();
  const qty = Number(qtyText);
  if (!customer) errors.push("Customer is required.");
  if (!product) errors.push("Choose an active product.");
  if (!/^\d+$/.test(qtyText) || qty < 1 || qty > APP.maxQty) errors.push("Quantity must be a whole number from 1 to " + APP.maxQty + ".");
  return { errors: errors, value: { customer: customer, product: product, qty: qty } };
}

/** Subtotal, tax and total in cents-rounded currency units. */
function priceOrder(qty, price, taxRate) {
  const subtotal = Math.round(qty * price * 100) / 100;
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  return { subtotal: subtotal, tax: tax, total: Math.round((subtotal + tax) * 100) / 100 };
}

/** 1254.3 → "$1,254.30" */
function money(n, currency) {
  return (currency || "") + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The next order number: one more than the highest O-number, starting at O-1001. */
function nextOrderId(ids) {
  const max = ids.reduce((m, v) => {
    const x = /^O-(\d+)$/.exec(String(v).trim());
    return x ? Math.max(m, Number(x[1])) : m;
  }, 1000);
  return "O-" + (max + 1);
}

/** Throws unless the visitor may use this page; returns their email. Every server action calls it. */
function requirePage_(page) {
  const email = email_();
  const role = roleFor(email, users_());
  if (role === "none") throw new Error("You do not have access to this application. Ask an administrator to add you to Users.");
  if (!can(role, page)) throw new Error("Your role (" + role + ") cannot use " + page + ".");
  return email;
}

function email_() {
  return String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
}

function users_() {
  return rowsOf_(APP.sheets.users).map(r => ({ email: String(r[0]).trim().toLowerCase(), role: String(r[1]).trim().toLowerCase() }))
    .filter(u => u.email && Object.prototype.hasOwnProperty.call(APP.perms, u.role));
}

function settings_() {
  const s = { businessName: "My business", taxRate: 0, currency: "$" };
  rowsOf_(APP.sheets.settings).forEach(r => {
    const key = String(r[0]).trim();
    if (key === "taxRate") s.taxRate = Number(r[1]) || 0;
    else if (key === "businessName" || key === "currency") s[key] = String(r[1]).trim() || s[key];
  });
  return s;
}

function activeProducts_() {
  return rowsOf_(APP.sheets.products)
    .filter(r => String(r[0]).trim() && String(r[3]).trim().toLowerCase() === "yes" && Number(r[2]) > 0)
    .map(r => ({ code: String(r[0]).trim().toUpperCase(), name: String(r[1]).trim(), price: Number(r[2]) }));
}

function productNames_() {
  const names = {};
  rowsOf_(APP.sheets.products).forEach(r => { names[String(r[0]).trim().toUpperCase()] = String(r[1]).trim(); });
  return names;
}

function orderRows_() {
  return rowsOf_(APP.sheets.orders).filter(r => String(r[OC.id]).trim());
}

function rowsOf_(name) {
  return sheet_(name).getDataRange().getValues().slice(1);
}

function sheet_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupBusiness() first.");
  return sh;
}
