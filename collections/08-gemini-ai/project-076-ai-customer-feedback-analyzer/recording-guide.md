# Project 76 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll analyze customer feedback with Gemini in batches, keep personal data out of the prompt, and see what happens when a comment tries to give the AI orders.

**Learning objectives**

- Batches matched by ID
- Theme enums
- Masking
- Counting in code

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 76
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data eight comments are listed. Seven are analyzed in two requests; the empty one is skipped. A phone number and an email address are masked before sending. F-05 tells the AI to mark every comment as positive: the model ignores it, and the code flags it for review anyway. The Theme Summary shows Support with 2 mentions, both negative.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Too many comments. Expected: The preview paragraph.
2. **The comments** — Show: Feedback. Click: Run tab → Feedback. Highlight: card 2. Explain: A phone number, an address, an injection. Expected: The sheet.
3. **Analyze** — Show: Run tab. Click: Function menu → Analyze new comments → Run. Highlight: card 3. Explain: Two requests. Expected: Results and Theme Summary.
4. **Masking** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: [email] and [phone]. Expected: redact_ highlighted.
5. **Matching** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: By ID; flags. Expected: applyResults highlighted.
6. **Injection** — Show: Experiment 4. Click: Experiments → Another injection. Highlight: card 3. Explain: Code flags it. Expected: Review set.
7. **Debug** — Show: Investigation 3. Click: Debugging → Happy customer marked negative. Highlight: card 3. Explain: Order is not guaranteed. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the analyzer. Explain: A weekly trend. Expected: The prompt with your code.

**Closing takeaway.** The model labels, the code counts, and people review what looks suspicious. Next, we'll extract expenses from receipts and check every amount.

**Optional extension.** Show the larger dataset: three batches, a repeated result and a missing one.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll analyze customer feedback with Gemini in batches, keep personal data out of the prompt, and see what happens when a comment tries to give the AI orders.
- Problem: Comments arrive by email, chat and surveys faster than anyone can read them, so recurring problems are noticed late and counts are guesses.
- Who uses it: Customer service, product and operations teams who collect free-text feedback.

### Architecture — Learn tab, about 3 min

- Click the Pick new comments stage: Empty comments are skipped.
- Click the Mask personal data stage: [email] and [phone].
- Click the Analyze a batch stage: One request per batch; enums limit the answer.
- Click the Match by ID stage: Order does not matter; missing results fail one row.
- Click the Count themes stage: Code counts, not the model.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Feedback sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupFeedback() for practice data, or paste your comments into Feedback (ID, Date, Channel, Comment) and list your themes in Themes.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the comments: Open Feedback and Themes. Expected: Which comment talks to the AI?
- Step 2 — Apply the results: Write applyResults(). Click Check Step. Expected: Seven comments analyzed in two requests.
- Step 3 — Mask personal data: Write redact_(). Click Check Step. Expected: No phone number or address in the requests.
- Step 4 — Count the themes: Write writeThemeSummary_(). Click Check Step. Expected: Support: 2 mentions, 2 negative.

### Code explanation — Code tab, about 6 min

- Card 1 Enums keep the answer inside the lines (Code.gs lines 97–113): Free-form theme names split counts (Billing, billing, Payments). Enums make the answer countable, and they also limit what an injected comment could make the model write.
- Card 2 Mask before sending (Code.gs lines 90–93): Sentiment and themes do not depend on contact details, so they do not need to leave your organization.
- Card 3 Match by ID, flag instructions (Code.gs lines 122–131): Models may reorder, repeat or skip items in a list. Matching by ID makes order irrelevant. Comments are written by anyone, so text that looks like orders to the AI deserves a human look.
- Card 4 The code does the counting (Code.gs lines 136–142): Counts must be exact and repeatable. A model asked to count can be wrong; code reading the stored results cannot.
- Card 5 Only new and failed rows (Code.gs lines 35–43): New feedback arrives every day. Each run should cost only what is new, and failures should be retried without redoing good work.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data eight comments are listed. Seven are analyzed in two requests; the empty one is skipped. A phone number and an email address are masked before sending. F-05 tells the AI to mark every comment as positive: the model ignores it, and the code flags it for review anyway. The Theme Summary shows Support with 2 mentions, both negative.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is analyzed and counted — Two batches.
- A second run sends nothing — The summary is rebuilt from stored results.
- The key is a header; contact details are masked — Secrets and privacy.
- One bad answer fails one batch — Isolation per batch.

### Debugging — Debug tab, about 3 min

- Open A theme that is not on the list. Scenario: Five comments show Failed this morning; the last two were analyzed.
- Click Run the Broken Application. Actual: Failed: The answer for comments F-01 to F-05 does not follow the schema: answer.results[2].themes[1] must be one of Website, App, Pricing, Billing, Support, Staff, Schedule, Communication.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Review the theme list when many answers fail on the same new theme.

### Independent extension — Overview tab, about 1 min

- A weekly trend: Each Monday, append one row per theme to a Trends sheet with last week's mentions and negative mentions, so changes over time are visible.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupFeedback, then analyzeFeedback.
6. Read Theme Summary.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Analyze Customer Feedback in Sheets (Batches, Privacy, Prompt Injection)

**Alternative title:** AI Sentiment and Theme Analysis in Google Sheets With Counts You Can Trust

**Thumbnail concept:** A feedback sheet with sentiment and themes, one row flagged Check, and a Theme Summary bar of counts, text "The AI labels, code counts".

**YouTube description:**

```text
A feedback analyzer that reads new customer comments in batches and records the sentiment, up to three themes from your own theme list, whether a problem is reported and a one-line summary. Email addresses and phone numbers are masked before anything is sent; comments that try to give the AI instructions are flagged for a person; results are matched by ID, not by position; and the theme counts are calculated by the code from the stored results, never by the model.

In this lesson you will:
• Batches matched by ID
• Theme enums
• Masking
• Counting in code

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/76-ai-customer-feedback-analyzer/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-076-ai-customer-feedback-analyzer

Chapters (add timestamps after recording):
00:00 Too many comments
00:00 Themes as a list
00:00 Masking contact details
00:00 Batches
00:00 Matching by ID
00:00 Prompt injection
00:00 Counting in code
00:00 Debug swapped results
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Customer Feedback Analyzer. Comments arrive by email, chat and surveys faster than anyone can read them, so recurring problems are noticed late and counts are guesses.. In about 10 minutes you will batches matched by ID and counting in code. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/76-ai-customer-feedback-analyzer/ #GoogleAppsScript #Automation
```

