# Project 35 — Questions and answers

## 1. Why is there a preview step before anything is added?

_concept · mc_

- A) So a person can confirm or reject each proposed row before the tracker changes
- B) Gmail requires it
- C) It is faster
- D) Sheets cannot append

**Answer:** A) So a person can confirm or reject each proposed row before the tracker changes

**Explanation:** Preview, then apply.

**Common misreading:** Keyword rules can be wrong; the person catches it.

**Related concept:** Preview then apply · code section `h5`

## 2. Why does the order of rows in Inquiry Rules matter?

_concept · mc_

- A) The first rule whose keyword appears decides the category
- B) Rules are sorted alphabetically first
- C) Only the last rule is used
- D) It does not matter

**Answer:** A) The first rule whose keyword appears decides the category

**Explanation:** First match wins.

**Common misreading:** Put specific words above broad ones.

**Related concept:** Rule order · code section `h3`

## 3. What does GmailApp.search(query, 0, 3) return?

_method · mc_

- A) At most 3 matching threads, newest first
- B) The 3 oldest threads
- C) 3 messages
- D) All threads, then filters

**Answer:** A) At most 3 matching threads, newest first

**Explanation:** start and max page through results.

**Common misreading:** It returns threads, not messages.

**Related concept:** Paging · code section `h1`

## 4. Which method gives the message text without HTML?

_method · mc_

- A) getPlainBody()
- B) getBody()
- C) getRawContent()
- D) getText()

**Answer:** A) getPlainBody()

**Explanation:** getBody() returns HTML.

**Common misreading:** getText() does not exist on GmailMessage.

**Related concept:** Message text · code section `h2`

## 5. With the sample rules, what category does "Please send an invoice for the bulk order" get?

_prediction · predict_

**Answer:** Billing

**Explanation:** invoice (row 6) comes before bulk (row 10).

**Common misreading:** Order in the sheet, not in the sentence, decides.

**Related concept:** First match · code section `h3`

## 6. What does orderNumber("see ORD-2041 and ORD-20417") return?

_prediction · predict_

**Answer:** ORD-20417

**Explanation:** ORD-2041 has only four digits, so it does not match.

**Common misreading:** \b stops partial matches.

**Related concept:** Regular expressions · code section `h4`

## 7. A customer's inquiry shows your own name in the Customer column. What is the most likely cause?

_debugging · error_

- A) customerMessage() picks a message from you instead of the first one not from you
- B) The rules
- C) Max Threads
- D) The time zone

**Answer:** A) customerMessage() picks a message from you instead of the first one not from you

**Explanation:** Investigation 2.

**Common misreading:** Look at the sender comparison.

**Related concept:** Debugging · code section `h2`

## 8. Why are rules, urgent words and the search kept in sheets instead of in the code?

_architecture · mc_

- A) The team can change them without editing the script
- B) Sheets are faster than code
- C) Apps Script cannot hold arrays
- D) Gmail requires it

**Answer:** A) The team can change them without editing the script

**Explanation:** Configuration as data.

**Common misreading:** Validation still lives in the code.

**Related concept:** Configuration · code section `h3`

## 9. Complete the line so only rows marked Yes are added: if (choice ____ "yes") { notSelected++; return [r[0]]; }

_modification · complete_

**Answer:** !==

**Explanation:** Anything that is not yes is left alone.

**Common misreading:** === would skip the approved rows.

**Related concept:** Selection · code section `h5`

## 10. Where else could "preview proposed rows, then add the approved ones" help?

_transfer · short_

**Answer:** Importing job applications, supplier invoices, event sign-ups, bug reports, expense receipts or leads from a web form.

**Explanation:** The pattern is general.

**Common misreading:** It is not specific to email.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the source
- Names what is proposed
- Names who approves

