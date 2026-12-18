# Project 67 — Questions and answers

## 1. Why is the status code checked before the fields?

_concept · mc_

- A) An error response would produce many misleading field problems
- B) Fields are slower
- C) Sheets requires it
- D) It saves memory

**Answer:** A) An error response would produce many misleading field problems

**Explanation:** Layers, cheapest first.

**Common misreading:** One clear cause beats twenty symptoms.

**Related concept:** Layers · code section `h2`

## 2. Why is an empty list a warning instead of a failure?

_concept · mc_

- A) Empty can be normal (no archived orders); people decide
- B) Empty lists are invalid JSON
- C) Warnings are faster
- D) It cannot be detected

**Answer:** A) Empty can be normal (no archived orders); people decide

**Explanation:** Context matters.

**Common misreading:** Not every surprise is an error.

**Related concept:** Warnings · code section `h2`

## 3. What does typeof [] return in JavaScript?

_method · mc_

- A) "object"
- B) "list"
- C) "array"
- D) "undefined"

**Answer:** A) "object"

**Explanation:** Use Array.isArray().

**Common misreading:** typeof cannot tell lists from objects.

**Related concept:** Types · code section `h3`

## 4. Which call checks many endpoints with one call?

_method · mc_

- A) UrlFetchApp.fetchAll(requests)
- B) UrlFetchApp.fetchMany()
- C) UrlFetchApp.batch()
- D) Promise.all()

**Answer:** A) UrlFetchApp.fetchAll(requests)

**Explanation:** fetchAll.

**Common misreading:** Promise.all with fetch is browser code.

**Related concept:** fetchAll · code section `h5`

## 5. validateRecord({ id: 1 }, parseSchema("id:number, note?:text"), 4) returns what?

_prediction · predict_

**Answer:** [] (no problems)

**Explanation:** note is optional.

**Common misreading:** Optional fields may be missing.

**Related concept:** Optional · code section `h3`

## 6. summarize(["a", "b"], 1) returns what?

_prediction · predict_

**Answer:** a; … and 1 more

**Explanation:** First, then a count.

**Common misreading:** Nothing is lost; the log has all.

**Related concept:** Summaries · code section `h4`

## 7. Every endpoint suddenly fails with the same kind of problem. What do you check first?

_debugging · mc_

- A) The checker's own code or rules
- B) Every API's documentation
- C) The network
- D) The menu

**Answer:** A) The checker's own code or rules

**Explanation:** Common cause.

**Common misreading:** Unlikely that all services broke at once.

**Related concept:** Debugging · code section `h3`

## 8. Why are the rules a small language in a sheet rather than JavaScript in cells?

_architecture · mc_

- A) Rules are checked and cannot run code, and non-developers can maintain them
- B) JavaScript is slower
- C) Sheets cannot hold code
- D) fetchAll() needs it

**Answer:** A) Rules are checked and cannot run code, and non-developers can maintain them

**Explanation:** Safe configuration.

**Common misreading:** Never eval cell text.

**Related concept:** Safety · code section `h1`

## 9. Complete the rule that makes total optional: total____:number

_modification · complete_

**Answer:** ?

**Explanation:** The question mark after the path.

**Common misreading:** Not before the type.

**Related concept:** Rules · code section `h1`

## 10. Which API does your work depend on, and which three rules would protect you?

_transfer · short_

**Answer:** For example an orders API: id:number, total:number, status:text; or a CRM: email:text, owner?:text.

**Explanation:** Same checker.

**Common misreading:** Start small.

**Related concept:** Transfer · code section `h1`

**Self-assessment rubric:**

- Names an API
- Writes rules
- Explains a failure it would catch

