# Project 54 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll build and deploy a first Apps Script web app with doGet(), page routing and a template.

**Learning objectives**

- Write doGet(e)
- Route with e.parameter
- Build a layout with include()
- Deploy, test and update

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 54
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data the Schedule sheet has five sessions, one in the past. Opening the web app shows the Home page: "Welcome to Team Hub", "Signed in as learner@example.com" and a What's next? button that answers "Next: Weekly stand-up, Mon 16 Mar 15:30, Room 1". The Schedule link (…/exec?page=schedule) shows four upcoming sessions in a table; ?page=admin shows Page not found with a link home.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Information stuck in a sheet. Expected: The preview paragraph.
2. **The schedule** — Show: Data tab. Click: Data tab → Schedule. Explain: Five sessions. Expected: The sheet.
3. **doGet** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Every visit runs doGet. Expected: doGet highlighted.
4. **Open the app** — Show: Run tab. Click: Run Application. Highlight: card 1. Explain: The simulated web app with an address bar. Expected: Welcome to Team Hub.
5. **Routing** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: e.parameter.page. Expected: pageFrom highlighted.
6. **The data** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Upcoming sessions as text. Expected: getSessions highlighted.
7. **The layout** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Links from getUrl(). Expected: The nav loop highlighted.
8. **Browser to server** — Show: Card 5, then the Run tab. Click: What's next?. Highlight: card 5. Explain: google.script.run inside a web app. Expected: The next session.
9. **Deploy** — Show: Install tab: Deploy as a web app. Click: Install tab. Explain: Execute as, access, /dev and /exec, new versions. Expected: The deployment steps.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the web app. Explain: More pages. Expected: The prompt with your code.

**Closing takeaway.** We've built and deployed a web app skeleton. Next, we'll turn it into a contact manager.

**Optional extension.** Show the larger dataset and type ?page=schedule into the simulated address bar.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build and deploy a first Apps Script web app with doGet(), page routing and a template.
- Problem: People need a simple page with team information that lives in a spreadsheet, but they should not need access to the spreadsheet itself, and sharing a copy goes out of date.
- Who uses it: Anyone building a first internal web page from Google Sheets data: schedules, handbooks, status pages, small tools.

### Architecture — Learn tab, about 3 min

- Click the A request arrives stage: Apps Script runs doGet for every visit.
- Click the Choose the page stage: Missing and unknown values handled.
- Click the Read the schedule stage: Only upcoming sessions.
- Click the Render the layout stage: One layout, three includes.
- Click the Browser calls the server stage: After the page loaded.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Schedule sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupSchedule() once: it creates a Schedule sheet with four sessions in the coming days.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the schedule: Open the Data tab and the Schedule sheet. Open Page.html in the Code tab. Expected: Which session is in the past?
- Step 2 — Route the pages: Write pageFrom(). Click Check Step: it opens ?page=About and ?page=admin. Expected: The About page, then Page not found.
- Step 3 — List upcoming sessions: Write getSessions(). Click Check Step: it opens ?page=schedule and calls getNextSession() like the Home page. Expected: Four sessions; the stand-up is next.
- Step 4 — Build the navigation: Write navLinks(). Click Check Step, then Run Application and click the links in the simulated web app. Expected: Three links to …/exec?page=….

### Code explanation — Code tab, about 6 min

- Card 1 doGet() returns the page (Code.gs lines 19–32): One function answers every visit; everything the page shows is decided here.
- Card 2 Route with e.parameter (Code.gs lines 41–44): Anyone can type any address; the app must answer every one sensibly.
- Card 3 Server data as text (Code.gs lines 62–68): Text values are safe to print in a template and to send to the browser.
- Card 4 One layout for every page (Page.html lines 11–13): Pages share one header and one style sheet, so a change is made once.
- Card 5 The browser calls the server (Script.html lines 5–13): Parts of a web app can update without reloading the whole page.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Schedule sheet has five sessions, one in the past. Opening the web app shows the Home page: "Welcome to Team Hub", "Signed in as learner@example.com" and a What's next? button that answers "Next: Weekly stand-up, Mon 16 Mar 15:30, Room 1". The Schedule link (…/exec?page=schedule) shows four upcoming sessions in a table; ?page=admin shows Page not found with a link home.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- The Home page opens without a query — Default page.
- ?page=schedule shows four upcoming sessions — Server-rendered table.
- Unknown pages show Page not found — hasOwnProperty.
- The Home page's server call answers with text — google.script.run.

### Debugging — Debug tab, about 3 min

- Open Every link shows the home page. Scenario: After someone tidied navLinks(), clicking Schedule or About always shows the Home page. The address bar changes, but the page does not.
- Click Run the Broken Application. Actual: The links go to …/exec?Page=schedule and the Home page appears every time.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test that checks links[0].href.

### Independent extension — Overview tab, about 1 min

- A JSON endpoint: Make ?format=json return the upcoming sessions as JSON with ContentService instead of HTML, for other tools to read.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add Page, Styles and Script as HTML files.
4. Run setupSchedule.
5. Deploy → Test deployments → open the /dev URL.
6. Click the links and What's next?.
7. Deploy → New deployment → Web app (Execute as Me, Only myself).
8. Change the title, save, and publish a new version.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build and Deploy Your First Web App with doGet()

**Alternative title:** Apps Script Web Apps: Routing, Templates and Deployment

**Thumbnail concept:** A browser showing Team Hub with a Schedule table and the address …/exec?page=schedule, text "doGet(e)".

**YouTube description:**

```text
A first complete Apps Script web app: Team Hub. doGet(e) reads ?page= from the address, evaluates one layout template (Page.html) with shared styles and scripts, and returns Home, Schedule, About or a Page not found page. The Schedule page is built on the server from a sheet; the Home page uses google.script.run to ask the server for the next session. The lesson covers deployment, who the code runs as, who can open it, test deployments and new versions.

In this lesson you will:
• Write doGet(e)
• Route with e.parameter
• Build a layout with include()
• Deploy, test and update

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/54-web-application-starter/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-054-web-application-starter

Chapters (add timestamps after recording):
00:00 Information stuck in a sheet
00:00 doGet and the event object
00:00 Routing pages
00:00 A layout template
00:00 Includes for CSS and JavaScript
00:00 google.script.run in a web app
00:00 Deploying: Execute as and access
00:00 Test deployments and versions
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Apps Script Web Application Starter. People need a simple page with team information that lives in a spreadsheet, but they should not need access to the spreadsheet itself, and sharing a copy goes out of date.. In about 12 minutes you will write doGet(e) and deploy, test and update. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/54-web-application-starter/ #GoogleAppsScript #Automation
```

