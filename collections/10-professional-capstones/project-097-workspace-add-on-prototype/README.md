# Project 97 — Professional Google Workspace Add-on Prototype

A Google Workspace add-on prototype for Gmail, built with Card Service and documented end to end. Request Tracker shows open requests on its homepage card. When an email is open, it offers to add the email to a tracker spreadsheet with a summary and priority, or shows its status with a Mark done button if it is already tracked. Actions read the open message again with the event's access token, check inputs on the server, run under a lock and record each email once. ADDON.md explains the architecture, testing with a test deployment, every scope, and what publication would need.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/97-workspace-add-on-prototype/

## Application overview

**Problem.** Requests arrive by email and get lost: nobody knows which emails are being handled, and copying them into a spreadsheet by hand is slow. An add-on can do it from inside Gmail, but add-ons have their own triggers, cards, authorization and publishing rules that are easy to get wrong.

**Who uses it.** IT, facilities and operations teams who track requests that arrive by email, and developers preparing their first Workspace add-on.

**Value.** One click to track an email, a clear status for every request, and a documented add-on that asks for the narrowest Gmail access.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Describe a Workspace add-on's parts: manifest, triggers, cards and actions.
- Build homepage and contextual cards with Card Service.
- Read the open email with the event's temporary access token and the narrowest scope.
- Handle card actions: read form inputs, check them on the server and return an ActionResponse.
- Record each email once under a lock, even from a stale card.
- Explain how to test, authorize and publish an add-on without claiming it is published.

## Required services

- CardService
- GmailApp
- SpreadsheetApp
- PropertiesService
- LockService

## Files

- `solution/Code.gs` — Triggers, cards, actions and the tracker
- `solution/Tests.gs` — Unit tests (no Gmail, no cards)
- `setup/Setup.gs` — Optional: creates the Requests sheet in the tracker
- `solution/appsscript.json` — Manifest: add-on triggers and scopes
- `solution/ADDON.md` — Architecture, testing, authorization and publication
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Standalone Apps Script project (script.google.com → New project) deployed as a Google Workspace add-on for Gmail. It is not bound to the tracker spreadsheet.

1. Create the project: Standalone Apps Script project (script.google.com → New project) deployed as a Google Workspace add-on for Gmail. It is not bound to the tracker spreadsheet.
2. Prepare the data: Create a Google Sheet for the tracker, copy its ID from the URL, add it as TRACKER_SHEET_ID in Project Settings → Script Properties, and run setupTracker().
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json", then replace it with the project's manifest), ADDON.md (keep it beside the code as documentation). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: TRACKER_SHEET_ID in Script Properties.
5. Script Properties: TRACKER_SHEET_ID: the tracker spreadsheet's ID.
6. Advanced services: None.
7. Choose **Deploy → Test deployments → Install (Application: Gmail). Open Gmail, open Request Tracker from the side panel, and authorize.** in the function menu and click **Run**.
8. Authorization: Gmail shows an Authorize Access button the first time the add-on is opened. Review the scopes, continue with your own account, and allow. A test deployment is only for you; publishing to others needs the steps in ADDON.md.
9. Verify: The homepage lists open requests; an untracked email shows the form; Add to tracker adds one row; opening that email again shows Already tracked; Mark done changes the status once.

Permissions requested:

