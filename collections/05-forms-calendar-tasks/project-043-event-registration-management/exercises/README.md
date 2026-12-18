# Project 43 — Guided exercises

## 1. Read the seats (understand)

**Objective:** Follow registrations through allocate().

**Instructions:** Use the trace, Participants and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Update registrations.
2. Look at the morning rows.
3. Why does Omar get nothing?

<details><summary>Solution</summary>

Farah's (she cancelled); Duplicate; the afternoon's 2 seats and 1 waiting-list place are taken.

**Why:** Order, duplicates and limits.

</details>

## 2. A different date style (modify)

**Objective:** Change the date format in the configuration.

**Instructions:** Write the event date as 18 Mar 2026 in confirmations by changing REG_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Keiko's confirmation says on 18 Mar 2026.

**Hints:**

1. Look at the top of Code.gs.
2. dateFormat.
3. d MMM yyyy.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "EEEE d MMMM",
```

with:

```javascript
  dateFormat: "d MMM yyyy",
```

**Why:** One setting for every message.

</details>

## 3. Seats left (build)

**Objective:** Write a report from Participants.

**Instructions:** Add seatsLeft(). After an update it logs: Seats left: Morning workshop 0, Afternoon workshop 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Seats left: Morning workshop 0, Afternoon workshop 0

**Hints:**

1. readSessions() gives the capacities.
2. Count Confirmed rows per session.
3. Join with ", ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function participantsSheet_(ss) {
```

with:

```javascript
/** Logs the seats left in each session. */
function seatsLeft() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sessions = readSessions(ss.getSheetByName(REG_CONFIG.sessionsSheet).getDataRange().getValues());
  const rows = ss.getSheetByName(REG_CONFIG.participantsSheet).getDataRange().getValues().slice(1);
  const text = sessions.map(s => s.name + " " + (s.capacity - rows.filter(r => r[4] === s.name && r[6] === "Confirmed").length)).join(", ");
  console.log("Seats left: " + text);
  return text;
}

function participantsSheet_(ss) {
```

**Why:** The sheet answers the question people ask most.

</details>

## 4. Test the waiting-list order (test)

**Objective:** Protect allocate() with a test.

