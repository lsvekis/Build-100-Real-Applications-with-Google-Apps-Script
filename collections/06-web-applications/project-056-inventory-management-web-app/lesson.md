# Project 56 — Interactive Inventory Management Web Application

An inventory web app for an Items sheet with a Movements log. People search items, filter to low stock, create items and record stock movements with a reason. Received always adds, Sold and Damaged always remove, Count correction can go either way, and stock can never go below zero. Every change is written to Movements with who made it and the new balance, under a script lock.

## Architecture

- **Serve the page** — The page loads items afterwards. (input: A visit, maybe ?low=1; output: Inventory.html)
- **Search and flag low stock** — qty <= reorder level. (input: Items sheet; output: Items with low flags and counts)
- **Movement rules** — The reason decides the sign. (input: SKU, reason, quantity; output: A signed change)
- **Lock and apply** — Never below zero. (input: The change; output: A new balance)
- **Write and log** — Every number is explained. (input: The balance; output: Items updated, a Movements row)

## Code walkthrough

### 1. One submit helper, two server functions (InventoryJs.html lines 37–46)

```javascript
  function submit(formId, buttonId, fn) {
    var form = document.getElementById(formId);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var button = document.getElementById(buttonId);
      button.disabled = true;
      say("Saving…");
      google.script.run
        .withSuccessHandler(function (res) { button.disabled = false; form.reset(); say(res.message); load(); })
        .withFailureHandler(function (err) { button.disabled = false; say(err.message, true); })[fn](form);
```

Both forms behave the same way in the browser: stop the normal submit, disable the button, send the form and show the answer. Only the server function differs, so its name is passed in and called with bracket notation: google.script.run…["adjustStock"](form).

- **Why:** One tested pattern for every form on the page.
- **Input:** submit("move-form", "move-btn", "adjustStock")
- **Output:** A message and a reloaded table
- **Watch out:** A typo in the function name only fails when the button is clicked: Script function not found.
- **Modify it:** Keep the SKU after a movement so several can be recorded quickly.

### 2. Search and low-stock counts (Code.gs lines 36–43)

```javascript
function searchItems(query, lowOnly) {
  const all = itemRows_().map(toItem);
  const words = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = all
    .filter(it => words.every(w => [it.sku, it.name, it.category, it.location].join(" ").toLowerCase().indexOf(w) >= 0))
    .filter(it => !lowOnly || it.low)
    .sort((a, b) => a.sku.localeCompare(b.sku));
  return { items: items, shown: items.length, total: all.length, low: all.filter(it => it.low).length };
```

Every row with a SKU becomes a plain item with a low flag (quantity at or below the reorder level). The search needs every word somewhere in SKU, name, category or location; the low-stock filter is a second filter; the low count is always over all items, so the badge does not change while searching.

- **Why:** The table, the filter and the badge come from one call.
- **Input:** "cables", false
- **Output:** CBL-101 and HDM-120; low 3
- **Watch out:** < instead of <= misses items exactly at their level (investigation 3).
- **Modify it:** Sort low items first.

### 3. The reason decides the sign (Code.gs lines 94–106)

```javascript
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
```

The reason must come from INV.reasons, and the quantity must be a whole number other than 0, no larger than maxChange. Then the server sets the sign itself: Sold and Damaged always remove, Received always adds, and only a Count correction keeps the sign that was typed.

- **Why:** Typing 5 or -5 for a sale gives the same, correct result.
- **Input:** { reason: "Sold", change: "5" }
- **Output:** change: -5
- **Watch out:** Forgetting Sold in the rule adds stock on every sale (investigation 2).
- **Modify it:** Add a Returned reason that adds stock.

### 4. Lock, then apply the change (Code.gs lines 62–75)

```javascript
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
```

Inside withLock_() the sheet is read fresh, the SKU is found, applyChange() computes the new balance or refuses it, the quantity is written and the movement is logged with the balance. Because the read and the write happen under one lock, two sales at the same moment cannot both use the same stock.

- **Why:** The check and the write must be one step for everyone.
- **Input:** KBD-210, +10
- **Output:** Items!D4 = 16 and a Movements row
- **Watch out:** Reading the quantity before taking the lock lets two sales oversell.
- **Modify it:** Return the item's new low status to colour the row without reloading.

### 5. Never below zero (Code.gs lines 110–113)

```javascript
function applyChange(qty, change) {
  const balance = qty + change;
  if (balance < 0) throw new Error("Only " + qty + " in stock: cannot remove " + Math.abs(change) + ".");
  return balance;
```

applyChange() is a small pure function: it adds the change and throws a clear message if the result would be negative. Because it is pure it is easy to test, and because it throws, nothing is written or logged when the rule is broken.

- **Why:** The most important rule lives in one tested place.
- **Input:** 3, -5
- **Output:** Error: Only 3 in stock: cannot remove 5.
- **Watch out:** Clamping to zero instead of refusing hides real mistakes (investigation 1).
- **Modify it:** Allow negative stock for back-orders only when a setting is on.

## Guided build

1. **Look at the inventory** — Open the Data tab: Items and Movements. Open Inventory.html in the Code tab. Expected: Which items are at or below their reorder level? Checkpoint: The inventory is loaded
2. **Search items** — Write searchItems(). Click Check Step: it lists everything, then searches for cables. Expected: 5 items with 3 low; 2 cables. Checkpoint: The page gets the right items
3. **Movement rules** — Write validateAdjustment(). Click Check Step: it receives 10 keyboards and sells 2 monitors typed as a positive number. Expected: KBD-210 is 16; MON-300 is 10. Checkpoint: Movements change stock the right way
4. **Never below zero** — Write applyChange(). Click Check Step, then Run Application and record movements in the simulated web app. Expected: Selling 5 of 3 mice is refused and nothing is logged. Checkpoint: Stock cannot go negative

## Reflection

- Which numbers in your sheets change without anyone knowing why?
- Which reasons should be allowed to change them?
- What must never happen, whatever is typed?
- Who should be able to record movements?
- How long should the log be kept?

