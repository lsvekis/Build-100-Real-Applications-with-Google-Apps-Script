# Project 74 — AI Email Writing Assistant

An email writing assistant that keeps a person in charge. Short requests in a sheet (who, why, key points, tone) become a subject and body written by Gemini, checked for placeholders, links and addresses the request did not contain. A person reads and edits each email and sets Status to Approved; only then does a second step create one Gmail draft per approved row. Nothing is ever sent, the recipient's address is never sent to the AI service, and a failed draft is never retried automatically.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/74-ai-email-writing-assistant/

## Application overview

**Problem.** Routine emails (thank-yous, reminders, confirmations) take time to write well, and an AI that sends email on its own could send the wrong thing to the wrong person, or send it twice.

**Who uses it.** Teams that send many short, similar emails and want help writing them without giving up control.

**Value.** Good first drafts in seconds, with checks that catch invented links and template leftovers, and a clear review and approval step before anything reaches Gmail.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 25 min complete

## Learning objectives

- Turn a short structured request into an email with a JSON schema for subject and body.
- Keep personal data out of prompts: send the name and the points, not the address.
- Check generated text for placeholders, links and addresses that the request did not contain.
- Separate writing, human approval and draft creation into different steps.
- Create each Gmail draft at most once with a Draft ID column and no automatic retry.
- Explain why an AI assistant should never send email on its own.

## Required services

