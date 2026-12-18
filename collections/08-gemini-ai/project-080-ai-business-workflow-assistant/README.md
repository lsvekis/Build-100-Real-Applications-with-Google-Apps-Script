# Project 80 — Complete AI Business Workflow Assistant

The capstone of Collection 8: a complete human-in-the-loop workflow for incoming customer requests. Gemini triages each new request (category, priority, summary, whether a person must decide) and suggests a reply; code rules have the last word on urgency and on refunds, cancellations and legal matters. Replies wait in a Review sheet until a person approves or rejects them. Approved replies become Gmail drafts exactly once, never sent and never retried automatically, and every step is recorded in an Audit Log.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/80-ai-business-workflow-assistant/

## Application overview

**Problem.** Support inboxes mix urgent outages, refund requests and thank-you notes. Sorting them and writing first replies takes hours, and automating it carelessly risks wrong promises, duplicate emails or a refund nobody approved.

**Who uses it.** Small businesses and teams that answer customer requests from a shared inbox or form.

**Value.** Requests sorted in seconds, replies drafted for review, rules the business controls, and a log of who decided what.

Difficulty: Advanced · Learning time: 90 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Design an AI workflow with separate triage, human review and action steps.
- Let code rules override model decisions for business-critical cases.
- Keep personal data and approval fields out of the model's reach.
- Make side effects idempotent with action IDs and draft IDs.
- Record every step in an audit log.
- Explain how the workflow behaves when it runs twice, when data is missing and when a service fails.

## Required services

- Gemini API
- GmailApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Triage, rules, review queue, drafts and audit
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests, no Gmail)
- `setup/Setup.gs` — Optional: creates Requests, Review and Audit Log
- `solution/appsscript.json` — Manifest: scopes (including Gmail) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupWorkflow() for the three sheets and a practice request from your own address, or connect your contact form's sheet with the same Requests columns.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **triageRequests, review each row in Review (edit, then Approved or Rejected), then processDecisions (or the AI Workflow menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Requests are triaged; Review has one Pending row each; after approval one draft per row appears in Gmail Drafts; the Audit Log lists every step; nothing is in Sent.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts and never sends or deletes.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
ID,Received,From,Subject,Message,Category,Priority,Summary,Needs human,Status
REQ-0,2026-03-13 11:00:00,chris.wu@example.com,Opening hours,Are you open on Easter Monday?,Other,Low,Asks whether we are open on Easter Monday.,false,Triaged
REQ-1,2026-03-16 07:05:00,alex.martin@example.com,Order 4821 not delivered,"Hi, my order 4821 was due last Friday and has not arrived. Can you check where it is?",,,,,
REQ-2,2026-03-16 08:10:00,jamie.lee@example.com,Site down,Your booking site is down since 8am and our customers cannot book. This is urgent!,,,,,
REQ-3,2026-03-16 08:20:00,sam.ortiz@example.com,Invoice question,I was charged twice for March. Please refund the second payment.,,,,,
REQ-4,2026-03-16 08:40:00,pat.kim@example.com,Thanks!,Just wanted to say the new dashboard is great.,,,,,
REQ-5,2026-03-16 08:45:00,lou.bates@example.com,(no subject),,,,,,
```

**Review**

```csv
Action ID,Request ID,To,Reply subject,Reply body,Decision,Draft ID,Notes
A-REQ-0,REQ-0,chris.wu@example.com,Re: Opening hours,"Hi,

Thank you for asking. Yes, we are open on Easter Monday.

The Support Team",Approved,,
```

**Audit Log**

```csv
Time,Action ID,Event,Detail
```

## Expected output

**Review after triageRequests** (`triageRequests()` on the sample data)

```csv
Action ID,Request ID,To,Reply subject,Reply body,Decision,Draft ID,Notes
A-REQ-0,REQ-0,chris.wu@example.com,Re: Opening hours,"Hi,

Thank you for asking. Yes, we are open on Easter Monday.

The Support Team",Approved,,
A-REQ-1,REQ-1,alex.martin@example.com,Re: Order 4821 not delivered,"Hi,

Thank you for letting us know. We are checking where order 4821 is and will update you as soon as we hear from the carrier.

The Support Team",Pending,,
A-REQ-2,REQ-2,jamie.lee@example.com,Re: Site down,"Hi,

Thank you for telling us. Our team is looking into the booking site now and we will update you as soon as it is working again.

The Support Team",Pending,,Needs a person: Outage affects customers
A-REQ-3,REQ-3,sam.ortiz@example.com,Re: Invoice question,"Hi,

Thank you for your message. We are checking your March payments and will get back to you shortly.

