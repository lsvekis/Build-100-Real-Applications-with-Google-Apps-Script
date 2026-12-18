# Project 60 — Guided exercises

## 1. Where access is enforced (understand)

**Objective:** Explain the two layers of access control.

**Instructions:** Read Code.gs and App.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which function decides the links?
2. Which function stops direct calls?
3. Where do prices come from?

<details><summary>Solution</summary>

requirePage_; no; Products.

**Why:** Navigation is convenience; the guard is security.

</details>

## 2. Smaller orders (modify)

**Objective:** Change a limit through configuration.

**Instructions:** Allow at most 20 per order by changing APP only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A quantity of 25 is refused.

**Hints:**

1. Look at the top of Code.gs.
2. maxQty.
3. 20.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxQty: 100,
```

with:

```javascript
  maxQty: 20,
```

**Why:** The message uses the same setting.

</details>

## 3. Change an order's status (build)

**Objective:** Add a guarded action.

**Instructions:** Add setOrderStatus(id, status): staff and admins may set Draft, Invoiced, Paid or Cancelled; viewers are refused by requirePage_("orders"); unknown IDs give "Order … was not found."

**Starting point:** the complete solution with the `sample` data

**Expected result:** O-1003 becomes Invoiced; Ben is refused.

**Hints:**

1. Start with requirePage_("orders").
2. Check the status against a list.
3. Find the row by ID and write column J.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the Settings page: validates and saves the business name and tax rate. Admins only. */
```

with:

```javascript
/** Called from the Orders page: staff and admins move an order to the next status. */
function setOrderStatus(id, status) {
  requirePage_("orders");
  const allowed = ["Draft", "Invoiced", "Paid", "Cancelled"];
  if (allowed.indexOf(status) < 0) throw new Error("Choose a status from the list.");
  const sh = sheet_(APP.sheets.orders);
  const values = sh.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[OC.id]).trim() === String(id || "").trim());
  if (i < 0) throw new Error("Order " + id + " was not found.");
  sh.getRange(i + 1, OC.status + 1).setValue(status);
  return id + " is now " + status + ".";
}

/** Called from the Settings page: validates and saves the business name and tax rate. Admins only. */
```

**Why:** Every new action starts with the guard.

</details>

## 4. Test the tax rounding (test)

**Objective:** Protect priceOrder() with a test.

**Instructions:** Add a test: priceOrder(1, 0.05, 0.13) gives { subtotal: 0.05, tax: 0.01, total: 0.06 } (0.0065 rounds up). Verify runs your tests on the real code and on a version that rounds tax down.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(priceOrder(1, 0.05, 0.13), { subtotal: 0.05, tax: 0.01, total: 0.06 }).
2. Cents are where money bugs hide.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("money and order numbers"
```

with:

```javascript
    test_("half a cent of tax rounds up", () => {
      assertEqual_(priceOrder(1, 0.05, 0.13), { subtotal: 0.05, tax: 0.01, total: 0.06 });
    }),
    test_("money and order numbers"
```

**Why:** Money rules need tests at the cent level.

</details>

## 5. A bookkeeper role (extend)

**Objective:** Extend the permission map.

**Instructions:** Add a bookkeeper role that may use the dashboard and settings but not orders. Change only APP.perms; the Users sheet decides who has it.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A bookkeeper can save settings but cannot create orders.

**Hints:**

1. Add bookkeeper: ["dashboard", "settings"].
2. roleFor() accepts any role in APP.perms.
3. No other code changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
admin: ["dashboard", "orders", "settings"] },
```

with:

```javascript
admin: ["dashboard", "orders", "settings"], bookkeeper: ["dashboard", "settings"] },
```

**Why:** A good permission map makes new roles a one-line change.

</details>

## Debugging investigations

### A viewer created an order

Ben is a viewer and has no Orders link, yet an order with By = ben@example.com appeared. He called createOrder() from the browser console after someone "cleaned up" the function.

**Expected:** Your role (viewer) cannot use orders.

**Actual:** The order is created for a viewer.

**Symptoms:**

- The Orders link is still hidden for viewers
- Only direct calls get through
- No error

**Hints:**

1. What does the page hide, and what does the server check?
2. Which helper should createOrder() call first?
3. Compare with listOrders().

<details><summary>Cause and fix</summary>

createOrder() no longer calls requirePage_(), so any visitor can call it directly even without the link

Hidden navigation is not access control. Every server function checks the role itself.

**Prevention:** Add a test case per action that calls it as a viewer.

</details>

### A $1 website audit

After a change to createOrder(), an order for two website audits was stored with a unit price of 1. The form had been edited in the browser.

**Expected:** Unit price 300, total $678.00

**Actual:** Unit price 1, total $2.26.

**Symptoms:**

- Only when the form carries a price
- Normal orders look fine
- No error

**Hints:**

1. Which values should the form be able to set?
2. Where is the unit price read?
3. What does the Products sheet say?

<details><summary>Cause and fix</summary>

The price is taken from the form when present, so anyone can set their own price

Prices, totals and anything with money are calculated on the server from trusted data.

**Prevention:** Keep the test that sends a forged price.

</details>

### Keiko lost admin rights

Keiko is listed as " Keiko@Example.com " with role " Admin ". Since users_() was changed she only gets No access.

**Expected:** Keiko is an admin

**Actual:** Keiko gets No access: You do not have access to this application.

**Symptoms:**

- Only Keiko's row
- Other users work
- No error for others

**Hints:**

1. What is her role cell exactly?
2. Which roles does APP.perms know?
3. How is the role cleaned now?

<details><summary>Cause and fix</summary>

The role is no longer trimmed and lower-cased, so " Admin " is not a key of APP.perms and her row is dropped

Normalize every value read from a sheet before comparing it with code constants.

**Prevention:** Keep a Users row with spaces and capitals in your test data.

</details>

## Experiments

1. **An invoice is paid** — Set Orders!J3 to Paid. Predict: O-1002's Status becomes Paid. How many Paid orders are in the report? Expected: Paid: 2 · $915.30
2. **A new name in Settings** — Set Settings!B2 to Northwind Design. Predict: Settings!B2 becomes "Northwind Design". What does the header show? Expected: The header and title change, no code edited.
3. **Promote the learner** — Set Users!B2 to admin. Predict: learner's role becomes admin in Users. How many links appear? Expected: A Settings link appears.
4. **Rename a page** — Change APP.pages.orders to "Sales". Predict: APP.pages.orders becomes "Sales". What does the second link read? Expected: The navigation shows Sales; the page key stays orders.
5. **Euros** — Set Settings!B4 to €. Predict: Settings currency becomes €. How does revenue read? Expected: "revenue":"€1,254.30"