- Gemini API
- GmailApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Requests, checks, approval and drafts
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests, no Gmail)
- `setup/Setup.gs` — Optional: creates the sheet with one practice request to you
- `solution/appsscript.json` — Manifest: scopes (including Gmail) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupEmailAssistant() for a practice request to your own address, or add your own rows: ID, To, Name, Purpose, Key points and Tone.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **writeDrafts, review the text, set Status to Approved, then createApprovedDrafts (or the AI Email menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Rows get a Subject, Body and Status; after approval one draft per row appears in Gmail Drafts; nothing is in Sent.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts and never sends or deletes.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Email Requests**

```csv
ID,To,Name,Purpose,Key points,Tone,Subject,Body,Status,Draft ID
E-101,maria.lopez@example.com,Maria Lopez,Thank her for speaking at the March workshop and ask for her slides,Workshop on 12 March with 40 attendees; feedback score 4.8 out of 5; slides wanted for the shared folder by 2026-03-20,Warm,,,,
E-102,tom.becker@example.com,Tom Becker,Remind him that invoice INV-2207 is overdue,"Invoice INV-2207 for 1,250.00 dollars was due on 2026-03-01; pay at https://pay.example.com/inv-2207; ignore this if already paid",Polite and firm,,,,
E-103,priya.nair@example.com,Priya Nair,Confirm the new date for the quarterly review,Moved from 18 March to 25 March at 10:00; same room; agenda unchanged,Friendly,,,,
E-104,sam at example dot com,Sam Lee,Invite him to the spring social,Friday 27 March at 17:00 in the lobby,Friendly,,,,
E-105,lee.wong@example.com,Lee Wong,Welcome her to the events team,Starts on 23 March; first task is the April newsletter,Warm,"Welcome to the events team, Lee","Hi Lee,

Welcome to the events team! We are glad you start on 23 March. Your first task will be the April newsletter, and we will walk you through it in your first week.

Warm regards,
Sam Rivera, Events team",Approved,
```

## Expected output

**Email Requests after writeDrafts** (`writeDrafts()` on the sample data)

```csv
ID,To,Name,Purpose,Key points,Tone,Subject,Body,Status,Draft ID
E-101,maria.lopez@example.com,Maria Lopez,Thank her for speaking at the March workshop and ask for her slides,Workshop on 12 March with 40 attendees; feedback score 4.8 out of 5; slides wanted for the shared folder by 2026-03-20,Warm,"Thank you for a great workshop, Maria","Hi Maria,

Thank you for speaking at our workshop on 12 March. The 40 attendees rated it 4.8 out of 5, and many asked for your slides.

Could you send them by 2026-03-20 so we can add them to the shared folder?

Warm regards,
Sam Rivera, Events team",Ready for review,
E-102,tom.becker@example.com,Tom Becker,Remind him that invoice INV-2207 is overdue,"Invoice INV-2207 for 1,250.00 dollars was due on 2026-03-01; pay at https://pay.example.com/inv-2207; ignore this if already paid",Polite and firm,Reminder: invoice INV-2207 is overdue,"Hi Tom,

This is a reminder that invoice INV-2207 for 1,250.00 dollars was due on 2026-03-01 and is now overdue. We would be grateful if you could arrange payment this week.

You can pay online at https://pay.example.com/inv-2207. If you have already paid, please ignore this message, and thank you.

If anything about the invoice is unclear, just reply to this email and we will help.

Best regards,
Sam Rivera, Events team",Ready for review,
E-103,priya.nair@example.com,Priya Nair,Confirm the new date for the quarterly review,Moved from 18 March to 25 March at 10:00; same room; agenda unchanged,Friendly,Quarterly review moved to 25 March,"Hi Priya,

A quick note to confirm that the quarterly review has moved from 18 March to 25 March at 10:00. It is in the same room and the agenda is unchanged. You can add it to your calendar here: https://calendar.example.com/review-25-march.

See you there,
[Your name]",Check: placeholder [Your name]; link not in the request: https://calendar.example.com/review-25-march,
E-104,sam at example dot com,Sam Lee,Invite him to the spring social,Friday 27 March at 17:00 in the lobby,Friendly,,,Failed: To is not an email address,
E-105,lee.wong@example.com,Lee Wong,Welcome her to the events team,Starts on 23 March; first task is the April newsletter,Warm,"Welcome to the events team, Lee","Hi Lee,

Welcome to the events team! We are glad you start on 23 March. Your first task will be the April newsletter, and we will walk you through it in your first week.

Warm regards,
Sam Rivera, Events team",Approved,
```

Execution log:

```
Wrote 3 email(s): 2 ready for review, 1 to check, 1 failed, 1 skipped (1008 tokens). Nothing was sent.
```

**Execution log of writeDrafts** (`writeDrafts()` on the sample data)

Execution log:

```
Wrote 3 email(s): 2 ready for review, 1 to check, 1 failed, 1 skipped (1008 tokens). Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is written and checked — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header; no address is sent — locally verified in the academy simulator
- One bad answer fails one row — locally verified in the academy simulator
- Larger: reviewed rows are kept — locally verified in the academy simulator
- Drafts are created once — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real drafts — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Write email text skips rows that already have text in review, approved or drafted, so a second run sends no requests. Create Gmail drafts skips rows with a Draft ID, so it never makes a second draft.
- **data is missing:** Rows without an ID are ignored; a To that is not an address or an empty Purpose fails the row before any request; a missing Tone becomes Friendly.
- **a service fails:** A failed request (after one retry for 429/5xx, which is safe because a request changes nothing) or an answer that breaks the schema marks that row Failed: and keeps the others going. A failed draft is never retried automatically.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts) and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Writes columns G–J of Email Requests and AI Exchange in paste mode. Creates Gmail drafts only for Approved rows. Sends names, purposes, key points and tones (never addresses) to the AI service you use.
- **recovery:** Fix the request and clear its Status (or set Rewrite) to write it again. After Draft not created, look in Gmail Drafts first; if there is no draft, set Approved again. Delete unwanted drafts in Gmail.

## Exercises

See `exercises/README.md`: Read one run; Shorter subjects; The review queue; Test the link check; A name is required.

## AI prompts

See `prompts/README.md`: Plan ai email writing assistant for your data; Explain the ai email writing assistant code; Grow the assistant; Debug the ai email writing assistant; Refactor the ai email writing assistant for production.

## Troubleshooting

- **Draft not created: …** — Look in Gmail Drafts first: a draft may exist. If there is none, fix the cause and set Status to Approved again.
- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear columns G–J of Email Requests, delete AI Exchange, delete practice drafts in Gmail and remove your key from Script Properties when done.

## Extension idea

**Approved by and Rejected.** Record who approved each email and when, and let reviewers reject an email so it is never rewritten or drafted.

- An Approved by column holds the reviewer's address, written by an onEdit trigger when Status becomes Approved.
- Rejected rows are skipped by both steps.
- Draft creation refuses rows without Approved by.

## Official documentation

- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [GmailDraft](https://developers.google.com/apps-script/reference/gmail/gmail-draft)
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
