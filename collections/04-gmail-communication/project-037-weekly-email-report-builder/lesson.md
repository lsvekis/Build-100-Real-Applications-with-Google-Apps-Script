# Project 37 — Automated Weekly Email Report Builder

A weekly sales report that writes itself: last week's rows are totalled, compared with the week before, broken down by region with a top rep, and turned into a Gmail draft with a plain-text and an HTML version. One draft per week, logged, and never sent automatically; an optional Monday trigger prepares it before you start work.

## Architecture

- **Last week** — Half-open range. (input: Today, time zone; output: Monday 9 March 00:00 to Monday 16 March 00:00)
- **Summary** — Cancelled rows are counted apart. (input: Sales rows; output: Orders, total, regions, top rep)
- **Text and HTML** — Every value is escaped in HTML. (input: Summary, previous week; output: Two bodies)
- **Once per week** — The log is the memory. (input: Report Log; output: Skip or continue)
- **Draft** — Never sent. (input: Recipients, subject, bodies; output: A Gmail draft and a log row)

## Code walkthrough

### 1. Last week, Monday to Monday (Code.gs lines 81–84)

```javascript
function weekRange(today, tz) {
  const p = Utilities.formatDate(today, tz, "yyyy-M-d-u").split("-").map(Number);
  const monday = p[2] - (p[3] - 1);
  return { start: new Date(p[0], p[1] - 1, monday - 7), end: new Date(p[0], p[1] - 1, monday) };
```

Today is formatted in the spreadsheet's time zone as year, month, day and weekday number (u: 1 = Monday … 7 = Sunday). Subtracting weekday − 1 gives this week's Monday; last week starts 7 days earlier. The Date constructor handles month boundaries.

- **Why:** A report that always covers the last complete week can run any day, and a trigger on Monday morning gets the full previous week.
- **Input:** Monday 16 March 2026, 09:00
- **Output:** start 9 March 00:00, end 16 March 00:00
- **Watch out:** Treating Sunday as day 0 moves Sunday's report a week ahead (exercise 4).
- **Modify it:** Use Week Of to rebuild an older week.

### 2. One pass over the rows (Code.gs lines 93–109)

```javascript
function summarize(rows, start, end) {
  const s = { orders: 0, total: 0, cancelled: 0, regions: [], topRep: null };
  const regions = {}, reps = {};
  rows.forEach(r => {
    if (!(r[0] >= start && r[0] < end)) return;
    if (String(r[5]).trim().toLowerCase() === "cancelled") { s.cancelled++; return; }
    const amount = Number(r[4]) || 0;
    s.orders++;
    s.total += amount;
    const g = regions[r[1]] || (regions[r[1]] = { name: String(r[1]), total: 0, orders: 0 });
    g.total += amount;
    g.orders++;
    reps[r[2]] = (reps[r[2]] || 0) + amount;
  });
  s.regions = Object.keys(regions).map(k => regions[k]).sort((a, b) => b.total - a.total || (a.name < b.name ? -1 : 1));
  const top = Object.keys(reps).sort((a, b) => reps[b] - reps[a] || (a < b ? -1 : 1))[0];
  if (top) s.topRep = { name: top, total: reps[top] };
```

Rows outside start <= date < end are ignored. Cancelled rows are counted but not added. Every other row adds to the order count, the total, its region's total and count, and its rep's total. Regions are then sorted by total, and the rep with the highest total is the top rep.

- **Why:** One loop builds every number the report needs, so the numbers always agree with each other.
- **Input:** 12 sales rows
- **Output:** 6 orders, $4,450.50, 1 cancelled; East, West, North; Ben $1,550.00
- **Watch out:** Using <= end adds Monday's new sale to last week (investigation 2).
- **Modify it:** Add totals by product.

### 3. Safe HTML (Code.gs lines 130–137)

