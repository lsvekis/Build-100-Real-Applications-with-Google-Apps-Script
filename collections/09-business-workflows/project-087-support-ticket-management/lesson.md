# Project 87 — Support Ticket Management Application

A help desk inside Google Sheets. Emails under the Gmail label support become tickets, once per thread. Each ticket gets a category from keyword rules, a priority (urgent words make it High), the least busy agent who covers that category, and a due time from the service-level hours. An acknowledgement reply is prepared as a draft. Agents work from a sidebar: the queue shows High tickets first and overdue ones in red, Start moves a ticket to In progress, and Resolve records a resolution and prepares the reply to the customer. An SLA check notes overdue tickets. Nothing is sent, labelled or deleted.

## Architecture

- **New threads become tickets** — Once per thread ID. (input: label:support; output: Ticket rows)
- **Category and priority** — Rules sheet, urgent words. (input: Subject and body; output: Category, priority)
- **Least busy agent** — Ties to the earlier row. (input: Category, open tickets; output: Agent)
- **Agent desk** — High first, overdue in red. (input: Open tickets; output: Sidebar queue)
- **Resolve under a lock** — Checked on the server. (input: Resolution; output: Resolved row, reply draft)

## Code walkthrough

### 1. One ticket per thread (Code.gs lines 51–64)

```javascript
    GmailApp.search(DESK.query).forEach(thread => {
      if (known[thread.getId()]) return;
      const first = thread.getMessages()[0];
      const from = first.getFrom();
      if (/no-?reply|mailer-daemon/i.test(from)) { ignored++; return; }
      const c = classify_(first.getSubject() + "\n" + first.getPlainBody(), rules);
      const agent = assign_(c.category, agents, rows);
      const id = "T-" + (++next);
      const received = first.getDate();
      const row = [id, thread.getId(), received, from, first.getSubject(), c.category, c.priority, agent, "Open", dueDate_(received, c.priority), "", "", agent ? "" : "Check: no agent for " + c.category];
      sh.appendRow(row);
      rows.push(row);
      known[thread.getId()] = true;
      thread.createDraftReply("Hello,\n\nThank you for contacting support. Your request is ticket " + id + " (" + c.category + ", " + c.priority + " priority). We will reply by " + Utilities.formatDate(row[TC.due], Session.getScriptTimeZone(), "EEE d MMM HH:mm") + ".\n\nSupport team");
```

Threads already in Tickets are skipped by thread ID, automatic senders are ignored, and each new thread becomes one row with its category, priority, agent and due time. The new row is also added to rows so the next assignment sees the new load. An acknowledgement is prepared as a draft reply on the thread.

- **Why:** Imports run often; the thread ID makes them repeatable, and drafts let a person check every message.
- **Input:** 8 support threads, 4 known
- **Output:** Imported 4 ticket(s) with 4 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent.
- **Watch out:** Without the known check every import duplicates old tickets (Investigation 2).
- **Modify it:** Search 30 days (Experiment 4).

### 2. Rules and urgent words (Code.gs lines 75–80)

```javascript
function classify_(text, rules) {
  const t = String(text).toLowerCase();
  const rule = rules.find(r => t.indexOf(r.keyword) >= 0);
  const category = rule ? rule.category : "General";
  const urgent = DESK.urgent.some(w => t.indexOf(w) >= 0);
  return { category: category, priority: urgent ? "High" : category === "General" ? "Low" : "Normal" };
```

The first rule whose keyword appears in the subject or body sets the category, so rule order in the sheet is priority. Any urgent word makes the ticket High; General questions are Low; the rest Normal.

- **Why:** Rules in a sheet can be tuned by the support lead without touching code.
- **Input:** URGENT: checkout is down … error
- **Output:** Technical, High
- **Watch out:** Keywords that are too short ("in") match everything.
- **Modify it:** Add a Shipping rule (Experiment 1).

### 3. The least busy agent (Code.gs lines 84–88)

