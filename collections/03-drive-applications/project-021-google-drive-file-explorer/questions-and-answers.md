# Project 21 — Questions and answers

## 1. Why does listFolder_() call itself?

_concept · mc_

- A) So every level of subfolders is handled by the same code
- B) To run faster
- C) Because Drive requires it
- D) To sort the files

**Answer:** A) So every level of subfolders is handled by the same code

**Explanation:** Recursion follows the tree one level at a time.

**Common misreading:** Each level does not need its own loop.

**Related concept:** Recursion · code section `h2`

## 2. Why does appsscript.json list drive.readonly?

_concept · mc_

- A) So the script is only allowed to read Drive, and cannot change files by mistake
- B) Read-only access is faster
- C) It is required for getFolderById()
- D) So other people can run it

**Answer:** A) So the script is only allowed to read Drive, and cannot change files by mistake

**Explanation:** Least privilege: ask only for what you need.

**Common misreading:** Apps Script otherwise may ask for broader access than a read-only report needs.

**Related concept:** OAuth scopes · code section `h1`

## 3. What does folder.getFiles() return?

_method · mc_

- A) A FileIterator over the files directly in the folder
- B) An array of all files in subfolders too
- C) The number of files
- D) A list of names

**Answer:** A) A FileIterator over the files directly in the folder

**Explanation:** Subfolders are read separately with getFolders().

**Common misreading:** Iterators are not arrays: use hasNext() and next().

**Related concept:** Iterators · code section `h2`

## 4. What does getOwner() return for a file in a shared drive?

_method · mc_

- A) null
- B) The organization's email
- C) An empty string
- D) It throws

**Answer:** A) null

**Explanation:** Shared drive items belong to the shared drive, not to a person.

**Common misreading:** Not every file has an owner.

**Related concept:** Null checks · code section `h3`

## 5. What does sizeKb(153600) return?

_prediction · predict_

**Answer:** 150

**Explanation:** 153600 / 1024 = 150.

**Common misreading:** 1 KB is 1024 bytes here, not 1000.

**Related concept:** Units · code section `h4`

## 6. With maxDepth 1, how many data rows does the sample report have?

_prediction · predict_

**Answer:** 5

**Explanation:** 3 root files and 2 folders; no folder is opened.

**Common misreading:** Folders below the limit are still listed.

**Related concept:** Depth limit · code section `h2`

## 7. The script throws TypeError: Cannot read properties of null (reading 'getEmail') on some files. What is the likely cause?

_debugging · error_

- A) The files are in a shared drive and have no owner
- B) The folder ID is wrong
- C) The sheet is missing
- D) The files are too large

**Answer:** A) The files are in a shared drive and have no owner

**Explanation:** Check for null before reading the owner's email.

**Common misreading:** The error comes from the data, not the loop.

**Related concept:** Null · code section `h3`

## 8. Why does fileInfo_() return a plain object instead of passing the File object around?

_architecture · mc_

- A) Formatting and tests can work with plain values, and each Drive call is made once
- B) File objects cannot be stored
- C) Plain objects are required by setValues()
- D) To hide the ID

**Answer:** A) Formatting and tests can work with plain values, and each Drive call is made once

**Explanation:** Separate Drive reads from formatting.

**Common misreading:** Fewer Drive calls also means a faster run.

**Related concept:** Separation · code section `h3`

## 9. Complete the call that lists subfolders: const folders = collect_(folder.____());

_modification · complete_

**Answer:** getFolders

**Explanation:** Folder.getFolders().

**Common misreading:** getFiles() never returns folders.

**Related concept:** Folders · code section `h2`

## 10. Name another tree-shaped structure you could walk with the same recursive pattern, and what you would report.

_transfer · short_

**Answer:** Nested Gmail labels and their message counts, a website's pages and links, an organization chart, a shared drive's folders and their sizes.

**Explanation:** Recursion with a limit is a general pattern.

**Common misreading:** Every recursion needs a stop condition.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names a tree
- Says what each level contains
- Mentions a limit or stop condition