**Instructions:** Add a test: with capacity 1 and a waiting list of 2, three registrations give Confirmed, Waitlisted 1, Waitlisted 2. Verify runs your tests on the real code and on a version that numbers the waiting list from 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use your own sessions list: [{ name: "Morning", capacity: 1, waitlist: 2 }].
2. Map to p.status + (p.position || "").
3. Expect ["Confirmed", "Waitlisted1", "Waitlisted2"].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a cancellation frees a seat for the next person"
```

with:

```javascript
    test_("the waiting list is numbered from 1", () => {
      const out = allocate([reg("Ana"), reg("Ben"), reg("Cy")], [{ name: "Morning", capacity: 1, waitlist: 2 }]);
      assertEqual_(out.map(p => p.status + (p.position || "")), ["Confirmed", "Waitlisted1", "Waitlisted2"]);
    }),
    test_("a cancellation frees a seat for the next person"
```

**Why:** "Number 0 on the waiting list" is the kind of bug people notice in their inbox.

</details>

## 5. Tell people it is full (extend)

**Objective:** Add a third kind of draft.

**Instructions:** Add "Full Draft" to REG_CONFIG.headers (and one more empty value to each new row), so the sheet has a column after Waitlist Draft. Rows with status Full get one draft, subject Full: Spring Product Workshop (Afternoon workshop); draftFor() returns type "full" and the ID goes in column 11.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Omar gets a Full draft; running again adds none.

**Hints:**

1. Rows and the header must have the same width: setValues() refuses 11 values in a 10-column range.
2. Add a branch in draftFor() for status Full and !r[10].
3. Pick the column from the type: 9, 10 or 11.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Confirmation Draft", "Waitlist Draft"],
```

with:

```javascript
"Confirmation Draft", "Waitlist Draft", "Full Draft"],
```

In `Code.gs` replace:

```javascript
a.dietary, "", "", "", ""]);
```

with:

```javascript
a.dietary, "", "", "", "", ""]);
```

In `Code.gs` replace:

```javascript
    const col = msg.type === "confirmation" ? 9 : 10;
```

with:

```javascript
    const col = msg.type === "confirmation" ? 9 : msg.type === "waitlist" ? 10 : 11;
```

In `Code.gs` replace:

```javascript
  if (status === "Waitlisted" && !r[9] && !r[8]) {
```

with:

```javascript
  if (status === "Full" && !r[10]) {
    return { type: "full", subject: "Full: " + settings.eventName + " (" + r[4] + ")",
      body: "Hi " + first + ",\n\nSorry, the " + r[4] + " is full and so is its waiting list.\n\n" + settings.organizer };
  }
  if (status === "Waitlisted" && !r[9] && !r[8]) {
```

**Why:** Everyone who registers deserves an answer.

</details>

## Debugging investigations

### Nobody gets a seat

Someone renamed the Session question in the form to Which session?, and after the next update every new registration says Unknown session.

**Expected:** 6 new registration(s). Morning workshop: 3 of 3 seats, 0 waitlisted. Afternoon workshop: 2 of 2 seats, 1 waitlisted. Registration stays open.

**Actual:** Ran without an error, but the six new rows have an empty Session and the status Unknown session.

**Symptoms:**

- Session is empty in new rows
- Old rows are fine
- The log counts only old seats

**Hints:**

1. Look at the Forms tab: what is the question called?
2. Compare it with REG_CONFIG.questions.session.
3. Answers are found by title.

<details><summary>Cause and fix</summary>

The question was renamed, so no answer has the title Session

Titles are the contract between the form and the script. Here the fix is in the configuration, because the new title is the one people now see.

**Prevention:** Agree on question titles before the form is shared, and keep REG_CONFIG.questions next to them.

</details>

### Waiting list never moves

After a refactor, Ben's cancellation does not give Priya his seat; the afternoon shows one Cancelled, one Confirmed, Priya still Waitlisted.

**Expected:** Priya: Confirmed

**Actual:** Ran without an error, but Priya is still Waitlisted although Ben cancelled.

**Symptoms:**

- A cancelled seat stays taken
- Only sessions with a cancellation
- The counts in the log look full

**Hints:**

1. What does the new Cancelled branch do?
2. Should a cancelled person count against capacity?
3. Compare with the original line.

<details><summary>Cause and fix</summary>

The Cancelled branch now counts a seat, so the freed place is never given out

A cancellation must free its seat, or the waiting list is pointless.

**Prevention:** Keep the cancellation test in Tests.gs.

</details>

### A confirmation every day

After a change to prepareRegistrationDrafts(), Keiko has three identical confirmation drafts after three runs.

**Expected:** 3 drafts after repeated runs.

**Actual:** Ran without an error, but each run prepares the same three drafts again and the draft columns stay empty.

**Symptoms:**

- Duplicates in Gmail Drafts
- Draft columns stay empty
- The log lists the drafts

**Hints:**

1. What does draftFor() check?
2. Where is the draft ID written?
3. Look at columns I and J after a run.

<details><summary>Cause and fix</summary>

The draft ID is logged but no longer written into the row, so draftFor() sees an empty column every time

The row is the memory; logging is not.

**Prevention:** Keep the repeated-run test in your checks.

</details>

## Experiments

1. **Ben cancels** — Set Participants!G3 to Cancelled. Predict: Ben cancels his afternoon seat. What happens to Priya, first on the waiting list? Expected: Priya is Confirmed and Omar moves onto the waiting list.
2. **A bigger room** — Set Sessions!B3 to 4. Predict: The afternoon room now holds 4. How many people are on its waiting list? Expected: Priya and Omar are Confirmed.
3. **No waiting list in the morning** — Set Sessions!C2 to 0. Predict: Set the morning waiting list to 0. Is the form still open after the update? Expected: Both sessions are full; the form closes.
4. **Keep the form open** — Set the morning waiting list to 0 and Close When Full to No. Predict: Close When Full is No and every place is taken. Is the form open? Expected: Every place is taken, but the form stays open and the log says why.
5. **Fix Luis's address** — Replace Luis's response with a corrected one. Predict: Luis's address is corrected in the form response. What is his status? Expected: Luis registered before Priya, so he takes the waiting-list place and Priya finds it full.
