# Project 23 — Questions and answers

## 1. Why does the script look for a folder by name before creating it?

_concept · mc_

- A) Drive allows duplicate names, so creating blindly makes a second folder on every run
- B) createFolder() fails if the name exists
- C) To find the README
- D) To sort folders

**Answer:** A) Drive allows duplicate names, so creating blindly makes a second folder on every run

**Explanation:** Look up, then create only if missing.

**Common misreading:** Drive does not enforce unique names.

**Related concept:** Idempotency · code section `h4`

## 2. Why is the folder structure kept in a sheet?

_concept · mc_

- A) Changing the structure needs no code change and every new project follows it
- B) Sheets are faster than code
- C) Drive requires it
- D) To hide it

**Answer:** A) Changing the structure needs no code change and every new project follows it

**Explanation:** Configuration as data.

**Common misreading:** Hard-coded folder lists drift from what people want.

**Related concept:** Configuration · code section `h1`

## 3. What does folder.getFoldersByName("Final").hasNext() tell you?

_method · mc_

- A) Whether the folder has a subfolder named Final
- B) How many folders exist
- C) Whether Final is empty
- D) The Final folder's ID

**Answer:** A) Whether the folder has a subfolder named Final

**Explanation:** An iterator with no items means no match.

**Common misreading:** It searches only direct subfolders.

**Related concept:** Iterators · code section `h4`

## 4. Which call creates the README?

_method · mc_

- A) folder.createFile("README.txt", text, MimeType.PLAIN_TEXT)
- B) DocumentApp.create("README")
- C) folder.addFile("README.txt")
- D) DriveApp.newFile()

**Answer:** A) folder.createFile("README.txt", text, MimeType.PLAIN_TEXT)

**Explanation:** Folder.createFile(name, content, mimeType).

**Common misreading:** A text file is not a Google Doc.

**Related concept:** Files · code section `h5`

## 5. What does buildTree(["X/Y", "X/Z"]) return?

_prediction · predict_

**Answer:** ["X", "X/Y", "X/Z"]

**Explanation:** The shared parent X appears once.

**Common misreading:** Parents are added automatically.

**Related concept:** Sets · code section `h3`

## 6. How many subfolders are created when the sample is run a second time?

_prediction · predict_

**Answer:** 0

**Explanation:** Every row is done or invalid.

**Common misreading:** Reruns are safe by design.

**Related concept:** Idempotency · code section `h5`

## 7. Two folders named P-103 Office Move appear after a run. What do you check first?

_debugging · error_

- A) That the code reuses the folder getFoldersByName() found
- B) The template
- C) The README
- D) The time zone

**Answer:** A) That the code reuses the folder getFoldersByName() found

**Explanation:** Investigation 2.

**Common misreading:** Duplicates come from the code, not Drive.

**Related concept:** Duplicates · code section `h5`

## 8. Why is the folder URL written back to the sheet?

_architecture · mc_

- A) It records that the row is done, so the next run skips it, and gives people a link
- B) Drive needs it
- C) To validate the code
- D) To create the README

**Answer:** A) It records that the row is done, so the next run skips it, and gives people a link

**Explanation:** The sheet is the record of work done.

**Common misreading:** Status alone does not give a link.

**Related concept:** Write-back · code section `h5`

## 9. Complete the pattern for codes like P-123: /^P-\d{____}$/

_modification · complete_

**Answer:** 3

**Explanation:** \d{3} is exactly three digits.

**Common misreading:** ^ and $ make the whole text match.

**Related concept:** Regular expressions · code section `h2`

## 10. What else could you create from a template described in a sheet?

_transfer · short_

**Answer:** Class folders for each course, a set of documents for each new employee, calendar events for each project phase, Gmail labels for each client.

**Explanation:** Templates plus reuse work for many resources.

**Common misreading:** Every created resource needs a look-up first.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names a repeated structure
- Says what the template lists
- Says how reruns stay safe

