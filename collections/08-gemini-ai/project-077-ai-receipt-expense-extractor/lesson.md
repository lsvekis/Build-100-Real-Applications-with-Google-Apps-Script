# Project 77 — AI Receipt and Expense Extractor

An expense helper that turns receipt text into merchant, date, currency, line items, subtotal, tax, total and category, then checks the money and the policy in code: items must add up to the subtotal, subtotal plus tax must equal the total, the total must be printed on the receipt, the date must be real, not in the future and not too old, the currency must be accepted, and large amounts are marked for a manager. Amounts are compared in whole cents. Nothing is approved automatically; only rows a person approves reach the Expense Summary.

## Architecture

- **Pick new receipts** — Empty text is skipped. (input: Receipts; output: Rows to extract)
- **Extract fields** — Copy numbers, never calculate. (input: Receipt text; output: Fields and items)
- **Check the money** — In whole cents. (input: Items, subtotal, tax, total; output: Problems)
- **Check the policy** — Future, old, currency, manager. (input: Date, currency, total; output: Problems)
- **A person approves** — Never automatic. (input: Ready for review; output: Approved)
- **Summarize approved** — Per category and currency. (input: Approved rows; output: Expense Summary)

## Code walkthrough

### 1. A receipt becomes fields (Code.gs lines 49–59)

```javascript
function extractRow_(id, text, today) {
  const empty = ["", "", "", "", "", "", ""];
  if (!text.trim()) return { count: "skipped", write: empty.concat(["Skipped: no receipt text"]) };
  try {
    const answer = askGemini_(buildPrompt_(POLICY.instructions, text), receiptSchema(), id);
    if (!answer) return { count: "waiting", write: empty.concat(["Waiting for a pasted answer in AI Exchange"]) };
    const d = answer.data;
    const issues = checkReceipt(d, text, today);
    return {
      count: issues.length ? "check" : "ready", tokens: answer.tokens,
      write: [d.merchant, d.date, d.currency, d.subtotal, d.tax, d.total, d.category, issues.length ? "Check: " + issues.join("; ") : "Ready for review"],
```

Empty text is skipped without a request. Otherwise the receipt goes to Gemini with the schema, the answer is checked by checkReceipt(), and eight columns are written: the fields, and a Status that is either Ready for review or Check: with every problem.

- **Why:** The model reads messy receipts well; the code decides whether the result can be trusted. Neither writes Approved.
- **Input:** R-102 receipt
- **Output:** Check: subtotal + tax is 175.08, not the total 175.80; total 175.80 is not in the receipt text
- **Watch out:** Writing Approved here would put unreviewed money into the summary (Investigation 3).
- **Modify it:** Write the number of line items into a new column.

### 2. Money in whole cents (Code.gs lines 85–90)

```javascript
function checkReceipt(d, text, today) {
  const issues = [];
  const itemCents = d.items.reduce((n, it) => n + cents_(it.amount), 0);
  if (d.items.length && itemCents !== cents_(d.subtotal)) issues.push("items add up to " + money_(itemCents) + ", not the subtotal " + money_(cents_(d.subtotal)));
  if (cents_(d.subtotal) + cents_(d.tax) !== cents_(d.total)) issues.push("subtotal + tax is " + money_(cents_(d.subtotal) + cents_(d.tax)) + ", not the total " + money_(cents_(d.total)));
  if (text.replace(/,/g, "").indexOf(money_(cents_(d.total))) < 0) issues.push("total " + money_(cents_(d.total)) + " is not in the receipt text");
```

Every amount is turned into whole cents first. The line items must add up to the subtotal, subtotal plus tax must equal the total, and the total, written with two decimals, must appear in the receipt text (thousands separators ignored).

- **Why:** A transposed digit is the most common extraction error. Two independent checks catch it: the arithmetic and the printed text.
- **Input:** subtotal 154.94, tax 20.14, total 175.80
- **Output:** subtotal + tax is 175.08, not the total 175.80
- **Watch out:** Comparing decimals directly fails for amounts like 30.20 + 3.93 (Investigation 2).
- **Modify it:** Allow a one-cent rounding difference only when the receipt says rounded.

