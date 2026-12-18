# Project 16 — Questions and answers

## 1. Why are template IDs stored in a Templates sheet rather than in the code?

_concept · mc_

- A) Staff can add or swap templates without editing the script
- B) Code cannot hold IDs
- C) Drive requires it
- D) IDs change every day

**Answer:** A) Staff can add or swap templates without editing the script

**Explanation:** The row names a template; the sheet maps names to IDs.

**Common misreading:** Configuration that changes often belongs in data.

**Related concept:** Configuration as data · code section `h1`

## 2. Why is the whole row validated before any file is created?

_concept · mc_

- A) So a bad row never leaves a half-built draft in Drive
- B) Validation is faster after
- C) Drive needs the status first
- D) To use fewer variables

**Answer:** A) So a bad row never leaves a half-built draft in Drive

**Explanation:** checkProposal() runs before makeCopy().

**Common misreading:** Fail before side effects.

**Related concept:** Validate first · code section `h2`

## 3. What happens to the {{PRICING}} paragraph when body.insertTable(pricingAt, rows) runs?

_method · mc_

- A) It moves to pricingAt + 1
- B) It is replaced
- C) It is deleted
- D) It stays at pricingAt

**Answer:** A) It moves to pricingAt + 1

**Explanation:** Inserting before an element shifts it down.

**Common misreading:** insert does not replace.

**Related concept:** Element positions · code section `h6`

## 4. What does (1234567.5).toFixed(2) return?

_method · mc_

- A) "1234567.50"
- B) 1234567.5
- C) "1,234,567.50"
- D) "1234567.5"

**Answer:** A) "1234567.50"

**Explanation:** toFixed() returns a string with exactly two decimals; separators are added afterwards.

**Common misreading:** toFixed() does not add thousands separators.

**Related concept:** Number formatting · code section `h4`

## 5. What does serviceCodes("SEO; seo; ADS") return?

_prediction · predict_

**Answer:** ["SEO", "ADS"]

**Explanation:** Upper-cased, then duplicates removed.

**Common misreading:** Case differences do not create new services.

**Related concept:** Normalizing lists · code section `h2`

## 6. How many rows does the pricing table have for a proposal with one service and no discount?

_prediction · predict_

**Answer:** 4

**Explanation:** Header, service, Subtotal, Total.

**Common misreading:** No discount, no discount row.

**Related concept:** Conditional rows · code section `h6`

## 7. A draft still contains {{SERVICES}}. What do you check first?

_debugging · error_

- A) That the placeholder is removed at its position after the insertions (servicesAt + 2 × services)
- B) The discount
- C) The Templates sheet
- D) The currency

**Answer:** A) That the placeholder is removed at its position after the insertions (servicesAt + 2 × services)

**Explanation:** Insertions shift the placeholder down.

**Common misreading:** The original index is no longer the placeholder.

**Related concept:** Shifting positions · code section `h5`

## 8. Why are drafts left as Google Docs with Status Draft instead of being emailed?

_architecture · mc_

- A) A person must review prices and wording before anything reaches a client
- B) Apps Script cannot send email
- C) PDFs cannot be attached
- D) Drafts are smaller

**Answer:** A) A person must review prices and wording before anything reaches a client

**Explanation:** Automation prepares; a person approves.

**Common misreading:** Generating and sending are separate decisions.

**Related concept:** Human review · code section `h2`

## 9. Complete the line that makes a service name a level-2 heading: p.setHeading(DocumentApp.ParagraphHeading.____)

_modification · complete_

**Answer:** HEADING2

**Explanation:** HEADING1 to HEADING6, TITLE, SUBTITLE and NORMAL.

**Common misreading:** H2 is not a valid name.

**Related concept:** Headings · code section `h5`

## 10. What else could be assembled from a catalogue and a template the same way?

_transfer · short_

**Answer:** Quotes, statements of work, course syllabi from modules, event packages, insurance summaries from coverage options.

**Explanation:** Catalogue + template + calculation is a common pattern.

**Common misreading:** Only the catalogue changes.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a document
- Names the catalogue
- Names the calculated part

