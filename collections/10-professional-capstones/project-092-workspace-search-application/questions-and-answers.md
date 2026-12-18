# Project 92 — Questions and answers

## 1. Why does the sidebar send only the search words?

_concept · mc_

- A) So the server, not the browser, decides which sources may be searched
- B) To save bandwidth
- C) Because google.script.run takes one argument
- D) To hide the results

**Answer:** A) So the server, not the browser, decides which sources may be searched

**Explanation:** Server-side limits.

**Common misreading:** Hidden fields can still be changed.

**Related concept:** Least privilege · code section `h1`

## 2. Why show evidence instead of a generated summary?

_concept · mc_

- A) People can see the exact words in the source and judge the result
- B) Summaries are not allowed in Apps Script
- C) Evidence is shorter
- D) Gmail requires it

**Answer:** A) People can see the exact words in the source and judge the result

**Explanation:** Copied, not invented.

**Common misreading:** A summary can say what the source does not.

**Related concept:** Evidence · code section `h5`

## 3. Which call searches only inside one folder?

_method · mc_

- A) DriveApp.getFolderById(id).searchFiles(q)
- B) DriveApp.searchFiles(q)
- C) DriveApp.getFiles()
- D) Drive.Files.list()

**Answer:** A) DriveApp.getFolderById(id).searchFiles(q)

**Explanation:** Folder.searchFiles.

**Common misreading:** DriveApp.searchFiles searches all of Drive.

**Related concept:** Drive search · code section `h3`

## 4. Which Gmail query finds threads labelled clients that mention parental or leave?

_method · mc_

- A) label:clients {parental leave}
- B) clients parental leave
- C) label=clients AND (parental OR leave)
- D) in:clients parental-leave

**Answer:** A) label:clients {parental leave}

**Explanation:** { } is a group of alternatives.

**Common misreading:** Gmail is not SQL.

**Related concept:** Gmail search · code section `h3`

## 5. What score does rank_("Leave policy", "no match here", ["leave"]) return?

_prediction · predict_

**Answer:** 3

**Explanation:** Title only.

**Common misreading:** The title counts 3, not 1.

**Related concept:** Ranking · code section `h4`

## 6. What does terms_("Is it OK?") do? (returns or throws)

_prediction · predict_

**Answer:** throws

**Explanation:** No word of three letters is left.

**Common misreading:** An empty search would search nothing.

**Related concept:** Validation · code section `h2`

## 7. Results come from a source marked No. What do you read first?

_debugging · mc_

- A) The Allowed check in sourcesFrom_()
- B) The ranking
- C) The sidebar CSS
- D) The Search Log

**Answer:** A) The Allowed check in sourcesFrom_()

**Explanation:** The allow list.

**Common misreading:** The sidebar cannot choose sources.

**Related concept:** Allow lists · code section `h2`

## 8. Why does the Search Log keep the words and the count but not the results?

_architecture · mc_

- A) Copying results would put private content into a sheet more people may read
- B) Sheets cannot hold links
- C) To save time
- D) Results change

**Answer:** A) Copying results would put private content into a sheet more people may read

**Explanation:** Log what you need.

**Common misreading:** More logging is not always safer.

**Related concept:** Privacy · code section `h1`

## 9. Complete the safe rendering: el.appendChild(document.__(text.slice(i)));

_modification · complete_

**Answer:** createTextNode

**Explanation:** Text, never HTML.

**Common misreading:** innerHTML runs tags.

**Related concept:** XSS · code section `h5`

## 10. Describe a search your team needs: the allowed sources, the words people use, what counts as evidence and what you would log.

_transfer · short_

**Answer:** For example IT support: the Runbooks folder and the it-alerts label; words like VPN or printer; the matching line of a runbook; log the words and count.

**Explanation:** The same four parts.

**Common misreading:** One search over everything is not the goal.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Allowed sources
- Words
- Evidence
- Log

