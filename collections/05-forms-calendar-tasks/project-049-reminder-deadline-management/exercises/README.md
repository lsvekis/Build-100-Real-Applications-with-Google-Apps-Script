# Project 49 — Guided exercises

## 1. Read the run (understand)

**Objective:** Follow the deadlines through both steps.

**Instructions:** Use the trace, the drafts and the Calendar tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run both functions.
2. Why does the expense report get no marker?
3. What happens to the venue marker?

<details><summary>Solution</summary>

Its date is in the past; Friday 20 March; one, listing both of her items.

**Why:** Markers look forward; reminders group.

</details>

## 2. Another marker label (modify)

**Objective:** Change the configuration.

**Instructions:** Title new markers Deadline – Item (with an en dash and spaces) by changing DL_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Deadline – Renew software licence.

**Hints:**

1. Look at the top of Code.gs.
2. markerPrefix.
3. "Deadline – ".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  markerPrefix: "Due: ",
```

with:

```javascript
  markerPrefix: "Deadline – ",
```

**Why:** Labels belong in configuration.

</details>

## 3. Deadlines by week (build)

**Objective:** Reuse checkRow() and daysBetween().

**Instructions:** Add deadlinesByWeek(). It logs how many open deadlines fall in each of the next four weeks: week 1: 3, week 2: 0, week 3: 1, week 4: 0

**Starting point:** the complete solution with the `sample` data

**Expected result:** week 1: 3, week 2: 0, week 3: 1, week 4: 0

**Hints:**

1. Use context_() and checkRow().
2. Week = Math.floor(days / 7).
3. Skip negative days.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function context_() {
```

with:

```javascript
/** Logs how many open deadlines fall in each of the next four weeks. */
function deadlinesByWeek() {
  const ctx = context_();
  const weeks = [0, 0, 0, 0];
  ctx.rows.forEach(r => {
    const d = checkRow(r);
    if (d.problem || d.done) return;
    const days = daysBetween(ctx.today, d.due);
    if (days >= 0 && days < 28) weeks[Math.floor(days / 7)]++;
  });
  const text = weeks.map((n, i) => "week " + (i + 1) + ": " + n).join(", ");
  console.log(text);
  return text;
}

function context_() {
```

**Why:** Small helpers make new reports cheap.

</details>

## 4. Test the day count (test)

**Objective:** Protect daysBetween() with a test.

**Instructions:** Add a test: from 16 March 09:00 to 17 March 08:00 is 1 day. Verify runs your tests on the real code and on a version that divides the raw time difference.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. daysBetween(new Date(2026, 2, 16, 9), new Date(2026, 2, 17, 8)).
2. Expect 1.
3. The raw difference is 23 hours.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("bad rows are explained"
```

with:

```javascript
    test_("tomorrow is one day away whatever the time", () => {
      assertEqual_(daysBetween(new Date(2026, 2, 16, 9), new Date(2026, 2, 17, 8)), 1);
    }),
    test_("bad rows are explained"
```

**Why:** Calendar days and elapsed time are different things.

</details>

## 5. Red for urgent (extend)

**Objective:** Use another CalendarEvent setter.

**Instructions:** When a marker is created for a deadline due within 2 days, colour it red with created.setColor(CalendarApp.EventColor.RED).

**Starting point:** the complete solution with the `sample` data

**Expected result:** The licence (2 days) and the website (today) are red; the tax filing is not.

**Hints:**

1. After setTag().
2. Use daysBetween(ctx.today, d.due) <= 2.
3. CalendarApp.EventColor.RED.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
      created.setTag(DL_CONFIG.tagKey, d.id);
```

with:

```javascript
      created.setTag(DL_CONFIG.tagKey, d.id);
      if (daysBetween(ctx.today, d.due) <= 2) created.setColor(CalendarApp.EventColor.RED);
```

**Why:** Colour carries urgency at a glance.

</details>

## Debugging investigations

### Reminded about finished work

Sam renewed the licence and typed Completed in Status, but he still gets a reminder for it.

**Expected:** Two drafts (Dana, Keiko)

**Actual:** Ran without an error, but Sam's draft still lists Renew software licence.

**Symptoms:**

- A finished item is reminded
- Only rows with a different status word
- Done rows are fine

**Hints:**

1. What does checkRow() treat as done?
2. Read Status in row 3.
3. Exact word.

<details><summary>Cause and fix</summary>

Only the word Done counts as done; Completed is treated as open

The status vocabulary is part of the design. Use Done, or extend the check (exercise idea in card 1).

**Prevention:** Add data validation with Open and Done to the Status column.

</details>

### Reminded twice a day

After a refactor, running the reminders twice prepares six drafts instead of three.

**Expected:** 3 drafts after two runs

**Actual:** Ran without an error, but each run prepares the same three drafts and Last Reminder stays empty.

**Symptoms:**

- Duplicate drafts
- Last Reminder is empty
- The log looks normal

**Hints:**

1. What does the skip rule read?
2. Where is Last Reminder written?
3. Compare with the original.

<details><summary>Cause and fix</summary>

Last Reminder is no longer written, so every run sees the deadlines as not reminded today

The sheet is the memory; without it the daily trigger would nag every run.

**Prevention:** Run twice whenever you test a reminder.

</details>

### Markers in the past

After a change to markerAction(), the overdue expense report got a marker on 13 March, and next month every late item will too.

**Expected:** No marker for D-101

**Actual:** Ran without an error, but the log says 4 created and the calendar shows Due: Submit expense report on Friday 13 March.

**Symptoms:**

- Markers on past days
- Only overdue rows
- Future markers are fine

**Hints:**

1. When should a marker be created?
2. Which condition was removed?
3. Compare with the original.

<details><summary>Cause and fix</summary>

The due >= today check was removed, so overdue deadlines get markers in the past

Markers help people plan; a marker in the past helps nobody. Overdue items belong in the reminder.

**Prevention:** Keep the overdue-marker test in Tests.gs.

</details>

## Experiments

1. **A longer horizon** — Set Deadline Settings!B2 to 16. Predict: Reminder Days becomes 16. What is the subject of Sam's draft? Expected: The tax filing (15 days away) joins Sam's reminder.
2. **Dana files her expenses** — Set Deadlines!E2 to Done. Predict: The expense report is marked Done. What is Dana's subject? Expected: Only the website is left in her reminder.
3. **Already reminded** — Set Deadlines!G5 to today. Predict: Keiko was already reminded today. How many drafts are prepared? Expected: Dana and Sam only.
4. **Licence renewed early** — Set Deadlines!E3 to Done. Predict: The licence is Done before any marker exists. How many markers are created? Expected: No marker for finished work.
5. **An extension** — Set Deadlines!D2 to 2026-03-20. Predict: The expense report is now due 20 March. Does it get a marker? Expected: It is no longer overdue, so a marker is created on the 20th.
