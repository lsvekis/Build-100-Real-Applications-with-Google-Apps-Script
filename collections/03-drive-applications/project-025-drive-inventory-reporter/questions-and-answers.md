# Project 25 — Questions and answers

## 1. Why does every query start with trashed = false?

_concept · mc_

- A) Drive search includes files in the trash unless the query excludes them
- B) It makes the search faster
- C) searchFiles() requires a first term
- D) To hide shared files

**Answer:** A) Drive search includes files in the trash unless the query excludes them

**Explanation:** Trashed files still exist until deleted.

**Common misreading:** The trash is not empty space; search still sees it.

**Related concept:** Queries · code section `h2`

## 2. Why is the inventory a snapshot?

_concept · mc_

- A) It shows Drive as it was when the script ran; later changes appear only after the next run
- B) Sheets cannot store links
- C) Drive blocks live views
- D) It is cached for a day

**Answer:** A) It shows Drive as it was when the script ran; later changes appear only after the next run

**Explanation:** Run it again, or on a trigger, to refresh.

**Common misreading:** A sheet is not connected to Drive.

**Related concept:** Snapshots · code section `h5`

## 3. What does Folder.searchFiles(q) search?

_method · mc_

- A) Only the files directly in that folder
- B) That folder and all subfolders
- C) The whole Drive
- D) Only Google Docs

**Answer:** A) Only the files directly in that folder

**Explanation:** That is why collectItems_() uses a queue.

**Common misreading:** Children means direct children.

**Related concept:** Scope · code section `h4`

## 4. Which File method gives the date used for Age (Days)?

_method · mc_

- A) getLastUpdated()
- B) getDateCreated()
- C) getSize()
- D) getUrl()

**Answer:** A) getLastUpdated()

**Explanation:** Stale means not changed recently.

**Common misreading:** Created date says nothing about use.

**Related concept:** Dates · code section `h5`

## 5. What does quote_("O'Brien") return?

_prediction · predict_

**Answer:** O\'Brien

**Explanation:** The quote is escaped with a backslash.

**Common misreading:** Doubling the quote ('') is SQL, not the Drive query language.

**Related concept:** Escaping · code section `h3`

## 6. With Type PDF and nothing else, what query is logged?

_prediction · predict_

**Answer:** trashed = false and mimeType = 'application/pdf'

**Explanation:** One term per filter that is set.

**Common misreading:** Empty filters add nothing.

**Related concept:** Composition · code section `h2`

## 7. The run stops with Invalid argument: q (unclosed quote). What do you check first?

_debugging · error_

- A) Whether a filter value contains a quote that is not escaped
- B) The folder ID
- C) The stale limit
- D) The sheet names

**Answer:** A) Whether a filter value contains a quote that is not escaped

**Explanation:** Investigation 2.

**Common misreading:** The query text is in the log; read it.

**Related concept:** Escaping · code section `h3`

## 8. Why is inventoryRow() built from a plain info object instead of a File?

_architecture · mc_

- A) It can be tested with plain values, without Drive
- B) File objects cannot be read twice
- C) Apps Script requires it
- D) It runs faster

**Answer:** A) It can be tested with plain values, without Drive

**Explanation:** Drive calls stay in one place.

**Common misreading:** Pure functions are easier to trust.

**Related concept:** Testability · code section `h5`

## 9. Complete the term that finds starred files: parts.push("starred = ____")

_modification · complete_

**Answer:** true

**Explanation:** starred is a true/false field.

**Common misreading:** Values like true are not quoted.

**Related concept:** Query terms · code section `h2`

## 10. What other collection would you turn into a filtered spreadsheet inventory?

_transfer · short_

**Answer:** Gmail threads with a label, calendar events in a quarter, form responses, users in a domain, YouTube videos in a channel.

**Explanation:** Filters → query → rows → summary works for many services.

**Common misreading:** Most Google services have a search method.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the collection
- Names two filters
- Says what stale or flagged means there

