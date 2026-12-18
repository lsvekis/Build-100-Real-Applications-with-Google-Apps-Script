# Project 05 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a duplicate manager in Google Apps Script that finds likely duplicate contacts, even when they're typed differently, groups them for a person to review, and only then builds a clean list, refusing to act if the review is out of date.

**Learning objectives**

- Normalize values and build a composite matching key
- Group records with a Map
- Keep a human review step
- Protect against stale or incomplete reviews

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 05
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: findDuplicates writes 2 groups to Duplicate Groups: Ada Lovelace's three rows (matched by email) and Linus Torvalds' two rows (matched by name and city), with the first row of each marked Keep = Yes. applyReview then writes Deduplicated with 4 contacts and logs {"kept":4,"removed":3}.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Duplicates typed differently, and the risk of deleting the wrong one. Expected: The preview of two groups.
2. **Show the contacts** — Show: Contacts. Click: Data tab → Contacts. Explain: Ask viewers which rows are the same person. Expected: 7 rows.
3. **The matching rule** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Normalized email, else name + city. Expected: duplicateKey highlighted.
4. **Grouping** — Show: Card 3 and the trace. Click: Next card, Step Through Example. Highlight: card 3. Explain: A Map of arrays groups in one pass. Expected: Keys and groups in the trace.
5. **The review sheet** — Show: Card 4. Click: Next card. Highlight: card 4. Explain: Nothing is removed yet; the first row is suggested. Expected: Review code highlighted.
6. **Run step 1** — Show: Run tab. Click: Run Application, Duplicate Groups. Explain: Two groups appear. Expected: Rows 2,4,8 and 5,7.
7. **Review safety** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: Stale reviews and groups with no Yes are refused. Expected: Checks highlighted.
8. **Apply the review** — Show: Card 6, then Run. Click: Run Selected Function: applyReview, Deduplicated. Highlight: card 6. Explain: Kept rows in original order; Contacts unchanged. Expected: 4 contacts; kept 4, removed 3.
9. **Change a decision** — Show: Experiment 2. Click: Experiments → Change a review decision. Explain: The person decides; the script follows. Expected: A. Lovelace kept.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Improve the matching and merging. Explain: Ask for phone matching and merging; verify with tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a duplicate manager that matches consistently, keeps a person in charge of what is removed, refuses to act on an outdated review and never changes the original list. Try your own matching rule on a copy of your data.

**Optional extension.** Insert a row at the top of Contacts and show applyReview refusing the stale review.

## Complete project lesson (16 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a duplicate manager in Google Apps Script that finds likely duplicate contacts, even when they're typed differently, groups them for a person to review, and only then builds a clean list, refusing to act if the review is out of date.
- Problem: The same customer appears three times: once typed carefully, once in lower case with stray spaces, once with an abbreviated name. Deleting duplicates by hand risks removing the wrong record, and an automatic delete can merge people who only share a name.
- Who uses it: CRM and membership administrators, event organizers, sales operations and anyone merging lists from several sources.

### Architecture — Learn tab, about 2 min

- Click the Read Contacts stage: readContacts_ checks the sheet and the three columns.
- Click the Matching key stage: Normalized email, else a composite of name and city.
- Click the Group stage: Records with the same key are collected; singletons are dropped.
- Click the Human review stage: A person changes Yes/No; nothing is removed yet.
- Click the Check the review stage: Stale rows and groups without a Yes stop the run.
- Click the Deduplicated stage: Kept records in their original order.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Contacts sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a sheet named Contacts and paste the sample CSV into A1, or run setupContacts from Setup.gs.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the contacts: Open the Data tab and click Load Sample Data. Expected: Contacts shows a header and 7 rows.
- Step 2 — Read the contacts: Use readContacts_() in findDuplicates and log the record count. Click Check Step. Expected: The log shows 7 records; without Contacts the run stops with a clear message.
- Step 3 — Write the matching rule: Implement duplicateKey() and log every record's key. Click Check Step. Expected: Rows 2, 4 and 8 share email:ada@example.com; rows 5 and 7 share name:linus torvalds|helsinki.
- Step 4 — Group and write the review: Implement groupDuplicates() and write Duplicate Groups with a Keep column. Click Check Step. Expected: Duplicate Groups shows 2 groups with the first row of each marked Yes.
- Step 5 — Apply the review: Write applyReview() and a simple rowsToRemove() that removes rows marked No. Click Check Step (it runs both steps). Expected: Deduplicated has 4 contacts.
- Step 6 — Protect against bad reviews: Make rowsToRemove() reject stale rows and groups with no Yes. Click Check Step. Expected: A group with every row marked No stops with a clear message; Contacts is unchanged.

