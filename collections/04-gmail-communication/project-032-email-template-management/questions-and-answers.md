# Project 32 — Questions and answers

## 1. Why are variables defined in their own sheet instead of inside each template?

_concept · mc_

- A) Every template uses the same names, defaults and formats, and the audit can find names that are not defined
- B) Templates cannot contain text
- C) It is faster
- D) Gmail requires it

**Answer:** A) Every template uses the same names, defaults and formats, and the audit can find names that are not defined

**Explanation:** One definition per variable.

**Common misreading:** Templates still contain {{names}}; the sheet defines what they mean.

**Related concept:** Single source of truth · code section `h5`

## 2. Why does auditTemplate() return a list instead of throwing at the first problem?

_concept · mc_

- A) The owner sees every problem and fixes the template in one pass
- B) Lists are faster
- C) Throwing is not allowed
- D) To send the list by email

**Answer:** A) The owner sees every problem and fixes the template in one pass

**Explanation:** Report all issues.

**Common misreading:** Configuration errors (like an unknown Format) do throw, because nothing can run.

**Related concept:** Reporting · code section `h2`

## 3. Which call adds one row after the last row of Template Log?

_method · mc_

- A) log.appendRow([...])
- B) log.insertRow([...])
- C) log.getRange("A1").setValue([...])
- D) log.addRow([...])

**Answer:** A) log.appendRow([...])

**Explanation:** appendRow() writes after the last row with content.

**Common misreading:** There is no addRow().

**Related concept:** Logging · code section `h4`

## 4. In findVariables(), why is replace() used although the text is not changed?

_method · mc_

- A) It calls the function once per match, giving each captured name
- B) It deletes the variables
- C) It is required by Gmail
- D) It sorts the names

**Answer:** A) It calls the function once per match, giving each captured name

**Explanation:** A convenient way to visit every match.

**Common misreading:** matchAll() would also work.

**Related concept:** Regular expressions · code section `h1`

## 5. What does findVariables("{{a}} {{b}} {{a}}") return? Write it as a JSON array.

_prediction · predict_

**Answer:** ["a","b"]

**Explanation:** Each name once, in order.

**Common misreading:** Duplicates are not repeated.

**Related concept:** Deduplication · code section `h1`

## 6. What does {{company}} become for Ben, whose Company cell is empty?

_prediction · predict_

**Answer:** your team

**Explanation:** The default.

**Common misreading:** The variable is also listed under Defaults used.

**Related concept:** Defaults · code section `h3`

## 7. createTemplateDraft stops with Template Late payment is not ready: unknown variable {{amount_due}}. What is the right fix?

_debugging · error_

- A) Add amount_due to Variables (with its source column) or remove it from the template
- B) Delete the readiness check
- C) Rename the template
- D) Send it anyway

**Answer:** A) Add amount_due to Variables (with its source column) or remove it from the template

**Explanation:** Define or remove the variable.

**Common misreading:** The check is protecting customers from {{amount_due}}.

**Related concept:** Validation · code section `h2`

## 8. Why does createTemplateDraft() search Template Log before creating a draft?

_architecture · mc_

- A) So the same template is not drafted twice for the same person
- B) To find the template text
- C) To count drafts
- D) Gmail needs the log

**Answer:** A) So the same template is not drafted twice for the same person

**Explanation:** The log is the guard.

**Common misreading:** Gmail does not prevent identical drafts.

**Related concept:** Idempotency · code section `h4`

## 9. Complete the format branch for capitals: if (v.format === "upper") return String(value).____();

_modification · complete_

**Answer:** toUpperCase

**Explanation:** String.prototype.toUpperCase().

**Common misreading:** toUpper() does not exist.

**Related concept:** Formatting · code section `h3`

## 10. What other text library would benefit from variables, an audit and a log?

_transfer · short_

**Answer:** Document templates (Project 17), chat or SMS replies, contract clauses, onboarding checklists, social posts, help-centre answers.

**Explanation:** Any reusable text has the same risks.

**Common misreading:** The audit idea is not specific to email.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the library
- Names a variable and its default
- Names a check the audit would make

