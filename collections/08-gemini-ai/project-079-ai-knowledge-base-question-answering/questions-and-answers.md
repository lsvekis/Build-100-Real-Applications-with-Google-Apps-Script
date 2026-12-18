# Project 79 — Questions and answers

## 1. Why are only three chunks sent with each question?

_concept · mc_

- A) Smaller requests cost less, and citations point to specific text
- B) Gemini accepts three
- C) Sheets limits it
- D) To avoid the schema

**Answer:** A) Smaller requests cost less, and citations point to specific text

**Explanation:** Retrieval.

**Common misreading:** More context is not always better.

**Related concept:** Retrieval · code section `h2`

## 2. Why does the schema have a found field?

_concept · mc_

- A) So the model can say the sources do not answer the question instead of guessing
- B) To count requests
- C) Gemini requires it
- D) To sort answers

**Answer:** A) So the model can say the sources do not answer the question instead of guessing

**Explanation:** Honest not-found.

**Common misreading:** A forced answer is often a wrong one.

**Related concept:** Grounding · code section `h3`

## 3. Which words of "What is the meal allowance when travelling?" are used for matching?

_method · mc_

- A) meal, allowance, travelling
- B) what, meal, when
- C) all six words
- D) allowance only

**Answer:** A) meal, allowance, travelling

**Explanation:** Three letters or more, not stop words.

**Common misreading:** is has two letters; what and when are stop words.

**Related concept:** Matching · code section `h2`

## 4. What does a heading do in chunkParagraphs_()?

_method · mc_

- A) Closes the current chunk and becomes the next section name
- B) Is added to the text
- C) Is ignored
- D) Flags the chunk

**Answer:** A) Closes the current chunk and becomes the next section name

**Explanation:** Sections follow the document.

**Common misreading:** Headings are not chunk text.

**Related concept:** Chunking · code section `h1`

## 5. The sample runs twice. How many requests does the second run send?

_prediction · predict_

**Answer:** 0

**Explanation:** Every question has a Status.

**Common misreading:** Answered and Not found rows are not sent again.

**Related concept:** Idempotency · code section `h5`

## 6. An answer says 25 days and cites HB-1, which says 20 days. What does Status start with?

_prediction · predict_

**Answer:** Check:

**Explanation:** 25 is not in HB-1.

**Common misreading:** A citation alone is not proof.

**Related concept:** Verification · code section `h4`

## 7. A question about holidays is never sent, although the handbook covers vacation. Why?

_debugging · mc_

- A) Word overlap does not know holiday and vacation mean the same thing
- B) The key is missing
- C) Holiday is a stop word
- D) The chunk is flagged

**Answer:** A) Word overlap does not know holiday and vacation mean the same thing

**Explanation:** A limitation of keyword retrieval.

**Common misreading:** Embeddings would help here.

**Related concept:** Retrieval limits · code section `h2`

## 8. Why is the index built by code and stored in a sheet?

_architecture · mc_

- A) It is free, repeatable and readable, so you can see what the model will be given
- B) Gemini cannot read Docs
- C) Sheets is faster than Docs
- D) It is required by the API

**Answer:** A) It is free, repeatable and readable, so you can see what the model will be given

**Explanation:** Transparency.

**Common misreading:** Not every step needs AI.

**Related concept:** Architecture · code section `h1`

## 9. Complete the not-found answer: notFound: "Not in the ______ base"

_modification · complete_

**Answer:** knowledge

**Explanation:** One fixed text.

**Common misreading:** Always the same wording, so it can be counted.

**Related concept:** Configuration · code section `h4`

## 10. Which documents would you build a knowledge base from, and which answers would you check before sharing?

_transfer · short_

**Answer:** For example product manuals: check part numbers and safety limits against the cited section before sending an answer to a customer.

**Explanation:** Same pattern.

**Common misreading:** Every number deserves a source.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names documents
- Names what to check

