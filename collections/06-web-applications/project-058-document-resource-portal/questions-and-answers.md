# Project 58 — Questions and answers

## 1. Why are drafts removed on the server instead of hidden in the page?

_concept · mc_

- A) Anything sent to the browser can be read, even if it is hidden
- B) The browser cannot hide elements
- C) It is faster to draw
- D) Apps Script requires it

**Answer:** A) Anything sent to the browser can be read, even if it is hidden

**Explanation:** Access control before sending.

**Common misreading:** Hidden is not secret.

**Related concept:** Security · code section `h2`

## 2. Why does the server ask Session for the email instead of reading it from the page?

_concept · mc_

- A) The visitor could change anything the page sends
- B) Pages cannot know emails
- C) Session is faster
- D) Emails are private

**Answer:** A) The visitor could change anything the page sends

**Explanation:** Trust only server-side identity.

**Common misreading:** Never trust a role sent by the browser.

**Related concept:** Identity · code section `h1`

## 3. Which check accepts https://docs.google.com/document/d/X but not https://evil.example/?u=https://docs.google.com/?

_method · mc_

- A) u.indexOf(prefix) === 0
- B) u.indexOf(prefix) >= 0
- C) u.includes(prefix)
- D) u.length > prefix.length

**Answer:** A) u.indexOf(prefix) === 0

**Explanation:** At the start only.

**Common misreading:** includes() is the same as >= 0.

**Related concept:** Allow lists · code section `h4`

## 4. How are results ordered?

_method · mc_

- A) By score, highest first, then by title
- B) By ID
- C) By Updated date
- D) In sheet order

**Answer:** A) By score, highest first, then by title

**Explanation:** Relevance, then alphabetical.

**Common misreading:** Sheet order is not relevance.

**Related concept:** Ranking · code section `h3`

## 5. A resource's title, topic and summary all contain "budget". What is its score for the search budget?

_prediction · predict_

**Answer:** 6

**Explanation:** 3 + 2 + 1.

**Common misreading:** Every field counts.

**Related concept:** Ranking · code section `h3`

## 6. Session returns an empty email. Which role does roleFor() give?

_prediction · predict_

**Answer:** staff

**Explanation:** Empty is never a manager.

**Common misreading:** "" is not in the list check.

**Related concept:** Identity · code section `h1`

## 7. A manager sees only staff resources. What do you check first?

_debugging · mc_

- A) Whether their email and the Managers list are compared in the same form (trimmed, lower case)
- B) The CSS
- C) The search words
- D) The deployment URL

**Answer:** A) Whether their email and the Managers list are compared in the same form (trimmed, lower case)

**Explanation:** Normalization.

**Common misreading:** The list is probably right; the comparison is not.

**Related concept:** Debugging · code section `h1`

## 8. Why are roles kept in a Managers sheet instead of the code?

_architecture · mc_

- A) The owner can change who is a manager without editing or redeploying the script
- B) Code cannot hold emails
- C) Sheets are faster
- D) Apps Script forbids lists

**Answer:** A) The owner can change who is a manager without editing or redeploying the script

**Explanation:** Configuration as data.

**Common misreading:** A code change would need a new version.

**Related concept:** Configuration · code section `h1`

## 9. Complete the check so only approved rows pass: if (String(r[RC.status]).trim().toLowerCase() !== "____") return false;

_modification · complete_

**Answer:** approved

**Explanation:** Lower case after toLowerCase().

**Common misreading:** Not Approved with a capital.

**Related concept:** Visibility · code section `h2`

## 10. Which documents in your organization should be in a portal, and which audiences would you need?

_transfer · short_

**Answer:** Policies for everyone; templates for managers; procedures for IT; forms for students.

**Explanation:** Any official document set.

**Common misreading:** A portal lists; sharing still controls opening.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the statuses
- Names at least two audiences
- Says where links may point

