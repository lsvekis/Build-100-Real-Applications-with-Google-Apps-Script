# Project 10 — Questions and answers

## 1. Why is the revenue target stored in Script Properties instead of in DASHBOARD_CONFIG?

_concept · mc_

- A) People can change it from the menu without editing code
- B) Properties are faster
- C) Constants cannot hold numbers
- D) It is required for menus

**Answer:** A) People can change it from the menu without editing code

**Explanation:** The config holds the default; the property holds the current value chosen by a person.

**Common misreading:** Properties store strings, so the value is converted with Number().

**Related concept:** Persistent settings · code section `h2`

## 2. Why are bad rows listed on Data Issues instead of simply skipped?

_concept · mc_

- A) So people can see and fix them; skipped rows would make the dashboard look right when it is not
- B) To make the dashboard longer
- C) Because Apps Script cannot skip rows
- D) To slow down the refresh

**Answer:** A) So people can see and fix them; skipped rows would make the dashboard look right when it is not

**Explanation:** Every issue has a sheet and row number, which makes it a to-do item.

**Common misreading:** Skipping bad data silently is not the same as handling it.

**Related concept:** Data quality · code section `h3`

## 3. What does lock.tryLock(10000) return if another refresh is still running after 10 seconds?

_method · mc_

- A) false
- B) true
- C) It throws immediately
- D) null

**Answer:** A) false

**Explanation:** tryLock returns false; waitLock would throw instead.

**Common misreading:** tryLock does not stop the other run; it only waits for it.

**Related concept:** LockService · code section `h2`

## 4. In addItem("Refresh dashboard", "refreshDashboard"), what is the second argument?

_method · mc_

- A) The name of the function to run, as a string
- B) The function itself
- C) The menu's name
- D) A keyboard shortcut

**Answer:** A) The name of the function to run, as a string

**Explanation:** Menus store the name and look the function up when clicked.

**Common misreading:** Passing the function itself (without quotes) does not work.

**Related concept:** Menus · code section `h1`

## 5. If O-1004 (3,100, Processing) changes to Cancelled, what is the revenue?

_prediction · predict_

**Answer:** 5150

**Explanation:** 8250 − 3100.

**Common misreading:** Processing orders count as revenue in this dashboard; cancelled ones do not.

**Related concept:** Revenue rules · code section `h3`

## 6. T-503 was opened on 10 March. How many whole days old is it at 09:00 on 16 March?

_prediction · predict_

**Answer:** 6

**Explanation:** 6 days and 9 hours, rounded down by Math.floor.

**Common misreading:** Partial days are not rounded up.

**Related concept:** Date arithmetic · code section `h3`

## 7. Running refreshDashboard from a time-driven trigger works, but setRevenueTarget from a trigger fails. Why?

_debugging · error_

- A) Ui.prompt needs a person using the spreadsheet; triggers have no user interface
- B) Properties cannot be written by triggers
- C) The lock is held
- D) Menus are missing

**Answer:** A) Ui.prompt needs a person using the spreadsheet; triggers have no user interface

**Explanation:** Ui methods only work when someone has the file open.

**Common misreading:** refreshDashboard uses toast(), which is simply ignored without a user; prompts cannot be.

**Related concept:** UI context · code section `h5`

## 8. Why does buildDashboard() receive now and tz as parameters?

_architecture · mc_

- A) Tests can use a fixed moment and time zone, so results never depend on when they run
- B) new Date() is unavailable inside it
- C) It saves memory
- D) Apps Script requires it

**Answer:** A) Tests can use a fixed moment and time zone, so results never depend on when they run

**Explanation:** Tests.gs passes NOW = 16 March 2026 09:00.

**Common misreading:** Hidden inputs like the current time make tests flaky.

**Related concept:** Pure functions · code section `h3`

## 9. Complete the menu line to add a snapshot item: .addItem("Save snapshot", ____)

_modification · complete_

**Answer:** "saveSnapshot"

**Explanation:** The function name as a string.

**Common misreading:** The label and the function name are different things.

**Related concept:** Menus · code section `h1`

## 10. Which two or three lists in your work would you combine into one dashboard, and which metric would go first?

_transfer · short_

**Answer:** For example: projects and timesheets (hours vs budget), donations and events (revenue by campaign), enrollments and attendance (at-risk students), purchase orders and invoices (unpaid amounts).

**Explanation:** The same structure (sources → validated metrics → issues → dashboard) applies to any operational reporting.

**Common misreading:** A dashboard is more than a chart: rules and data quality come first.

**Related concept:** Pattern transfer · code section `h3`

**Self-assessment rubric:**

- Names at least two related data sources
- Names a headline metric and its target
- Says which data problems should be listed

