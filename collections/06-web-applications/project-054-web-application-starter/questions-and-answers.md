# Project 54 — Questions and answers

## 1. Which Apps Script projects need a web app deployment?

_concept · mc_

- A) Only those that people open by URL, such as doGet() web apps
- B) Every project
- C) Every project with a menu
- D) Every project that uses HtmlService

**Answer:** A) Only those that people open by URL, such as doGet() web apps

**Explanation:** Menus, sidebars, dialogs and triggers work without one.

**Common misreading:** Deployment is not needed to run code.

**Related concept:** Deployment · code section `h1`

## 2. A web app is deployed with Execute as: Me. Whose permissions does the code use?

_concept · mc_

- A) The deployer's, for every visitor
- B) Each visitor's
- C) Nobody's
- D) The spreadsheet owner's only when they are online

**Answer:** A) The deployer's, for every visitor

**Explanation:** Execute as me.

**Common misreading:** Visitors do not need access to the spreadsheet.

**Related concept:** Execution identity · code section `h1`

## 3. How does doGet() read ?page=schedule?

_method · mc_

- A) e.parameter.page
- B) e.query.page
- C) location.search
- D) ScriptApp.getParameter("page")

**Answer:** A) e.parameter.page

**Explanation:** The event object.

**Common misreading:** location belongs to the browser.

**Related concept:** Event object · code section `h2`

## 4. Which call gives the web app's own URL for links?

_method · mc_

- A) ScriptApp.getService().getUrl()
- B) SpreadsheetApp.getUrl()
- C) HtmlService.getUrl()
- D) Session.getUrl()

**Answer:** A) ScriptApp.getService().getUrl()

**Explanation:** The service URL.

**Common misreading:** Not the spreadsheet's URL.

**Related concept:** Links · code section `h4`

## 5. Someone opens …/exec?page=Constructor. Which page key does pageFrom() return?

_prediction · predict_

**Answer:** notfound

**Explanation:** hasOwnProperty ignores inherited names.

**Common misreading:** constructor exists on every object, but not as an own key.

**Related concept:** Routing · code section `h2`

## 6. You save new code but do not create a new deployment version. Does …/exec show the change?

_prediction · predict_

**Answer:** No

**Explanation:** /exec runs the deployed version; /dev runs saved code.

**Common misreading:** Saving is not publishing.

**Related concept:** Versions · code section `h1`

## 7. Clicking Run on doGet gives Cannot read properties of undefined (reading 'parameter'). What is wrong?

_debugging · mc_

- A) e is undefined without a request; the code must guard it
- B) The deployment is missing
- C) The sheet is empty
- D) HtmlService is disabled

**Answer:** A) e is undefined without a request; the code must guard it

**Explanation:** Guard e.

**Common misreading:** The deployed app may still work.

**Related concept:** Debugging · code section `h2`

## 8. Why are styles and scripts in Styles.html and Script.html instead of Page.html?

_architecture · mc_

- A) Each part has one job and can be shared by every page through include()
- B) Apps Script requires three files
- C) It runs faster on the server
- D) CSS cannot be in a template

**Answer:** A) Each part has one job and can be shared by every page through include()

**Explanation:** Separation and reuse.

**Common misreading:** One file works, but grows hard to read.

**Related concept:** Structure · code section `h4`

## 9. Complete the line so the tab shows the page title: return template.evaluate().____(pageTitle(page));

_modification · complete_

**Answer:** setTitle

**Explanation:** HtmlOutput.setTitle().

**Common misreading:** Not <title> in the template; Apps Script sets the tab title.

**Related concept:** HtmlOutput · code section `h1`

## 10. Which page from one of your spreadsheets would you publish as a small web app, and who should have access?

_transfer · short_

**Answer:** A room schedule for the whole organization, a status page for one team, a price list for staff only.

**Explanation:** The smallest audience that needs it.

**Common misreading:** Anyone is rarely the right choice for internal data.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names the data
- Chooses Execute as
- Chooses Who has access

