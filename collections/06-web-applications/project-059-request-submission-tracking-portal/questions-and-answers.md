# Project 59 — Questions and answers

## 1. Why doesn't the page send the requester's email with the form?

_concept · mc_

- A) Anyone could change it; the server gets the email from Session instead
- B) Emails are too long
- C) Forms cannot contain emails
- D) It is sent automatically

**Answer:** A) Anyone could change it; the server gets the email from Session instead

**Explanation:** Identity from the server only.

**Common misreading:** A hidden field can be edited.

**Related concept:** Identity · code section `h1`

## 2. Why does getRequest() say "not found" for another person's request?

_concept · mc_

- A) Saying it belongs to someone else would reveal that it exists
- B) It really does not exist
- C) Errors must be short
- D) Apps Script requires it

**Answer:** A) Saying it belongs to someone else would reveal that it exists

**Explanation:** No information disclosure.

**Common misreading:** Error messages can leak data.

**Related concept:** Security · code section `h5`

## 3. Which deployment settings let Session.getActiveUser() return the visitor's email here?

_method · mc_

- A) Execute as me, access Anyone within your organization
- B) Execute as me, access Anyone
- C) Any settings
- D) Only test deployments

**Answer:** A) Execute as me, access Anyone within your organization

**Explanation:** Same-organization visitors.

**Common misreading:** Anyone (anonymous) gives no email.

**Related concept:** Deployment · code section `h1`

## 4. How does toPublic() keep internal notes out of the page?

_method · mc_

- A) It copies only the allowed fields into a new object
- B) It deletes the notes from the sheet
- C) It hides them with CSS
- D) It encrypts them

**Answer:** A) It copies only the allowed fields into a new object

**Explanation:** Projection.

**Common misreading:** Deleting fields from a copy is easier to get wrong.

**Related concept:** Data minimization · code section `h3`

## 5. learner has 2 open requests and the limit is 3. They submit two more. What happens to the second?

_prediction · predict_

**Answer:** It is refused

**Explanation:** The first makes 3 open.

**Common misreading:** The limit counts open requests at the moment of submitting.

**Related concept:** Limits · code section `h4`

## 6. A form has priority "". Which priority is stored?

_prediction · predict_

**Answer:** Normal

**Explanation:** The default.

**Common misreading:** Not empty.

**Related concept:** Defaults · code section `h4`

## 7. A requester sees other people's requests. What do you check first?

_debugging · mc_

- A) Whether every function that reads requests still filters with isOwner()
- B) The CSS
- C) The categories
- D) The lock

**Answer:** A) Whether every function that reads requests still filters with isOwner()

**Explanation:** Row-level access.

**Common misreading:** The page cannot add rows the server did not send.

**Related concept:** Debugging · code section `h2`

## 8. Why are Assignee and Internal notes kept in the same sheet but never sent?

_architecture · mc_

- A) The team works in the sheet; the portal is the requester's limited view of it
- B) Sheets cannot be split
- C) To save space
- D) Apps Script requires it

**Answer:** A) The team works in the sheet; the portal is the requester's limited view of it

**Explanation:** One source, two views.

**Common misreading:** Separation is in the code, not in the sheet.

**Related concept:** Design · code section `h3`

## 9. Complete the check: return !!owner && owner === String(email || "").trim().____();

_modification · complete_

**Answer:** toLowerCase

**Explanation:** Both sides lower case.

**Common misreading:** Not toUpperCase on one side only.

**Related concept:** Normalization · code section `h2`

## 10. Which process in your work would benefit from a "my requests" portal, and which columns must stay internal?

_transfer · short_

**Answer:** Leave requests (manager comments internal), purchase requests (supplier quotes internal), IT tickets (technician notes internal).

**Explanation:** Any request process.

**Common misreading:** Not only IT.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the public columns
- Names the internal columns
- Names a per-person limit or rule

