# Project 47 — Questions and answers

## 1. Why is a task completed in Google Tasks pulled into the sheet instead of reopened?

_concept · mc_

- A) The person really finished it; undoing that would destroy trust in the sync
- B) The API cannot reopen tasks
- C) Sheets are read-only
- D) It is faster

**Answer:** A) The person really finished it; undoing that would destroy trust in the sync

**Explanation:** Completion wins.

**Common misreading:** Reopening is a human decision.

**Related concept:** Two-way sync · code section `h2`

## 2. Why does the owner go into the task's notes?

_concept · mc_

- A) Google Tasks has no owner field, and the notes show anyone where the task came from
- B) Notes are required
- C) To hide it
- D) For sorting

**Answer:** A) Google Tasks has no owner field, and the notes show anyone where the task came from

**Explanation:** Context travels with the task.

**Common misreading:** Tasks are personal lists.

**Related concept:** Mapping fields · code section `h1`

## 3. Which call changes only the due date of an existing task?

_method · mc_

- A) Tasks.Tasks.patch({ due: … }, listId, taskId)
- B) Tasks.Tasks.insert({ due: … }, listId)
- C) Tasks.Tasks.update(listId)
- D) TasksApp.setDue()

**Answer:** A) Tasks.Tasks.patch({ due: … }, listId, taskId)

**Explanation:** patch sends only the given fields.

**Common misreading:** TasksApp does not exist.

**Related concept:** Partial updates · code section `h2`

## 4. Which options make Tasks.list include ticked-off tasks?

_method · mc_

- A) showCompleted: true and showHidden: true
- B) all: true
- C) status: "any"
- D) includeDone: true

**Answer:** A) showCompleted: true and showHidden: true

**Explanation:** Documented list parameters.

**Common misreading:** Cleared tasks are hidden.

**Related concept:** List options · code section `h4`

## 5. Today is 16 March and soonDays is 7. Is a task due 23 March counted as Due in 7 Days? (yes or no)

_prediction · predict_

**Answer:** no

**Explanation:** The window ends before 23 March.

**Common misreading:** 16 + 7 is excluded.

**Related concept:** Date windows · code section `h3`

## 6. Sync runs twice on the sample. How many tasks are created on the second run?

_prediction · predict_

**Answer:** 0

**Explanation:** Task IDs are stored.

**Common misreading:** Not 3.

**Related concept:** Idempotency · code section `h2`

## 7. Every sync says Updated: due for the same rows. What do you suspect first?

_debugging · mc_

- A) The due date sent differs from what the API stores (a time or time-zone problem)
- B) Gmail
- C) The menu
- D) The owner

**Answer:** A) The due date sent differs from what the API stores (a time or time-zone problem)

**Explanation:** Date-only values.

**Common misreading:** Sync twice when testing.

**Related concept:** Debugging · code section `h1`

## 8. Why read all tasks once into byId instead of calling Tasks.get for each row?

_architecture · mc_

- A) One paged list call is far fewer API calls than one per row
- B) get() does not exist
- C) byId sorts the tasks
- D) To avoid authorization

**Answer:** A) One paged list call is far fewer API calls than one per row

**Explanation:** Batch reads.

**Common misreading:** Quotas count calls.

**Related concept:** API efficiency · code section `h4`

## 9. Complete the loop condition: } while (____);

_modification · complete_

**Answer:** pageToken

**Explanation:** Stop when there is no next page.

**Common misreading:** Not items.length.

**Related concept:** Pagination · code section `h4`

## 10. What else could you keep in step with a sheet using an advanced service?

_transfer · short_

**Answer:** Contacts (People API), YouTube playlists, Classroom coursework, Drive labels, Calendar resources.

**Explanation:** Same sync pattern.

**Common misreading:** It is not only for tasks.

**Related concept:** Transfer · code section `h2`

**Self-assessment rubric:**

- Names the service
- Names the ID that links rows
- Says which side wins for which field

