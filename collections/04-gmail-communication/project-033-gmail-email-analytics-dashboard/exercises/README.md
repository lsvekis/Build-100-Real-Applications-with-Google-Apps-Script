# Project 33 — Guided exercises

## 1. Read the dashboard (understand)

**Objective:** Connect the numbers to the threads.

**Instructions:** Use the trace, Thread Data and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Refresh dashboard.
2. Which thread has three messages?
3. Which method gives the sender?

<details><summary>Solution</summary>

3; the third message is George's thank-you, and only the first later team message counts as the reply; getFrom().

**Why:** Order and sender decide what a reply is.

</details>

## 2. Short weekday names (modify)

**Objective:** Change a display format.

**Instructions:** Write weekdays as Mon, Tue, … instead of Monday, Tuesday, ….

**Starting point:** the complete solution with the `sample` data

**Expected result:** Busiest weekday is Thu (2).

**Hints:**

1. Look for "EEEE".
2. EEE is the short form.
3. The metric uses the same column.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
Utilities.formatDate(received, tz, "EEEE")
```

with:

```javascript
Utilities.formatDate(received, tz, "EEE")
```

**Why:** Patterns follow Java's SimpleDateFormat letters.

</details>

## 3. The longest wait (build)

**Objective:** Add a metric.

**Instructions:** Add Longest wait (hours): for Waiting threads, the hours from Received to now (new Date()), rounded to one decimal; empty when nothing waits.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Longest wait (hours) is 90 (Farah, since Thursday 15:00).

**Hints:**

1. Filter Waiting rows.
2. new Date() - r[4] is milliseconds.
3. Add the row after Waiting for a reply.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    ["Waiting for a reply", rows.length - answered.length],
```

with:

```javascript
    ["Waiting for a reply", rows.length - answered.length],
    ["Longest wait (hours)", rows.filter(r => r[10] === "Waiting").reduce((m, r) => Math.max(m, Math.round((new Date() - r[4]) / 360000) / 10), 0) || ""],
```

**Why:** The oldest waiting customer is often the most important number on the dashboard.

</details>

## 4. Test the thank-you case (test)

**Objective:** Protect the reply rule with a test.

**Instructions:** Add a test for summarize(): with rows where only Waiting rows have no hours, Answered is counted from Status, not from the hours cell. Verify runs your tests on the real code and on a version that counts rows with any hours value.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use the rows in runAllTests.
2. summarize(rows)[5] is the Answered row.
3. Expect ["Answered", 2].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the average first reply uses answered threads only"
```

with:

```javascript
    test_("answered threads are counted from Status", () => {
      assertEqual_(summarize(rows)[5], ["Answered", 2]);
    }),
    test_("the average first reply uses answered threads only"
```

**Why:** Status is the single place that says whether the team replied.

</details>

## 5. Threads by hour (extend)

**Objective:** Add a second breakdown.

**Instructions:** Add hourCounts(): read Thread Data and write Hours (Hour, Threads) for hours 0–23 in the spreadsheet's time zone.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After a refresh, hour 10 has 1 thread and hour 11 has 2.

**Hints:**

1. Utilities.formatDate(date, tz, "H") gives the hour.
2. Start with 24 rows of zeros.
3. Write 25 rows including the header.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Writes threads per hour of day (0–23) in the spreadsheet's time zone to a Hours sheet. */
function hourCounts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = table_(ss, ANALYTICS_CONFIG.dataSheet).slice(1);
  const tz = ss.getSpreadsheetTimeZone();
  const counts = [];
  for (let h = 0; h < 24; h++) counts.push([h, 0]);
  data.forEach(r => { const h = Number(Utilities.formatDate(r[4], tz, "H")); counts[h][1]++; });
  write_(ss, "Hours", [["Hour", "Threads"]].concat(counts));
  return counts.filter(c => c[1] > 0).length;
}
```

**Why:** Hours show when to staff the inbox.

</details>

## Debugging investigations

### The dashboard will not refresh

After someone tidied Analytics Settings, Refresh dashboard stops at once.

**Expected:** The dashboard for 7 threads.

**Actual:** Error: Analytics Settings: Query is empty. Use a Gmail search such as label:support newer_than:30d.

**Symptoms:**

- Nothing is written
- The error names the setting
- The mailbox is fine

**Hints:**

1. Read the error.
2. Look at Analytics Settings!B2.
3. Try the query in Gmail first.

<details><summary>Cause and fix</summary>

The Query cell is empty, and searching everything is never the intent

An empty query would silently analyze the whole mailbox.

**Prevention:** Protect the settings range.

</details>

### Replies that are not replies

After a change to threadRow(), the dark mode thread shows a first reply of 3.3 hours, but the team answered after 3.

**Expected:** First Reply 3 for the dark mode thread.

**Actual:** Ran without an error, but thread-dark shows 3.3 hours and the average first reply is 7.6.

**Symptoms:**

- Only threads with a customer follow-up
- Numbers a little too high
- No error

**Hints:**

1. Look at the messages of thread-dark in the Gmail tab.
2. Who wrote the last message?
3. Read the line that finds reply.

<details><summary>Cause and fix</summary>

The reply is now the last later message from anyone, which is George's thank-you

A reply is the team's first later message; both conditions matter.

**Prevention:** Keep a thread with a customer follow-up in the test data.

</details>

### The team looks too fast

After a change to summarize(), the average first reply dropped to 4.3 hours although nothing changed in Gmail.

**Expected:** Average first reply 7.5.

**Actual:** Ran without an error, but Average first reply (hours) is 4.3.

**Symptoms:**

- Only the average is wrong
- Answered and Waiting are right
- Lower than the replies listed

**Hints:**

1. Add the four reply hours yourself.
2. How many rows are averaged?
3. What does Number("") give?

<details><summary>Cause and fix</summary>

Waiting threads are averaged as 0 hours, because the average uses all rows instead of answered ones

Waiting is not a reply time of zero; it is no reply time at all.

**Prevention:** Keep the average-uses-answered-only unit test.

</details>

## Experiments

1. **Only unread threads** — Set Analytics Settings!B2. Predict: Change the Query to label:support is:unread. How many threads? Expected: 3 threads, all Waiting.
2. **A longer period** — Set the Query. Predict: Change newer_than:30d to newer_than:60d. How many threads now? Expected: The February thread is included.
3. **A faster reply** — Add a reply to thread-export. Predict: Someone replied to Farah after one hour. What is the average first reply? Expected: 5 answered; (2.5 + 24 + 3 + 1 + 0.5) / 5 = 6.2.
4. **Another team domain** — Set Analytics Settings!B3. Predict: Set Team Domain to lakeside.example. How many threads are counted? Expected: Ben's last thread looks as if the team started it; his other two now start at Maya's reply.
5. **A thread from a colleague** — Add a thread. Predict: Add a Support thread started by maya@northwind.example. Is it counted? Expected: Still 7 threads; the log still says 7.
