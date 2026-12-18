# Project 58 — Recording guide

## Quick demonstration (11 minutes)

**Opening hook.** In this lesson we'll build a document portal where the server decides who sees which approved documents.

**Learning objectives**

- Decide roles on the server
- Filter before sending
- Rank search results
- Allow only safe links

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 58
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().
- Expected result verified: With the sample data the Resources sheet lists eight documents. A staff member sees four: Expense policy, Laptop request form, Onboarding guide and Travel request form. The Laptop form's link is withheld ("Link pending review") because it is not a Google Docs or Drive address. Searching travel ranks Travel request form first. ana@example.com, listed in Managers, also sees the Budget template and the Performance review guide.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Old copies and drafts everywhere. Expected: The preview paragraph.
2. **The index** — Show: Data tab. Click: Data tab → Resources. Explain: Statuses and audiences. Expected: The sheet.
3. **Open the portal** — Show: Run tab. Click: Run Application. Highlight: card 5. Explain: Four resources for staff. Expected: 4 of 4 resources.
4. **Roles** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Session on the server. Expected: roleFor highlighted.
5. **Visibility** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Filter before sending. Expected: isVisible highlighted.
6. **Ranking** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Weighted words. Expected: scoreResource highlighted.
7. **Safe links** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: An allow list. Expected: safeUrl highlighted.
8. **Search live** — Show: Run tab. Click: Type travel. Type: `travel`. Highlight: card 3. Explain: Best match first. Expected: Travel request form first.
9. **Debug** — Show: Investigation 3. Click: Debugging → A suspicious link. Highlight: card 4. Explain: Prefix at the start. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the portal. Explain: Recently updated. Expected: The prompt with your code.

**Closing takeaway.** We've built a role-aware portal. Next, we'll build a request portal where people see only their own requests.

**Optional extension.** Show the test with ana@example.com: six resources and the Manager badge.

## Complete project lesson (26 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a document portal where the server decides who sees which approved documents.
- Problem: Staff search shared drives and old emails for the right policy or form, find outdated copies and drafts, and managers' documents sit in the same folder as everyone else's.
- Who uses it: Teams, schools and organizations that keep an index of official documents in a sheet.

### Architecture — Learn tab, about 3 min

- Click the Who is asking? stage: Decided on the server.
- Click the What may they see? stage: Drafts never leave the server.
- Click the Rank the matches stage: Title matches first.
- Click the Safe links stage: Prefix check.
- Click the Show results stage: textContent and noopener.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Resources sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupResources() once: it creates practice Resources (with placeholder links to replace) and a Managers sheet with your email.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the index: Open the Data tab: Resources and Managers. Open Portal.html in the Code tab. Expected: Which resources should staff see?
- Step 2 — Who sees what: Write isVisible(). Click Check Step: it searches as staff and as ana@example.com. Expected: 4 for staff, 6 for a manager, never a draft.
- Step 3 — Rank the results: Write scoreResource(). Click Check Step: it searches for travel. Expected: Travel request form first, then Expense policy.
- Step 4 — Safe links: Write safeUrl(). Click Check Step, then Run Application and search the simulated portal. Expected: R-08's link is withheld.

### Code explanation — Code tab, about 5 min

- Card 1 The role comes from the server (Code.gs lines 56–58): Access decisions must use information the visitor cannot change.
- Card 2 Filter before sending (Code.gs lines 62–65): Anything sent to the browser can be read with the developer tools, hidden or not.
- Card 3 Weighted ranking (Code.gs lines 69–82): People expect the document named after their search to be at the top.
- Card 4 Only safe links (Code.gs lines 86–88): A sheet edited by many people could otherwise send visitors anywhere.
- Card 5 Draw results safely (PortalJs.html lines 27–37): The page shows exactly what the server sent, nothing more.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Resources sheet lists eight documents. A staff member sees four: Expense policy, Laptop request form, Onboarding guide and Travel request form. The Laptop form's link is withheld ("Link pending review") because it is not a Google Docs or Drive address. Searching travel ranks Travel request form first. ana@example.com, listed in Managers, also sees the Budget template and the Performance review guide.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 11 local tests should pass.
- The portal opens — doGet and the template.
- Staff receive exactly the approved staff resources — Visibility on the server.
- A manager receives manager resources too — Role from Session.
- A Managers entry in capitals still counts — Normalized.

### Debugging — Debug tab, about 3 min

- Open Drafts in the portal. Scenario: After a refactor of isVisible(), staff can see "Remote work policy draft" and the old expense policy.
- Click Run the Broken Application. Actual: 6 resources, including a Draft and a Retired one.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test "only approved resources are visible".

### Independent extension — Overview tab, about 1 min

- Report a broken link: Add a Report button to each result: reportLink(id, note) appends a row to a Reports sheet with the resource, the note, the reporter's email and the time, and refuses resources the person cannot see.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add Portal, PortalJs and PortalCss as HTML files.
4. Run setupResources and replace the placeholder links.
5. Deploy for Anyone within your organization.
6. Open it yourself and with a colleague.
7. Compare what each of you sees.
8. Check the network panel for drafts.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Role-Aware Document Portal Web App

**Alternative title:** Server-Side Access Control and Search in Apps Script

**Thumbnail concept:** A portal with search results and a Manager badge, text "Only what you may see".

**YouTube description:**

```text
A searchable portal for approved documents listed in a Resources sheet. The server decides what each person may see: only Approved resources, Managers resources only for people in the Managers sheet, and links only when they point to Google Docs or Drive. Results are ranked by where the search words appear (title, topic, summary). The browser never receives drafts, retired documents or resources for other audiences, so nothing can leak through the page.

In this lesson you will:
• Decide roles on the server
• Filter before sending
• Rank search results
• Allow only safe links

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/58-document-resource-portal/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-058-document-resource-portal

Chapters (add timestamps after recording):
00:00 Documents everywhere
00:00 The resource index
00:00 Who is asking?
00:00 Filter before sending
00:00 Weighted search
00:00 Safe links
00:00 Drawing results
00:00 Debug the suspicious link
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Searchable Document Resource Portal. Staff search shared drives and old emails for the right policy or form, find outdated copies and drafts, and managers' documents sit in the same folder as everyone else's.. In about 11 minutes you will decide roles on the server and allow only safe links. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/58-document-resource-portal/ #GoogleAppsScript #Automation
```

