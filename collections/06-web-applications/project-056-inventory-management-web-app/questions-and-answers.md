# Project 56 — Questions and answers

## 1. Why are quantities changed only through movements instead of typing the number?

_concept · mc_

- A) Each change then has a reason, a person and a resulting balance in the log
- B) Sheets cannot store numbers
- C) It is faster
- D) Web apps cannot write numbers

**Answer:** A) Each change then has a reason, a person and a resulting balance in the log

**Explanation:** An audit trail.

**Common misreading:** The log explains every number.

**Related concept:** Audit · code section `h4`

## 2. Why does the server decide the sign for Sold and Received?

_concept · mc_

- A) People type 5 or -5 inconsistently; the reason already says the direction
- B) Negative numbers cannot be sent
- C) The browser cannot subtract
- D) Locks need positive numbers

**Answer:** A) People type 5 or -5 inconsistently; the reason already says the direction

**Explanation:** Meaning from the reason.

**Common misreading:** Do not trust the typed sign.

**Related concept:** Business rules · code section `h3`

## 3. What must happen inside the lock?

_method · mc_

- A) Reading the current quantity, checking it and writing the new one
- B) Only the write
- C) Only logging
- D) Rendering the page

**Answer:** A) Reading the current quantity, checking it and writing the new one

**Explanation:** Read, check and write together.

**Common misreading:** A read outside the lock can be stale.

**Related concept:** Locks · code section `h4`

## 4. How does the browser call the function named in fn?

_method · mc_

- A) google.script.run.withSuccessHandler(ok).withFailureHandler(fail)[fn](form)
- B) google.script.run.call(fn, form)
- C) google.script.run(fn)
- D) window[fn](form)

**Answer:** A) google.script.run.withSuccessHandler(ok).withFailureHandler(fail)[fn](form)

**Explanation:** Bracket notation on the runner.

**Common misreading:** window[fn] would look for a browser function.

**Related concept:** google.script.run · code section `h1`

## 5. A Damaged movement is typed as -2 for MON-300 (12). What is the new quantity?

_prediction · predict_

**Answer:** 10

**Explanation:** Damaged always removes 2.

**Common misreading:** Not 14.

**Related concept:** Business rules · code section `h3`

## 6. KBD-210 has 6 and a reorder level of 8. 2 are received. Is it still low?

_prediction · predict_

**Answer:** Yes

**Explanation:** 8 is at the level.

**Common misreading:** At the level counts.

**Related concept:** Low stock · code section `h2`

## 7. A quantity became negative. What do you check first?

_debugging · mc_

- A) Whether applyChange() still throws when the balance would be negative
- B) The CSS
- C) The search
- D) The sheet's sharing

**Answer:** A) Whether applyChange() still throws when the balance would be negative

**Explanation:** The invariant.

**Common misreading:** The page cannot cause it on its own.

**Related concept:** Debugging · code section `h5`

## 8. Why is applyChange() a separate pure function?

_architecture · mc_

- A) The key rule can be tested without a sheet and reused by every write
- B) Apps Script requires it
- C) It runs faster in the browser
- D) Locks need it

**Answer:** A) The key rule can be tested without a sheet and reused by every write

**Explanation:** Testable rules.

**Common misreading:** Pure means no sheet access.

**Related concept:** Design · code section `h5`

## 9. Complete the rule so Received always adds: if (reason === "Received") change = Math.____(n);

_modification · complete_

**Answer:** abs

**Explanation:** The absolute value.

**Common misreading:** Not round().

**Related concept:** Business rules · code section `h3`

## 10. What else could you track with quantities and a movement log?

_transfer · short_

**Answer:** Library books, lab supplies, event tickets, loan equipment, vacation days.

**Explanation:** Any counted resource.

**Common misreading:** Not only shop stock.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the item
- Names the reasons
- Names a rule like never below zero

