# Project 90 — Questions and answers

## 1. Why are approval limits kept in the Steps sheet instead of the code?

_concept · mc_

- A) Operations can change policy without a developer, and every workflow uses the same tested code
- B) Sheets are faster
- C) Gmail needs it
- D) To save quota

**Answer:** A) Operations can change policy without a developer, and every workflow uses the same tested code

**Explanation:** Configuration as data.

**Common misreading:** Code changes are riskier than row changes.

**Related concept:** Configuration · code section `h1`

## 2. Why is the configuration checked before any request is processed?

_concept · mc_

- A) A typo must stop the platform instead of routing requests wrongly
- B) It is faster
- C) Sheets requires it
- D) To send alerts

**Answer:** A) A typo must stop the platform instead of routing requests wrongly

**Explanation:** Fail fast.

**Common misreading:** Fixing wrong approvals later is much harder.

**Related concept:** Validation · code section `h1`

## 3. What does render_("Hi {{Title}} {{Unknown}}", r, "") return for Laptop stand?

_method · mc_

- A) Hi Laptop stand {{Unknown}}
- B) Hi Laptop stand 
- C) Hi {{Title}} {{Unknown}}
- D) An error

**Answer:** A) Hi Laptop stand {{Unknown}}

**Explanation:** Unknown placeholders stay visible.

**Common misreading:** Hiding them hides mistakes.

**Related concept:** Templates · code section `h5`

## 4. Which condition sends a request of exactly 1000 to Finance?

_method · mc_

- A) amount>=1000
- B) amount>1000
- C) amount<1000
- D) always>1000

**Answer:** A) amount>=1000

**Explanation:** >= includes the limit.

**Common misreading:** > excludes it.

**Related concept:** Conditions · code section `h3`

## 5. processAll runs twice on the sample. How many drafts exist?

_prediction · predict_

**Answer:** 6

**Explanation:** The second run moves nothing.

**Common misreading:** Not 12.

**Related concept:** Idempotency · code section `h5`

## 6. Which role does a 2400 Travel request reach after the Manager approves?

_prediction · predict_

**Answer:** Director

**Explanation:** amount>2000.

**Common misreading:** Not Finance: that is a Purchase step.

**Related concept:** Routing · code section `h3`

## 7. A request is approved by Finance although Finance never decided. What is the likely cause?

_debugging · mc_

- A) The previous decision was not cleared
- B) Finance's email is wrong
- C) The lock failed
- D) The template is missing

**Answer:** A) The previous decision was not cleared

**Explanation:** Use decisions once.

**Common misreading:** State carries over.

**Related concept:** Debugging · code section `h4`

## 8. Why does each request move at most one step per run?

_architecture · mc_

- A) Every step needs a person's decision, and the history shows each move
- B) Sheets limits it
- C) To save drafts
- D) Triggers require it

**Answer:** A) Every step needs a person's decision, and the history shows each move

**Explanation:** One step per decision.

**Common misreading:** Faster is not better when approvals are skipped.

**Related concept:** Design · code section `h4`

## 9. Complete the rule so Travel amounts above 3000 need changes: max:__

_modification · complete_

**Answer:** 3000

**Explanation:** A row in Rules.

**Common misreading:** No code change.

**Related concept:** Rules · code section `h2`

## 10. Describe a new workflow you could add to this platform using only rows.

_transfer · short_

**Answer:** For example Equipment loans: Rules (Title required, Details required), Steps (Manager always, IT amount>500), a Roles row for IT and the same templates.

**Explanation:** The platform pattern.

**Common misreading:** New workflows need no new code.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Rules rows
- Steps with conditions
- Roles
- Templates or reuse

