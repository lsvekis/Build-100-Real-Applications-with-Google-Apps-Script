# Project 35 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a customer inquiry tracker with Google Apps Script: customer emails are previewed with a category, priority, order number and summary, and only the ones you approve enter the tracker.

**Learning objectives**

- Search Gmail from a settings sheet
- Classify with ordered keyword rules
- Extract order numbers and summaries
- Add only approved rows

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 35
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the preview lists six new inquiries (Marta's exchange is already tracked): Priya's missing tent is Shipping with order ORD-20417, Tom's damaged stove is Returns & refunds with order ORD-20388, Keiko asks about sizes, Brightpath wants a quote for 40 backpacks, Luis was charged twice and is Urgent, and a prize email matches no rule and waits for Review. Adding the selected rows puts five inquiries into the tracker.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: A shared inbox with no overview. Expected: The preview paragraph.
2. **The inbox** — Show: Gmail tab. Click: Run tab → Gmail. Explain: Seven labelled emails. Expected: Threads with [Inquiries].
3. **The rules** — Show: Inquiry Rules. Click: Run tab → Inquiry Rules. Highlight: card 3. Explain: First match wins. Expected: Keyword, Category, Priority.
4. **The customer's message** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Skip your replies. Expected: customerMessage highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: which category for Tom? Expected: One step per inquiry.
6. **Preview** — Show: Run tab. Click: Function menu → Preview new inquiries → Run. Highlight: card 1. Explain: Six proposals. Expected: Inquiry Preview filled.
7. **Add** — Show: Run tab. Click: Function menu → Add the rows marked Yes → Run. Highlight: card 5. Explain: Five added, prize stays in Review. Expected: Inquiries has six rows.
8. **Rule order** — Show: Experiment 3. Click: Experiments → A broad rule first. Highlight: card 3. Explain: Broad words hide specific ones. Expected: Tom becomes Orders.
9. **Debug** — Show: Investigation 2. Click: Debugging → The customer is me. Highlight: card 2. Explain: === versus !==. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the inquiry tracker. Explain: Owners and closing. Expected: The prompt with your code.

**Closing takeaway.** We've built an inquiry tracker. Next, we'll save approved email attachments into Drive folders.

**Optional extension.** Show the larger dataset: a thread you started and a summary shortened to 80 characters.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a customer inquiry tracker with Google Apps Script: customer emails are previewed with a category, priority, order number and summary, and only the ones you approve enter the tracker.
- Problem: Customer questions arrive in one shared inbox. Refunds, shipping questions, sales leads and spam sit side by side, nobody knows which ones are being handled, and urgent billing problems wait behind newsletters.
- Who uses it: Small shops, support desks, office managers and anyone who answers customer email for a team.

### Architecture — Learn tab, about 2 min

- Click the Find new threads stage: The Thread ID decides what is new.
- Click the Customer's message stage: Skips your own messages.
- Click the Category and priority stage: First rule wins; urgent words raise.
- Click the Order # and summary stage: Facts the team needs at a glance.
- Click the Approved rows stage: Only what a person approved.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Inquiries sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupInquiries() once: it creates the Gmail label Inquiries and the sheets. In Gmail, add the label to a few customer emails, or change Search to a query such as to:support@yourshop.example newer_than:7d.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the inbox and the tracker: Open Inquiries, Inquiry Rules and the Gmail tab. Expected: Which labelled thread is already tracked?
- Step 2 — The customer's message: Write customerMessage(). Click Check Step (it runs previewInquiries). Expected: Six preview rows with the right customers.
- Step 3 — Category, priority and details: Write classify(), orderNumber() and firstSentence(). Click Check Step. Expected: Shipping, Returns & refunds, Product question, Sales, Billing (Urgent), Other.
- Step 4 — Add the approved rows: Write addSelectedInquiries(). Click Check Step (it previews, then adds). Expected: Five new rows with Status New; the prize email stays in Review.
- Step 5 — Run it every morning: Click Check Step: preview and add, twice. Expected: Still 6 inquiries; the second run adds nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Only threads that are new (Code.gs lines 39–43): The preview should only show decisions you still have to make.
- Card 2 The customer's message (Code.gs lines 95–96): The customer, the received time and the text to classify all come from the customer's own words.
- Card 3 Rules in order, urgent words on top (Code.gs lines 100–105): Ordered keyword rules are easy for anyone to read and edit in a sheet, and the order is how you express which words matter more.
- Card 4 Order numbers and summaries (Code.gs lines 109–119): The order number lets the team open the order straight away; the summary means nobody has to open the email to know what it is about.
- Card 5 Only approved rows are added (Code.gs lines 69–76): The preview is a proposal; the tracker only changes after a person has looked at it.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the preview lists six new inquiries (Marta's exchange is already tracked): Priya's missing tent is Shipping with order ORD-20417, Tom's damaged stove is Returns & refunds with order ORD-20388, Keiko asks about sizes, Brightpath wants a quote for 40 backpacks, Luis was charged twice and is Urgent, and a prize email matches no rule and waits for Review. Adding the selected rows puts five inquiries into the tracker.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview classifies every new inquiry — Rules, order numbers and summaries.
- Previewing never changes Gmail or the tracker — Read-only.
- Only Yes rows are added, once — Approval and idempotency.
- Adding without a preview explains what to do — Clear order of steps.

### Debugging — Debug tab, about 3 min

- Open The preview will not start. Scenario: Someone edited Inquiry Rules and now Preview new inquiries stops with an error.
- Click Run the Broken Application. Actual: Error: Inquiry Rules row 3: Priority must be Low, Normal, High, Urgent.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation with a dropdown on the Priority column.

### Independent extension — Overview tab, about 1 min

- Assign owners and track response time: An Owners sheet maps each category to a person. Adding an inquiry fills Owner from it, and a nightly function fills a First Reply column with the date of your first reply in the thread.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupInquiries and complete the authorization.
5. Label three customer emails Inquiries in Gmail.
6. Run previewInquiries and show the preview.
7. Set one row to No and run addSelectedInquiries.
8. Show that Gmail is unchanged.

## Publication resources

**Video title:** Google Apps Script Tutorial — Customer Inquiry Tracker from Gmail

**Alternative title:** Turn Customer Emails into a Tracking Sheet with Apps Script

**Thumbnail concept:** A Gmail inbox on the left, a sheet with Category and Priority columns on the right, text "Every inquiry tracked".

**YouTube description:**

```text
A two-step inquiry desk: customer emails with an Inquiries label are previewed in a sheet with a category, priority, order number and one-line summary worked out from simple keyword rules. You choose which rows to keep, and only those are added to the Inquiries tracker with Status New. Gmail is only read.

In this lesson you will:
• Search Gmail from a settings sheet
• Classify with ordered keyword rules
• Extract order numbers and summaries
• Add only approved rows

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/35-customer-inquiry-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-035-customer-inquiry-management

Chapters (add timestamps after recording):
00:00 A shared inbox
00:00 Search from a sheet
00:00 The customer's message
00:00 Keyword rules
00:00 Order numbers and summaries
00:00 Preview, then add
00:00 Running it daily
00:00 Debug the customer
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Customer Inquiry Management Application. Customer questions arrive in one shared inbox. In about 9 minutes you will search Gmail from a settings sheet and add only approved rows. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/35-customer-inquiry-management/ #GoogleAppsScript #Automation
```

