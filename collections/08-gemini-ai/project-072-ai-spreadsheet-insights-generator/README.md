# Project 72 — AI Spreadsheet Insights Generator

An insights generator that writes short, checkable observations about a sales table. The script calculates the facts itself (totals, shares and changes) and lists them with IDs in a Facts sheet. Only those facts, never the raw rows, are sent to Gemini, which must cite the fact IDs behind every insight. Each insight is checked: unknown fact IDs are rejected and numbers that do not appear in the cited facts are flagged. When the data has not changed, no request is sent at all.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/72-ai-spreadsheet-insights-generator/

## Application overview

**Problem.** Every month someone writes a paragraph about the sales numbers for the team meeting. It takes an hour, and sometimes a number in the paragraph does not match the sheet.

**Who uses it.** Anyone who summarizes spreadsheet numbers for other people.

**Value.** A first draft of the commentary in seconds, with every claim traceable to a calculated fact, and numbers that do not match flagged before anyone reads them.

Difficulty: Intermediate · Learning time: 60 min · Video: 10 min quick / 25 min complete

## Learning objectives

- Let code calculate the numbers and let the AI only describe them.
- Send summarized facts instead of raw rows to protect data and reduce cost.
- Require evidence references in a schema and check them against the facts.
- Detect numbers in generated text that are not supported by the evidence.
- Skip the request when the inputs have not changed.
- Refuse to analyse data that is not clean.

## Required services

- Gemini API
- UrlFetchApp
- PropertiesService
- SpreadsheetApp

## Files

- `solution/Code.gs` — Facts, prompt, evidence checks and output
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates a practice Sales sheet
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupInsights() for a small practice sheet, or use your own Sales sheet with the same columns (Month as yyyy-MM text).
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **generateInsights (or AI Insights → Generate insights after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Facts lists the calculated facts; each insight cites fact IDs and has a status; a second run says Insights are up to date.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sales**

```csv
Month,Region,Product,Units,Revenue
'2026-01,East,Starter plan,40,2000
'2026-01,East,Team plan,12,3600
'2026-01,West,Starter plan,30,1500
'2026-01,West,Team plan,10,3000
'2026-01,North,Starter plan,20,1000
'2026-01,North,Team plan,5,1500
'2026-02,East,Starter plan,38,1900
'2026-02,East,Team plan,13,3900
'2026-02,West,Starter plan,28,1400
'2026-02,West,Team plan,9,2700
'2026-02,North,Starter plan,22,1100
'2026-02,North,Team plan,6,1800
'2026-03,East,Starter plan,45,2250
'2026-03,East,Team plan,16,4800
'2026-03,West,Starter plan,25,1250
'2026-03,West,Team plan,7,2100
'2026-03,North,Starter plan,30,1500
'2026-03,North,Team plan,9,2700
```

## Expected output

**Insights after generateInsights** (`generateInsights()` on the sample data)

```csv
#,Kind,Title,Insight,Evidence,Status
1,trend,March was the strongest month,"Revenue rose 14.1% from February to March, reaching 14600.","F2, F3",Supported
2,comparison,East leads every region,"East brought in 18450, 46.1% of all revenue.",F4,Supported
3,risk,West is shrinking,West revenue fell 25.6% between January and March.,F7,Supported
4,opportunity,North is growing fastest,"North grew 68% from January to March, the fastest of any region.",F7,Supported
5,comparison,The Team plan carries the business,"The Team plan earned 65% of revenue, almost twice the Starter plan.",F5,Check: 65 not found in F5
```

Execution log:

```
Wrote 5 insight(s) from 7 facts: 4 supported, 1 to check (561 tokens, Gemini).
```

**Execution log of generateInsights** (`generateInsights()` on the sample data)

Execution log:

```
Wrote 5 insight(s) from 7 facts: 4 supported, 1 to check (561 tokens, Gemini).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample insights are checked — locally verified in the academy simulator
- Facts are calculated by the script — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- Bad data stops the run — locally verified in the academy simulator
- Larger: new month, new insights — locally verified in the academy simulator
- Ask again sends a new request — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real Gemini or bring your own AI — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** When the facts are unchanged and Insights exists, the second run sends no request and logs Insights are up to date; Ask again forces a new request.
- **data is missing:** A row with a missing month, region or product, or Units or Revenue that is not a number, stops the run before any request; an empty Sales sheet is refused.
- **a service fails:** 429 and 5xx are retried once; then, or on any other error or schema problem, the run stops after writing Facts and before changing Insights.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Rebuilds Facts and Insights; stores the insightsFacts fingerprint in Script Properties; AI Exchange only without a key. Sends only the calculated facts.
- **recovery:** Fix the data or key and run again; Ask again forgets the fingerprint; delete Facts and Insights to start over.

## Exercises

See `exercises/README.md`: Read the insights; Shorter titles; An insight summary; Test thousands separators; Accept rounding.

## AI prompts

See `prompts/README.md`: Plan ai spreadsheet insights generator for your data; Explain the ai spreadsheet insights generator code; Grow the insights; Debug the ai spreadsheet insights generator; Refactor the ai spreadsheet insights generator for production.

## Troubleshooting

- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete Facts, Insights and AI Exchange, and delete insightsFacts (and your key when done) in Project Settings → Script Properties.

## Extension idea

**Insights in a Google Doc.** Write the Supported insights into a Google Doc (Project 11) with the facts table underneath, ready for a person to edit before the meeting.

- Only Supported insights go into the Doc.
- Each paragraph ends with its evidence IDs.
- A new Doc per month, never overwriting an edited one.

## Official documentation

- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)
- [Properties](https://developers.google.com/apps-script/reference/properties/properties)
- [Range.setNumberFormat()](https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
