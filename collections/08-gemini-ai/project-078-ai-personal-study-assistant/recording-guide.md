# Project 78 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll turn study notes into practice questions with Gemini, and keep only the questions your notes can actually answer.

**Learning objectives**

- Topics from headings
- Quotes that must be in the notes
- Duplicates
- Marking in code

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 78
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads your notes (Setup creates one practice Doc).
- Expected result verified: With the sample notes three topics become seven questions. One proposed question asks why leaves look green, but its quote is not in the notes, so it is rejected. Another has the same choice twice and is rejected too. Run again and nothing is sent, because no topic changed.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Re-reading is not practice. Expected: The preview paragraph.
2. **The notes** — Show: Drive tab. Click: Run tab → Drive → Biology notes. Highlight: card 1. Explain: Headings make topics. Expected: The Doc.
3. **Make questions** — Show: Run tab. Click: Function menu → Make questions for new topics → Run. Highlight: card 3. Explain: Two rejected. Expected: Questions and Topics.
4. **The checks** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Quote, choices, duplicates. Expected: checkQuestion highlighted.
5. **Marking** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Code marks. Expected: scoreQuiz highlighted.
6. **Duplicates** — Show: Experiment 3. Click: Experiments → Ask again about a topic. Highlight: card 3. Explain: All rejected. Expected: Topics status.
7. **Debug** — Show: Investigation 2. Click: Debugging → A question from nowhere. Highlight: card 3. Explain: Unchecked quotes. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the study assistant. Explain: Study next. Expected: The prompt with your code.

**Closing takeaway.** Our questions stay inside the notes, and the score is honest. Next, we'll answer questions from a knowledge base, with citations we can check.

**Optional extension.** Show the larger dataset: an unchanged topic, a changed one, a duplicate and answers to mark.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn study notes into practice questions with Gemini, and keep only the questions your notes can actually answer.
- Problem: Re-reading notes feels like studying but tests little. Practice questions help, but writing them takes time, and AI-written questions can drift away from what you actually learned.
- Who uses it: Students, trainers and anyone preparing for a test from their own notes.

### Architecture — Learn tab, about 3 min

- Click the Read the notes stage: One topic per heading.
- Click the Find new topics stage: Unchanged skipped; changed reported.
- Click the Ask for questions stage: Four choices, index 0–3.
- Click the Check each question stage: Quote, choices, duplicates.
- Click the Mark answers stage: Code compares letters.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Topics sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupStudy() for practice notes, or save your own notes Doc's ID as STUDY_DOC_ID. Use Heading 1 or Heading 2 for each topic.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the notes: Open the Drive tab and the Biology notes Doc. Expected: How many topics will there be?
- Step 2 — Read the topics: Write readSections_(). Click Check Step. Expected: Three requests; every proposed question is written (no checks yet).
- Step 3 — Check each question: Write checkQuestion(). Click Check Step. Expected: Seven questions kept, two rejected.
- Step 4 — Mark the answers: Write scoreQuiz(). Click Check Step. Expected: Photosynthesis 50%, Cell respiration 100%.

### Code explanation — Code tab, about 5 min

- Card 1 Headings make topics (Code.gs lines 86–97): Your notes already have structure. Using it keeps each request small and each question tied to one topic.
- Card 2 A strict question shape (Code.gs lines 101–115): An answer index of 4 or a question with three choices would break the quiz. The schema refuses them before anything is written.
- Card 3 Every question must stay in the notes (Code.gs lines 126–130): A practice question about something you never studied wastes time and can teach something wrong. The quote ties each question to a sentence you wrote.
- Card 4 The code marks the answers (Code.gs lines 140–164): Marking is exact work. Code compares letters reliably, for free, and the same way every time.
- Card 5 New, unchanged or changed (Code.gs lines 41–49): Your answers are your progress. The script must not delete them because a sentence changed.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample notes three topics become seven questions. One proposed question asks why leaves look green, but its quote is not in the notes, so it is rejected. Another has the same choice twice and is rejected too. Run again and nothing is sent, because no topic changed.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample becomes seven checked questions — Two rejected; the notes are not changed.
- A second run sends nothing — Fingerprints.
- The key is a header, not in the log — Secrets.
- One bad answer fails one topic — Isolation.

### Debugging — Debug tab, about 3 min

- Open An answer index of 4. Scenario: Photosynthesis shows Failed this morning; the other topics have questions.
- Click Run the Broken Application. Actual: Failed: The answer for Photosynthesis does not follow the schema: answer.questions[1].answer is above 3.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep minimum and maximum on every index in a schema.

### Independent extension — Overview tab, about 1 min

- Study next: After marking, suggest the topic to study next: the lowest score with at least two answers, with its unanswered questions listed.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupStudy, then makeQuestions.
6. Answer a few questions and run scoreQuiz.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Practice Questions From Your Own Notes (Quoted, Checked, Scored)

**Alternative title:** AI Quiz Generator From Google Docs Notes With Grounding Checks

**Thumbnail concept:** A notes Doc beside a quiz sheet with one question rejected, text "Only what you studied".

**YouTube description:**

```text
A study assistant that turns your notes (one Google Doc, one heading per topic) into multiple-choice practice questions. Every question must quote the sentence of your notes that proves its answer; questions whose quote is not in the notes, whose choices repeat or that were already asked are rejected and reported. You answer in the sheet and the code marks your answers and keeps a score per topic. Unchanged topics cost nothing; when notes change you are told, and old questions are never deleted for you.

In this lesson you will:
• Topics from headings
• Quotes that must be in the notes
• Duplicates
• Marking in code

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/78-ai-personal-study-assistant/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-078-ai-personal-study-assistant

Chapters (add timestamps after recording):
00:00 Re-reading is not practice
00:00 Topics from headings
00:00 A strict question schema
00:00 Quotes from the notes
00:00 Repeats and duplicates
00:00 Marking in code
00:00 Changed notes
00:00 Debug a question from nowhere
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Personal Study Assistant. Re-reading notes feels like studying but tests little. In about 10 minutes you will topics from headings and marking in code. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/78-ai-personal-study-assistant/ #GoogleAppsScript #Automation
```

