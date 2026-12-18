# Project 50 — Guided exercises

## 1. Follow the run (understand)

**Objective:** Follow the sign-ups through all four steps.

**Instructions:** Run everything, look at the trace, Registrations, Calendar, Drive, Gmail and Audit Log, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run runEventSystem.
2. Look at Omar's row and S-203.
3. Count the drafts.

<details><summary>Solution</summary>

S-203 is only Proposed; four drafts; Calendar Tips (S-204), which is cancelled.

**Why:** Each step reads what the earlier steps wrote.

</details>

## 2. Another cancel label (modify)

**Objective:** Change the configuration.

**Instructions:** Rename cancelled events with "[Called off] " instead, by changing SYS only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** [Called off] Calendar Tips.

**Hints:**

1. Look at the top of Code.gs.
2. cancelPrefix.
3. "[Called off] " with a space.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  cancelPrefix: "[Cancelled] ",
```

with:

```javascript
  cancelPrefix: "[Called off] ",
```

**Why:** Labels belong in configuration.

</details>

## 3. Seats report (build)

**Objective:** Reuse context_() and participants_().

**Instructions:** Add seatsReport(). It logs the seats taken in each approved session without a problem: S-201 Sheets Basics: 1 of 3, S-202 Apps Script Intro: 1 of 2

**Starting point:** the complete solution with the `sample` data

**Expected result:** S-201 Sheets Basics: 1 of 3, S-202 Apps Script Intro: 1 of 2

**Hints:**

1. Filter ctx.sessions.
2. participants_(ctx, s).length.
3. Join with ", ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Appends one row to the Audit Log (created if missing). */
```

with:

```javascript
/** Logs the seats taken in each open session. */
function seatsReport() {
  const ctx = context_();
  const text = ctx.sessions.filter(s => !s.problem && s.status === "Approved")
    .map(s => s.id + " " + s.title + ": " + participants_(ctx, s).length + " of " + s.capacity).join(", ");
  console.log(text);
  return text;
}

/** Appends one row to the Audit Log (created if missing). */
```

**Why:** Shared helpers make new reports cheap.

</details>

## 4. Test duplicates (test)

**Objective:** Protect the duplicate rule with a test.

**Instructions:** Add a test: a second sign-up with the same email for the same session is Duplicate. Verify runs your tests on the real code and on a version without the duplicate check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. seatFor({ email: "a@example.com" }, session(), [reg("a@example.com", "Confirmed")]).
2. Expect "Duplicate".
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a cancelled place frees its seat"
```

with:

```javascript
    test_("a second sign-up by the same person is a duplicate", () => {
      assertEqual_(seatFor({ email: "a@example.com" }, session(), [reg("a@example.com", "Confirmed")]), "Duplicate");
    }),
    test_("a cancelled place frees its seat"
```

**Why:** Rules people rely on deserve a test.

</details>

## 5. Green for training (extend)

**Objective:** Use another CalendarEvent setter.

**Instructions:** Colour every newly created session event pale green with created.setColor(CalendarApp.EventColor.PALE_GREEN).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Sheets Basics is pale green; the stand-up is not.

**Hints:**

1. After setTag().
2. CalendarApp.EventColor.PALE_GREEN.
3. Only for created events.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      created.setTag(SYS.tagKey, s.id);
```

with:

```javascript
      created.setTag(SYS.tagKey, s.id);
      created.setColor(CalendarApp.EventColor.PALE_GREEN);
```

**Why:** Colour makes training sessions easy to spot.

</details>

## Debugging investigations

### Nobody can sign up for Sheets Basics

Someone retyped S-201's Session ID as S201. Now every new sign-up for Sheets Basics says Unknown session.

**Expected:** Keiko and Maya Confirmed

**Actual:** Ran without an error, but Keiko, Maya, Priya and Ana are all Unknown session.

**Symptoms:**

- Only one session is affected
- The form still shows S-201
- Other sessions are fine

**Hints:**

1. What does answers() take from the session answer?
2. Compare it with Sessions!A2.
3. One character.

<details><summary>Cause and fix</summary>

The form answer starts with S-201 but the sheet now says S201, so the lookup finds no session

The Session ID is the key that joins the form, the sheet, the calendar tag and the folder name. Keys must match exactly.

**Prevention:** Protect the Session ID column, or build the form choices from the Sessions sheet as in Project 41.

</details>

### Empty briefs

After a refactor of participants_(), every brief says "No confirmed participants yet." although Registrations clearly has confirmed people.

**Expected:** The Sheets Basics brief lists three people

**Actual:** Ran without an error, but both briefs say Seats taken: 0 of 3 and No confirmed participants yet.

**Symptoms:**

- Every brief is empty
- Statuses are right
- Drafts are right

**Hints:**

1. What does column E of Registrations hold?
2. What does participants_() compare it with?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The registration's Session ID is compared with the session title instead of its ID

Join on IDs, not on names. Titles are for people; IDs are for code.

**Prevention:** Keep a test that builds a brief from two sessions with different IDs.

</details>

### Two events for one session

After a change to scheduleSessions(), running it twice puts Sheets Basics in the calendar twice.

**Expected:** One Sheets Basics event after two runs

**Actual:** Ran without an error, but Calendar Event ID stays empty and every run creates another Sheets Basics event.

**Symptoms:**

- Duplicate events
- Calendar Event ID is empty
- The log looks normal

**Hints:**

1. How does eventAction() know an event exists?
2. Where is the ID written?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The new event's ID is no longer written to the sheet, so every run thinks the session has no event

The sheet is the system's memory. With a form-submit trigger, this bug would add an event on every sign-up.

**Prevention:** Run every step twice when you test it.

</details>

## Experiments

1. **A cancellation** — Set Registrations!F2 to Cancelled. Predict: Ana cancels her first place before the import. What is Priya's status? Expected: Priya gets the freed seat; Ana's second sign-up is now Full.
2. **Open the Forms session** — Set Sessions!H4 to Approved. Predict: S-203 is approved. What is Omar's status? Expected: Omar gets a seat.
3. **Back to Room C** — Set Sessions!F3 to Room C. Predict: S-202's location becomes Room C again. How many events are updated? Expected: The event already matches.
4. **Fix the time** — Set Sessions!E6 to 11:00. Predict: S-205 now ends at 11:00. How many events are created? Expected: Docs Workshop is scheduled and its note is cleared.
5. **A bigger room** — Set Sessions!G2 to 4. Predict: S-201's capacity becomes 4. What does the brief say? Expected: Priya is confirmed, listed in the brief and gets a confirmation.
