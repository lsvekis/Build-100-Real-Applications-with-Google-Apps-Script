# Project 60 — Questions and answers

## 1. Why must createOrder() check the role if viewers never see the Orders link?

_concept · mc_

- A) Any visitor can call public server functions directly, for example from the browser console
- B) Links can break
- C) Apps Script requires it
- D) To make it slower

**Answer:** A) Any visitor can call public server functions directly, for example from the browser console

**Explanation:** Defense in depth.

**Common misreading:** Hidden is not protected.

**Related concept:** Security · code section `h2`

## 2. Why are the tax rate and business name in a Settings sheet?

_concept · mc_

- A) Admins can change them in the app without editing code or publishing a new version
- B) Code cannot hold numbers
- C) Sheets are faster
- D) To hide them

**Answer:** A) Admins can change them in the app without editing code or publishing a new version

**Explanation:** Configuration as data.

**Common misreading:** A code change needs a new deployment version.

**Related concept:** Configuration · code section `h4`

## 3. Where does createOrder() get the unit price?

_method · mc_

- A) From the active product in the Products sheet
- B) From the form
- C) From the Settings sheet
- D) From the last order

**Answer:** A) From the active product in the Products sheet

**Explanation:** Trusted data only.

**Common misreading:** The form is never trusted for money.

**Related concept:** Trust boundaries · code section `h3`

## 4. What does pageFor() return for a viewer asking for ?page=settings?

_method · mc_

- A) "denied"
- B) "settings"
- C) "dashboard"
- D) "noaccess"

**Answer:** A) "denied"

**Explanation:** Known page, not permitted.

**Common misreading:** noaccess is for unknown people.

**Related concept:** Routing · code section `h1`

## 5. 3 × Social media pack (120) with tax 0.13. What is the total?

_prediction · predict_

**Answer:** 406.80

**Explanation:** 360 + 46.80.

**Common misreading:** Tax on the subtotal.

**Related concept:** Money · code section `h3`

## 6. dana@example.com is not in Users. Which page does she get?

_prediction · predict_

**Answer:** noaccess

**Explanation:** Unknown people get nothing.

**Common misreading:** Not the dashboard.

**Related concept:** Access control · code section `h1`

## 7. An order was stored with a unit price that is not in Products. What do you check first?

_debugging · mc_

- A) Whether createOrder() reads any money value from the form
- B) The CSS
- C) The Users sheet
- D) The deployment URL

**Answer:** A) Whether createOrder() reads any money value from the form

**Explanation:** Trust boundary.

**Common misreading:** Products is probably fine.

**Related concept:** Debugging · code section `h3`

## 8. Why does one APP.perms map control both the links and the guards?

_architecture · mc_

- A) Navigation and enforcement can never disagree
- B) It is shorter
- C) Apps Script requires one map
- D) To support more pages

**Answer:** A) Navigation and enforcement can never disagree

**Explanation:** One source of truth.

**Common misreading:** Two lists drift apart.

**Related concept:** Design · code section `h2`

## 9. Complete the first line of a new staff action: const email = ____("orders");

_modification · complete_

**Answer:** requirePage_

**Explanation:** The guard.

**Common misreading:** Not can(), which only answers.

**Related concept:** Authorization · code section `h2`

## 10. Which process in your work could become an app like this, and which roles would it need?

_transfer · short_

**Answer:** Event bookings (viewer, organizer, admin); equipment loans (borrower, technician, manager); timesheets (employee, approver, payroll).

**Explanation:** Any multi-person process.

**Common misreading:** Not only orders.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names the pages
- Names three roles and what each may do
- Names the configuration

