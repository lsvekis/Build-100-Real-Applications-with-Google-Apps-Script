# Project 42 — Form Response Processing Application

A request desk behind a Google Form: every answer in the linked responses sheet is checked against rules you keep in a sheet (allowed request types, a quantity limit, an email domain and a minimum lead time), and each response gets exactly one result row with a reference number, Accepted or Needs review, and the reasons. A form-submit handler does the same for each new response as it arrives.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/42-form-response-processing/

## Application overview

**Problem.** Form responses pile up in a sheet and someone reads each one, guessing whether it is complete and allowed. Requests with impossible dates or unknown items slip through, and nobody can say which responses were already handled.

**Who uses it.** IT, facilities and operations teams, office managers, anyone who collects requests with Google Forms.

**Value.** Every response is checked the same way within seconds, gets a reference people can quote, and is processed once, whether the script runs on a menu click or on every submission.

Difficulty: Intermediate · Learning time: 55 min · Video: 9 min quick / 21 min complete

## Learning objectives

- Read form responses from the linked sheet by column name, not position.
- Check each response against rules kept in a sheet and list every problem.
- Give each response a stable key from its timestamp and email, so it is processed once.
- Number results with references that continue from the highest existing one.
- Process one submission from the form-submit event object e.namedValues.
- Count calendar days in the script's time zone for lead-time rules.

## Required services

- SpreadsheetApp
- Utilities
- Session
- ScriptApp (optional trigger)

## Files

- `solution/Code.gs` — Rules, checks, keys and results
- `solution/Tests.gs` — Unit tests for checks, types, references and dates
- `solution/Triggers.gs` — Optional: installs the form-submit trigger (real Apps Script only)
- `setup/Setup.gs` — Optional: creates practice rules and two responses
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with .

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with .
2. Prepare the data: Link your form to this spreadsheet (in the form: Responses → Link to Sheets) so that Form Responses 1 exists, then run setupRequests() for the rules. Without a form, setupRequests() also creates two practice responses.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), Triggers.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **processNewResponses (or Requests → Process new responses after reloading). For live processing, run installSubmitTrigger once.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Processing Results has one row per response, with Accepted or Needs review and a reference.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Form Responses 1**

```csv
Timestamp,Email Address,Full Name,Team,Request Type,Quantity,Needed By
2026-03-12 10:15:00,ana.silva@example.com,Ana Silva,Sales,Laptop,1,2026-03-20
2026-03-12 16:40:00,ben.okafor@example.com,Ben Okafor,Support,Headset,4,2026-03-14
2026-03-13 09:05:00,farah@cedar.example,Farah Haddad,Finance,Monitor,2,2026-03-27
2026-03-13 11:30:00,george.li@example.com,George Li,Operations,Tablet,1,2026-03-30
2026-03-14 08:20:00,keiko.sato@example.com,Keiko Sato,Marketing,Software licence,12,2026-03-31
2026-03-15 19:45:00,luis.ortega@example.com,Luis Ortega,Sales,Monitor,2,2026-03-24
2026-03-16 08:10:00,maya.chen@example.com,Maya Chen,Support,Headset,3,2026-03-19
```

**Processing Rules**

```csv
Setting,Value
Request Types,Laptop; Monitor; Headset; Software licence
Max Quantity,10
Lead Days,3
Email Domain,example.com
```

**Processing Results**

```csv
Response Key,Received,Name,Email,Team,Request,Quantity,Needed By,Result,Problems,Reference
2026-03-12T10:15:00|ana.silva@example.com,2026-03-12 10:15:00,Ana Silva,ana.silva@example.com,Sales,Laptop,1,2026-03-20,Accepted,,REQ-0001
```

## Expected output

**Processing Results after processNewResponses (Result, Problems, Reference)** (`processNewResponses()` on the sample data)

