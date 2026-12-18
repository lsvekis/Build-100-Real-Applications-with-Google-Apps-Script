# Project 34 — Guided exercises

## 1. Read the tracker (understand)

**Objective:** Follow the sample data through a sync.

**Instructions:** Use the trace, the sheet and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Sync with Gmail.
2. Who wrote last in Ben's thread?
3. Which method gives your own address?

<details><summary>Solution</summary>

Ana Silva; the newest message in his thread is from him; Session.getEffectiveUser().

**Why:** Last sender decides who is waiting.

</details>

## 2. A different default (modify)

**Objective:** Change a setting's role.

**Instructions:** Change readSettings() so that when the Default Days row is missing, new rows use 5 days. A Default Days that is not a number must still stop the run. Verify deletes the row and syncs: Lena's new row should get 5 days and be Waiting.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Lena's row has 5 days and is Waiting.

**Hints:**

1. Find where readSettings() reads Default Days.
2. The verify deletes the Default Days row, so map["Default Days"] is undefined.
3. Use 5 when the setting is missing, but keep the error for text such as three.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const days = Number(map["Default Days"]);
```

with:

```javascript
  const days = map["Default Days"] === undefined ? 5 : Number(map["Default Days"]);
```

**Why:** A missing setting can have a sensible default; a wrong one should still stop the run.

</details>

## 3. Who is late, and by how much (build)

**Objective:** Write a small report function from the sheet.

**Instructions:** Add overdueSummary(). It reads Follow-Ups after a sync and logs how many rows are Overdue and how many days late each one is, for example: 1 overdue: Ana Silva (4 days late). Count calendar days in the spreadsheet's time zone.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After a sync, overdueSummary() logs 1 overdue: Ana Silva (4 days late).

**Hints:**

1. Filter the rows where column I (index 8) is Overdue.
2. Turn today and the Due date into yyyy-MM-dd with Utilities.formatDate(), then into Date.UTC() numbers.
3. Divide the difference by 86400000 (milliseconds in a day) and round.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs who is overdue and by how many calendar days. */
function overdueSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const t = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd").split("-").map(Number);
  const rows = ss.getSheetByName(FOLLOW_CONFIG.sheet).getDataRange().getValues().slice(1).filter(r => r[8] === "Overdue");
  const parts = rows.map(r => {
    const d = Utilities.formatDate(r[7], tz, "yyyy-MM-dd").split("-").map(Number);
    const late = Math.round((Date.UTC(t[0], t[1] - 1, t[2]) - Date.UTC(d[0], d[1] - 1, d[2])) / 86400000);
    return r[0] + " (" + late + " days late)";
  });
  console.log(rows.length + " overdue" + (parts.length ? ": " + parts.join(", ") : "."));
  return parts;
}
```

**Why:** Date.UTC() on calendar days avoids daylight-saving hours: 8 March 2026 has only 23 hours in Toronto.

</details>

## 4. Test the month boundary (test)

**Objective:** Protect dueDate() with a test.

