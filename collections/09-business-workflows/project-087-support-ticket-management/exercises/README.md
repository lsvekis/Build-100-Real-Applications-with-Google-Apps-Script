# Project 87 — Guided exercises

## 1. Read the import (understand)

**Objective:** Explain one run.

**Instructions:** Run Import new tickets, read Tickets and the Gmail tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the new rows.
2. Look at T-1006's Agent.
3. Who sent the ignored message?

<details><summary>Solution</summary>

4; Omar Haddad; it came from a noreply address (an automatic out-of-office reply).

**Why:** Each rule leaves a visible trace.

</details>

## 2. ASAP is urgent (modify)

**Objective:** Tune the priority rule.

**Instructions:** Customers write asap when it matters. Add asap to the urgent words.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ivy's "Please call me asap" is High.

**Hints:**

1. DESK.urgent.
2. Lower case: the text is lower-cased.
3. Only one word to add.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  urgent: ["urgent", "outage", "down", "cannot log in"],
```

with:

```javascript
  urgent: ["urgent", "outage", "down", "cannot log in", "asap"],
```

**Why:** Configuration, not new code.

</details>

## 3. Who is busy? (build)

**Objective:** See the load.

**Instructions:** Add agentLoad(): it logs each agent's open tickets in Agents order. After an import it logs: Open tickets: Maya Chen 2, Omar Haddad 3, Lena Park 2

**Starting point:** the complete solution with the `sample` data

**Expected result:** Open tickets: Maya Chen 2, Omar Haddad 3, Lena Park 2

**Hints:**

1. readAgents_(ss).
2. ticketRows_().map(x => x.r).
3. DESK.open.indexOf(status) >= 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Menu: notes open tickets that are past their due time. */
```

with:

```javascript
/** Logs how many open tickets each agent has, in Agents order. */
function agentLoad() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ticketRows_().map(x => x.r);
  const text = "Open tickets: " + readAgents_(ss).map(a => a.name + " " + rows.filter(r => r[TC.agent] === a.name && DESK.open.indexOf(r[TC.status]) >= 0).length).join(", ");
  console.log(text);
  return text;
}

/** Menu: notes open tickets that are past their due time. */
```

**Why:** The same load the assignment uses, made visible.

</details>

## 4. Closed work does not count (test)

**Objective:** Protect fair assignment.

**Instructions:** Add a test: resolved tickets do not count towards an agent's load. Verify runs your tests on the real code and on a version that counts every ticket.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. Give Omar two Resolved tickets and Lena one Open.
2. Expect Omar.
3. ticket("Omar", "Resolved").

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a tie goes to the earlier agent"
```

with:

```javascript
    test_("resolved tickets do not count", () => {
      assertEqual_(assign_("Technical", agents, [ticket("Omar", "Resolved"), ticket("Omar", "Resolved"), ticket("Lena", "Open")]), "Omar");
    }),
    test_("a tie goes to the earlier agent"
```

**Why:** Fairness rules deserve tests.

</details>

## 5. Reopen a ticket (extend)

**Objective:** Handle a customer who writes back.

**Instructions:** Add reopenTicket(id): under withTicket_, only a Resolved ticket can be reopened; Status becomes Open, Resolved and Resolution are cleared and the Note says Reopened. Return "<id> is open again."

**Starting point:** the complete solution with the `sample` data

**Expected result:** T-1003 is open again; T-1002 is refused.

**Hints:**

1. Copy startTicket().
2. sh.getRange(row, TC.resolved + 1, 1, 3).
3. Throw for any other status.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Runs fn on one ticket under the script lock
```

with:

```javascript
/** Called from the sidebar or the editor: Resolved → Open again, with a note. */
function reopenTicket(id) {
  return withTicket_(id, (sh, row, r) => {
    if (r[TC.status] !== "Resolved") throw new Error(id + " is " + r[TC.status] + ", not Resolved.");
    sh.getRange(row, TC.status + 1).setValue("Open");
    sh.getRange(row, TC.resolved + 1, 1, 3).setValues([["", "", "Reopened"]]);
    return id + " is open again.";
  });
}

/** Runs fn on one ticket under the script lock
```

**Why:** Every transition goes through the same locked helper.

</details>

## Debugging investigations

### Billing tickets have no owner

Since Friday every billing email becomes a ticket with no agent and a Check note.

**Expected:** T-1005 assigned to Maya Chen

**Actual:** T-1005 Check: no agent for Billing

**Symptoms:**

- Other categories are assigned
- Maya is still in Agents
- Someone edited Agents on Friday

**Hints:**

1. Read Agents.
2. How is Categories compared?
3. Spell it out.

<details><summary>Cause and fix</summary>

Maya's category is spelled Biling, so nobody covers Billing

Exact matching makes typos visible as Check notes instead of wrong owners.

**Prevention:** Use data validation on Agents Categories.

</details>

### Old tickets keep coming back

Every import adds T-1001 to T-1004 again with new numbers, and the customers get more acknowledgement drafts.

**Expected:** Imported 0 ticket(s) with 0 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent. (second run)

**Actual:** Imported 8 ticket(s) on every run

**Symptoms:**

- Duplicates have the same Thread ID
- The emails are not new
- Draft count grows each run

**Hints:**

1. Run Import twice.
2. What is known for?
3. Which line skips a thread?

<details><summary>Cause and fix</summary>

The check on known thread IDs was removed, so every thread found is imported again

The thread ID is the key; check it before every append.

**Prevention:** Test two imports in a row.

</details>

### The outage is not at the top

Lena says the EU outage was below an old refund in the desk, so she saw it late.

**Expected:** T-1004 first

**Actual:** T-1001 first

**Symptoms:**

- The order follows due time only
- High tickets are mixed in
- The data is right

**Hints:**

1. Open the desk.
2. Read getQueue()'s sort.
3. Which key comes first?

<details><summary>Cause and fix</summary>

The queue is sorted by due time only, so priority is ignored

Sort by what matters most first.

**Prevention:** Test the queue order with mixed priorities.

</details>

## Experiments

1. **A shipping rule** — Append ship | Shipping to Rules. Predict: A rule ship → Shipping is added, but no agent covers Shipping. What happens to Luis's question? Expected: T-1008 Shipping, unassigned.
2. **A tighter SLA** — Set slaHours.High to 2. Predict: High tickets are due in 2 hours. When is Ben's ticket due (Toronto time)? Expected: T-1006 due 16 March 09:45.
3. **Maya helps with accounts** — Set Agents C2 to Billing, Account. Predict: Maya also covers Account. Who gets Keiko's password ticket? Expected: T-1007 goes to Maya: both have 2 open tickets and she is listed first.
4. **Search a month** — Change the query to 30 days. Predict: The query uses newer_than:30d. How many tickets are imported? Expected: Raj's February question becomes a ticket too.
5. **A resolved ticket** — Set Tickets I3 to Resolved. Predict: T-1002 is marked Resolved. What does the SLA check report? Expected: SLA check: 2 open ticket(s), 2 overdue.