```csv
Response Key,Received,Name,Email,Team,Request,Quantity,Needed By,Result,Problems,Reference
2026-03-12T10:15:00|ana.silva@example.com,2026-03-12 10:15:00,Ana Silva,ana.silva@example.com,Sales,Laptop,1,2026-03-20,Accepted,,REQ-0001
2026-03-12T16:40:00|ben.okafor@example.com,2026-03-12 16:40:00,Ben Okafor,ben.okafor@example.com,Support,Headset,4,2026-03-14,Needs review,Needed By is less than 3 days after the request,REQ-0002
2026-03-13T09:05:00|farah@cedar.example,2026-03-13 09:05:00,Farah Haddad,farah@cedar.example,Finance,Monitor,2,2026-03-27,Needs review,Email must end with @example.com,REQ-0003
2026-03-13T11:30:00|george.li@example.com,2026-03-13 11:30:00,George Li,george.li@example.com,Operations,Tablet,1,2026-03-30,Needs review,"Unknown request type ""Tablet""",REQ-0004
2026-03-14T08:20:00|keiko.sato@example.com,2026-03-14 08:20:00,Keiko Sato,keiko.sato@example.com,Marketing,Software licence,12,2026-03-31,Needs review,Quantity must be a whole number from 1 to 10,REQ-0005
2026-03-15T19:45:00|luis.ortega@example.com,2026-03-15 19:45:00,Luis Ortega,luis.ortega@example.com,Sales,Monitor,2,2026-03-24,Accepted,,REQ-0006
2026-03-16T08:10:00|maya.chen@example.com,2026-03-16 08:10:00,Maya Chen,maya.chen@example.com,Support,Headset,3,2026-03-19,Accepted,,REQ-0007
```

Execution log:

```
Processed 6 new response(s): 2 accepted, 4 need review. 1 already processed.
```

**Execution log of processNewResponses** (`processNewResponses()` on the sample data)

Execution log:

```
Processed 6 new response(s): 2 accepted, 4 need review. 1 already processed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- New responses get results and references — locally verified in the academy simulator
- Processing twice adds nothing — locally verified in the academy simulator
- The responses sheet is never changed — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- A submission event is processed once — locally verified in the academy simulator
- Larger data: spaces, capitals, blank rows — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Forms: submit and process — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Response keys in Processing Results mean a second run, or a trigger after a manual run, adds nothing.
- **data is missing:** Missing sheets, renamed columns, empty or invalid rules stop the run with a message; rows without a timestamp are skipped; bad answers become Needs review with reasons.
- **a service fails:** All new rows are written at once at the end of processNewResponses; if it fails part-way nothing is written and the next run starts again.
- **permissions:** The current spreadsheet; https://www.googleapis.com/auth/script.scriptapp only if you install the trigger.
- **resources created or modified:** Writes Processing Results only. Never changes Form Responses 1 or the form.
- **recovery:** Delete a wrong result row and run again: the response is processed again with the next reference number.

## Exercises

See `exercises/README.md`: Read the results; IT references; Review list; Test US-style dates; Urgent requests.

## AI prompts

See `prompts/README.md`: Plan form response processor for your data; Explain the form response processor code; Grow the request desk; Debug the form response processor; Refactor the form response processor for production.

## Troubleshooting

- **Form Responses 1: missing column …** — A question was renamed or the form has different titles. Match RESP_CONFIG.columns to your question titles.
- **Nothing happens after a submission** — Check that installSubmitTrigger ran and that Triggers in the editor lists handleFormSubmit with the event On form submit.
- **Script function not found: processNewResponses** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Processing Results sheet; the next run processes every response again from REQ-0001.

## Extension idea

**Tell the requester.** After processing, prepare a Gmail draft to each requester with their reference and result; accepted requests get a confirmation, flagged ones the list of problems. Never send.

- A Draft column in Processing Results.
- One draft per result, recorded so it is not repeated.
- Wording from a template sheet.
- No draft for invalid emails.

## Official documentation

- [Event objects: form submit (Sheets)](https://developers.google.com/apps-script/guides/triggers/events#form-submit)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
