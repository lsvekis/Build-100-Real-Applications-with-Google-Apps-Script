# Project 72 — Questions and answers

## 1. Why does the script calculate the totals instead of asking Gemini to?

_concept · mc_

- A) Code arithmetic is exact and testable; language models can make calculation mistakes
- B) Gemini cannot read numbers
- C) It is required by Apps Script
- D) It makes the prompt longer

**Answer:** A) Code arithmetic is exact and testable; language models can make calculation mistakes

**Explanation:** Separation of concerns.

**Common misreading:** Fluent text is not proof of correct arithmetic.

**Related concept:** Grounding · code section `h1`

## 2. Why are only the facts sent, not the 18 rows?

_concept · mc_

- A) Less data is shared and the prompt is smaller and cheaper
- B) Rows cannot be sent
- C) Facts are encrypted
- D) Gemini refuses tables

**Answer:** A) Less data is shared and the prompt is smaller and cheaper

**Explanation:** Data minimization.

**Common misreading:** More data is not always better.

**Related concept:** Privacy · code section `h1`

## 3. Which schema keyword limits the number of insights?

_method · mc_

- A) maxItems
- B) maxLength
- C) maximum
- D) limit

**Answer:** A) maxItems

**Explanation:** Arrays use maxItems.

**Common misreading:** maxLength is for strings.

**Related concept:** Schemas · code section `h2`

## 4. Where does the script remember the facts behind the current insights?

_method · mc_

- A) Script Properties (insightsFacts)
- B) CacheService
- C) The Facts sheet only
- D) A cookie

**Answer:** A) Script Properties (insightsFacts)

**Explanation:** A fingerprint in Script Properties.

**Common misreading:** The cache could expire.

**Related concept:** State · code section `h4`

## 5. numbersIn("East: 18,450 (46.1%)") returns which numbers?

_prediction · predict_

**Answer:** 18450, 46.1

**Explanation:** Commas removed.

**Common misreading:** Not 18 and 450.

**Related concept:** Regular expressions · code section `h3`

## 6. An insight says 'West fell 25.6%' and cites F7 (West: -25.6%). Its status?

_prediction · predict_

**Answer:** Supported

**Explanation:** 25.6 appears in F7.

**Common misreading:** The minus sign is not a number.

**Related concept:** Verification · code section `h3`

## 7. New data was added but the insights did not change. What do you check first?

_debugging · mc_

- A) Whether the run skipped because it thought the facts were unchanged
- B) The model name
- C) The key
- D) The menu

**Answer:** A) Whether the run skipped because it thought the facts were unchanged

**Explanation:** Look at the log line.

**Common misreading:** The AI is not ignoring you.

**Related concept:** Debugging · code section `h4`

## 8. Why is insight 5 written with a Check status instead of being dropped?

_architecture · mc_

- A) A person decides; hiding it would lose a possibly useful observation
- B) Dropping is not possible
- C) The schema requires it
- D) It is supported

**Answer:** A) A person decides; hiding it would lose a possibly useful observation

**Explanation:** Flag, don't hide.

**Common misreading:** Automation should not silently filter.

**Related concept:** Human review · code section `h3`

## 9. Complete the evidence rule: evidence: { type: "array", ________: 1, items: { type: "string" } }

_modification · complete_

**Answer:** minItems

**Explanation:** At least one ID.

**Common misreading:** Not minLength.

**Related concept:** Schemas · code section `h2`

## 10. Which report do you write by hand, which facts would the script calculate, and what would you check before sharing the text?

_transfer · short_

**Answer:** For example a monthly support report: tickets per category, average response time and change from last month; check every number against the facts.

**Explanation:** Same pattern.

**Common misreading:** The AI should not do the counting.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names a report
- Lists calculated facts
- Describes a check

