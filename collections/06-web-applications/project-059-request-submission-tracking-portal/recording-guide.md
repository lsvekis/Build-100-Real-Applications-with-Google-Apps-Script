# Project 59 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll build a request portal where everyone sees only their own requests.

**Learning objectives**

- Identify the visitor on the server
- Return only my rows
- Send only public columns
- Avoid revealing other records

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 59
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data the Requests sheet has five requests from four people. learner@example.com sees three of them (Q-4, Q-3, Q-1) with "2 open · 1 done"; Q-4 was stored as LEARNER@example.com and still counts. Submitting "Projector bulb" adds Q-6 as New with the visitor's email. Opening Q-3's details shows "For data work." but never "Ordered; budget code 4410." Asking for Q-2 answers "Request Q-2 was not found."

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: "What's the status?" Expected: The preview paragraph.
2. **The requests** — Show: Data tab. Click: Data tab → Requests. Explain: Internal columns I and J. Expected: The sheet.
3. **Open the portal** — Show: Run tab. Click: Run Application. Highlight: card 2. Explain: Three of five requests. Expected: 2 open · 1 done.
4. **Identity** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Session on the server. Expected: currentUser_ highlighted.
5. **Ownership** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Only my rows. Expected: isOwner highlighted.
6. **Public columns** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Copy what is allowed. Expected: toPublic highlighted.
7. **Submit** — Show: Card 4, then the Run tab. Click: Submit Projector bulb. Type: `Projector bulb`. Highlight: card 4. Explain: The server's email is stored. Expected: Q-6.
8. **Not found** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: No disclosure. Expected: getRequest highlighted.
9. **Debug** — Show: Investigation 2. Click: Debugging → Internal notes on the page. Highlight: card 3. Explain: Invisible but sent. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the request portal. Explain: Cancel my request. Expected: The prompt with your code.

**Closing takeaway.** We've built a private request portal. Next, we'll combine everything into a complete business management application.

**Optional extension.** Show the test with ben@example.com: only his VPN request.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this lesson we'll build a request portal where everyone sees only their own requests.
- Problem: Requests arrive by email and chat, people ask "what is the status?" again and again, and a shared tracking sheet would show everyone's requests and the team's internal notes.
- Who uses it: Facilities, IT, HR and any team that receives requests from colleagues.

### Architecture — Learn tab, about 3 min

- Click the Identify the visitor stage: Never from the page.
- Click the Only my requests stage: Owner match on the server.
- Click the Only public columns stage: Assignee and notes stay behind.
- Click the Submit with limits stage: At most 3 open.
- Click the Details without leaks stage: Other people's requests are not revealed.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupRequests() once: it creates an empty Requests sheet with the header row.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the requests: Open the Data tab and the Requests sheet. Notice the internal columns I and J. Expected: Which requests belong to learner@example.com?
- Step 2 — Only my requests: Write isOwner(). Click Check Step: it loads the list as learner@example.com. Expected: Q-4, Q-3 and Q-1; never Q-2 or Q-5.
- Step 3 — Only public columns: Write toPublic(). Click Check Step: it checks the exact values the page receives. Expected: Seven fields per request; no notes.
- Step 4 — Submit requests: Write submitRequest(). Click Check Step, then Run Application and submit a request in the simulated portal. Expected: Q-6 is stored with the server's email; a High request without details is refused.

### Code explanation — Code tab, about 6 min

- Card 1 Identity only from the server (Code.gs lines 137–140): Ownership is only as reliable as the identity behind it.
- Card 2 Only my requests (Code.gs lines 98–100): The sheet holds everyone's requests; each person must see only theirs.
- Card 3 Public columns only (Code.gs lines 108–117): Copy what is allowed instead of removing what is not.
- Card 4 Submit with a per-person limit (Code.gs lines 60–75): The queue stays fair, and the requester is always the real visitor.
- Card 5 "Not found" for other people's requests (Code.gs lines 50–56): Error messages can leak information too.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the Requests sheet has five requests from four people. learner@example.com sees three of them (Q-4, Q-3, Q-1) with "2 open · 1 done"; Q-4 was stored as LEARNER@example.com and still counts. Submitting "Projector bulb" adds Q-6 as New with the visitor's email. Opening Q-3's details shows "For data work." but never "Ordered; budget code 4410." Asking for Q-2 answers "Request Q-2 was not found."
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 11 local tests should pass.
- The portal opens — doGet and the template.
- learner receives only their public requests — Owner and projection.
- Ben receives only his — Another visitor.
- Details for my request, not found for others — Own details only.

### Debugging — Debug tab, about 4 min

- Open Everyone's requests. Scenario: After a "simplification" of getMyRequests(), learner@example.com sees Ben's VPN request and Dana's payslip question.
- Click Run the Broken Application. Actual: All five requests, including VPN access and Payslip question.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep a test that loads the list as two different users.

### Independent extension — Overview tab, about 2 min

- A public response: Add a Response column that the team writes for the requester. Show it in the detail panel; keep Internal notes private.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add Requests, RequestsJs and RequestsCss as HTML files.
4. Run setupRequests.
5. Deploy as me for Anyone within your organization.
6. Submit a request.
7. Ask a colleague to submit one.
8. Add internal notes and check they never appear.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Private Request Tracking Portal Web App

**Alternative title:** Show Each User Only Their Own Sheet Rows with Apps Script

**Thumbnail concept:** A request form and a My requests list with "Signed in as …", text "Only yours".

**YouTube description:**

```text
A request portal where people submit requests and follow only their own. The server identifies each visitor with Session.getActiveUser(), stores that email with the request, and returns only public columns of the visitor's own requests: the assignee and internal notes stay in the sheet for the team. Asking for someone else's request answers "not found", a limit stops one person from filling the queue, and High priority needs an explanation.

In this lesson you will:
• Identify the visitor on the server
• Return only my rows
• Send only public columns
• Avoid revealing other records

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/59-request-submission-tracking-portal/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-059-request-submission-tracking-portal

Chapters (add timestamps after recording):
00:00 Requests everywhere
00:00 Who is asking?
00:00 Only my rows
00:00 Public columns only
00:00 Submitting with limits
00:00 Not found means not yours
00:00 Deployment and identity
00:00 Debug the leaking notes
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Project Request Submission and Tracking Portal. Requests arrive by email and chat, people ask "what is the status?" again and again, and a shared tracking sheet would show everyone's requests and the team's internal notes.. In about 12 minutes you will identify the visitor on the server and avoid revealing other records. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/59-request-submission-tracking-portal/ #GoogleAppsScript #Automation
```

