# Project 44 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll turn Google Form responses into a survey dashboard with Apps Script: averages, top-2-box scores, the most common answers and a status for each category.

**Learning objectives**

- Read every response
- Calculate question statistics
- Summarise categories
- Flag too few responses

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 44
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- Expected result verified: With the sample data the Spreadsheet Skills Workshop feedback form has eight responses to five rating questions, a recommendation question, a checkbox list of next topics and a comment box. Building the dashboard shows Content as Good (3.94), Delivery as Needs attention (3.44, dragged down by the pace question at 2.75), Venue as Too few responses because only two people answered it, and Apps Script as the most wanted next topic.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: One chart per question. Expected: The preview paragraph.
2. **The survey** — Show: Forms tab. Click: Run tab → Forms. Explain: Eight responses. Expected: The simulated form.
3. **The Question Map** — Show: Data tab. Click: Data tab → Question Map. Explain: Titles to categories. Expected: Seven rows.
4. **Collect the answers** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: By title, with bounds. Expected: collectAnswers highlighted.
5. **Question statistics** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Blanks dropped. Expected: questionStats highlighted.
6. **Build** — Show: Run tab. Click: Function menu → Build the dashboard → Run. Highlight: card 3. Explain: Two sheets. Expected: Category Summary.
7. **Move a question** — Show: Experiment 2. Click: Experiments → Move a question. Highlight: card 3. Explain: Categories are data. Expected: Content becomes Strong.
8. **Too few responses** — Show: Experiment 1. Click: Experiments → Lower the bar. Highlight: card 3. Explain: The threshold. Expected: Venue judged.
9. **Debug** — Show: Investigation 2. Click: Debugging → Venue looks terrible. Highlight: card 2. Explain: Missing is not zero. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the survey dashboard. Explain: Medians and comparisons. Expected: The prompt with your code.

**Closing takeaway.** We've built a survey dashboard. Next, we'll find free appointment slots in Google Calendar and propose them without booking anything.

**Optional extension.** Show the larger dataset: " Yes " with spaces still counts as Yes.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn Google Form responses into a survey dashboard with Apps Script: averages, top-2-box scores, the most common answers and a status for each category.
- Problem: Survey results sit in Google Forms' summary charts, one question at a time. Nobody can see at a glance which part of the workshop scored lowest, a question answered by two people looks as solid as one answered by everyone, and comparing categories means copying numbers by hand.
- Who uses it: Trainers, HR teams, teachers, event organisers and anyone who runs feedback surveys.

### Architecture — Learn tab, about 2 min

- Click the Settings and map stage: Validated first.
- Click the Answers by title stage: Scale bounds included.
- Click the Question statistics stage: Blanks are not responses.
- Click the Category summary stage: Too few responses are flagged.
- Click the Dashboard sheets stage: Rebuilt every run.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Question Map sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
- Data: Run setupSurvey() once: it creates Survey Settings, a Question Map and a practice feedback form, and writes the form's ID. Or paste the ID of your own form and type its exact question titles into the Question Map.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the survey: Open Survey Settings, Question Map and the Forms tab. Expected: Which question is not on the map?
- Step 2 — Collect the answers: Write collectAnswers(). Click Check Step (it builds the dashboard; the statistics come next). Expected: The log counts 8 responses and names Other comments.
- Step 3 — Question statistics: Write questionStats(). Click Check Step. Expected: Averages, top-2 % and top answers.
- Step 4 — Categories: Write categorySummary(). Click Check Step. Expected: Content Good, Delivery Needs attention, Venue Too few responses.
- Step 5 — Run it again: Click Check Step: it builds the dashboard twice. Expected: The same rows, the form unchanged.

### Code explanation — Code tab, about 4 min

- Card 1 Every answer, by question title (Code.gs lines 48–66): Titles connect the form to the Question Map; bounds make top-box percentages right for any scale.
- Card 2 Statistics for one question (Code.gs lines 70–90): These are the three numbers people ask for: how many answered, how good, and what most people chose.
- Card 3 Categories and their status (Code.gs lines 95–112): Managers read categories; the status words make the dashboard readable without a chart.
- Card 4 Rebuild the dashboard (Code.gs lines 154–160): Derived data is safe to rebuild; the form and the map are the sources.
- Card 5 Check the settings first (Code.gs lines 131–138): A wrong threshold would silently change every status.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Spreadsheet Skills Workshop feedback form has eight responses to five rating questions, a recommendation question, a checkbox list of next topics and a comment box. Building the dashboard shows Content as Good (3.94), Delivery as Needs attention (3.44, dragged down by the pace question at 2.75), Venue as Too few responses because only two people answered it, and Apps Script as the most wanted next topic.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Question statistics are right — Averages, top-2 %, top answers and the flag.
- Categories and the log are right — Pooled scores and statuses.
- Rebuilding gives the same result and leaves the form alone — Derived sheets.
- A map row without a category stops the run — Fail before writing.

### Debugging — Debug tab, about 2 min

- Open A question went missing. Scenario: Someone shortened the pace question in the form to Pace. The next dashboard shows a Missing row and Delivery suddenly looks strong.
- Click Run the Broken Application. Actual: Ran without an error, but the pace row says Missing / Not found in the form, Delivery shows 4.13 Strong and the log lists Pace as not on the map.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check the log's Not on the map list after every edit to the form.

### Independent extension — Overview tab, about 1 min

- Compare with the previous survey: Add a Previous Form ID setting. When it is set, add a Change column to Category Summary with the difference between this survey's and the previous survey's category averages.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupSurvey and complete the authorization.
5. Answer the practice form a few times.
6. Run buildSurveyDashboard.
7. Compare with the form's Responses tab.
8. Delete the practice form.

## Publication resources

**Video title:** Google Apps Script Tutorial — Survey Results Dashboard from Google Forms

**Alternative title:** Analyse Google Forms Survey Results by Category with Apps Script

**Thumbnail concept:** A feedback form beside a category table with Strong, Good and Needs attention tags, text "Survey results in one click".

**YouTube description:**

```text
A survey dashboard built straight from a Google Form: for every question it counts responses, calculates the average and top-2-box percentage of rating scales and finds the most common choice; a Question Map groups questions into categories, which get a pooled score and a status. Questions with too few answers are flagged instead of over-interpreted.

In this lesson you will:
• Read every response
• Calculate question statistics
• Summarise categories
• Flag too few responses

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/44-survey-results-analysis-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-044-survey-results-analysis-dashboard

Chapters (add timestamps after recording):
00:00 Survey results by hand
00:00 Answers by title
00:00 Blanks and scale bounds
00:00 Averages and top-2 box
00:00 Categories
00:00 Too few responses
00:00 Rebuilding the dashboard
00:00 Debug the terrible venue
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Survey Results Analysis Dashboard. Survey results sit in Google Forms' summary charts, one question at a time. In about 8 minutes you will read every response and flag too few responses. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/44-survey-results-analysis-dashboard/ #GoogleAppsScript #Automation
```