### Code explanation — Code tab, about 3 min

- Card 1 Read and check the source (Code.gs lines 114–124): Both functions need the same checked input; one helper keeps them consistent.
- Card 2 The matching rule: a normalized composite key (Code.gs lines 54–59): Everything about matching lives in one small function you can read, test and change.
- Card 3 Group records with a Map of arrays (Code.gs lines 67–76): A Map groups in one pass, no matter how many records there are.
- Card 4 Write the review sheet (Code.gs lines 22–28): Detection and deletion are separate. A person sees the evidence and decides; the script only suggests.
- Card 5 Check the review before acting (Code.gs lines 84–99): The most dangerous bug in deduplication is removing the wrong record. Refusing to act on a stale or incomplete review prevents it.
- Card 6 Write the deduplicated list (Code.gs lines 44–47): The original list stays intact; the deduplicated copy can be compared, checked and thrown away if needed.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: findDuplicates writes 2 groups to Duplicate Groups: Ada Lovelace's three rows (matched by email) and Linus Torvalds' two rows (matched by name and city), with the first row of each marked Keep = Yes. applyReview then writes Deduplicated with 4 contacts and logs {"kept":4,"removed":3}.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 12 local tests should pass.
- findDuplicates writes the expected review — Email and composite matches with default decisions.
- findDuplicates log — 7 records, 2 groups, 3 duplicate rows.
- Both steps produce the expected deduplicated list — End-to-end with the default decisions.
- No duplicates: empty review, everything kept — No false positives.

### Debugging — Debug tab, about 2 min

- Open The review that was rejected. Scenario: The reviewer decided to keep A. Lovelace and typed lower-case yes and No by hand. A recent change to isKeep_ made applyReview refuse the review.
- Click Run the Broken Application. Actual: applyReview throws Exception: Group 1 has no row marked Keep = Yes.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a checkbox or a dropdown for Keep, and normalize in code anyway.

### Independent extension — Overview tab, about 1 min

- Merge instead of drop: When removing duplicates, fill blank fields in the kept row from the removed rows so no information is lost.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Contacts.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select findDuplicates in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect Duplicate Groups, edit Keep, run applyReview and inspect Deduplicated.

## Publication resources

**Video title:** Google Apps Script Tutorial — Find and Remove Duplicate Records Safely in Google Sheets

**Alternative title:** Safe Duplicate Removal with Apps Script and a Review Step

**Thumbnail concept:** Three versions of the same contact grouped with a Keep column, an arrow to a clean list, text "Dedupe safely".

**YouTube description:**

```text
Find likely duplicate contacts with a normalized composite key, group them for a person to review in a Keep column, and then build a deduplicated copy from those decisions, refusing to act on a stale or incomplete review.

In this lesson you will:
• Normalize values and build a composite matching key
• Group records with a Map
• Keep a human review step
• Protect against stale or incomplete reviews

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/05-duplicate-record-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-005-duplicate-record-management

Chapters (add timestamps after recording):
00:00 Duplicates typed differently
00:00 The contacts
00:00 Normalize and build a key
00:00 Group with a Map
00:00 The review sheet
00:00 Run step 1
00:00 Safety checks
00:00 Apply the review
00:00 Change a decision
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Duplicate Record Management Application. The same customer appears three times: once typed carefully, once in lower case with stray spaces, once with an abbreviated name. In about 7 minutes you will normalize values and build a composite matching key and protect against stale or incomplete reviews. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/05-duplicate-record-management/ #GoogleAppsScript #Automation
```

