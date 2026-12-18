# Project 35 — Customer Inquiry Management Application

A two-step inquiry desk: customer emails with an Inquiries label are previewed in a sheet with a category, priority, order number and one-line summary worked out from simple keyword rules. You choose which rows to keep, and only those are added to the Inquiries tracker with Status New. Gmail is only read.

## Architecture

- **Find new threads** — The Thread ID decides what is new. (input: Search, Inquiries; output: Threads not tracked yet)
- **Customer's message** — Skips your own messages. (input: Thread; output: First message not from you)
- **Category and priority** — First rule wins; urgent words raise. (input: Subject and body, rules; output: Category, Priority)
- **Order # and summary** — Facts the team needs at a glance. (input: Text; output: ORD-20417, one sentence)
- **Approved rows** — Only what a person approved. (input: Add? = Yes; output: New rows in Inquiries)

## Code walkthrough

### 1. Only threads that are new (Code.gs lines 39–43)

```javascript
  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {
    if (tracked[thread.getId()]) { already++; return; }
    const row = inquiryRow(thread, me, rules, settings.urgentWords);
    if (!row) { skipped++; return; }
    rows.push(row);
```

The search from Inquiry Settings returns at most Max Threads threads. Each thread whose ID is already in the Inquiries sheet is counted as already tracked and skipped; the others become preview rows.

- **Why:** The preview should only show decisions you still have to make.
- **Input:** 7 labelled threads, inq-0998 already in Inquiries
- **Output:** 6 preview rows, 1 already tracked
- **Watch out:** Reading the Thread ID from the wrong column previews tracked threads again (investigation 3).
- **Modify it:** Search to:support@… newer_than:7d instead of a label.

### 2. The customer's message (Code.gs lines 95–96)

```javascript
function customerMessage(msgs, me) {
  return msgs.find(m => emailOf(m.getFrom()) !== me) || null;
```

A thread can contain your replies. The first message whose sender is not you is the customer's inquiry. If there is none, the thread is skipped and counted as without a customer message.

- **Why:** The customer, the received time and the text to classify all come from the customer's own words.
- **Input:** Tom's thread: Tom, you, Tom
- **Output:** Tom's first message at 14 March 05:05
- **Watch out:** Comparing with === instead of !== picks your reply as the inquiry (investigation 2).
- **Modify it:** Treat colleagues at your domain as you too.

### 3. Rules in order, urgent words on top (Code.gs lines 100–105)

```javascript
function classify(text, rules, urgentWords) {
  const t = String(text).toLowerCase();
  const rule = rules.find(r => t.indexOf(r.keyword) >= 0);
  const result = rule ? { category: rule.category, priority: rule.priority } : { category: "Other", priority: "Normal" };
  if (urgentWords.some(w => t.indexOf(w) >= 0)) result.priority = "Urgent";
  return result;
```

The subject and body are lower-cased once. The first rule whose keyword appears gives the category and priority; no match gives Other and Normal. Any urgent word then raises the priority to Urgent, whatever the rule said.

- **Why:** Ordered keyword rules are easy for anyone to read and edit in a sheet, and the order is how you express which words matter more.
- **Input:** "Charged twice … fix this urgently."
- **Output:** { category: "Billing", priority: "Urgent" }
- **Watch out:** A broad keyword near the top hides more specific ones (experiment 3).
- **Modify it:** Match whole words only with a RegExp and \b.

### 4. Order numbers and summaries (Code.gs lines 109–119)

```javascript
function orderNumber(text) {
  const m = INQUIRY_CONFIG.orderPattern.exec(String(text));
  return m ? m[0].toUpperCase() : "";
}

/** The first sentence of the text, shortened to max characters. */
function firstSentence(text, max) {
  const s = String(text).replace(/\s+/g, " ").trim();
  const m = /^.*?[.?!](?=\s|$)/.exec(s);
  const first = m ? m[0] : s;
  return first.length > max ? first.slice(0, max - 1).trim() + "…" : first;
```

orderNumber() looks for ORD- followed by five digits in any letter case and returns it in capitals. firstSentence() collapses whitespace, takes the text up to the first . ? or ! followed by a space or the end, and shortens it to max characters with an ellipsis.

- **Why:** The order number lets the team open the order straight away; the summary means nobody has to open the email to know what it is about.
- **Input:** "…order ord-20388 arrived damaged. I would like…"
- **Output:** ORD-20388 and "The camping stove in order ord-20388 arrived damaged."
- **Watch out:** Without the i flag, lower-case order numbers are missed (exercise 4).
- **Modify it:** Accept #20417 as well as ORD-20417.

### 5. Only approved rows are added (Code.gs lines 69–76)

```javascript
    if (choice !== "yes") { notSelected++; return [r[0]]; }
    const id = String(r[9]);
    if (tracked[id]) return ["Added"];
    if (!GmailApp.getThreadById(id)) { gone++; return ["Thread not found"]; }
    sheet.appendRow([r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], "New", "", id]);
    tracked[id] = true;
    added++;
    return ["Added"];
```

Rows marked anything other than Yes are left as they are and counted as not selected. For a Yes row the thread is looked up again, in case it was deleted since the preview, then the row is appended with Status New and the preview row is marked Added.

- **Why:** The preview is a proposal; the tracker only changes after a person has looked at it.
- **Input:** 5 rows Yes, 1 Review
- **Output:** 5 rows added; the preview shows Added, Added, Added, Added, Added, Review
- **Watch out:** Without the tracked check, a second click could add the same inquiry twice.
- **Modify it:** Label added threads Tracked in Gmail (exercise 5).

## Guided build

1. **Look at the inbox and the tracker** — Open Inquiries, Inquiry Rules and the Gmail tab. Expected: Which labelled thread is already tracked? Checkpoint: Tracker and mailbox are loaded
2. **The customer's message** — Write customerMessage(). Click Check Step (it runs previewInquiries). Expected: Six preview rows with the right customers. Checkpoint: Preview rows have the right customers
3. **Category, priority and details** — Write classify(), orderNumber() and firstSentence(). Click Check Step. Expected: Shipping, Returns & refunds, Product question, Sales, Billing (Urgent), Other. Checkpoint: Categories, priorities, order numbers and summaries
4. **Add the approved rows** — Write addSelectedInquiries(). Click Check Step (it previews, then adds). Expected: Five new rows with Status New; the prize email stays in Review. Checkpoint: Selected rows are added
5. **Run it every morning** — Click Check Step: preview and add, twice. Expected: Still 6 inquiries; the second run adds nothing. Checkpoint: Repeated runs add nothing

## Reflection

- Which categories would your inbox need?
- Which words should always make an email urgent for you?
- What would you check in the preview before adding?
- Who should own each category?
- What should never be added to the tracker?