**Instructions:** Add a test: 30 March plus 3 days is 2 April. Verify runs your tests on the real code and on a version that adds days to the day number without rolling over.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first due date test.
2. new Date(2026, 2, 30, 10, 0).
3. Expect "2026-04-02".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a late-evening contact counts on its own day"
```

with:

```javascript
    test_("due dates roll into the next month", () => {
      assertEqual_(ymd(dueDate(new Date(2026, 2, 30, 10, 0), 3, tz)), "2026-04-02");
    }),
    test_("a late-evening contact counts on its own day"
```

**Why:** Month ends are where hand-written date code breaks.

</details>

## 5. Weekdays only (extend)

**Objective:** Count business days.

**Instructions:** Add businessDueDate(lastDate, days, tz) that skips Saturdays and Sundays, and use it in syncFollowUps() instead of dueDate().

**Starting point:** the complete solution with the `sample` data

**Expected result:** Farah (Friday 13 March + 5 weekdays) is due Friday 20 March.

**Hints:**

1. Start from dueDate(lastDate, 0, tz).
2. Utilities.formatDate(d, tz, "u") is 1 for Monday … 7 for Sunday.
3. Only count days 1–5.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    r[7] = dueDate(last.date, Number(r[6]) || settings.defaultDays, tz);
```

with:

```javascript
    r[7] = businessDueDate(last.date, Number(r[6]) || settings.defaultDays, tz);
```

Add to `Code.gs`:

```javascript
/** Like dueDate(), but counts only Monday–Friday. */
function businessDueDate(lastDate, days, tz) {
  const d = dueDate(lastDate, 0, tz);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const wd = Number(Utilities.formatDate(d, tz, "u"));
    if (wd <= 5) left--;
  }
  return d;
}
```

**Why:** Business days match how people actually wait for replies.

</details>

## Debugging investigations

### The sync will not start

Someone typed three into Default Days and now Sync with Gmail stops.

**Expected:** A sync of 6 follow-ups.

**Actual:** Error: Follow-Up Settings: Default Days must be a number of days, 1 or more.

**Symptoms:**

- Nothing is updated
- The error names the setting
- Gmail is fine

**Hints:**

1. Read the error.
2. Look at Follow-Up Settings!B3.
3. What does Number("three") give?

<details><summary>Cause and fix</summary>

Default Days contains text, so it is not a number of days

A clear message for a bad setting is better than due dates of NaN.

**Prevention:** Use data validation: whole number ≥ 1.

</details>

### Ben looks forgotten

After a change to lastContact(), Ben's contract shows Overdue although he replied with the signed copy.

**Expected:** Ben's row is Replied.

**Actual:** Ran without an error, but Ben's row is Overdue with Last Contact 2026-03-10 and Last From Me.

**Symptoms:**

- Only threads with several messages
- Last Contact is too early
- Replies are never noticed

**Hints:**

1. Compare Last Contact with the thread in the Gmail tab.
2. Which index is the newest message?
3. getMessages() is oldest first.

<details><summary>Cause and fix</summary>

lastContact() reads msgs[0], the oldest message, instead of the last one

Arrays of messages are oldest first; the newest is at length - 1.

**Prevention:** Keep a thread where the contact wrote last in the test data.

</details>

### Rows multiply

After a refactor, every morning sync adds all six labelled threads again.

**Expected:** 6 rows after any number of syncs.

**Actual:** Ran without an error, but the log says 6 new thread(s) added and the sheet has 11 rows.

**Symptoms:**

- Duplicate rows
- New rows have the subject as topic
- Each sync adds more

**Hints:**

1. Which column holds the Thread ID?
2. What is stored in known?
3. Count from column A = 0.

<details><summary>Cause and fix</summary>

known is filled from column C (Topic) instead of column D (Thread ID), so no thread is ever known

Deduplication needs the right key.

**Prevention:** Keep the run-twice checkpoint as a test.

</details>

## Experiments

1. **Ana replies** — Add a message from Ana to thread-proposal. Predict: Ana replies to the proposal today. What is her row's status after a sync? Expected: Ana is Replied; no overdue rows remain.
2. **More patience** — Set Follow-Ups!G2 to 7. Predict: Give Ana 7 Follow-Up Days instead of 3. What is her status? Expected: 9 March plus 7 days is 16 March, today, so Ana is Due today.
3. **Mark George done** — Set Follow-Ups!I5 to Done. Predict: Type Done in George's Status and sync. What is his status? Expected: Done is kept.
4. **Label one more conversation** — Add the label to thread-news. Predict: Label the Weekly deals newsletter Follow-up and sync. How many rows? Expected: A row for news@shop.example, status Replied (they wrote last).
5. **A firmer message** — Set Follow-Up Settings!B4. Predict: Change the Message to start with Hello {{First Name}}, a quick reminder about {{Topic}}. What does Ana's draft start with? Expected: The draft uses the new text.
