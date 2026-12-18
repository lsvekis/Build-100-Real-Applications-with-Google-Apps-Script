# Project 98 — Configurable Automation Workflow Builder

A workflow builder where processes are rows in a sheet. Each workflow is a list of numbered steps that use actions from a small registry of reviewed code: require, check (with rules such as email, number>0, max:N or oneOf), set, copyTo and stamp. Owners approve actions in an Actions sheet. Validation checks every definition and records a fingerprint of each valid workflow in Script Properties; the runner only runs workflows whose definition still matches, resumes each item from its next step, records every finished step, and works under a lock with an hourly trigger.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/98-automation-workflow-builder/

## Application overview

**Problem.** Every new process becomes a new script, and every small change needs a developer. Letting people write arbitrary steps in a sheet is risky: a typo can stop everything, and an unreviewed action could do anything.

**Who uses it.** Operations teams and Apps Script developers who support many similar processes.

**Value.** New processes from rows, not code; only reviewed, approved actions; definitions checked before they run; and runs that can stop and resume safely.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Describe processes as data: workflows, steps, actions and rules in sheets.
- Limit what a workflow can do to a registry of reviewed actions, approved by owners.
- Validate definitions before anything runs and show every problem.
- Use a fingerprint in Script Properties so only the validated version runs.
- Record each finished step so a stopped run resumes without repeating work.
- Run on a schedule under a lock.

## Required services

- SpreadsheetApp
- PropertiesService
- LockService
- ScriptApp

## Files

- `solution/Code.gs` — Registry, validation, fingerprints and the runner
- `solution/Tests.gs` — Unit tests (no sheets)
- `setup/Setup.gs` — Optional: creates Items, Workflows, Actions and Orders
- `solution/appsscript.json` — Manifest: scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupWorkflows() for Items, Workflows, Actions and Orders with practice rows.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **validateWorkflows, then runWorkflows (or the Workflows menu after reloading); installHourlyTrigger when it works.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Validation lists no problems for the practice workflow; the practice item becomes Done with Done steps 2; a second run changes nothing.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Allow this application to run when you are not present (script.scriptapp), only if you install the hourly trigger.
- See your email address (userinfo.email), used by Setup for the practice item.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Items**

```csv
ID,Workflow,Name,Email,Amount,Route,Status,Done steps,Log
I-1,purchase,Desk lamp,ana.silva@riverside.example,45,,,0,
I-2,purchase,Laptop,ben.okafor@riverside.example,1800,,,0,
I-3,onboarding,Maya Chen,maya.chen@riverside.example,,,,0,
I-4,purchase,Headset,not-an-email,60,,,0,
I-5,purchase,Notebooks,luis.ortega@riverside.example,20,Team budget,Done,6,
I-6,purchase,Office chair,keiko.sato@riverside.example,240,Team budget,,5,
```

**Workflows**

```csv
Workflow,Step,Action,Field,Value
purchase,1,require,Name,
purchase,2,check,Email,email
purchase,3,check,Amount,number>0
purchase,4,check,Amount,max:1000
purchase,5,set,Route,Team budget
purchase,6,copyTo,,Orders
onboarding,1,require,Email,
onboarding,2,stamp,Route,
onboarding,3,set,Log,IT setup for {{Name}}
expenses,1,check,Amount,below:500
expenses,3,sendEmail,Email,Approved
```

**Actions**

```csv
Action,Approved,Note
require,Yes,Checks a field is filled in
check,Yes,Checks a field against a rule
set,Yes,Writes a value into a field
copyTo,Yes,Copies the item to another sheet once
stamp,No,Writes the time into a field; waiting for review
```

**Orders**

```csv
ID,Name,Amount,Route
I-6,Office chair,240,Team budget
```

## Expected output

**Execution log of runWorkflows** (`runWorkflows()` on the sample data)

Execution log:

```
Items: 2 done, 2 stopped, 1 waiting for validation, 1 already finished or stopped.
```

**Execution log of validateWorkflows** (`validateWorkflows()` on the sample data)

Execution log:

```
Workflows: 1 valid, 2 with problems (4 problem(s)). See the Validation sheet.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The run — locally verified in the academy simulator
- Stops name the step and reason — locally verified in the academy simulator
- A resumed item is not copied twice — locally verified in the academy simulator
- A second run changes nothing — locally verified in the academy simulator
- Validation lists every problem — locally verified in the academy simulator
- An unvalidated change waits — locally verified in the academy simulator
- Larger items — locally verified in the academy simulator
- One hourly trigger — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real builder — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Done and Stopped items are skipped; Done steps makes a resumed item continue after the last recorded step; copyTo checks the ID first.
- **data is missing:** Validation lists unknown actions, unapproved actions, missing parameters, unknown columns, bad rules, missing target sheets and numbering gaps. Items without a workflow, or whose workflow is not validated, wait.
- **a service fails:** A run that stops halfway (timeout, error) leaves Done steps at the last finished step; the next run continues there. The lock stops overlapping runs.
- **permissions:** The current spreadsheet, triggers (only if you install the hourly trigger), the menu, and your email address in Setup.
- **resources created or modified:** Writes Items, Validation and copyTo target sheets, and Script Properties. Nothing is sent or deleted.
- **recovery:** Fix the item and clear its Status to run it again (Done steps keeps the progress; set it to 0 to start over). Validate again after any change to Workflows or Actions.

## Exercises

See `exercises/README.md`: Read the run; Clearer limit messages; An upper action; Test oneOf with spaces; A min rule.

## AI prompts

See `prompts/README.md`: Plan configurable workflow builder for your data; Explain the configurable workflow builder code; Grow the builder; Debug the configurable workflow builder; Refactor the configurable workflow builder for production.

## Troubleshooting

- **Waiting: validate the workflow …** — Run Validate workflows and read the Validation sheet; fix every problem listed for that workflow.
- **unknown rule … (use number>0, email, max:N or oneOf:a|b)** — Use one of the listed rules, or add a new rule in code with a test.
- **Script function not found: validateWorkflows, then runWorkflows (or the Workflows menu after reloading); installHourlyTrigger when it works.** — Save the project (Ctrl+S / Cmd+S) and choose validateWorkflows, then runWorkflows (or the Workflows menu after reloading); installHourlyTrigger when it works. in the function menu before clicking Run.

## Reset

Remove the hourly trigger, delete the Items, Workflows, Actions, Orders and Validation sheets, and delete the WF_ Script Properties.

## Extension idea

**A dry run.** Add dryRun(id): it runs an item's workflow on a copy of its values and logs what each step would do, without writing anything.

- No cell, sheet or property changes.
- The same actions and rules as the real run.
- Existing tests pass.

## Official documentation

- [Properties class](https://developers.google.com/apps-script/reference/properties/properties)
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