### 3. Policy rules in code (Code.gs lines 91–95)

```javascript
  if (!realDate_(d.date)) issues.push("date " + d.date + " is not a real yyyy-mm-dd date");
  else if (d.date > today) issues.push("date " + d.date + " is in the future");
  else if (daysBetween_(d.date, today) > POLICY.maxAgeDays) issues.push("older than " + POLICY.maxAgeDays + " days");
  if (POLICY.currencies.indexOf(d.currency) < 0) issues.push("currency " + d.currency + " is not accepted");
  if (cents_(d.total) > POLICY.reviewAbove * 100) issues.push("over " + POLICY.reviewAbove + ": needs a manager");
```

The date must be real, not after today and not older than 90 days. The currency must be on the accepted list. Totals over the limit are marked for a manager. Each rule adds its own message.

- **Why:** Policy belongs in code and configuration, where it is the same for everyone and can be tested, not in a prompt.
- **Input:** R-104 in EUR, R-106 dated 2026-03-20
- **Output:** currency EUR is not accepted; date 2026-03-20 is in the future
- **Watch out:** Putting the rules in the prompt makes them suggestions.
- **Modify it:** Flag receipts dated on a weekend (Exercise 5).

### 4. Cents and money text (Code.gs lines 100–106)

```javascript
function cents_(x) {
  return Math.round(Number(x) * 100);
}

/** 17508 → "175.08". */
function money_(c) {
  return (c / 100).toFixed(2);
```

cents_() multiplies by 100 and rounds, so 34.3 becomes exactly 3430. money_() turns cents back into text with two decimals for messages and for finding the total in the receipt.

- **Why:** JavaScript numbers are binary fractions: 0.1 + 0.2 is 0.30000000000000004. Whole numbers of cents add exactly.
- **Input:** 30.35 + 3.95
- **Output:** 3035 + 395 = 3430
- **Watch out:** Leaving out Math.round brings the errors back.
- **Modify it:** Use cents_() in expenseSummary() too (it already does).

### 5. Only approved money is counted (Code.gs lines 120–133)

```javascript
function expenseSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(POLICY.sheet).getDataRange().getValues().slice(1).filter(r => r[10] === "Approved");
  const groups = {};
  rows.forEach(r => {
    const key = r[9] + "|" + r[5];
    if (!groups[key]) groups[key] = { category: r[9], currency: r[5], count: 0, cents: 0 };
    groups[key].count++;
    groups[key].cents += cents_(r[8]);
  });
  const table = Object.keys(groups).sort().map(k => [groups[k].category, groups[k].currency, groups[k].count, groups[k].cents / 100]);
  const out = ss.getSheetByName(POLICY.summarySheet) || ss.insertSheet(POLICY.summarySheet);
  out.clearContents();
  out.getRange(1, 1, table.length + 1, 4).setValues([["Category", "Currency", "Receipts", "Total"]].concat(table));
```

Only rows whose Status a person set to Approved are grouped by category and currency, counted and added in cents. The summary sheet is rebuilt each time.

- **Why:** Reports should contain money that someone has checked, not whatever the AI read.
- **Input:** Three approved rows (larger)
- **Output:** Meals CAD 2 64.85; Travel CAD 1 56.40
- **Watch out:** Counting Ready for review rows would report unchecked money.
- **Modify it:** Add an Approved by column and show it in the summary.

## Guided build

1. **Look at the receipts** — Open Receipts. Expected: Which total looks different from its receipt? Checkpoint: The receipts are loaded
2. **Extract one receipt** — Write extractRow_(). Click Check Step. Expected: Five receipts extracted; R-105 skipped. Checkpoint: Receipts are extracted
3. **Check the money and policy** — Write checkReceipt(). Click Check Step. Expected: R-102, R-104 and R-106 need a check. Checkpoint: Problems are found
4. **Summarize approved receipts** — Write expenseSummary(). Click Check Step. Expected: Meals and Travel totals from the three approved rows. Checkpoint: Only approved receipts are counted

## Reflection

- How are receipts handled in your team today?
- Which errors cost the most?
- Which policy rules would you add?
- Who approves, and how do they see why a row needs a check?
- Which receipt details should never be stored?