```javascript
function assign_(category, agents, tickets) {
  const able = agents.filter(a => a.categories.indexOf(category) >= 0);
  if (!able.length) return "";
  const load = name => tickets.filter(r => r[TC.agent] === name && DESK.open.indexOf(r[TC.status]) >= 0).length;
  return able.reduce((best, a) => load(a.name) < load(best.name) ? a : best).name;
```

Only agents who cover the category are considered. Each one's load is the number of Open or In progress tickets; reduce keeps the smallest and, because of the strict <, the earlier agent on a tie.

- **Why:** Fair, explainable assignment beats round-robin when tickets take different amounts of time.
- **Input:** Technical: Omar 1, Lena 1
- **Output:** Omar Haddad (earlier row)
- **Watch out:** Counting resolved tickets punishes the agents who close the most (Exercise 4).
- **Modify it:** Let Maya cover Account too (Experiment 3).

### 4. The queue for the desk (Code.gs lines 123–129)

```javascript
function getQueue(agent) {
  const tz = Session.getScriptTimeZone();
  const now = new Date();
  const order = { High: 0, Normal: 1, Low: 2 };
  const open = ticketRows_().map(x => x.r).filter(r => DESK.open.indexOf(r[TC.status]) >= 0);
  const items = open.filter(r => !agent || r[TC.agent] === agent)
    .sort((a, b) => order[a[TC.priority]] - order[b[TC.priority]] || a[TC.due] - b[TC.due])
```

The sidebar asks the server for open tickets, optionally one agent's. They are sorted High, Normal, Low and then by due time, and dates are turned into text before they cross to the browser.

- **Why:** An agent should never have to scan for the outage.
- **Input:** 3 open tickets
- **Output:** T-1004 (High, overdue) first
- **Watch out:** Sorting by due only buries new urgent tickets (Investigation 3).
- **Modify it:** Show each agent's load (Exercise 3).

### 5. Resolve on the server, under a lock (Code.gs lines 145–152)

```javascript
function resolveTicket(id, resolution) {
  const text = String(resolution || "").trim();
  if (text.length < 10) throw new Error("Write a resolution of at least 10 characters.");
  return withTicket_(id, (sh, row, r) => {
    if (DESK.open.indexOf(r[TC.status]) < 0) throw new Error(id + " is already " + r[TC.status] + ".");
    sh.getRange(row, TC.status + 1, 1, 4).setValues([["Resolved", r[TC.due], new Date(), text]]);
    GmailApp.getThreadById(r[TC.thread]).createDraftReply("Hello,\n\n" + text + "\n\nYour ticket " + id + " is now resolved. Reply to this email if you need anything else.\n\nSupport team");
    return id + " is resolved. A reply draft is ready in Gmail; nothing was sent.";
```

The resolution is checked first. Inside withTicket_ (which holds the script lock and finds the row) the status is checked again, the row is updated in one setValues, and a reply draft is prepared on the customer's thread.

- **Why:** Two agents may click Resolve on the same ticket; the browser can be stale or edited. The server decides.
- **Input:** T-1004 with a 52-character resolution
- **Output:** T-1004 is resolved. A reply draft is ready in Gmail; nothing was sent.
- **Watch out:** Checking only in the browser lets a closed ticket be resolved twice.
- **Modify it:** Reopen a ticket (Exercise 5).

## Guided build

1. **Look at the desk data** — Open Tickets, Rules, Agents and the Gmail tab. Expected: Who covers Billing? Checkpoint: The sheets are loaded
2. **Categorize and prioritize** — Write classify_(). Click Check Step. Expected: Ben's ticket is Technical and High. Checkpoint: Tickets get a category and priority
3. **Assign agents** — Write assign_(). Click Check Step. Expected: Maya, Omar, Omar, Lena. Checkpoint: Each ticket has the right agent
4. **Resolve from the desk** — Write resolveTicket(). Click Check Step, then Run Application and resolve T-1004 in the simulated sidebar. Expected: T-1004 is resolved. A reply draft is ready in Gmail; nothing was sent. Checkpoint: Tickets are resolved safely

## Reflection

- Which requests reach your team by email today?
- What makes a request urgent?
- How do you decide who takes a ticket?
- Which replies must a person always read?
- What would you report each week?

