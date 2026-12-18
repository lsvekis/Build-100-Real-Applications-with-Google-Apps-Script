# Project 55 — Questions and answers

## 1. Why does the page call listContacts() after it opens instead of doGet() printing the list?

_concept · mc_

- A) The same call can refresh the list after a search or a save without reloading the page
- B) doGet() cannot read sheets
- C) Templates cannot loop
- D) It is required for web apps

**Answer:** A) The same call can refresh the list after a search or a save without reloading the page

**Explanation:** One data path for every update.

**Common misreading:** Both work; this one avoids reloads.

**Related concept:** Single-page apps · code section `h1`

## 2. What does LockService.getScriptLock() protect against here?

_concept · mc_

- A) Two people saving at the same moment and taking the same ID or email
- B) Visitors reading the sheet
- C) Invalid emails
- D) Slow searches

**Answer:** A) Two people saving at the same moment and taking the same ID or email

**Explanation:** Concurrency.

**Common misreading:** Locks do not validate.

**Related concept:** Locks · code section `h4`

## 3. How do you make sure the lock is released when saveContact() throws?

_method · mc_

- A) Release it in a finally block
- B) Call releaseLock() before throwing in every branch
- C) Locks release themselves immediately
- D) Use waitLock(0)

**Answer:** A) Release it in a finally block

**Explanation:** try … finally.

**Common misreading:** Locks are held until released or the script ends.

**Related concept:** Error handling · code section `h4`

## 4. Which name keeps a server function from being called with google.script.run?

_method · mc_

- A) addContact_
- B) _addContact
- C) privateAddContact
- D) addContactPrivate

**Answer:** A) addContact_

**Explanation:** A trailing underscore.

**Common misreading:** Leading underscores are not private.

**Related concept:** Private functions · code section `h5`

## 5. The form has tags " VIP ,client,, vip". What is stored?

_prediction · predict_

**Answer:** vip, client

**Explanation:** Trimmed, lower-cased, unique, in order.

**Common misreading:** Order follows first use.

**Related concept:** Normalization · code section `h3`

## 6. With the sample data, how many contacts does the search "example.com" show?

_prediction · predict_

**Answer:** 2

**Explanation:** Ana and Dana; Ben and Keiko use other domains.

**Common misreading:** Email is part of the searched text.

**Related concept:** Search · code section `h2`

## 7. Editing a contact says its own email is already used by itself. What do you check first?

_debugging · mc_

- A) Whether the id reaches the server, so the duplicate check can skip the contact itself
- B) The phone format
- C) The lock timeout
- D) The search box

**Answer:** A) Whether the id reaches the server, so the duplicate check can skip the contact itself

**Explanation:** The id decides add or update.

**Common misreading:** The email is fine.

**Related concept:** Debugging · code section `h3`

## 8. Why is the web app deployed with access Only myself by default?

_architecture · mc_

- A) Contacts are personal data; widen access only when you have decided who may see them
- B) Web apps cannot be shared
- C) It runs faster
- D) Locks need it

**Answer:** A) Contacts are personal data; widen access only when you have decided who may see them

**Explanation:** Privacy first.

**Common misreading:** Anyone with access sees every contact.

**Related concept:** Security · code section `h1`

## 9. Complete the line so a save waits up to 10 seconds: lock.____(10000);

_modification · complete_

**Answer:** waitLock

**Explanation:** Lock.waitLock().

**Common misreading:** tryLock() returns false instead of throwing.

**Related concept:** Locks · code section `h4`

## 10. Which list in your own work would benefit from a search-and-edit web app?

_transfer · short_

**Answer:** Volunteers, members, suppliers, equipment, students, rooms.

**Explanation:** Any list edited by several people.

**Common misreading:** Not only contacts.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the unique field
- Names the normalization
- Says who should have access

