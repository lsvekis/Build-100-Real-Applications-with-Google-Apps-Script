# Project 33 — Gmail Email Analytics Dashboard

A read-only dashboard for a shared support mailbox: a Gmail search chosen in a settings sheet selects the threads, and the script records only metadata (who wrote, when, how many messages, attachments and whether the team has replied) to report volume, first reply times, the busiest weekday and the senders who write most. It never reads message text and never changes the mailbox.

## Architecture

- **Settings and search** — The query is data. (input: Analytics Settings; output: Matching threads)
- **Metadata per thread** — Never the text. (input: Thread; output: Thread Data row)
- **First reply** — The team's first later message. (input: Messages in order; output: Hours or Waiting)
- **Group** — Counts with tie-breakers. (input: Rows; output: Senders and weekdays)
- **Dashboard** — Rebuilt on every refresh. (input: Rows; output: Email Metrics)

## Code walkthrough

### 1. The search is a setting (Code.gs lines 31–33)

```javascript
  const threads = GmailApp.search(settings.query, 0, settings.maxThreads);
  const rows = threads.map(t => threadRow(t, settings.teamDomain, tz)).filter(r => r.length);
  rows.sort((a, b) => a[4] - b[4]);
```

GmailApp.search() takes the same words people type in Gmail's search box, plus a start position and a maximum. Each thread becomes a row; threads that return an empty row (started by the team) are dropped, and the rest are sorted oldest first.

- **Why:** Changing the period or label is a sheet edit, and the query can be tried in Gmail first.
- **Input:** label:support newer_than:30d
- **Output:** 7 rows (the February thread and the newsletter are not found)
- **Watch out:** If exactly Max Threads come back there may be more; the log says stopped at Max Threads.
- **Modify it:** Read further pages with start = 500, 1000 … until fewer come back.

### 2. Metadata, never message text (Code.gs lines 48–57)

```javascript
function threadRow(thread, teamDomain, tz) {
  const msgs = thread.getMessages();
  const first = msgs.find(m => domainOf(m.getFrom()) !== teamDomain);
  if (!first) return [];
  const received = first.getDate();
  const reply = msgs.find(m => domainOf(m.getFrom()) === teamDomain && m.getDate() > received);
  const hours = reply ? Math.round((reply.getDate() - received) / 360000) / 10 : "";
  const attachments = msgs.reduce((n, m) => n + m.getAttachments().length, 0);
  return [thread.getId(), thread.getFirstMessageSubject(), emailOf(first.getFrom()), domainOf(first.getFrom()), received,
    Utilities.formatDate(received, tz, "EEEE"), msgs.length, thread.isUnread() ? "Yes" : "No", attachments, hours, reply ? "Answered" : "Waiting"];
```

The row is built from getFrom(), getDate(), message and attachment counts and isUnread(). The first message from outside the team domain is the request; if there is none, the team started the thread and an empty array leaves it out. getPlainBody() is never called.

- **Why:** The dashboard can be shared with people who should see volumes and times but not what customers wrote.
- **Input:** thread-invoice (2 messages, 1 attachment)
- **Output:** ["thread-invoice", "Invoice question", "ana.silva@example.com", "example.com", 2026-03-10 09:30, "Tuesday", 2, "No", 1, 24, "Answered"]
- **Watch out:** Counting the team's own announcements as requests inflates volumes (larger dataset).
- **Modify it:** Add a Labels column from thread.getLabels().

### 3. The first reply (Code.gs lines 53–54)

```javascript
  const reply = msgs.find(m => domainOf(m.getFrom()) === teamDomain && m.getDate() > received);
  const hours = reply ? Math.round((reply.getDate() - received) / 360000) / 10 : "";
```

The reply is the first message from the team domain that is later than the request. Subtracting two dates gives milliseconds; dividing by 360,000, rounding and dividing by 10 gives hours with one decimal. No reply leaves the cell empty and the status Waiting.

