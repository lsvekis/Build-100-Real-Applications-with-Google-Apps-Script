# Project 92 — Recording guide

## Quick demonstration (11 minutes)

**Opening hook.** In this capstone lesson we'll build one search for Google Workspace: it looks only where a sheet allows, shows the evidence for every result and keeps document text safe in the sidebar.

**Learning objectives**

- Allowed sources
- Drive and Gmail queries
- Explainable ranking
- Evidence shown safely

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 92
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; See your Drive files (drive.readonly), see and edit your Docs (documents; DocumentApp needs it to open a Doc, the project only reads) and read your Gmail (gmail.readonly). Nothing is changed.
- Expected result verified: With the sample data, searching parental leave looks in HR policies and Client email only; Finance and Personal are not allowed, so their matching document and email are never read. The Leave policy comes first with the line about 18 weeks of paid parental leave as evidence, followed by the client thread about cover during parental leave, a PDF that matches by name and the Remote work policy.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Answers in many places. Expected: The preview paragraph.
2. **The sources** — Show: Sources. Click: Run tab → Sources. Highlight: card 2. Explain: Two allowed, two not. Expected: The sheet.
3. **Search** — Show: Run Application. Click: Run Application → search parental leave. Type: `parental leave`. Highlight: card 1. Explain: Four results. Expected: The sidebar.
4. **Ranking** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: 3, 1 and 5. Expected: rank_ highlighted.
5. **Evidence as text** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: createTextNode. Expected: highlight() highlighted.
6. **Allow Finance** — Show: Experiment 1. Click: Experiments → Allow Finance. Highlight: card 2. Explain: The sheet is the limit. Expected: The experiment.
7. **Debug** — Show: Investigation 2. Click: Debugging → Personal email in the results. Highlight: card 2. Explain: An allow list must match Yes. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the search. Explain: Filters and dates. Expected: The prompt with your code.

**Closing takeaway.** One search, clear limits, evidence for every result, and nothing changed.

**Optional extension.** Show the larger dataset with Finance allowed, and Investigation 3 about HTML inside a document.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build one search for Google Workspace: it looks only where a sheet allows, shows the evidence for every result and keeps document text safe in the sidebar.
- Problem: Answers are spread over policy documents, shared folders and email threads. People search each place separately, open many files to find one sentence, and sometimes search where they should not.
- Who uses it: Teams that keep policies, guides and client email in Google Workspace and want one search with clear limits.

### Architecture — Learn tab, about 3 min

- Click the Search box stage: Only the words leave the browser.
- Click the Clean the words stage: No short or common words.
- Click the Allowed sources stage: Decided on the server.
- Click the Search Drive and Gmail stage: Read only.
- Click the Rank and quote stage: Title 3, mention 1, phrase 5.
- Click the Show safely and log stage: Text, never HTML.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Sources sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupSearch(): it creates Sources and Search Log. Add a Drive folder ID (from the folder's URL) or a Gmail label name per row, with Allowed set to Yes.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the sources: Open Sources, the Drive tab and the Gmail tab. Expected: Which sources may be searched?
- Step 2 — Search the allowed sources: Write searchDrive_() and searchGmail_(). Click Check Step. Expected: Matches from HR policies and Client email only.
- Step 3 — Rank and quote: Write rank_() and evidence_(). Click Check Step. Expected: Leave policy first, with its evidence.
- Step 4 — Show the sidebar: Write showSearch(). Click Check Step, then Run Application and search in the simulated sidebar. Expected: A sidebar titled Workspace search.

### Code explanation — Code tab, about 6 min

- Card 1 The server decides where to search (Code.gs lines 31–43): Anything the browser sends can be changed by the person using it. Keeping folder IDs and labels on the server means the Sources sheet really is the limit.
- Card 2 Clean words and allowed sources (Code.gs lines 47–67): Clean words make safe queries and fair scores. A clear refusal beats searching with nothing.
- Card 3 Search inside one allowed folder (Code.gs lines 73–82): searchFiles() on a folder keeps the search inside that folder, and the cleaned words cannot break the query.
- Card 4 An explainable score (Code.gs lines 109–117): People trust results they can explain. The score is shown next to every result.
- Card 5 Evidence, shown as text (Search.html lines 65–73): Documents and emails are written by other people. Showing them as text keeps the sidebar safe.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, searching parental leave looks in HR policies and Client email only; Finance and Personal are not allowed, so their matching document and email are never read. The Leave policy comes first with the line about 18 weeks of paid parental leave as evidence, followed by the client thread about cover during parental leave, a PDF that matches by name and the Remote work policy.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- parental leave: ranked results with evidence — Leave policy first.
- Sources marked No are never searched — Both contain the words.
- A short query is refused — Nothing is searched or logged.
- A wrong kind stops the search — No guessing.

### Debugging — Debug tab, about 4 min

- Open Search stopped working. Scenario: Since someone added a row to Sources, every search ends with an error.
- Click Run the Broken Application. Actual: Sources: "Shared drive" is not a kind. Use Drive folder or Gmail label.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add a data-validation drop-down to the Kind column.

### Independent extension — Overview tab, about 2 min

- Recent first: Add the last-updated date to each result and, when two results have the same score, show the more recent one first.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Search.html, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupSearch and add your sources.
6. Reload, open the sidebar and search.

## Publication resources

**Video title:** Google Apps Script Capstone — Search Drive and Gmail From One Sidebar With Evidence and Limits

**Alternative title:** Build a Safe Workspace Search in Google Sheets: Allowed Sources, Ranking and Evidence

**Thumbnail concept:** A sidebar with a search box and three results, each with a highlighted line of evidence, text "Search only where allowed".

**YouTube description:**

```text
A search sidebar for Google Sheets that looks through the Drive folders and Gmail labels a Sources sheet allows, and nowhere else. Each result shows its evidence, a passage copied from the file or email that contains the search words, so people can judge a result without opening it. Results are ranked by where and how often the words appear. The browser sends only the words; the server decides what may be searched. Every search is logged by words and count, and nothing is changed.

In this lesson you will:
• Allowed sources
• Drive and Gmail queries
• Explainable ranking
• Evidence shown safely

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/92-workspace-search-application/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-092-workspace-search-application

Chapters (add timestamps after recording):
00:00 Answers in many places
00:00 The Sources sheet
00:00 Clean the words
00:00 Search Drive
00:00 Search Gmail
00:00 Rank the results
00:00 Show evidence safely
00:00 Debug an allow list
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Intelligent Google Workspace Search Application. Answers are spread over policy documents, shared folders and email threads. In about 11 minutes you will allowed sources and evidence shown safely. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/92-workspace-search-application/ #GoogleAppsScript #Automation
```

