# Project 35 — Guided exercises

## 1. Read the preview (understand)

**Objective:** Follow the sample data through the rules.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview new inquiries.
2. Which rule matches first for Tom?
3. Look at addSelectedInquiries().

<details><summary>Solution</summary>

Returns & refunds (refund is the first rule); no rule matched so the category is Other; GmailApp.getThreadById().

**Why:** First match, then a person decides.

</details>

## 2. Shorter summaries (modify)

**Objective:** Change a limit in the configuration.

**Instructions:** Make summaries at most 40 characters by changing INQUIRY_CONFIG, not firstSentence().

**Starting point:** the complete solution with the `sample` data

**Expected result:** Priya's summary is "Hi, I ordered a tent on 2 March and it…".

**Hints:**

1. Look at the top of Code.gs.
2. summaryMax is passed to firstSentence().
3. 40 characters includes the ellipsis.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  summaryMax: 80,
```

with:

```javascript
  summaryMax: 40,
```

**Why:** Limits live in one configuration object so they are easy to find.

</details>

## 3. Open inquiries by category (build)

**Objective:** Write a small report from the tracker.

**Instructions:** Add categoryCounts(). It reads Inquiries, ignores rows with Status Closed, and logs the categories with their counts, most first and alphabetically on a tie: Open inquiries by category: Returns & refunds 2, Billing 1, …

**Starting point:** the complete solution with the `sample` data

**Expected result:** After preview and add: Returns & refunds 2, Billing 1, Product question 1, Sales 1, Shipping 1.

**Hints:**

1. Count with an object: counts[category] = (counts[category] || 0) + 1.
2. Sort the keys by count, then by name.
3. Category is column E, index 4; Status is index 8.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs how many open inquiries there are in each category, most first. */
function categoryCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INQUIRY_CONFIG.sheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.filter(r => r[8] !== "Closed").forEach(r => { counts[r[4]] = (counts[r[4]] || 0) + 1; });
  const parts = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1)).map(k => k + " " + counts[k]);
  console.log("Open inquiries by category: " + (parts.join(", ") || "none"));
  return counts;
}
```

**Why:** A tracker becomes useful when it can answer "what is waiting?" in one line.

</details>

## 4. Test lower-case order numbers (test)

**Objective:** Protect orderNumber() with a test.

**Instructions:** Add a test: orderNumber("order ord-20388") returns "ORD-20388". Verify runs your tests on the real code and on a version whose pattern has no i flag.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the order number test.
2. Use lower-case letters in the input.
3. Expect capitals in the result.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("the summary is the first sentence"
```

with:

```javascript
    test_("lower-case order numbers are found and capitalised", () => {
      assertEqual_(orderNumber("order ord-20388"), "ORD-20388");
    }),
    test_("the summary is the first sentence"
```

**Why:** Customers type order numbers however they like.

</details>

## 5. Label what you track (extend)

**Objective:** Make an approved change in Gmail.

**Instructions:** When addSelectedInquiries() adds a row, also add the Gmail label Tracked to that thread (create the label if it is missing). Threads that are not added keep their labels.

**Starting point:** the complete solution with the `sample` data

**Expected result:** inq-1001 has the label Tracked; the prize email does not; nothing is sent.

**Hints:**

1. Keep the thread from getThreadById() in a variable.
2. GmailApp.getUserLabelByName("Tracked") || GmailApp.createLabel("Tracked").
3. thread.addLabel(label).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    if (!GmailApp.getThreadById(id)) { gone++; return ["Thread not found"]; }
```

with:

```javascript
    const thread = GmailApp.getThreadById(id);
    if (!thread) { gone++; return ["Thread not found"]; }
    thread.addLabel(GmailApp.getUserLabelByName("Tracked") || GmailApp.createLabel("Tracked"));
```

**Why:** The label change happens only for rows a person approved, which is the same rule as for the sheet.

</details>

## Debugging investigations

### The preview will not start

Someone edited Inquiry Rules and now Preview new inquiries stops with an error.

**Expected:** Previewed 6 new inquiries (1 already tracked). Change Add? to Yes or No, then run Add selected. Gmail was not changed.

**Actual:** Error: Inquiry Rules row 3: Priority must be Low, Normal, High, Urgent.

**Symptoms:**

- Nothing is previewed
- The error names a row
- Gmail is fine

**Hints:**

1. Read the error: which row?
2. Look at Inquiry Rules!C3.
3. Which priorities are allowed?

<details><summary>Cause and fix</summary>

Row 3 of Inquiry Rules has the priority Very high, which is not one of Low, Normal, High, Urgent

A fixed list of priorities keeps sorting and filtering reliable.

**Prevention:** Use data validation with a dropdown on the Priority column.

</details>

### The customer is me

After a change to customerMessage(), the preview shows only one inquiry, from Sam Rivera, and five threads are skipped.

**Expected:** Six inquiries from six customers.

**Actual:** Ran without an error, but the log says Previewed 1 new inquiries (1 already tracked, 5 without a customer message) and the only row is from Sam Rivera.

**Symptoms:**

- Only threads you replied to appear
- The customer is you
- Most threads are skipped

**Hints:**

1. Look at the Customer column.
2. Which sender does find() look for?
3. Compare === and !==.

<details><summary>Cause and fix</summary>

customerMessage() looks for a message that IS from you (===) instead of one that is NOT (!==)

One character decides whose words are classified.

**Prevention:** Keep a thread with your reply in the test data, as Tom's is.

</details>

### Marta again

After a refactor, the preview lists Marta's exchange although she is already in the tracker, and adding creates a second row for her.

**Expected:** 1 already tracked; 6 inquiries in the tracker after adding.

**Actual:** Ran without an error, but the log says Previewed 7 new inquiries (0 already tracked) and adding gives Marta two rows.

**Symptoms:**

- Tracked threads appear in the preview
- Duplicate rows
- 0 already tracked

**Hints:**

1. Which column holds the Thread ID in Inquiries?
2. Count from column A = 0.
3. What does column J hold?

<details><summary>Cause and fix</summary>

trackedIds_() reads column J (Owner) instead of column K (Thread ID)

Deduplication needs the right key in the right column.

**Prevention:** Find columns by header name instead of a fixed index.

</details>

## Experiments

1. **A rule for spam** — Append prize, Spam, Low to Inquiry Rules. Predict: Add the rule prize → Spam → Low at the end of Inquiry Rules. What category does the prize email get? Expected: The prize email is Spam, Low, and Add? is Yes because a rule matched.
2. **Fewer urgent words** — Set Inquiry Settings!B3 to asap, immediately. Predict: Remove urgent from Urgent Words. What is Luis's priority? Expected: Luis is High, from the charged rule.
3. **A broad rule first** — Set Inquiry Rules!A2:C2 to order, Orders, Normal. Predict: Replace the first rule with order → Orders → Normal. What category does Tom's refund email get? Expected: Tom, Priya, Brightpath and Luis all become Orders.
4. **Already tracked** — Append a row with Thread ID inq-1001 to Inquiries. Predict: Priya's inquiry is added to Inquiries by hand first. How many new inquiries does the preview show? Expected: 5 new, 2 already tracked.
5. **A smaller batch** — Set Inquiry Settings!B4 to 3. Predict: Set Max Threads to 3. How many inquiries are previewed? Expected: The 3 newest threads: Brightpath, Luis and the prize email.
