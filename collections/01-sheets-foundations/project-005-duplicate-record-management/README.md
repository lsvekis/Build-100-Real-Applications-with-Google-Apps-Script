# Project 05 — Duplicate Record Management Application

Find likely duplicate contacts with a normalized composite key, group them for a person to review in a Keep column, and then build a deduplicated copy from those decisions, refusing to act on a stale or incomplete review.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/05-duplicate-record-management/

## Application overview

**Problem.** The same customer appears three times: once typed carefully, once in lower case with stray spaces, once with an abbreviated name. Deleting duplicates by hand risks removing the wrong record, and an automatic delete can merge people who only share a name.

**Who uses it.** CRM and membership administrators, event organizers, sales operations and anyone merging lists from several sources.

**Value.** Matching is consistent and explainable, a person stays in control of what is removed, and the original list is never touched, so mistakes are cheap to undo.

Difficulty: Beginner · Learning time: 55 min · Video: 7 min quick / 16 min complete

## Learning objectives

- Normalize values (trim, collapse spaces, lower-case) before comparing them.
- Build a composite key: email when present, otherwise name + city.
- Group records by key with a Map of arrays and keep only groups of two or more.
- Separate detection from action with a human review step (a Keep column).
- Use a Set of row numbers to filter records.
- Refuse to act on a review that is out of date or keeps nothing in a group.
- Keep the original data and write the result to a new sheet.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — findDuplicates(), applyReview(), the matching rule and the pure grouping and review functions
- `solution/Tests.gs` — Unit tests for the key, the grouping and the review rules
- `setup/Setup.gs` — Optional: creates Contacts with sample duplicates
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a sheet named Contacts and paste the sample CSV into A1, or run setupContacts from Setup.gs.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **findDuplicates** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Duplicate Groups shows 2 groups. Edit Keep if you like, run applyReview, and Deduplicated shows 4 contacts with the log {"kept":4,"removed":3}.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `reviewed`, `larger`, `noDupes` (one CSV per sheet, plus JSON).

**Contacts**

```csv
Name,Email,City
Ada Lovelace,ada@example.com,London
Grace Hopper,grace@example.com,New York
ada lovelace, ADA@example.com ,London
Linus Torvalds,,Helsinki
Margaret Hamilton,margaret@example.com,Boston
linus  torvalds,,helsinki
A. Lovelace,ada@example.com,Paris
```

## Expected output

**Duplicate Groups review sheet** (`findDuplicates()` on the sample data)

```csv
Group,Row,Name,Email,City,Keep
1,2,Ada Lovelace,ada@example.com,London,Yes
1,4,ada lovelace, ADA@example.com ,London,No
1,8,A. Lovelace,ada@example.com,Paris,No
2,5,Linus Torvalds,,Helsinki,Yes
2,7,linus  torvalds,,helsinki,No
```

Execution log:

```
{"records":7,"groups":2,"duplicateRows":3}
```

**findDuplicates log** (`findDuplicates()` on the sample data)

Execution log:

```
{"records":7,"groups":2,"duplicateRows":3}
```

**Deduplicated after applyReview (with the default decisions)** (`applyReview()` on the reviewed data)

```csv
Name,Email,City
Ada Lovelace,ada@example.com,London
Grace Hopper,grace@example.com,New York
Linus Torvalds,,Helsinki
Margaret Hamilton,margaret@example.com,Boston
```

Execution log:

```
{"kept":4,"removed":3}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- findDuplicates writes the expected review — locally verified in the academy simulator
- findDuplicates log — locally verified in the academy simulator
- Both steps produce the expected deduplicated list — locally verified in the academy simulator
- No duplicates: empty review, everything kept — locally verified in the academy simulator
- applyReview needs the review sheet — locally verified in the academy simulator
- Missing Contacts or columns stop with a clear error — locally verified in the academy simulator
- A group with no Keep = Yes is refused — locally verified in the academy simulator
- A stale review is refused — locally verified in the academy simulator
- Larger dataset and Contacts unchanged — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Checkbox values count as Keep — locally verified in the academy simulator
- Setup does not overwrite an existing Contacts sheet — locally verified in the academy simulator
- Real Sheets: checkboxes in the Keep column — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** findDuplicates rebuilds the review from Contacts (overwriting decisions). applyReview rebuilds Deduplicated from Contacts and the current review, so running it twice gives the same result.
- **data is missing:** Missing sheets or columns stop with clear messages. Blank rows are skipped. Blank emails fall back to name + city.
- **a service fails:** Contacts is never written, so any failure can be rerun. If applyReview fails, Deduplicated may be partially old; rerun it.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Duplicate Groups and Deduplicated. Never changes Contacts.
- **recovery:** Delete Duplicate Groups and Deduplicated and start again from findDuplicates.

## Exercises

See `exercises/README.md`: Read the deduplicator; Keep the newest row by default; Show why rows matched; Test that blank rows never match; Export the removed rows for audit.

## AI prompts

See `prompts/README.md`: Plan duplicate manager for your data; Explain the duplicate manager code; Improve the matching and merging; Debug the duplicate manager; Refactor the duplicate manager for production.

## Troubleshooting

- **Review is out of date: row N has changed** — Contacts was edited or sorted after findDuplicates. Run findDuplicates again and redo the review.
- **Group N has no row marked Keep = Yes** — Mark at least one row Yes (or tick its checkbox) in every group.
- **Duplicate Groups sheet not found** — Run findDuplicates first.
- **Script function not found: findDuplicates** — Save the project (Ctrl+S / Cmd+S) and choose findDuplicates in the function menu before clicking Run.

## Reset

Delete Duplicate Groups and Deduplicated. Contacts is never changed.

## Extension idea

**Merge instead of drop.** When removing duplicates, fill blank fields in the kept row from the removed rows so no information is lost.

- For each group, start from the kept row and copy any non-blank value from removed rows into blank cells.
- Record which fields were merged in a Merge Notes column.
- Write the merged result to Deduplicated; still never change Contacts.
- Keep all existing safety checks.

## Official documentation

- [Spreadsheet service: Range](https://developers.google.com/apps-script/reference/spreadsheet/range)
- [Checkboxes in Sheets (for the Keep column)](https://support.google.com/docs/answer/7684717)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [MDN: Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
