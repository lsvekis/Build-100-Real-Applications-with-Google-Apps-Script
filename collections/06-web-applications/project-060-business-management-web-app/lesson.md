# Project 60 — Complete Business Management Web Application

The collection's capstone: a small business management web app for a design studio. It has navigation between a Dashboard (reporting), an Orders page (data entry with validation) and a Settings page (configuration), with access controls from a Users sheet: viewers see the dashboard, staff also create orders, admins also change settings. The page only shows the links a role may use, but every server function checks the role again, and prices and tax are always calculated on the server from the Products and Settings sheets.

## Architecture

- **Route by role** — Links only for permitted pages. (input: ?page= and the visitor; output: A permitted page, denied or noaccess)
- **Guard every action** — Hidden links are not security. (input: A server call; output: Allowed or an error)
- **Order entry** — Prices from Products, tax from Settings. (input: The order form; output: A priced Draft order)
- **Configuration** — Admins only, validated. (input: The Settings form; output: Updated Settings rows)
- **Reporting** — Any known user. (input: Orders; output: Totals by status and product)

## Code walkthrough

### 1. Pages by role (Code.gs lines 48–52)

```javascript
function pageFor(e, role) {
  if (role === "none") return "noaccess";
  const key = String((e && e.parameter && e.parameter.page) || "dashboard").trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(APP.pages, key)) return "dashboard";
  return can(role, key) ? key : "denied";
```

doGet() finds the visitor's role in the Users sheet and asks pageFor() which page to show. Unknown people get the No access page, unknown page names fall back to the Dashboard, and a page the role may not use becomes Not available. The navigation only lists the pages can() allows.

- **Why:** People see a clean app with only what they may use.
- **Input:** ?page=orders, viewer
- **Output:** "denied"
- **Watch out:** This only controls what is shown; the server functions must check again (investigation 1).
- **Modify it:** Send viewers who ask for Orders to the Dashboard with a message.

### 2. Every action checks the role (Code.gs lines 191–196)

```javascript
function requirePage_(page) {
  const email = email_();
  const role = roleFor(email, users_());
  if (role === "none") throw new Error("You do not have access to this application. Ask an administrator to add you to Users.");
  if (!can(role, page)) throw new Error("Your role (" + role + ") cannot use " + page + ".");
  return email;
```

Any visitor can call any public server function from the browser console, whatever links the page shows. So getReport(), listOrders(), createOrder() and saveSettings() all start with requirePage_(), which looks up the role again on the server and throws for unknown people and roles without that page. It ends in _, so the browser cannot call it.

- **Why:** The server is the only place where access control is real.
- **Input:** ben (viewer) → createOrder
- **Output:** Your role (viewer) cannot use orders.
- **Watch out:** One function without the guard is enough to bypass everything (investigation 1).
- **Modify it:** Log refused calls to a sheet for the owner.

### 3. Prices from the server (Code.gs lines 113–127)

```javascript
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
```

The form only supplies a customer, a product code and a quantity. The unit price comes from the active product in Products and the tax rate from Settings; priceOrder() rounds subtotal, tax and total to cents. The order number is chosen under the lock and the visitor's email is stored as By.

- **Why:** A price typed or changed in the browser can never reach the sheet.
- **Input:** Harbour Books, P-200 × 2 (form price "1" ignored)
- **Output:** O-1004: $600 + $78 = $678.00
- **Watch out:** Reading the price from the form lets anyone set their own price (investigation 2).
- **Modify it:** Add a discount that only admins may apply.

### 4. Configuration in a sheet, edited by admins (Code.gs lines 134–152)

```javascript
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
```

Only admins pass requirePage_("settings"). The business name must be present and short, and the tax rate a number between 0 and maxTaxRate. Each key is updated in place in the Settings sheet (or added if missing), so the next order and the next report use the new values without a code change or a new deployment.

- **Why:** Business rules change more often than code.
- **Input:** { businessName: "Northwind Design", taxRate: "0.15" }
- **Output:** Settings B2 and B3 updated
- **Watch out:** Accepting 13 instead of 0.13 would charge 1300% tax; the range check stops it.
- **Modify it:** Let admins change the currency too.

### 5. The report (Code.gs lines 69–91)

```javascript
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
```

Any known user may see the report. Orders are totalled overall, by status (with counts) and by product name looked up in Products. Money is formatted on the server with the currency from Settings; empty statuses count as Draft.

- **Why:** The bookkeeper gets the numbers without seeing or changing the sheet.
- **Input:** 3 orders
- **Output:** $1,254.30; Draft, Invoiced, Paid; Logo design first
- **Watch out:** Unknown product codes would show as codes; that is visible rather than hidden.
- **Modify it:** Add revenue by customer.

## Guided build

1. **Look at the four sheets** — Open the Data tab: Users, Settings, Products and Orders. Open App.html in the Code tab. Expected: What may ben@example.com do? Checkpoint: The business data is loaded
2. **Permissions** — Write can(). Click Check Step: a viewer asks for Orders and calls createOrder() directly. Expected: Not available, and the call is refused. Checkpoint: Roles are enforced
3. **Price orders** — Write priceOrder(). Click Check Step: it creates Harbour Books' order with a forged price in the form. Expected: $600 + $78 = $678.00 from Products and Settings. Checkpoint: Orders are priced on the server
4. **The report** — Write getReport(). Click Check Step, then Run Application and move between the pages. Expected: 3 orders, $1,254.30, by status and by product. Checkpoint: The dashboard gets its report

## Reflection

- Which process in your team runs on a shared spreadsheet that everyone can edit?
- Which roles does it need, and what may each do?
- Which values must only ever be calculated on the server?
- What should admins be able to change without a developer?
- How will you test a new version before people use it?

