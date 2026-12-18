# Project 98 — Questions and answers

## 1. Why can a sheet not add a new kind of action?

_concept · mc_

- A) Actions exist only in the ACTIONS registry in reviewed code; the sheet can only approve and use them
- B) Sheets cannot hold text
- C) Apps Script forbids it
- D) The trigger blocks it

**Answer:** A) Actions exist only in the ACTIONS registry in reviewed code; the sheet can only approve and use them

**Explanation:** Allow-list.

**Common misreading:** Configuration must not become code.

**Related concept:** Registry · code section `h1`

## 2. Why does I-2 wait after max:1000 is changed to max:2000 without validation?

_concept · mc_

- A) The definition's fingerprint no longer matches the validated one
- B) 2000 is too high
- C) The lock is busy
- D) I-2 is stopped

**Answer:** A) The definition's fingerprint no longer matches the validated one

**Explanation:** Change control.

**Common misreading:** Edits are not live until validated.

**Related concept:** Fingerprint · code section `h3`

## 3. Where is each validated workflow's fingerprint stored?

_method · mc_

- A) Script Properties (WF_<workflow>)
- B) A hidden sheet
- C) The cache
- D) The Workflows sheet

**Answer:** A) Script Properties (WF_<workflow>)

**Explanation:** setProperty and deleteProperty.

**Common misreading:** Properties suit small settings.

**Related concept:** PropertiesService · code section `h3`

## 4. Which rule text checks that a value is at most 1000?

_method · mc_

- A) max:1000
- B) below:1000
- C) <=1000
- D) limit 1000

**Answer:** A) max:1000

**Explanation:** parseRule_ knows number>0, email, max:N and oneOf.

**Common misreading:** Unknown rules fail validation.

**Related concept:** Rules · code section `h2`

## 5. How many problems does validation list on the sample?

_prediction · predict_

**Answer:** 4

**Explanation:** below:500, a gap, sendEmail and stamp.

**Common misreading:** All problems are listed.

**Related concept:** Validation · code section `h2`

## 6. I-6 has Done steps 5. Which step number runs first for it?

_prediction · predict_

**Answer:** 6

**Explanation:** Resume after the last recorded step.

**Common misreading:** Not from step 1.

**Related concept:** Resume · code section `h4`

## 7. A resumed item was copied to Orders twice. What do you check first?

_debugging · mc_

- A) Whether copyTo checks for the ID in the target
- B) The fingerprint
- C) The rule syntax
- D) The trigger

**Answer:** A) Whether copyTo checks for the ID in the target

**Explanation:** Steps must be safe to repeat.

**Common misreading:** Recording steps alone is not enough.

**Related concept:** Idempotency · code section `h5`

## 8. Why are approvals in a sheet but actions in code?

_architecture · mc_

- A) Developers review what an action can do; owners decide which ones their workflows may use
- B) Sheets are faster
- C) Code cannot read approvals
- D) To avoid triggers

**Answer:** A) Developers review what an action can do; owners decide which ones their workflows may use

**Explanation:** Separation of duties.

**Common misreading:** Both checks matter.

**Related concept:** Governance · code section `h1`

## 9. Complete the property key for the purchase workflow's fingerprint: WF____

_modification · complete_

**Answer:** purchase

**Explanation:** WF.propPrefix + name.

**Common misreading:** One key per workflow.

**Related concept:** Properties · code section `h3`

## 10. Describe a workflow from your work as rows: its steps, the actions and rules they use, and who approves those actions.

_transfer · short_

**Answer:** For example a new supplier: require Company and Tax ID, check Email email, check Country oneOf:CA|US, set Route Finance review, copyTo Suppliers; actions approved by the finance systems owner.

**Explanation:** Rows, registry, approval.

**Common misreading:** Most processes are combinations of a few actions.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Steps
- Actions and rules
- Approver