The Support Team",Pending,,Needs a person: rule: mentions refund
A-REQ-4,REQ-4,pat.kim@example.com,Re: Thanks!,"Hi,

Thank you for the kind words about the new dashboard!

[Your name]",Pending,,Check: placeholder [Your name]
```

Execution log:

```
Triaged 4 request(s): 2 need a person, 1 high priority, 1 skipped (1410 tokens). Replies wait in Review; nothing was sent.
```

**Requests after triageRequests** (`triageRequests()` on the sample data)

```csv
ID,Received,From,Subject,Message,Category,Priority,Summary,Needs human,Status
REQ-0,2026-03-13 11:00:00,chris.wu@example.com,Opening hours,Are you open on Easter Monday?,Other,Low,Asks whether we are open on Easter Monday.,false,Triaged
REQ-1,2026-03-16 07:05:00,alex.martin@example.com,Order 4821 not delivered,"Hi, my order 4821 was due last Friday and has not arrived. Can you check where it is?",Order,Normal,Order 4821 was due last Friday and has not arrived.,false,Triaged
REQ-2,2026-03-16 08:10:00,jamie.lee@example.com,Site down,Your booking site is down since 8am and our customers cannot book. This is urgent!,Technical,High,The booking site has been down since 8am; customers cannot book.,true,Triaged
REQ-3,2026-03-16 08:20:00,sam.ortiz@example.com,Invoice question,I was charged twice for March. Please refund the second payment.,Billing,Normal,Charged twice for March; asks for a refund of the second payment.,true,Triaged
REQ-4,2026-03-16 08:40:00,pat.kim@example.com,Thanks!,Just wanted to say the new dashboard is great.,Feedback,Low,Praises the new dashboard.,false,Triaged
REQ-5,2026-03-16 08:45:00,lou.bates@example.com,(no subject),,,,,,Skipped: empty message
```

Execution log:

```
Triaged 4 request(s): 2 need a person, 1 high priority, 1 skipped (1410 tokens). Replies wait in Review; nothing was sent.
```

**Execution log of triageRequests** (`triageRequests()` on the sample data)

Execution log:

```
Triaged 4 request(s): 2 need a person, 1 high priority, 1 skipped (1410 tokens). Replies wait in Review; nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is triaged and queued — locally verified in the academy simulator
- A second triage sends and queues nothing — locally verified in the academy simulator
- The key is a header; no address is sent — locally verified in the academy simulator
- One bad answer fails one request — locally verified in the academy simulator
- Larger: an injection and an asap request — locally verified in the academy simulator
- Decisions: one draft, one rejection, once — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real workflow — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Triage skips triaged rows and never queues an Action ID twice; processDecisions turns Approved into Drafted with a Draft ID and Rejected into Closed, so a second run does nothing.
- **data is missing:** Rows without an ID are ignored; empty messages are Skipped; a Review row whose request is missing still gets its draft and audit line, without a Status update.
- **a service fails:** A failed triage (after one retry for 429/5xx, safe because a request changes nothing) or an answer that breaks the schema marks that request Failed: with no review row; the next run tries again. A failed draft is logged and never retried automatically.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Writes Requests F–J, appends to Review and Audit Log, writes AI Exchange in paste mode and creates Gmail drafts only for Approved rows. Sends subjects and messages (never addresses) to the AI service you use.
- **recovery:** Fix the key, model or lists and run triage again. After Draft failed, check Gmail Drafts, then set Approved again. Delete unwanted drafts in Gmail. The Audit Log shows what happened when.

## Exercises

See `exercises/README.md`: Read one run; An Account category; The review queue; Test the legal rule; No placeholders in drafts.

## AI prompts

See `prompts/README.md`: Plan ai business workflow assistant for your data; Explain the ai business workflow assistant code; Grow the workflow; Debug the ai business workflow assistant; Refactor the ai business workflow assistant for production.

## Troubleshooting

- **Draft failed: …** — Look in Gmail Drafts first: a draft may exist. If there is none, fix the cause and set Decision to Approved again.
- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear Requests F–J, Review rows and Audit Log rows, delete AI Exchange, delete practice drafts in Gmail and remove your key from Script Properties when done.

## Extension idea

**A daily summary for the team lead.** Each morning, create one Gmail draft to the team lead listing yesterday's requests by category and priority, the pending reviews and any failures from the Audit Log.

- One draft per day, never sent; running twice the same day creates nothing new.
- Counts come from the sheets, not from the model.
- Failures and items needing a person are listed first.

## Official documentation

- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [Sheet.appendRow](https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object))
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
