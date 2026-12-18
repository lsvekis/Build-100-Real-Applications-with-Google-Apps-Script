# Project 71 — Questions and answers

## 1. Why are all new messages sent in one request?

_concept · mc_

- A) Fewer requests cost less and meet rate limits more easily
- B) Gemini accepts only one request a day
- C) It makes answers more accurate
- D) Apps Script cannot loop

**Answer:** A) Fewer requests cost less and meet rate limits more easily

**Explanation:** Batching.

**Common misreading:** One request per row multiplies overhead.

**Related concept:** Cost control · code section `h1`

## 2. What does the schema guarantee?

_concept · mc_

- A) The shape of the answer, not that the labels are correct
- B) That every label is correct
- C) That the model is fast
- D) That no data is sent

**Answer:** A) The shape of the answer, not that the labels are correct

**Explanation:** Shape, not truth.

**Common misreading:** Valid JSON can still be wrong.

**Related concept:** Validation · code section `h3`

## 3. Which header carries the Gemini API key?

_method · mc_

- A) x-goog-api-key
- B) Authorization: Basic
- C) key in the URL
- D) X-Gemini-Token

**Answer:** A) x-goog-api-key

**Explanation:** As in the documentation.

**Common misreading:** Keys in URLs end up in logs.

**Related concept:** Secrets · code section `h2`

## 4. What does store: false ask for?

_method · mc_

- A) That the service does not keep the interaction for later retrieval
- B) That the answer is not shown
- C) That the sheet is not changed
- D) That the key is not sent

**Answer:** A) That the service does not keep the interaction for later retrieval

**Explanation:** Stateless requests.

**Common misreading:** It is not a privacy guarantee for everything; read the terms.

**Related concept:** Data handling · code section `h2`

## 5. The sample runs twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** Every row has a category.

**Common misreading:** Not 1.

**Related concept:** Idempotency · code section `h1`

## 6. A result has confidence 0.69 and reviewBelow is 0.7. What is its status?

_prediction · predict_

**Answer:** Review

**Explanation:** 0.69 < 0.7.

**Common misreading:** Not Ready.

**Related concept:** Human review · code section `h4`

## 7. A row shows a category from yesterday's list that you deleted. What do you check first?

_debugging · mc_

- A) Whether the row was classified before the change (finished rows are never sent again)
- B) The model name
- C) The key
- D) The time zone

**Answer:** A) Whether the row was classified before the change (finished rows are never sent again)

**Explanation:** Old results stay until cleared.

**Common misreading:** The AI did not invent it today.

**Related concept:** Debugging · code section `h1`

## 8. Why is the Gemini code in its own file, Gemini.gs?

_architecture · mc_

- A) The same tested client is reused by every AI project; each project only builds prompts and uses answers
- B) Apps Script needs it
- C) It runs faster
- D) It hides the key

**Answer:** A) The same tested client is reused by every AI project; each project only builds prompts and uses answers

**Explanation:** Separation of concerns.

**Common misreading:** Splitting files does not protect secrets.

**Related concept:** Architecture · code section `h2`

## 9. Complete the schema so confidence cannot exceed 1: confidence: { type: "number", minimum: 0, ________: 1 }

_modification · complete_

**Answer:** maximum

**Explanation:** JSON Schema keyword.

**Common misreading:** Not max.

**Related concept:** Schemas · code section `h3`

## 10. Which text in your work would you classify, with which categories, and who reviews the uncertain ones?

_transfer · short_

**Answer:** For example survey comments (Praise, Problem, Idea, Question), reviewed weekly by the team lead.

**Explanation:** Same pattern.

**Common misreading:** Categories should be decided by people.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the text
- Lists categories
- Names a reviewer and a threshold

