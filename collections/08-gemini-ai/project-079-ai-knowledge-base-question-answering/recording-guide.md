# Project 79 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll answer questions from our own documents with Gemini, with citations we can check and an honest answer when the documents don't know.

**Learning objectives**

- Chunking
- Retrieval
- Citations
- Not found and number checks

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 79
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads the sources (Setup creates one practice Doc).
- Expected result verified: With the sample data two Docs become six chunks. Five questions are asked. Two are answered with a citation. The dog question is not in the sources, so the answer is Not in the knowledge base. The meal allowance answer says 75 dollars, but the cited chunk says 60, so it needs a check. The football question shares no words with any chunk and is never sent.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: The same questions again. Expected: The preview paragraph.
2. **The index** — Show: Chunks. Click: Run tab → Chunks. Highlight: card 1. Explain: Built by code. Expected: Six chunks.
3. **Answer** — Show: Run tab. Click: Function menu → Answer new questions → Run. Highlight: card 4. Explain: Q-4 needs a check. Expected: Answers and statuses.
4. **Retrieval** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Shared words. Expected: topChunks_ highlighted.
5. **Review** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Not found, numbers. Expected: reviewAnswer highlighted.
6. **Smaller chunks** — Show: Experiment 5. Click: Experiments → Smaller chunks. Highlight: card 1. Explain: Trade-offs. Expected: More chunks.
7. **Debug** — Show: Investigation 3. Click: Debugging → The injected note reaches the model. Highlight: card 2. Explain: Enforce the flag. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the knowledge base. Explain: Readable citations. Expected: The prompt with your code.

**Closing takeaway.** Retrieval, citations and checks make answers you can trust. Next, we'll put everything together in a business workflow assistant with approvals and an audit log.

**Optional extension.** Show the larger dataset: a long section split in two and an injected note that is flagged and left out.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll answer questions from our own documents with Gemini, with citations we can check and an honest answer when the documents don't know.
- Problem: People ask the same questions about policies and procedures again and again, and an AI that answers from general knowledge may give a confident answer that is not your policy.
- Who uses it: Teams with handbooks, guides and FAQs in Google Docs.

### Architecture — Learn tab, about 3 min

- Click the Build the index stage: No AI; flags injected text.
- Click the Find relevant chunks stage: Shared words; none → not sent.
- Click the Ask with sources stage: Citations only from what was sent.
- Click the Review the answer stage: Not found, no citation, numbers.
- Click the Write the answer stage: Answer, Sources, Status.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Questions sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupKnowledgeBase() for a practice handbook, or list your Docs in Sources (a short Key and the Doc ID). Use headings for sections.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the sources: Open Sources and the Drive tab. Expected: How many chunks do you expect?
- Step 2 — Chunk the documents: Write chunkParagraphs_(). Click Check Step: Build the index runs. Expected: Six chunks, no flags.
- Step 3 — Find relevant chunks: Write topChunks_(). Click Check Step. Expected: Four questions sent with their chunks; Q-5 not sent.
- Step 4 — Review the answers: Write reviewAnswer(). Click Check Step. Expected: Q-3 Not found, Q-4 Check.

### Code explanation — Code tab, about 6 min

- Card 1 Chunks follow the headings (Code.gs lines 49–66): Small chunks keep requests short and citations precise. Building them in code costs nothing and can be read and checked in the Chunks sheet.
- Card 2 Retrieval by shared words (Code.gs lines 73–80): Simple, free and explainable: you can see exactly why a chunk was chosen. It is the same idea as a search engine, without the infrastructure.
- Card 3 Citations can only be what was sent (Code.gs lines 123–130): A citation to a chunk the model never saw is invented. The enum makes that impossible to accept.
- Card 4 Not found, no source, wrong number (Code.gs lines 136–141): Numbers are where wrong answers do the most harm: allowances, limits, deadlines.
- Card 5 Never send what cannot be answered (Code.gs lines 108–111): A question about football has nothing to do with the handbook. Skipping it saves a request and avoids an answer from general knowledge.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data two Docs become six chunks. Five questions are asked. Two are answered with a citation. The dog question is not in the sources, so the answer is Not in the knowledge base. The meal allowance answer says 75 dollars, but the cited chunk says 60, so it needs a check. The football question shares no words with any chunk and is never sent.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is answered and reviewed — Two answered, one check, two not found.
- A second run sends nothing — Every row has a Status.
- The key is a header; sources are labelled — Secrets and labelled sources.
- One bad answer fails one question — Isolation.

### Debugging — Debug tab, about 3 min

- Open A citation to nowhere. Scenario: Q-1 shows Failed this morning; the other questions were answered.
- Click Run the Broken Application. Actual: Failed: The answer for Q-1 does not follow the schema: answer.citations[0] must be one of HB-1, HB-2, HB-3.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the enum of sent IDs in the schema.

### Independent extension — Overview tab, about 1 min

- Embeddings for better matching: Replace word overlap with embeddings: store one vector per chunk in a sheet and compare question vectors by cosine similarity, so holiday finds vacation.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupKnowledgeBase, buildIndex, then answerQuestions.
6. Check each cited chunk.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Answer Questions From Your Docs With Citations (Simple RAG in Sheets)

**Alternative title:** Build a Knowledge Base Q&A With Google Docs, Sheets and Gemini: Retrieval, Citations and Checks

**Thumbnail concept:** A question with an answer and a [HB-1] citation, one row Not in the knowledge base, text "Answers with sources".

**YouTube description:**

```text
A question-answering assistant for your own documents. Build the index splits the Google Docs listed in Sources into short chunks (no AI, no cost) and flags chunks that contain instructions to an AI. For each question, the three chunks that share the most words with it are sent along; the answer may cite only those chunks, every number must appear in a cited chunk, and when the sources do not answer the question it says Not in the knowledge base instead of guessing. Questions with no matching chunk are never sent.

In this lesson you will:
• Chunking
• Retrieval
• Citations
• Not found and number checks

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/79-ai-knowledge-base-question-answering/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-079-ai-knowledge-base-question-answering

Chapters (add timestamps after recording):
00:00 The same questions again
00:00 Chunks from headings
00:00 Retrieval by shared words
00:00 Citations from sent chunks
00:00 Not found
00:00 Checking numbers
00:00 Injected notes
00:00 Debug a generous allowance
00:00 Extend with embeddings

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Knowledge Base Question Answering Application. People ask the same questions about policies and procedures again and again, and an AI that answers from general knowledge may give a confident answer that is not your policy.. In about 10 minutes you will chunking and not found and number checks. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/79-ai-knowledge-base-question-answering/ #GoogleAppsScript #Automation
```

