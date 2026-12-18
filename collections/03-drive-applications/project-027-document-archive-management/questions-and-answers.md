# Project 27 — Questions and answers

## 1. Why is there a preview before anything is archived?

_concept · mc_

- A) People must see and approve what moves where before Drive changes
- B) Moving is slow
- C) Drive requires it
- D) To count files

**Answer:** A) People must see and approve what moves where before Drive changes

**Explanation:** Preview and explicit approval.

**Common misreading:** Rules can be right in general and wrong for one file.

**Related concept:** Approval · code section `h4`

## 2. Why does rule order matter?

_concept · mc_

- A) The first rule that matches decides the target, so specific rules must come before general ones
- B) Rules are sorted by name
- C) Only the last rule is used
- D) It does not matter

**Answer:** A) The first rule that matches decides the target, so specific rules must come before general ones

**Explanation:** Experiment 5.

**Common misreading:** First match wins.

**Related concept:** Rule order · code section `h2`

## 3. What does File.isStarred() tell you?

_method · mc_

- A) Whether the person running the script starred the file
- B) Whether anyone starred it
- C) Whether it is shared
- D) Whether it is important to Google

**Answer:** A) Whether the person running the script starred the file

**Explanation:** Stars are personal.

**Common misreading:** Another person's star does not protect a file in this script.

**Related concept:** Protection · code section `h5`

## 4. Which date decides how old a file is here?

_method · mc_

- A) getLastUpdated()
- B) getDateCreated()
- C) The date in the name
- D) Today

**Answer:** A) getLastUpdated()

**Explanation:** Investigation 3.

**Common misreading:** Created long ago does not mean unused.

**Related concept:** Dates · code section `h5`

## 5. What does archivePath() return for Reports / {year} and a file last modified on 2025-06-02?

_prediction · predict_

**Answer:** Reports / 2025

**Explanation:** The modified year.

**Common misreading:** Not the current year.

**Related concept:** Templates · code section `h3`

## 6. A PDF in Contracts / Signed, 900 days old. Which rule matches it with the sample rules?

_prediction · predict_

**Answer:** Old contracts

**Explanation:** Subfolders of Contracts match the rule.

**Common misreading:** Folder includes the folders below it.

**Related concept:** Folders · code section `h2`

## 7. An approved row says Skipped: changed since the preview. What do you do?

_debugging · error_

- A) Preview again; if the file still matches, approve the new row
- B) Edit the Modified cell
- C) Remove the star
- D) Delete the row

**Answer:** A) Preview again; if the file still matches, approve the new row

**Explanation:** The file changed after approval.

**Common misreading:** Approvals are for the file as it was.

**Related concept:** Fresh decisions · code section `h4`

## 8. Why are files moved instead of trashed?

_architecture · mc_

- A) Moving keeps the file, its link and sharing, and can be undone from the log
- B) Trashing is not allowed in Apps Script
- C) Moving saves space
- D) Trash is slower

**Answer:** A) Moving keeps the file, its link and sharing, and can be undone from the log

**Explanation:** Reversible changes.

**Common misreading:** Archiving is not deleting.

**Related concept:** Safety · code section `h4`

## 9. Complete the check so subfolders match but look-alike names do not: file.relPath.indexOf(rule.folder + ____) !== 0

_modification · complete_

**Answer:** " / "

**Explanation:** The separator marks the end of the folder name.

**Common misreading:** Contracts 2023 starts with Contracts.

**Related concept:** Paths · code section `h2`

## 10. What else would you archive with rules, a preview and approval?

_transfer · short_

**Answer:** Old Gmail threads with a label, finished tasks, closed tickets in a sheet, past calendar events in a log, completed form responses.

**Explanation:** Rules, preview, approval, reversible move.

**Common misreading:** Archiving should be explainable to the people who use the files.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the items
- Names an age or status rule
- Says where they go and how it is undone

