# Project 87 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build a help desk in Google Sheets: support emails become tickets, the right agent gets each one, and a sidebar shows what is urgent.

**Learning objectives**

- One ticket per thread
- Rules and priority
- Least busy agent
- A locked desk

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 87
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; Gmail (https://mail.google.com/): read support threads and create draft replies. The script never sends.
- Expected result verified: With the sample data, importing creates four tickets: Ana's double charge goes to Maya (Billing), Ben's urgent checkout outage to Omar with a 4-hour SLA, Keiko's password problem to Omar and Luis's shipping question to Lena as Low priority. The out-of-office reply is ignored and the four known threads are skipped. Four acknowledgement drafts are ready. The SLA check finds two overdue tickets, and the desk shows the EU outage first.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: A shared inbox. Expected: The preview paragraph.
2. **The data** — Show: Agents. Click: Run tab → Agents. Highlight: card 3. Explain: Who covers what. Expected: The sheet.
3. **Import** — Show: Run tab. Click: Function menu → Import new tickets → Run. Highlight: card 1. Explain: Four tickets. Expected: Tickets.
4. **Rules** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: First match wins. Expected: classify_ highlighted.
5. **Assignment** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Least busy. Expected: assign_ highlighted.
6. **The desk** — Show: Run tab. Click: Function menu → Open the desk → Run. Highlight: card 4. Explain: High first. Expected: The sidebar.
7. **Debug** — Show: Investigation 2. Click: Debugging → Old tickets keep coming back. Highlight: card 1. Explain: The thread key. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the support desk. Explain: Reopen and load. Expected: The prompt with your code.

**Closing takeaway.** Every request has an owner, a due time and a reply waiting for a person.

**Optional extension.** Show the larger dataset: a contract question nobody covers and a bounce message.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this lesson we'll build a help desk in Google Sheets: support emails become tickets, the right agent gets each one, and a sidebar shows what is urgent.
- Problem: Support requests arrive in a shared inbox. Nobody knows who is handling what, urgent problems wait behind simple questions, and customers hear nothing until someone finds their email.
- Who uses it: Small support, IT help desk and customer service teams that work from Gmail.

### Architecture — Learn tab, about 3 min

- Click the New threads become tickets stage: Once per thread ID.
- Click the Category and priority stage: Rules sheet, urgent words.
- Click the Least busy agent stage: Ties to the earlier row.
- Click the Agent desk stage: High first, overdue in red.
- Click the Resolve under a lock stage: Checked on the server.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Tickets sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupSupport(): it creates the Tickets, Rules and Agents sheets with you as the only agent. In Gmail, create a label called support and apply it to a test email.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the desk data: Open Tickets, Rules, Agents and the Gmail tab. Expected: Who covers Billing?
- Step 2 — Categorize and prioritize: Write classify_(). Click Check Step. Expected: Ben's ticket is Technical and High.
- Step 3 — Assign agents: Write assign_(). Click Check Step. Expected: Maya, Omar, Omar, Lena.
- Step 4 — Resolve from the desk: Write resolveTicket(). Click Check Step, then Run Application and resolve T-1004 in the simulated sidebar. Expected: T-1004 is resolved. A reply draft is ready in Gmail; nothing was sent.

### Code explanation — Code tab, about 6 min

- Card 1 One ticket per thread (Code.gs lines 51–64): Imports run often; the thread ID makes them repeatable, and drafts let a person check every message.
- Card 2 Rules and urgent words (Code.gs lines 75–80): Rules in a sheet can be tuned by the support lead without touching code.
- Card 3 The least busy agent (Code.gs lines 84–88): Fair, explainable assignment beats round-robin when tickets take different amounts of time.
- Card 4 The queue for the desk (Code.gs lines 123–129): An agent should never have to scan for the outage.
- Card 5 Resolve on the server, under a lock (Code.gs lines 145–152): Two agents may click Resolve on the same ticket; the browser can be stale or edited. The server decides.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, importing creates four tickets: Ana's double charge goes to Maya (Billing), Ben's urgent checkout outage to Omar with a 4-hour SLA, Keiko's password problem to Omar and Luis's shipping question to Lena as Low priority. The out-of-office reply is ignored and the four known threads are skipped. Four acknowledgement drafts are ready. The SLA check finds two overdue tickets, and the desk shows the EU outage first.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 9 local tests should pass.
- New threads become tickets — Four tickets, one ignored.
- Acknowledgements are drafts — Never sent.
- A second import adds nothing — Keyed by thread.
- SLA check — Two overdue.

### Debugging — Debug tab, about 4 min

- Open Billing tickets have no owner. Scenario: Since Friday every billing email becomes a ticket with no agent and a Check note.
- Click Run the Broken Application. Actual: T-1005 Check: no agent for Billing
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation on Agents Categories.

### Independent extension — Overview tab, about 2 min

- Business-hours SLAs: Count only working hours (Monday to Friday, 9:00–17:00) when computing due times and overdue hours.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Desk.html, Setup.gs and Tests.gs and paste the manifest.
4. Run setupSupport and label a test email support.
5. Import, then open the desk.

## Publication resources

**Video title:** Google Apps Script Help Desk — Gmail Tickets, Keyword Rules, Fair Assignment, SLAs and an Agent Sidebar

**Alternative title:** Build a Support Ticket System in Google Sheets With Apps Script

**Thumbnail concept:** A sidebar queue with a red overdue ticket next to a Tickets sheet; text "Every email, one ticket".

**YouTube description:**

```text
A help desk inside Google Sheets. Emails under the Gmail label support become tickets, once per thread. Each ticket gets a category from keyword rules, a priority (urgent words make it High), the least busy agent who covers that category, and a due time from the service-level hours. An acknowledgement reply is prepared as a draft. Agents work from a sidebar: the queue shows High tickets first and overdue ones in red, Start moves a ticket to In progress, and Resolve records a resolution and prepares the reply to the customer. An SLA check notes overdue tickets. Nothing is sent, labelled or deleted.

In this lesson you will:
• One ticket per thread
• Rules and priority
• Least busy agent
• A locked desk

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/87-support-ticket-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-087-support-ticket-management

Chapters (add timestamps after recording):
00:00 The shared inbox
00:00 One ticket per thread
00:00 Rules and priority
00:00 Least busy agent
00:00 SLA due times
00:00 The agent desk
00:00 Resolve on the server
00:00 Debug duplicate tickets
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Support Ticket Management Application. Support requests arrive in a shared inbox. In about 10 minutes you will one ticket per thread and a locked desk. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/87-support-ticket-management/ #GoogleAppsScript #Automation
```

