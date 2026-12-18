# Project 37 — Questions and answers

## 1. Why does the script create a draft instead of sending the report?

_concept · mc_

- A) A person checks the numbers before anyone else sees them
- B) Gmail cannot send HTML
- C) Drafts are faster
- D) Triggers cannot send

**Answer:** A) A person checks the numbers before anyone else sees them

**Explanation:** Draft-first.

**Common misreading:** Automation should prepare, people decide.

**Related concept:** Draft-first · code section `h5`

## 2. Why is the week written as start <= date < end?

_concept · mc_

- A) Every moment belongs to exactly one week, including Monday 00:00
- B) It is shorter
- C) Dates cannot be equal
- D) Sheets require it

**Answer:** A) Every moment belongs to exactly one week, including Monday 00:00

**Explanation:** Half-open ranges.

**Common misreading:** <= end counts Monday twice.

**Related concept:** Half-open ranges · code section `h2`

## 3. How do you give createDraft() an HTML version?

_method · mc_

- A) Pass { htmlBody: html } as the fourth argument
- B) Use createHtmlDraft()
- C) Put HTML in the subject
- D) Call draft.setHtml()

**Answer:** A) Pass { htmlBody: html } as the fourth argument

**Explanation:** options.htmlBody.

**Common misreading:** The plain body is still needed.

**Related concept:** Draft options · code section `h5`

## 4. What does Utilities.formatDate(date, tz, "u") return for a Sunday?

_method · mc_

- A) "7"
- B) "0"
- C) "Sun"
- D) "1"

**Answer:** A) "7"

**Explanation:** u is 1 = Monday … 7 = Sunday.

**Common misreading:** getDay() returns 0 for Sunday.

**Related concept:** Weekday numbers · code section `h1`

## 5. What does money(1234.5) return?

_prediction · predict_

**Answer:** $1,234.50

**Explanation:** Thousands separator, two decimals.

**Common misreading:** Not $1234.5.

**Related concept:** Formatting · code section `h3`

## 6. This week $2,000, last week $1,600. What does changeText() return?

_prediction · predict_

**Answer:** +25.0% vs the previous week

**Explanation:** (2000 − 1600) / 1600 = 25%.

**Common misreading:** Not 20% (that divides by this week).

**Related concept:** Percent change · code section `h3`

## 7. The total includes this Monday's sale. Where do you look?

_debugging · error_

- A) The date comparison in summarize(): it should be < end
- B) money()
- C) The recipients
- D) escapeHtml()

**Answer:** A) The date comparison in summarize(): it should be < end

**Explanation:** Investigation 2.

**Common misreading:** The time zone is not the cause here.

**Related concept:** Debugging · code section `h2`

## 8. Why are previewWeeklyReport() and createWeeklyReportDraft() built on the same buildReport_()?

_architecture · mc_

- A) The preview shows exactly what the draft will contain
- B) Gmail requires it
- C) It is faster
- D) Triggers need two functions

**Answer:** A) The preview shows exactly what the draft will contain

**Explanation:** One builder, two outputs.

**Common misreading:** Copying code would let them drift apart.

**Related concept:** Reuse · code section `h4`

## 9. Complete escapeHtml so < is replaced: .replace(/</g, "____")

_modification · complete_

**Answer:** &lt;

**Explanation:** The entity for <.

**Common misreading:** &gt; is for >.

**Related concept:** Escaping · code section `h3`

## 10. What other regular email could be built the same way?

_transfer · short_

**Answer:** Weekly support ticket summary, monthly expenses, daily stock levels, project status, attendance, website statistics.

**Explanation:** Range, summary, two bodies, draft, log.

**Common misreading:** It is not only for sales.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names the data
- Names the period
- Names who reads it

