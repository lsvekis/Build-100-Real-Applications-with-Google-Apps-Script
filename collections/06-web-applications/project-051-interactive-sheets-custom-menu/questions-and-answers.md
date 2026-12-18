# Project 51 — Questions and answers

## 1. Why does the menu appear without anyone running a function?

_concept · mc_

- A) onOpen() is a simple trigger that runs when an editor opens the spreadsheet
- B) Menus are saved in the sheet
- C) Apps Script adds menus for every function
- D) A time trigger adds it

**Answer:** A) onOpen() is a simple trigger that runs when an editor opens the spreadsheet

**Explanation:** Simple triggers run on events.

**Common misreading:** The function name onOpen is what makes it a trigger.

**Related concept:** Simple triggers · code section `h1`

## 2. Why does every action end with a toast or an alert?

_concept · mc_

- A) People cannot see the script, so feedback tells them what happened
- B) Apps Script requires it
- C) To log the run
- D) To save the sheet

**Answer:** A) People cannot see the script, so feedback tells them what happened

**Explanation:** Feedback builds trust.

**Common misreading:** Silence looks like nothing happened.

**Related concept:** Feedback · code section `h4`

## 3. Which call nests a Settings menu inside Task Tools?

_method · mc_

- A) menu.addSubMenu(ui.createMenu("Settings").addItem(…))
- B) menu.addMenu("Settings")
- C) ui.createSubMenu("Settings")
- D) menu.addItem("Settings", menu2)

**Answer:** A) menu.addSubMenu(ui.createMenu("Settings").addItem(…))

**Explanation:** addSubMenu() takes a Menu.

**Common misreading:** The submenu is built with createMenu().

**Related concept:** Submenus · code section `h1`

## 4. Which call colours a whole block of cells in one write?

_method · mc_

- A) range.setBackgrounds(colours)
- B) range.setBackground(colours)
- C) sheet.colour(range)
- D) range.fill(colours)

**Answer:** A) range.setBackgrounds(colours)

**Explanation:** A 2D array of colours.

**Common misreading:** setBackground() sets one colour for all cells.

**Related concept:** Batch writes · code section `h3`

## 5. Today is 16 March. A task is due 16 March and Open. Is it overdue? (yes or no)

_prediction · predict_

**Answer:** no

**Explanation:** Due before today only.

**Common misreading:** Due today is not late yet.

**Related concept:** Dates · code section `h2`

## 6. Someone types t03 in the Mark a task done prompt. Which task is found?

_prediction · predict_

**Answer:** T-3

**Explanation:** normalizeId().

**Common misreading:** Leading zeros are dropped.

**Related concept:** Input handling · code section `h4`

## 7. A menu item says Script function not found. What do you check first?

_debugging · mc_

- A) The function name in addItem() against the real function name
- B) The spreadsheet's sharing
- C) The time zone
- D) The colour

**Answer:** A) The function name in addItem() against the real function name

**Explanation:** Names are strings.

**Common misreading:** The menu itself built fine.

**Related concept:** Debugging · code section `h1`

## 8. Why are isOverdue(), compareDue() and summarize() separate from the menu functions?

_architecture · mc_

- A) They take plain values, so they can be tested without a spreadsheet or a person clicking
- B) Menus cannot call long functions
- C) To use less memory
- D) Apps Script requires helpers

**Answer:** A) They take plain values, so they can be tested without a spreadsheet or a person clicking

**Explanation:** Pure helpers are testable.

**Common misreading:** Menu functions need a user; helpers do not.

**Related concept:** Testable design · code section `h5`

## 9. Complete the menu line: .addItem("Show summary", "____")

_modification · complete_

**Answer:** showSummary

**Explanation:** The function's name as text.

**Common misreading:** No parentheses.

**Related concept:** Menus · code section `h1`

## 10. Which menu would help in one of your own spreadsheets?

_transfer · short_

**Answer:** Archive finished rows, send a selection to a report sheet, apply standard formatting, insert a timestamp, refresh imported data.

**Explanation:** Any repeated chore.

**Common misreading:** Menus are for everyone, not only developers.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names the sheet
- Names two actions
- Says what feedback each gives