- Run as a Gmail add-on (gmail.addons.execute).
- View the open email's metadata, such as subject and sender, while the add-on is in use (gmail.addons.current.message.metadata).
- See, edit, create and delete your spreadsheets (spreadsheets), to open the tracker by ID.
- See your email address (userinfo.email) for the Added by column.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
ID,Message ID,From,Subject,Summary,Priority,Status,Added by,Added
R-1,msg-1001,Omar Haddad <omar.haddad@riverside.example>,Wi-Fi drops in meeting room A,Wi-Fi drops in room A,Normal,Done,desk@riverside.example,2026-03-09 10:00:00
R-2,msg-1002,Keiko Sato <keiko.sato@riverside.example>,Laptop will not charge,Keiko's laptop will not charge,High,Open,desk@riverside.example,2026-03-11 11:00:00
R-3,msg-1003,Ben Okafor <ben.okafor@riverside.example>,Access to the finance folder,Finance folder access for Ben,Normal,Open,desk@riverside.example,2026-03-12 12:00:00
R-4,msg-1004,Maya Chen <maya.chen@riverside.example>,New monitor cable,HDMI cable for Maya,Low,Open,desk@riverside.example,2026-03-13 09:00:00
R-5,msg-1005,Luis Ortega <luis.ortega@riverside.example>,Printer jam on floor 2,"Printer jam, floor 2",Normal,Done,desk@riverside.example,2026-03-13 13:00:00
```

**Fictional mailbox (4 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread thr-2001 · labels: INBOX
From: Ana Silva <ana.silva@riverside.example>
To: desk@riverside.example
Date: 2026-03-16 12:10 UTC
Subject: Projector in room B is broken

Hi, the projector in room B shows no picture since this morning. Can someone look? Ana

=== Thread thr-2002 · labels: INBOX
From: Dev Patel <dev.patel@riverside.example>
To: desk@riverside.example
Date: 2026-03-16 12:30 UTC
Subject: Hi

Quick one: can I get a second keyboard? Dev

=== Thread thr-1002 · labels: INBOX
From: Keiko Sato <keiko.sato@riverside.example>
To: desk@riverside.example
Date: 2026-03-11 14:55 UTC
Subject: Laptop will not charge

My laptop stopped charging yesterday.

=== Thread thr-1001 · labels: INBOX
From: Omar Haddad <omar.haddad@riverside.example>
To: desk@riverside.example
Date: 2026-03-09 13:50 UTC
Subject: Wi-Fi drops in meeting room A

The Wi-Fi keeps dropping in room A.
```

## Expected output

**The homepage card (simulated card, shown as data)** (`onHomepage()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The homepage card — locally verified in the academy simulator
- An untracked email gets the form — locally verified in the academy simulator
- Adding an email — locally verified in the academy simulator
- A tracked email shows its status — locally verified in the academy simulator
- Mark done once — locally verified in the academy simulator
- Bad inputs are refused — locally verified in the academy simulator
- A stale card does not duplicate — locally verified in the academy simulator
- Missing configuration is explained — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the Requests sheet — locally verified in the academy simulator
- The real add-on — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Opening an email twice builds the same card. Adding the same email twice, from one card or two, keeps one row (checked under the lock). Marking a request done twice changes it once.
- **data is missing:** Missing TRACKER_SHEET_ID or a missing Requests sheet stops with a message that says what to add. A summary outside 3 to 120 characters or an unknown priority is refused with a notification. An action without an open email asks the person to open one.
- **a service fails:** If the lock is not granted within 10 seconds the person is asked to try again; nothing is half-written. Gmail access uses the event's short-lived token.
- **permissions:** gmail.addons.execute, gmail.addons.current.message.metadata (open email's metadata only), spreadsheets (the tracker), userinfo.email (Added by). See ADDON.md.
- **resources created or modified:** Writes rows to the tracker spreadsheet. Reads the open email's subject and sender. Never sends, labels, moves or deletes email, and never shares the tracker.
- **recovery:** Edit or delete rows in the tracker directly. Uninstall the test deployment from Deploy → Test deployments.

## Exercises

See `exercises/README.md`: Read the add-on; Rename the button; Count the open requests; Test the shortest summary; A notes field.

## AI prompts

See `prompts/README.md`: Plan gmail add-on for your data; Explain the gmail add-on code; Grow the add-on; Debug the gmail add-on; Refactor the gmail add-on for production.

## Troubleshooting

- **Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.** — Copy the ID from the tracker's URL (between /d/ and /edit) into Script Properties.
- **The add-on does not appear in Gmail** — Check Deploy → Test deployments shows it installed for Gmail, then refresh Gmail and look under the side panel's add-ons.
- **The tracker spreadsheet has no Requests sheet. Run setupTracker().** — Run setupTracker() once from the editor.

## Reset

Uninstall the test deployment, delete the tracker spreadsheet if you made it only for this, and remove TRACKER_SHEET_ID.

## Extension idea

**Assign to a teammate.** Add an Assigned to column and a dropdown of teammates (from a Team sheet) on the tracked-email card, with an Assign button that records the choice and the time.

- Only names from the Team sheet are accepted on the server.
- Assigning twice to the same person changes nothing.
- Existing tests pass.

## Official documentation

- [Card Service reference](https://developers.google.com/apps-script/reference/card-service/card-service)
- [Google Workspace add-on scopes](https://developers.google.com/workspace/add-ons/concepts/workspace-scopes)
- [Gmail manifest resource](https://developers.google.com/apps-script/manifest/gmail-addons)
- [Extend the Gmail message UI](https://developers.google.com/workspace/add-ons/gmail/extending-message-ui)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
