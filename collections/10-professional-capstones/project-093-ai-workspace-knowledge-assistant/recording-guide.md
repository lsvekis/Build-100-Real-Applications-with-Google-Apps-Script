# Project 93 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a knowledge assistant that answers only from approved documents, cites its sources, and says so when it does not know.

**Learning objectives**

- Approved collections
- An index without AI
- Citations you can check
- An honest not found

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 93
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; See your Drive files (drive.readonly) and see and edit your Docs (documents; DocumentApp needs it to open a Doc, the project only reads).; Connect to an external service (script.external_request), limited to generativelanguage.googleapis.com by urlFetchWhitelist.
- Expected result verified: With the sample data the HR handbook and the IT help guide are approved; the Drafts folder is not, so its bonus policy is never indexed. Asking how many vacation days full-time staff get sends two passages and returns 20 days, citing the Leave passage. A question about a football match finds no passage and sends nothing. A password answer with a number the cited passage does not contain is marked for checking, and a passage that tries to give instructions to an AI is never used.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: The same questions every week. Expected: The preview paragraph.
2. **Collections and index** — Show: Index. Click: Run tab → Index. Highlight: card 1. Explain: Approved folders, passages, one flagged. Expected: The sheet.
3. **Ask** — Show: Run Application. Click: Run Application → ask the vacation question. Type: `How many vacation days do full-time staff get?`. Highlight: card 2. Explain: 20 days, citing HR-1. Expected: The sidebar.
4. **Retrieval** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Shared words, no flagged passages. Expected: topPassages_ highlighted.
5. **Review** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Numbers in cited passages. Expected: reviewAnswer_ highlighted.
6. **Approve Drafts** — Show: Experiment 1. Click: Experiments → Approve Drafts. Highlight: card 1. Explain: Approval drives the index. Expected: The experiment.
7. **Debug** — Show: Investigation 3. Click: Debugging → 14 days of carry-over. Highlight: card 4. Explain: Check against cited passages. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the assistant. Explain: Feedback buttons. Expected: The prompt with your code.

**Closing takeaway.** Approved documents in, cited answers out, and an honest answer when the documents are silent.

**Optional extension.** Show the larger dataset: a collection that was unapproved disappears at the next rebuild.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a knowledge assistant that answers only from approved documents, cites its sources, and says so when it does not know.
- Problem: People ask the same policy and IT questions again and again. A general chatbot may answer from the internet or invent details, and nobody can tell which document an answer came from or whether that document was ever approved.
- Who uses it: HR, IT and operations teams that keep approved guidance in Google Docs and want a safe self-service assistant.

### Architecture — Learn tab, about 3 min

- Click the Approved collections stage: Owners decide.
- Click the Build the index stage: No AI; flagged passages left out.
- Click the Retrieve stage: No match → no request.
- Click the Answer with citations stage: Citations from an enum.
- Click the Review stage: Numbers must be in the cited passages.
- Click the Show and log stage: As text, with sources.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Collections sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupAssistant(). Add a folder of Google Docs that use headings to Collections with a short Code and Approved set to Yes, then run Rebuild the index.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the collections: Open Collections, Index and the Drive tab. Expected: Which passage is flagged?
- Step 2 — Retrieve and ask: Write answer_(). Click Check Step. Expected: The vacation question is answered from the handbook.
- Step 3 — Choose passages and review: Write topPassages_() and reviewAnswer_(). Click Check Step. Expected: No request for the football question; the password answer needs a check.
- Step 4 — Open the sidebar: Write showAssistant(). Click Check Step, then Run Application and ask a question. Expected: A sidebar titled Knowledge assistant.

### Code explanation — Code tab, about 6 min

- Card 1 Only approved collections are indexed (Code.gs lines 35–65): Owners decide what the assistant may know. Rebuilding from scratch means an unapproved collection disappears from the index at the next rebuild.
- Card 2 Retrieve, ask, review (Code.gs lines 123–131): The assistant can only use what it was given, and people can open every source behind an answer.
- Card 3 The best passages (Code.gs lines 135–142): A small, relevant set of passages keeps answers focused and requests small.
- Card 4 Check the answer before showing it (Code.gs lines 160–166): People are more careful with an answer that says check this. Numbers are where a wrong answer hurts most.
- Card 5 Every question is logged (Code.gs lines 104–118): Owners see which questions go unanswered and can add or fix documents.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the HR handbook and the IT help guide are approved; the Drafts folder is not, so its bonus policy is never indexed. Asking how many vacation days full-time staff get sends two passages and returns 20 days, citing the Leave passage. A question about a football match finds no passage and sends nothing. A password answer with a number the cited passage does not contain is marked for checking, and a passage that tries to give instructions to an AI is never used.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- The vacation question is answered with its source — One request, one citation.
- No matching passage: no request — Nothing to answer from.
- The key is a header; injected and draft text is never sent — Flagged and unapproved text stays out.
- A citation that was not sent fails the answer — Shown and logged, never guessed.

### Debugging — Debug tab, about 4 min

- Open HR-9 does not exist. Scenario: The vacation question shows The assistant could not answer this morning.
- Click Run the Broken Application. Actual: The assistant could not answer: The answer for the question does not follow the schema: answer.citations[0] must be one of HR-1, HR-2.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep citations in an enum of the IDs you sent.

### Independent extension — Overview tab, about 2 min

- Helpful or not: Add Helpful and Not helpful buttons under each answer that record the person's vote in the Questions Log row of that question.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Assistant.html, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupAssistant, add and approve a folder, rebuild the index.
6. Reload, open the assistant and ask.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — A Knowledge Assistant That Answers Only From Approved Docs

**Alternative title:** Build a Cited Q&A Sidebar in Google Sheets With Gemini, Approved Collections and an Honest Not Found

**Thumbnail concept:** A sidebar with a question, a short answer and a source link, text "Approved docs only".

**YouTube description:**

```text
A knowledge assistant in a Google Sheets sidebar that answers from approved document collections only. Owners list Drive folders in a Collections sheet and approve them; the index is built from approved folders' Google Docs, split into short passages, without AI. Each question retrieves the three best passages, Gemini answers with citations that can only be those passages, and code checks the answer before it is shown. Questions with no matching passage are never sent. Every question is logged so owners can see what people ask and what is missing.

In this lesson you will:
• Approved collections
• An index without AI
• Citations you can check
• An honest not found

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/93-ai-workspace-knowledge-assistant/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-093-ai-workspace-knowledge-assistant

Chapters (add timestamps after recording):
00:00 The same questions every week
00:00 Approved collections
00:00 An index without AI
00:00 Retrieve the best passages
00:00 Answer with citations
00:00 Check the answer
00:00 The sidebar and the log
00:00 Debug a wrong number
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI-Powered Workspace Knowledge Assistant. People ask the same policy and IT questions again and again. In about 12 minutes you will approved collections and an honest not found. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/93-ai-workspace-knowledge-assistant/ #GoogleAppsScript #Automation
```

