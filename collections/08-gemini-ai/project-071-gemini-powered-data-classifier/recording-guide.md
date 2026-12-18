# Project 71 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll let Gemini sort messages in a Google Sheet, without trusting it blindly and without ever putting a key in the code.

**Learning objectives**

- Structured answers
- Checking answers
- Batching
- Human review

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 71
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data six messages are classified in one request: five are Ready and the price-list question (confidence 0.55) is marked Review. One message tries to tell the AI which label to use; it is still classified by its content. Running again sends nothing, because every message has a category.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Sorting messages by hand. Expected: The preview paragraph.
2. **The data** — Show: Messages. Click: Run tab → Messages. Highlight: card 1. Explain: Six new messages. Expected: The sheet.
3. **Classify** — Show: Run tab. Click: Function menu → Classify new messages → Run. Highlight: card 4. Explain: Five Ready, one Review. Expected: Messages filled in.
4. **The request** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Model, prompt, schema, store: false. Expected: askGemini_ highlighted.
5. **Check the answer** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Schema before writing. Expected: checkAnswer_ highlighted.
6. **No key** — Show: Experiment 2. Click: Experiments → No key. Highlight: card 5. Explain: Bring your own AI. Expected: AI Exchange waiting.
7. **Debug** — Show: Investigation 1. Click: Debugging → Sales is not a category. Highlight: card 3. Explain: The schema stops a surprise. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the classifier. Explain: Sentiment and usage. Expected: The prompt with your code.

**Closing takeaway.** Our classifier sorts the clear cases and hands the rest to people. Next, we'll ask Gemini to explain the numbers in a sheet, with evidence.

**Optional extension.** Show the bring-your-own-AI dataset: the answer is already pasted, so no request is sent.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll let Gemini sort messages in a Google Sheet, without trusting it blindly and without ever putting a key in the code.
- Problem: A support inbox gets dozens of messages a day. Someone reads every one just to decide who should handle it, and the labels they choose are inconsistent.
- Who uses it: Anyone who sorts free text in a sheet: support messages, survey comments, requests.

### Architecture — Learn tab, about 3 min

- Click the Read categories and new rows stage: Only rows with no category are sent.
- Click the Ask Gemini once stage: One request for the whole batch; key from Script Properties.
- Click the Check the answer stage: Schema, then match by ID.
- Click the Write and route stage: Ready or Review.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Messages sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupClassifier() to create Categories and Messages with practice messages, or use your own sheet with the same columns.

### Build it step by step — Build tab, about 5 min

- Step 1 — Read the sheets: Open Categories and Messages, then the Requests tab. Expected: Which message tells the AI what label to use?
- Step 2 — Find the new rows: Write pendingMessages(). Click Check Step. Expected: One request with six messages.
- Step 3 — Match and route: Write matchResults(). Click Check Step. Expected: M-105 is marked Review.
- Step 4 — Describe the answer: Write resultSchema(). Click Check Step: the answer uses a category you never offered. Expected: The run stops and nothing is written.

### Code explanation — Code tab, about 5 min

- Card 1 Only new rows, never twice (Code.gs lines 75–82): Every message you send costs tokens and shares data; sending finished rows again would waste both and could change labels people already checked.
- Card 2 The Gemini request (Gemini.gs lines 34–50): A schema makes the answer predictable, and keeping the key in a header from Script Properties keeps it out of the code and the URL.
- Card 3 Never trust the answer (Gemini.gs lines 75–84): A model can return a category you never offered, a confidence of 7, or prose instead of JSON. Checking turns those into clear errors.
- Card 4 Match by ID and route to people (Code.gs lines 111–118): Automation should handle the clear cases and hand the unclear ones to people.
- Card 5 Bring your own AI (Gemini.gs lines 111–128): You can learn and test the whole application without a key, and choose exactly what is shared.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data six messages are classified in one request: five are Ready and the price-list question (confidence 0.55) is marked Review. One message tries to tell the AI which label to use; it is still classified by its content. Running again sends nothing, because every message has a category.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The sample is classified — Five Ready, one Review.
- One request with the key in a header — Batching and secrets.
- A second run sends nothing — Idempotent.
- An answer outside the list changes nothing — Validate before writing.

### Debugging — Debug tab, about 3 min

- Open Sales is not a category. Scenario: This morning the classifier stopped with a schema error and wrote nothing.
- Click Run the Broken Application. Actual: Error: The answer for classify 6 message(s) does not follow the schema: answer.results[4].category must be one of Billing, Technical, Account, Praise, Other.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Review the error log weekly; it shows where your categories no longer fit.

### Independent extension — Overview tab, about 1 min

- A review sidebar: Build a sidebar (Project 52) that shows each Review row with its reason and lets a person confirm or change the category with one click, recording who decided.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupClassifier, then classifyMessages without a key and follow AI Exchange.
6. Optionally add your own key and model in Script Properties and run again.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Classify Sheet Data with Structured JSON (No Key Needed to Start)

**Alternative title:** Sort Messages in Google Sheets with the Gemini API: Schemas, Batching and Human Review

**Thumbnail concept:** A sheet with category labels and one row highlighted Review, text "AI sorts, people decide".

**YouTube description:**

```text
A classifier that gives each new message in a sheet one category from a list you control, with a confidence and a short reason. All new messages go to Gemini in one request with a JSON schema; the answer is treated as untrusted data and checked before anything is written; low-confidence results are marked Review for a person. Without an API key it works in bring-your-own-AI mode: the prompt goes to an AI Exchange sheet and you paste the answer back. Gemini.gs, the small client shared by every Collection 8 project, is introduced here.

In this lesson you will:
• Structured answers
• Checking answers
• Batching
• Human review

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/71-gemini-powered-data-classifier/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-071-gemini-powered-data-classifier

Chapters (add timestamps after recording):
00:00 Sorting by hand
00:00 Categories from a sheet
00:00 One request per batch
00:00 The Gemini request
00:00 Schemas
00:00 Checking answers
00:00 Human review
00:00 No key: bring your own AI
00:00 Debug a surprise category
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Gemini-Powered Data Classifier. A support inbox gets dozens of messages a day. In about 10 minutes you will structured answers and human review. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/71-gemini-powered-data-classifier/ #GoogleAppsScript #Automation
```

