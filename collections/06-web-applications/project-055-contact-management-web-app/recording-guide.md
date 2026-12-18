# Project 55 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll build a contact manager web app on a Google Sheet, with search, editing, validation and locking.

**Learning objectives**

- Load data with google.script.run
- Search every word
- Validate and normalize
- Lock writes

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 55
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Expected result verified: With the sample data the Contacts sheet has four contacts. The app shows Showing 4 of 4 contacts, sorted by name. Typing client shows Ana Silva and Keiko Tanaka. Saving Lee Chen with LEE@Example.com and tags "Client, client" adds C-5 with lee@example.com and the tag client. Editing Ben Okafor's phone updates row 3. Saving a new contact with Ana's email in capitals is refused: "ana.silva@example.com is already used by C-1 Ana Silva."

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Duplicates and messy contacts. Expected: The preview paragraph.
2. **The contacts** — Show: Data tab. Click: Data tab → Contacts. Explain: Four contacts. Expected: The sheet.
3. **Open the app** — Show: Run tab. Click: Run Application. Highlight: card 1. Explain: The page loads its own data. Expected: Showing 4 of 4 contacts.
4. **Loading data** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: google.script.run after the page opens. Expected: load() highlighted.
5. **Search** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Every word. Expected: matches highlighted.
6. **Validate** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Normalize first. Expected: validateContact highlighted.
7. **Lock** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: One save at a time. Expected: The lock highlighted.
8. **Add and edit** — Show: Run tab. Click: Add Lee Chen, edit Ben. Type: `LEE@Example.com`. Highlight: card 5. Explain: Private helpers write. Expected: Rows 6 and 3 change.
9. **Debug** — Show: Investigation 2. Click: Debugging → Ben's own email is already used. Highlight: card 3. Explain: The missing id. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the contact manager. Explain: Tags and history. Expected: The prompt with your code.

**Closing takeaway.** We've built a contact manager. Next, we'll manage inventory with stock movements and low-stock alerts.

**Optional extension.** Show the larger dataset: a row without an ID and capitals in an email.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a contact manager web app on a Google Sheet, with search, editing, validation and locking.
- Problem: A shared contact sheet collects duplicates, emails in capitals, phone numbers with letters and rows edited halfway. People with view access to the sheet also see columns they should not change.
- Who uses it: Small teams that keep clients, suppliers, volunteers or members in a sheet and want a simple, safe way to search and edit them.

### Architecture — Learn tab, about 3 min

- Click the Serve the page stage: The page loads its data afterwards.
- Click the Search on the server stage: Every word must match.
- Click the Validate and tidy stage: Lower-case emails, unique tags.
- Click the Lock and check duplicates stage: One save at a time.
- Click the Add or update stage: Private helpers.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Contacts sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupContacts() once: it creates a Contacts sheet with three practice contacts at example addresses.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the contacts: Open the Data tab and the Contacts sheet. Open App.html and AppJs.html in the Code tab. Expected: Which contacts are clients?
- Step 2 — Search and list: Write listContacts(). Click Check Step: it lists everyone, then searches for client. Expected: 4 contacts by name; 2 clients.
- Step 3 — Validate and add: Write validateContact(). Click Check Step: it adds Lee Chen and tries Ana's email again. Expected: C-5 with a lower-case email; the duplicate is refused.
- Step 4 — Edit a contact: Write updateContact_(). Click Check Step, then Run Application and edit Ben Okafor in the simulated web app. Expected: Row 3 gets the new phone; no new row.

### Code explanation — Code tab, about 6 min

- Card 1 A page that loads its own data (AppJs.html lines 13–17): The page opens quickly and updates parts of itself without reloading.
- Card 2 Search every word (Code.gs lines 90–93): People type a few words they remember, in any order.
- Card 3 Validate and normalize (Code.gs lines 63–80): Normalized data makes duplicates detectable and the sheet consistent.
- Card 4 Lock, then check for duplicates (Code.gs lines 49–58): Without a lock two people adding at the same second could both get C-5.
- Card 5 Private helpers write the row (Code.gs lines 124–128): The browser gets two doors (list and save), not five.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Contacts sheet has four contacts. The app shows Showing 4 of 4 contacts, sorted by name. Typing client shows Ana Silva and Keiko Tanaka. Saving Lee Chen with LEE@Example.com and tags "Client, client" adds C-5 with lee@example.com and the tag client. Editing Ben Okafor's phone updates row 3. Saving a new contact with Ana's email in capitals is refused: "ana.silva@example.com is already used by C-1 Ana Silva."
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 11 local tests should pass.
- The app opens — doGet and the template.
- The page receives every contact, sorted — Plain items.
- Search needs every word — Across columns.
- A new contact is tidied and gets the next ID — Normalized.

### Debugging — Debug tab, about 3 min

- Open Two Ana Silvas. Scenario: After a change to validateContact(), someone saved Ana.Silva@example.com and the sheet now has two contacts for Ana.
- Click Run the Broken Application. Actual: The contact is saved as C-5 with Ana.Silva@example.com.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the test that expects lee@example.com from LEE@Example.com.

### Independent extension — Overview tab, about 1 min

- Archive instead of delete: Add an Archive button: archiveContact(id) sets a Status column to Archived, and listContacts() hides archived contacts unless ?archived=1 is used.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs; add App, AppJs and AppCss as HTML files.
4. Run setupContacts.
5. Deploy → Test deployments → open /dev.
6. Search, add and edit.
7. Try a used email in capitals.
8. Deploy for Only myself.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Contact Manager Web App on Google Sheets

**Alternative title:** Search, Add and Edit Sheet Records Safely with Apps Script

**Thumbnail concept:** A two-column web app with a contact list and an edit form, text "Search · Edit · Lock".

**YouTube description:**

```text
A contact manager web app on top of a Contacts sheet. The page searches as you type, lists the matching contacts and has one form for adding and editing. The server tidies every field, refuses invalid emails and phones, refuses an email that another contact already uses, and writes under a script lock so two people saving at once cannot take the same ID. Private helpers end in an underscore so the browser cannot call them.

In this lesson you will:
• Load data with google.script.run
• Search every word
• Validate and normalize
• Lock writes

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/55-contact-management-web-app/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/06-web-applications/project-055-contact-management-web-app

Chapters (add timestamps after recording):
00:00 Messy shared contacts
00:00 A page that loads its data
00:00 Searching every word
00:00 One form for add and edit
00:00 Validation and normalization
00:00 Unique emails
00:00 LockService
00:00 Private helpers
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Spreadsheet-Powered Contact Management Application. A shared contact sheet collects duplicates, emails in capitals, phone numbers with letters and rows edited halfway. In about 12 minutes you will load data with google.script.run and lock writes. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/55-contact-management-web-app/ #GoogleAppsScript #Automation
```