- **Why:** First reply time is what customers feel; the customer's own follow-ups must not count.
- **Input:** Request 13:30 UTC on 10 March, reply 13:30 UTC on 11 March
- **Output:** 24
- **Watch out:** Matching any later message would count George's thank-you as a reply (investigation 2).
- **Modify it:** Count only business hours.

### 4. Grouping with tie-breakers (Code.gs lines 82–85)

```javascript
function senderCounts(rows) {
  const counts = {};
  rows.forEach(r => { counts[r[3]] = (counts[r[3]] || 0) + 1; });
  const list = Object.keys(counts).map(d => [d, counts[d]]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
```

An object counts threads per domain. The list is sorted by count, highest first; when two counts are equal the || falls through to alphabetical order, so the result is the same on every refresh.

- **Why:** A dashboard whose order changes on every refresh looks broken even when the numbers are right.
- **Input:** lakeside 3, cedar 1, example.com 1 …
- **Output:** lakeside.example 3, then the 1s alphabetically
- **Watch out:** Without a tie-breaker, equal counts come out in whatever order they were found.
- **Modify it:** Show only the top five domains and an Other row.

### 5. Metrics from rows (Code.gs lines 61–78)

```javascript
function summarize(rows) {
  const count = (fn) => rows.filter(fn).length;
  const answered = rows.filter(r => r[10] === "Answered");
  const avg = answered.length ? Math.round(answered.reduce((s, r) => s + r[9], 0) / answered.length * 10) / 10 : "";
  const days = {};
  rows.forEach(r => { days[r[5]] = (days[r[5]] || 0) + 1; });
  const busiest = Object.keys(days).sort((a, b) => days[b] - days[a])[0];
  const top = senderCounts(rows)[1];
  return [["Metric", "Value"],
    ["Threads", rows.length],
    ["Messages", rows.reduce((n, r) => n + r[6], 0)],
    ["Unread threads", count(r => r[7] === "Yes")],
    ["Threads with attachments", count(r => r[8] > 0)],
    ["Answered", answered.length],
    ["Waiting for a reply", rows.length - answered.length],
    ["Average first reply (hours)", avg],
    ["Busiest weekday", busiest ? busiest + " (" + days[busiest] + ")" : ""],
    ["Top sender domain", top ? top[0] + " (" + top[1] + ")" : ""]];
```

Every metric is computed from the Thread Data rows: counts with filter(), sums with reduce(), the average first reply over answered threads only, the weekday with the most threads, and the first row of senderCounts().

- **Why:** Deriving every number from the same rows means the dashboard and the detail sheet always agree.
- **Input:** 7 rows
- **Output:** Threads 7 · Messages 12 · Answered 4 · Average 7.5 · Thursday (2) · lakeside.example (3)
- **Watch out:** Averaging over all threads with empty replies as 0 makes the team look faster than it is (investigation 3).
- **Modify it:** Add the longest wait among Waiting threads.

## Guided build

1. **Look at the mailbox** — Open the Gmail tab on the Run tab and Analytics Settings in the Data tab. Expected: Which thread will the search leave out because of its date? Checkpoint: Settings and mailbox are loaded
2. **One row per thread** — Write threadRow(): the first customer message, the first team reply, and the metadata. Click Check Step. Expected: Thread Data with 7 rows; nothing changed in Gmail. Checkpoint: Thread Data is written
3. **Count senders** — Write senderCounts(): threads per domain, most first, ties alphabetical. Click Check Step. Expected: lakeside.example first with 3. Checkpoint: Senders is written
4. **Build the metrics** — Write summarize(). Click Check Step. Expected: Average first reply 7.5 hours; Thursday is busiest. Checkpoint: Email Metrics is written
5. **Safe to refresh** — Click Check Step: it refreshes twice, checks the mailbox is unchanged and tries a small Max Threads. Expected: Same numbers twice; Max Threads 3 stops early and says so. Checkpoint: Refreshing is safe

## Reflection

- Which three numbers would you want every Monday?
- Who may see this dashboard, and why is metadata enough for them?
- What would you count as a reply in your team?
- Which search query describes your team's work?
- What might the numbers miss?