```javascript
function reportHtml(s, prev, greeting, when) {
  const h = escapeHtml;
  let html = "<p>" + h(greeting) + "</p><p>Here is the sales summary for " + h(when) + ".</p>";
  if (!s.orders) return html + "<p>There were no sales this week.</p>";
  html += "<p><b>Total sales: " + h(money(s.total)) + "</b> from " + s.orders + " orders (" + h(changeText(s.total, prev.total)) + ").</p>";
  html += "<table border=\"1\" cellpadding=\"4\" style=\"border-collapse:collapse\"><tr><th>Region</th><th>Sales</th><th>Orders</th></tr>";
  s.regions.forEach(g => { html += "<tr><td>" + h(g.name) + "</td><td align=\"right\">" + h(money(g.total)) + "</td><td align=\"right\">" + g.orders + "</td></tr>"; });
  html += "</table><p>Top rep: " + h(s.topRep.name) + " (" + h(money(s.topRep.total)) + ").</p>";
```

The HTML version shows the same facts with a bold total and a region table. Every value from the sheet or settings goes through escapeHtml(), so a region called South & Islands or a name with < and > is shown as text instead of breaking the table.

- **Why:** Readers get a tidy table, and data can never change the email's layout or add links.
- **Input:** Region "South & Islands"
- **Output:** <td>South &amp; Islands</td>
- **Watch out:** Unescaped values can break the HTML or inject markup.
- **Modify it:** Colour the change green or red.

### 4. Once per week (Code.gs lines 46–49)

```javascript
  const earlier = log.getDataRange().getValues().slice(1).find(r => weekKey_(r[0], tz) === report.week);
  if (earlier) {
    console.log("A draft for the week of " + report.week + " already exists (" + earlier[1] + "). Delete its row in Report Log to make a new one.");
    return null;
```

Before creating anything the Report Log is searched for the week. If it is there, the run stops with a message that names the existing draft and how to make a new one.

- **Why:** A trigger, a person and a retry can all run the same Monday; the team should still get one draft.
- **Input:** A second run on 16 March
- **Output:** A draft for the week of 2026-03-09 already exists (r-0101).
- **Watch out:** Without the check, every run adds another draft.
- **Modify it:** Replace the old draft instead (delete it first, with care).

### 5. A draft with two bodies (Code.gs lines 55–56)

```javascript
  const draft = GmailApp.createDraft(report.settings.recipients.join(", "), report.subject, report.text, { htmlBody: report.html });
  log.appendRow([report.week, draft.getId(), new Date(), report.summary.total]);
```

createDraft() gets the recipients, the subject with the week filled in, the plain-text body and, in options, the HTML body. The draft's ID and the week's total are logged.

- **Why:** Mail apps that show HTML get the table; others get clean text. Nothing leaves your mailbox until you click Send.
- **Input:** Summary of 9–15 March
- **Output:** Draft r-0101 to team@… and manager@…
- **Watch out:** sendEmail() here would send numbers nobody checked.
- **Modify it:** Add a CC from the settings (exercise 5).

## Guided build

1. **Look at the sales** — Open Sales, Report Settings and Report Log. Expected: Which row belongs to this week, not last week? Checkpoint: Sales and settings are loaded
2. **Week and summary** — Write weekRange() and summarize(). Click Check Step (it runs previewWeeklyReport). Expected: Preview for the week of 2026-03-09: 6 orders, $4,450.50. No draft was created. Checkpoint: Last week is summarised
3. **Text and HTML** — Write reportText() and reportHtml(). Click Check Step. Expected: The 16 preview lines. Checkpoint: The report text is right
4. **The draft** — Write createWeeklyReportDraft(). Click Check Step. Expected: One draft with a region table, logged. Checkpoint: The report draft is created
5. **Monday morning, twice** — Click Check Step: it runs the draft twice, as a trigger and a person might. Expected: Still one draft. Checkpoint: One draft per week

## Reflection

- Which weekly email do you write by hand today?
- Which numbers would your readers look at first?
- What should happen in a week with no data?
- Who should check the draft before it goes out?
- What would make you trust an automatic report?

