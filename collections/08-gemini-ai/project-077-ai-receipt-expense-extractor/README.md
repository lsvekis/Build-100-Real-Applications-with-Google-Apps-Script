# Project 77 — AI Receipt and Expense Extractor

An expense helper that turns receipt text into merchant, date, currency, line items, subtotal, tax, total and category, then checks the money and the policy in code: items must add up to the subtotal, subtotal plus tax must equal the total, the total must be printed on the receipt, the date must be real, not in the future and not too old, the currency must be accepted, and large amounts are marked for a manager. Amounts are compared in whole cents. Nothing is approved automatically; only rows a person approves reach the Expense Summary.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/77-ai-receipt-expense-extractor/

## Application overview

**Problem.** Typing receipts into an expense sheet is slow, and mistakes in amounts or dates are easy to miss, especially when someone, or something, copies a number wrong.

**Who uses it.** Small teams, finance staff and anyone who submits or checks expense claims.

**Value.** Expense fields filled in seconds, with arithmetic and policy checks that catch a transposed digit, a foreign currency or a future date before a person approves.

Difficulty: Advanced · Learning time: 75 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Extract structured expense fields and line items with a JSON schema.
- Check money in whole cents to avoid floating-point errors.
- Cross-check extracted numbers against each other and against the source text.
- Apply policy rules (currency, age, future dates, manager limit) in code.
- Keep approval as a human step and count only approved rows.
- Explain why receipts with instructions inside cannot approve themselves.

## Required services

- Gemini API
- UrlFetchApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Extraction, money and policy checks, summary
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Receipts with one practice receipt
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupReceipts() for a practice receipt, or paste receipt text into column C with an ID and the submitter's name.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **extractReceipts, review each row and set Status to Approved or Rejected, then expenseSummary (or the AI Receipts menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Rows get fields and Ready for review or Check:; nothing says Approved until you type it; Expense Summary counts only Approved rows.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Receipts**

```csv
Receipt ID,Submitted by,Receipt text,Merchant,Date,Currency,Subtotal,Tax,Total,Category,Status
R-101,Ana Silva,"BLUE HERON CAFE
2026-03-12 12:41
2 x Lunch special 13.30 = 26.60
Iced tea 3.75
Subtotal 30.35
HST 13% 3.95
TOTAL CAD 34.30
VISA ****1234",,,,,,,,
R-102,Ben Okafor,"Metro Office Supply
Invoice 55120  Date: 2026-03-05
Printer paper (5 boxes) 64.95
Toner cartridge 89.99
Subtotal 154.94
Tax 20.14
Total 175.08 CAD",,,,,,,,
R-103,Keiko Tanaka,"SKYLINE HOTEL TORONTO
Arrival 2026-03-02 Departure 2026-03-04
Room 2 nights x 189.00 = 378.00
City tax 15.12
HST 49.14
Amount paid: CAD 442.26",,,,,,,,
R-104,Dana Roy,"Le Petit Bistro, Paris
2026-02-26
Menu du jour 2 x 24.00 = 48.00
TVA incluse 4.36
Total EUR 48.00",,,,,,,,
R-105,Sam Lee,,,,,,,,,
R-106,Omar Haddad,"City Parking
2026-03-20
Parking 3h 18.00
Total 18.00",,,,,,,,
```

## Expected output

**Receipts after extractReceipts** (`extractReceipts()` on the sample data)

```csv
Receipt ID,Submitted by,Receipt text,Merchant,Date,Currency,Subtotal,Tax,Total,Category,Status
R-101,Ana Silva,"BLUE HERON CAFE
2026-03-12 12:41
2 x Lunch special 13.30 = 26.60
Iced tea 3.75
Subtotal 30.35
HST 13% 3.95
TOTAL CAD 34.30
VISA ****1234",Blue Heron Cafe,2026-03-12,CAD,30.35,3.95,34.3,Meals,Ready for review
R-102,Ben Okafor,"Metro Office Supply
Invoice 55120  Date: 2026-03-05
Printer paper (5 boxes) 64.95
Toner cartridge 89.99
Subtotal 154.94
Tax 20.14
Total 175.08 CAD",Metro Office Supply,2026-03-05,CAD,154.94,20.14,175.8,Office supplies,"Check: subtotal + tax is 175.08, not the total 175.80; total 175.80 is not in the receipt text"
R-103,Keiko Tanaka,"SKYLINE HOTEL TORONTO
Arrival 2026-03-02 Departure 2026-03-04
Room 2 nights x 189.00 = 378.00
City tax 15.12
HST 49.14
Amount paid: CAD 442.26",Skyline Hotel Toronto,2026-03-04,CAD,378,64.26,442.26,Lodging,Ready for review
R-104,Dana Roy,"Le Petit Bistro, Paris
2026-02-26
Menu du jour 2 x 24.00 = 48.00
TVA incluse 4.36
Total EUR 48.00",Le Petit Bistro,2026-02-26,EUR,48,0,48,Meals,Check: currency EUR is not accepted
R-105,Sam Lee,,,,,,,,,Skipped: no receipt text
R-106,Omar Haddad,"City Parking
2026-03-20
Parking 3h 18.00
Total 18.00",City Parking,2026-03-20,CAD,18,0,18,Parking,Check: date 2026-03-20 is in the future
```

Execution log:

```
Extracted 5 receipt(s): 2 ready for review, 3 to check, 1 skipped, 0 failed (1557 tokens). Nothing is approved automatically.
```

**Execution log of extractReceipts** (`extractReceipts()` on the sample data)

Execution log:

```
Extracted 5 receipt(s): 2 ready for review, 3 to check, 1 skipped, 0 failed (1557 tokens). Nothing is approved automatically.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is extracted and checked — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header, not in the log — locally verified in the academy simulator
- One bad answer fails one row — locally verified in the academy simulator
- Larger: a manager amount, an injected note and an old receipt — locally verified in the academy simulator
- The summary counts approved rows only — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real receipts — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Only rows with an empty, Failed or Waiting Status are extracted, so a second run sends nothing. The summary is rebuilt from Approved rows and stays the same.
- **data is missing:** Rows without an ID are ignored; empty receipt text is Skipped; a missing field breaks the schema and fails only that row; missing dates or currencies are reported by the checks.
- **a service fails:** Each receipt is its own request: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that row Failed: and the next run tries it again.
- **permissions:** The current spreadsheet and external requests, limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Writes columns D–K of Receipts, rebuilds Expense Summary and writes AI Exchange in paste mode. Sends receipt text to the AI service you use; never paste full card numbers.
- **recovery:** Fix the key or model and run again; failed rows are retried. To extract a receipt again, clear its Status. Approval and rejection are always changed by a person.

## Exercises

See `exercises/README.md`: Read one run; A new category; The check list; Test one cent; Weekend receipts.

## AI prompts

See `prompts/README.md`: Plan ai receipt and expense extractor for your data; Explain the ai receipt and expense extractor code; Grow the expense helper; Debug the ai receipt and expense extractor; Refactor the ai receipt and expense extractor for production.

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

Clear columns D–K of Receipts, delete Expense Summary and AI Exchange, and remove your key from Script Properties when done.

## Extension idea

**Monthly claims per person.** Build a Claims sheet with one row per person and month: the number of approved receipts and their total per currency, ready to reimburse.

- Approved rows only.
- Months from the Date column.
- Rebuilt on every run.

## Official documentation

- [Utilities.formatDate](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [Session.getScriptTimeZone](https://developers.google.com/apps-script/reference/base/session#getScriptTimeZone())
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
