# Project 33 — Questions and answers

## 1. Why does the dashboard read only metadata and never getPlainBody()?

_concept · mc_

- A) The numbers need only senders and times, and leaving out text keeps customers' words out of the sheet
- B) Bodies cannot be read
- C) It is faster
- D) Gmail forbids it

**Answer:** A) The numbers need only senders and times, and leaving out text keeps customers' words out of the sheet

**Explanation:** Collect only what is needed.

**Common misreading:** The script could read bodies; privacy is a choice in the code.

**Related concept:** Data minimization · code section `h2`

## 2. Why are threads started by the team left out?

_concept · mc_

- A) They are not customer requests, so they would distort volume and reply times
- B) They have no subject
- C) They are read
- D) Gmail hides them

**Answer:** A) They are not customer requests, so they would distort volume and reply times

**Explanation:** Measure what customers experience.

**Common misreading:** Every thread is not a request.

**Related concept:** Definitions · code section `h2`

## 3. What do the second and third arguments of GmailApp.search(query, 0, 100) mean?

_method · mc_

- A) Start at the first result and return at most 100 threads
- B) Page 0 of 100 pages
- C) Messages, not threads
- D) Days back

**Answer:** A) Start at the first result and return at most 100 threads

**Explanation:** start and max page through results.

**Common misreading:** One call returns at most 500 threads.

**Related concept:** Paging · code section `h1`

## 4. In what order does getMessages() return the messages of a thread?

_method · mc_

- A) Oldest first
- B) Newest first
- C) Random
- D) Unread first

**Answer:** A) Oldest first

**Explanation:** So find() returns the earliest match.

**Common misreading:** search() returns threads newest first; messages inside are oldest first.

**Related concept:** Ordering · code section `h3`

## 5. A request arrives at 08:00 and the team replies at 10:15 the same day. What is First Reply (h)?

_prediction · predict_

**Answer:** 2.3

**Explanation:** 2.25 hours rounded to one decimal is 2.3.

**Common misreading:** Rounding is to one decimal.

**Related concept:** Date arithmetic · code section `h3`

## 6. How many threads does the sample search find?

_prediction · predict_

**Answer:** 7

**Explanation:** The newsletter has no label and the February thread is too old.

**Common misreading:** The mailbox has 9 threads.

**Related concept:** Search · code section `h1`

## 7. Max Threads is 100 and the log says stopped at Max Threads. What does that mean?

_debugging · error_

- A) There may be more matching threads than were analyzed
- B) Gmail has exactly 100 threads
- C) The script failed
- D) Nothing

**Answer:** A) There may be more matching threads than were analyzed

**Explanation:** The search may have been cut off.

**Common misreading:** Results are not an error, but they may be incomplete.

**Related concept:** Completeness · code section `h1`

## 8. Why is every metric computed from the Thread Data rows?

_architecture · mc_

- A) So the dashboard and the detail sheet always agree
- B) Gmail is slow
- C) To save memory
- D) Sheets require it

**Answer:** A) So the dashboard and the detail sheet always agree

**Explanation:** One set of facts.

**Common misreading:** Counting again from Gmail could disagree if mail arrived in between.

**Related concept:** Consistency · code section `h5`

## 9. Complete the query so only threads with attachments from the last 7 days are analyzed: label:support ____ newer_than:7d

_modification · complete_

**Answer:** has:attachment

**Explanation:** A Gmail search operator.

**Common misreading:** Filtering in code would read more threads than needed.

**Related concept:** Gmail search · code section `h1`

## 10. Which other metadata-only dashboard would help your team?

_transfer · short_

**Answer:** Calendar meeting hours per person, Drive files per owner, form responses per day, ticket counts per category, sales inquiries per region.

**Explanation:** Metadata answers many questions without content.

**Common misreading:** Content is rarely needed for volume questions.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the data source
- Names a metadata field
- Says what is deliberately not collected

