# Project 62 — Questions and answers

## 1. Why explore an API response before writing the mapping?

_concept · mc_

- A) To see the exact field paths and types instead of guessing
- B) Explore makes the request faster
- C) The mapping needs the JSON Paths sheet to run
- D) To cache the response

**Answer:** A) To see the exact field paths and types instead of guessing

**Explanation:** A typo in a path is silent.

**Common misreading:** Transform does not read JSON Paths.

**Related concept:** Schema discovery · code section `h2`

## 2. Why does transformJson() read the mapping before calling the API?

_concept · mc_

- A) A bad mapping then costs no request and changes nothing
- B) UrlFetchApp needs the titles
- C) It is required by Sheets
- D) To sort the records

**Answer:** A) A bad mapping then costs no request and changes nothing

**Explanation:** Fail fast.

**Common misreading:** Order matters.

**Related concept:** Safe ordering · code section `h5`

## 3. Which call lists the keys of an object so visit() can walk into it?

_method · mc_

- A) Object.keys(value)
- B) value.keys()
- C) Array.from(value)
- D) JSON.keys(value)

**Answer:** A) Object.keys(value)

**Explanation:** Object.keys returns an array of names.

**Common misreading:** Plain objects have no keys() method.

**Related concept:** Objects · code section `h2`

## 4. Which expression turns the text "43.6532" into a number?

_method · mc_

- A) Number("43.6532")
- B) "43.6532".toNumber()
- C) parseJSON("43.6532")
- D) String(43.6532)

**Answer:** A) Number("43.6532")

**Explanation:** Number() or parseFloat().

**Common misreading:** Strings have no toNumber().

**Related concept:** Conversion · code section `h4`

## 5. applyTransform("abc", "number") returns what?

_prediction · predict_

**Answer:** "" (an empty string)

**Explanation:** isNaN check.

**Common misreading:** Not NaN.

**Related concept:** Conversion · code section `h4`

## 6. collectPaths([{ a: { b: 1 } }]) gives which path?

_prediction · predict_

**Answer:** a.b

**Explanation:** Nested keys joined with dots.

**Common misreading:** a itself is not a leaf.

**Related concept:** Recursion · code section `h2`

## 7. One column is empty in every row and there is no error. What do you check first?

_debugging · mc_

- A) The path in Mapping against JSON Paths
- B) The API key
- C) The time zone
- D) The menu

**Answer:** A) The path in Mapping against JSON Paths

**Explanation:** Missing paths give empty cells.

**Common misreading:** Silence is not success.

**Related concept:** Debugging · code section `h3`

## 8. Why keep transforms as named options in a list instead of letting the mapping hold any code?

_architecture · mc_

- A) Names are safe to type in a sheet and easy to check; code in cells would be unsafe and hard to test
- B) Sheets cannot hold code
- C) It is faster
- D) UrlFetchApp requires it

**Answer:** A) Names are safe to type in a sheet and easy to check; code in cells would be unsafe and hard to test

**Explanation:** Allowlisted operations.

**Common misreading:** Never eval text from a sheet.

**Related concept:** Safety · code section `h3`

## 9. Complete the yesno case: return value === true ? "Yes" : value === ____ ? "No" : "";

_modification · complete_

**Answer:** false

**Explanation:** Only real booleans.

**Common misreading:** Not !value.

**Related concept:** Booleans · code section `h4`

## 10. Describe a JSON source you use (or could use) and three mapping rows you would write for it.

_transfer · short_

**Answer:** For example an order API: Order | id | number; Customer | customer.name | text; Paid | paid | yesno.

**Explanation:** Same tool, new mapping.

**Common misreading:** Explore first.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names a source
- Gives dotted paths
- Chooses suitable transforms

