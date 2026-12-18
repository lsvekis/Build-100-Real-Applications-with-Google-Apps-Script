# Project 29 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a sharing audit in Google Apps Script that shows who can open every file in a folder, rates the risk with plain reasons, and changes nothing.

**Learning objectives**

- Read link sharing, editors and viewers
- Respect what you may see
- Rate risk with reasons
- List everyone outside the company

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 29
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.
- Expected result verified: With the sample data the audit reads 9 files in Client Work. Price list.xlsx is High because anyone with the link can edit it, and Website copy is public on the web. Design mockups and the Northwind contract are Medium because people outside example.com can open them. Lakeside brief is owned by a partner and you can only view it, so Drive does not reveal its editors; the report says (not visible) instead of pretending it is private. People Outside lists buyer@northwind.com with access to two files.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Who can open these files? Expected: The preview paragraph.
2. **The folder** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Owner, link and editor lines. Expected: Client Work.
3. **Settings** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: The domain decides inside and outside. Expected: readAuditSettings highlighted.
4. **What you may see** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Empty lists for viewers. Expected: sharingInfo_ highlighted.
5. **Risk rules** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Reasons, most serious wins. Expected: assessSharing highlighted.
6. **Run** — Show: Run tab. Click: Function menu → Audit sharing → Run. Highlight: card 3. Explain: Two High, two Medium. Expected: Sharing Audit.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: which file is Low only because you cannot see it? Expected: One step per file.
8. **People outside** — Show: People Outside. Click: Run tab → People Outside. Highlight: card 5. Explain: One row per person. Expected: Two people.
9. **Become an editor** — Show: Experiment 4. Click: Experiments → You become an editor. Highlight: card 2. Explain: Visibility follows your access. Expected: Lists appear.
10. **Debug** — Show: Investigation 2. Click: Debugging → The partner's brief looks private. Highlight: card 2. Explain: Hidden is not private. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More audit rules. Explain: Gmail accounts and history. Expected: The prompt with your code.

**Closing takeaway.** We've built a read-only sharing audit that explains every risk and respects what you are allowed to see. Next, we'll combine everything from this collection into one Drive management system.

**Optional extension.** Show the larger dataset: a domain written in capitals.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a sharing audit in Google Apps Script that shows who can open every file in a folder, rates the risk with plain reasons, and changes nothing.
- Problem: Files get shared with a link "just for a minute", a freelancer keeps edit access after the project, a contract is visible to a customer's whole team. Nobody can see all of this in Drive at once, so risky sharing stays in place for months.
- Who uses it: Team leads, office managers and anyone responsible for client or finance folders who needs to review sharing regularly.

### Architecture — Learn tab, about 2 min

- Click the Settings stage: Domain checked.
- Click the Read sharing stage: Respects your permissions.
- Click the Assess stage: Rules in one function.
- Click the Outside people stage: Capitals ignored.
- Click the Report stage: Read-only snapshot.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Audit Settings sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
- Data: Run setupAudit() once: it creates Audit Settings with your email domain and points AUDIT_FOLDER_ID at My Drive. Change the property to a smaller folder (the ID after /folders/ in its URL) to audit just that folder.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the folder: Open Audit Settings and the Drive and Docs tab, and read the owner, link and editor lines of each file. Expected: Which file can you only view?
- Step 2 — Read the sharing: Write readAuditSettings(), listFiles_() and sharingInfo_(), and log each file's sharing. Click Check Step. Expected: Price list.xlsx: ANYONE_WITH_LINK EDIT; Lakeside brief: editors not visible.
- Step 3 — Assess and report: Write outsidePeople() and assessSharing(), and write Sharing Audit highest risk first. Click Check Step. Expected: 2 High, 2 Medium, 2 Low, 3 OK.
- Step 4 — People outside: Collect outside people in a Map and write People Outside. Click Check Step. Expected: buyer@northwind.com (2 files) and studio@freelance.dev (Edit).

### Code explanation — Code tab, about 4 min

- Card 1 Settings with a real domain (Code.gs lines 66–77): Every outside-person finding depends on the domain; a wrong domain would flag everyone.
- Card 2 Respect what you are allowed to see (Code.gs lines 119–131): An empty list can mean "nobody" or "you are not allowed to know"; the report must not confuse them.
- Card 3 Risk rules in one place (Code.gs lines 86–99): People act faster on "Anyone with the link can edit" than on a score.
- Card 4 Who is outside (Code.gs lines 103–106): Outside access is the most common reason to review a file.
- Card 5 Everyone outside, in one list (Code.gs lines 33–37): When a contract ends, the question is "what can this person still open?".

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the audit reads 9 files in Client Work. Price list.xlsx is High because anyone with the link can edit it, and Website copy is public on the web. Design mockups and the Northwind contract are Medium because people outside example.com can open them. Lakeside brief is owned by a partner and you can only view it, so Drive does not reveal its editors; the report says (not visible) instead of pretending it is private. People Outside lists buyer@northwind.com with access to two files.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The sharing audit is written — Risk, reasons, highest first.
- Outside people are listed once each — Grouped by person.
- The audit never changes Drive — Read-only.
- Hidden sharing details are reported, not guessed — Respects the executing user's permissions.

### Debugging — Debug tab, about 2 min

- Open The audit will not start. Scenario: A colleague typed the company name instead of its domain into Audit Settings.
- Click Run the Broken Application. Actual: Error: Audit Settings: Company Domain must look like example.com.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: setupAudit() fills in the domain from your own email.

### Independent extension — Overview tab, about 1 min

- A monthly sharing review email draft: Create a Gmail draft (not a sent email) for the folder owner listing High and Medium files once a month.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.
4. Run setupAudit.
5. Set AUDIT_FOLDER_ID to a test folder in Project Settings.
6. Run auditSharing and read the read-only authorization screen.
7. Show Sharing Audit and People Outside.
8. Open one High file's Share dialog in Drive.
9. Change its link sharing by hand.
10. Run auditSharing again and show the new risk.

## Publication resources

**Video title:** Google Apps Script Tutorial — Audit Google Drive Sharing and Permissions

**Alternative title:** Find Publicly Shared and Externally Shared Drive Files with Apps Script

**Thumbnail concept:** A folder with red, amber and green sharing badges, text "Who can open this?".

**YouTube description:**

```text
Find out who can open the files in a folder: link sharing, editors, viewers and people outside your company domain, with a risk level and plain reasons for each file and a list of every outside person. Read-only, and honest about what Drive does not show you.

In this lesson you will:
• Read link sharing, editors and viewers
• Respect what you may see
• Rate risk with reasons
• List everyone outside the company

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/29-shared-file-permission-audit/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-029-shared-file-permission-audit

Chapters (add timestamps after recording):
00:00 Who can open these files?
00:00 Settings and the domain
00:00 Link sharing
00:00 Editors and viewers
00:00 What Drive hides from viewers
00:00 Risk rules with reasons
00:00 People outside
00:00 Read-only scopes
00:00 Debug a hidden list
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Shared File and Permission Audit Reporter. Files get shared with a link "just for a minute", a freelancer keeps edit access after the project, a contract is visible to a customer's whole team. In about 8 minutes you will read link sharing, editors and viewers and list everyone outside the company. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/29-shared-file-permission-audit/ #GoogleAppsScript #Automation
```

