# Project 17 — Questions and answers

## 1. Why does the audit only report problems instead of fixing templates?

_concept · mc_

- A) Only a person knows the intended wording, and templates are used by other scripts
- B) Apps Script cannot edit documents
- C) Fixing is slower
- D) Templates are read-only in Drive

**Answer:** A) Only a person knows the intended wording, and templates are used by other scripts

**Explanation:** Read-only audits are safe to run any time.

**Common misreading:** Automatic fixes can break a template in ways nobody notices.

**Related concept:** Read-only audits · code section `h4`

## 2. Why are retired IDs still added to the registered Set?

_concept · mc_

- A) So retired templates in the folder are not reported as unregistered
- B) To check them for issues
- C) To count them twice
- D) Sets need every value

**Answer:** A) So retired templates in the folder are not reported as unregistered

**Explanation:** Registered means "in the library", active or not.

**Common misreading:** Retired does not mean unknown.

**Related concept:** Reconciliation · code section `h6`

## 3. What does folder.getFilesByType(MimeType.GOOGLE_DOCS) return?

_method · mc_

- A) A FileIterator over the Google Docs directly in the folder
- B) An array of IDs
- C) Every file in Drive
- D) The folder's subfolders

**Answer:** A) A FileIterator over the Google Docs directly in the folder

**Explanation:** Read it with hasNext() and next().

**Common misreading:** Subfolders are not included.

**Related concept:** Iterators · code section `h5`

## 4. In the loop while ((m = re.exec(text)) !== null), why must re have the g flag?

_method · mc_

- A) Without g, exec() always starts from the beginning and the loop never ends
- B) g makes it case-insensitive
- C) g allows spaces
- D) g is needed for capturing groups

**Answer:** A) Without g, exec() always starts from the beginning and the loop never ends

**Explanation:** The g flag makes exec() continue from lastIndex.

**Common misreading:** g means global, not greedy.

**Related concept:** Regular expressions · code section `h2`

## 5. What does scanPlaceholders("{{A}} {B}} {{C}}").balanced return?

_prediction · predict_

**Answer:** false

**Explanation:** Two {{ and three }}.

**Common misreading:** One broken brace is enough.

**Related concept:** Balance · code section `h2`

## 6. How many rows does Template Library have (including the header) after two audits of the sample data?

_prediction · predict_

**Answer:** 7

**Explanation:** The unregistered template is appended once; on the second run it is registered.

**Common misreading:** Reruns do not append again.

**Related concept:** Idempotency · code section `h5`

## 7. Issues says "document not found" but the document opens in your browser. What do you check first?

_debugging · error_

- A) That Document ID holds the bare ID, not the URL
- B) The category
- C) The placeholders
- D) Last Checked

**Answer:** A) That Document ID holds the bare ID, not the URL

**Explanation:** Investigation 1.

**Common misreading:** The browser opens URLs; openById() needs IDs.

**Related concept:** IDs · code section `h4`

## 8. Why are required placeholders kept per category in a sheet?

_architecture · mc_

- A) The people who own the generators can update requirements without editing code
- B) Docs cannot store them
- C) It makes the regex simpler
- D) Categories must be sorted

**Answer:** A) The people who own the generators can update requirements without editing code

**Explanation:** Rules as data (experiment 5).

**Common misreading:** Hard-coded rules need a developer for every change.

**Related concept:** Configuration · code section `h1`

## 9. Complete the line that adds an ID to the register: registered.____(id);

_modification · complete_

**Answer:** add

**Explanation:** Set.prototype.add().

**Common misreading:** push() is for arrays.

**Related concept:** Sets · code section `h6`

## 10. What else could be audited by comparing a register with what actually exists?

_transfer · short_

**Answer:** Shared drives against an approved list, calendar resources, forms and their linked sheets, licences against staff lists, links in a website sitemap.

**Explanation:** Register versus reality is a reusable pattern.

**Common misreading:** The register is only useful if it is checked.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names a register
- Names what is compared
- Says what an issue would be

