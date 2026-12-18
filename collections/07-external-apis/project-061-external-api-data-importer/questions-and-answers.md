# Project 61 — Questions and answers

## 1. Why is muteHttpExceptions set to true?

_concept · mc_

- A) So the code can read the status code and decide what message to show
- B) To hide errors from the log
- C) To make requests faster
- D) To skip authorization

**Answer:** A) So the code can read the status code and decide what message to show

**Explanation:** The response comes back even for 404 or 500.

**Common misreading:** Muting does not ignore errors; the code still checks.

**Related concept:** Error handling · code section `h2`

## 2. Why is the Users sheet cleared only after the response is checked?

_concept · mc_

- A) A failed request then leaves yesterday's data in place
- B) clearContents() needs the data first
- C) It is faster
- D) Sheets require it

**Answer:** A) A failed request then leaves yesterday's data in place

**Explanation:** Safe ordering.

**Common misreading:** Clearing first loses data on every failure.

**Related concept:** Safe ordering · code section `h5`

## 3. Which call gives the body of the response as text?

_method · mc_

- A) response.getContentText()
- B) response.getBody()
- C) response.text()
- D) response.json()

**Answer:** A) response.getContentText()

**Explanation:** HTTPResponse.getContentText().

**Common misreading:** text() and json() belong to the browser's fetch API.

**Related concept:** HTTPResponse · code section `h2`

## 4. Which manifest setting limits the addresses a script may call?

_method · mc_

- A) urlFetchWhitelist
- B) oauthScopes
- C) allowedHosts
- D) webapp.access

**Answer:** A) urlFetchWhitelist

**Explanation:** A list of https prefixes.

**Common misreading:** Scopes say what kind of access, not which addresses.

**Related concept:** Manifest · code section `h2`

## 5. getPath({ company: null }, "company.name") returns what?

_prediction · predict_

**Answer:** undefined

**Explanation:** The null check stops the walk.

**Common misreading:** Not an error.

**Related concept:** Null safety · code section `h3`

## 6. cellValue({ lat: "1" }) writes what text into the cell?

_prediction · predict_

**Answer:** {"lat":"1"}

**Explanation:** Objects become JSON.

**Common misreading:** Not the text “object Object”.

**Related concept:** Flattening · code section `h4`

## 7. The import fails with "Unexpected token <" in the log. What do you suspect first?

_debugging · mc_

- A) The API returned an HTML page (an error or login page) instead of JSON
- B) A column path is wrong
- C) The sheet is protected
- D) The time zone

**Answer:** A) The API returned an HTML page (an error or login page) instead of JSON

**Explanation:** < is the start of HTML.

**Common misreading:** Check the response before parsing.

**Related concept:** Debugging · code section `h2`

## 8. Why are the address and columns in a sheet rather than in Code.gs?

_architecture · mc_

- A) People can change what is imported without editing code
- B) Sheets are faster
- C) UrlFetchApp needs it
- D) To hide them

**Answer:** A) People can change what is imported without editing code

**Explanation:** Configuration.

**Common misreading:** Secrets do not belong in sheets (Project 70).

**Related concept:** Configuration · code section `h1`

## 9. Complete the check: if (code !== ____) throw new Error(…);

_modification · complete_

**Answer:** 200

**Explanation:** Only OK continues.

**Common misreading:** Not >= 500.

**Related concept:** Status codes · code section `h2`

## 10. Name another documented API whose list you could import with these settings, and which columns you would choose.

_transfer · short_

**Answer:** For example JSONPlaceholder /todos (userId, title, completed), an internal REST endpoint, a public open-data portal.

**Explanation:** Same importer, new settings.

**Common misreading:** Check the API's terms first.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a documented API
- Gives dotted paths
- Mentions keys or terms if needed

