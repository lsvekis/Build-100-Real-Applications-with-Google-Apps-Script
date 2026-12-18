# Project 98 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a workflow builder: processes as rows, actions from a reviewed registry, validation before anything runs, and runs that resume safely.

**Learning objectives**

- Processes as rows
- A registry of approved actions
- Validate, then run
- Resume without repeating

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 98
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.; Allow this application to run when you are not present (script.scriptapp), only if you install the hourly trigger.; See your email address (userinfo.email), used by Setup for the practice item.
- Expected result verified: With the sample data the purchase workflow was validated yesterday. Run workflows finishes I-1 (route set, copied to Orders), stops I-2 at step 4 because 1,800 is above 1,000, stops I-4 at step 2 because the email is not valid, and finishes I-6 from step 6 without copying it twice. I-3 waits because the onboarding workflow uses stamp, which is not approved. Validate workflows lists four problems: an unknown rule, a gap in the step numbers, an unknown action and the unapproved stamp.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: A new script for every process. Expected: The preview paragraph.
2. **The definitions** — Show: Workflows. Click: Run tab → Workflows. Highlight: card 1. Explain: Steps, actions, rules. Expected: The sheet.
3. **The registry** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Only reviewed actions. Expected: ACTIONS highlighted.
4. **Validate** — Show: Run validateWorkflows. Click: Run → validateWorkflows. Highlight: card 2. Explain: Four problems. Expected: Workflows: 1 valid, 2 with problems (4 problem(s)). See the Validation sheet.
5. **Run** — Show: Run runWorkflows. Click: Run → runWorkflows. Highlight: card 4. Explain: Done, stopped, waiting. Expected: Items: 2 done, 2 stopped, 1 waiting for validation, 1 already finished or stopped.
6. **Change control** — Show: Experiment 1. Click: Experiments → Change a limit after validation. Highlight: card 3. Explain: Fingerprints. Expected: The experiment.
7. **Debug** — Show: Investigation 3. Click: Debugging → The chair was ordered twice. Highlight: card 5. Explain: Copy once. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the builder. Explain: A dry run. Expected: The prompt with your code.

**Closing takeaway.** Rows describe the process, code decides what is possible, owners decide what is allowed, and every run can stop and resume.

**Optional extension.** Show the larger dataset: an item without a workflow waits, and text in the amount stops at the right step.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a workflow builder: processes as rows, actions from a reviewed registry, validation before anything runs, and runs that resume safely.
- Problem: Every new process becomes a new script, and every small change needs a developer. Letting people write arbitrary steps in a sheet is risky: a typo can stop everything, and an unreviewed action could do anything.
- Who uses it: Operations teams and Apps Script developers who support many similar processes.

### Architecture — Learn tab, about 3 min

- Click the Definitions stage: Processes as rows.
- Click the Approved actions stage: Reviewed code only.
- Click the Validate stage: All problems listed.
- Click the Only the validated version stage: Changed since? Wait.
- Click the Run and resume stage: Done steps after each step.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Workflows sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupWorkflows() for Items, Workflows, Actions and Orders with practice rows.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the definitions: Open Workflows, Actions and Items. Expected: Which action is not approved?
- Step 2 — Validate the workflows: Write workflowProblems_(). Click Check Step. Expected: Four problems; purchase is valid.
- Step 3 — Check values against rules: Write ruleProblem_(). Click Check Step. Expected: The rule functions give the documented reasons.
- Step 4 — Run and resume: Write runItem_(). Click Check Step, then run it twice. Expected: I-1 and I-6 done, I-2 and I-4 stopped.

### Code explanation — Code tab, about 6 min

- Card 1 The registry of approved actions (Code.gs lines 26–31): A sheet can combine actions but never invent one. New abilities come through code review, and owners still approve each action before it is used.
- Card 2 Validate every definition (Code.gs lines 62–81): Owners fix everything in one pass, and nothing broken reaches the runner.
- Card 3 Only the validated version runs (Code.gs lines 111–114): An edit to a definition is never live until someone validates it again.
- Card 4 Run, record, resume (Code.gs lines 129–141): Long processes can stop and resume without repeating work.
- Card 5 Copy once (Code.gs lines 153–158): A step that ran but was not recorded (because the run stopped) can run again safely.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the purchase workflow was validated yesterday. Run workflows finishes I-1 (route set, copied to Orders), stops I-2 at step 4 because 1,800 is above 1,000, stops I-4 at step 2 because the email is not valid, and finishes I-6 from step 6 without copying it twice. I-3 waits because the onboarding workflow uses stamp, which is not approved. Validate workflows lists four problems: an unknown rule, a gap in the step numbers, an unknown action and the unapproved stamp.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- The run — I-1 finishes and is copied.
- Stops name the step and reason — Done steps shows how far it got.
- A resumed item is not copied twice — Resume from step 6.
- A second run changes nothing — Done and Stopped items are skipped.

### Debugging — Debug tab, about 4 min

- Open Purchases are waiting. Scenario: After someone edited the purchase workflow and validated it, every purchase item says Waiting: validate the workflow purchase.
- Click Run the Broken Application. Actual: there is no column Amout in Items
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Read the Validation sheet after every edit to Workflows.

### Independent extension — Overview tab, about 2 min

- A dry run: Add dryRun(id): it runs an item's workflow on a copy of its values and logs what each step would do, without writing anything.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupWorkflows, then Validate and Run.
6. Install the hourly trigger.

## Publication resources

**Video title:** Google Apps Script Capstone — A Configurable Workflow Builder With Approved Actions

**Alternative title:** Define Processes as Rows, Validate Them and Run Them Safely With Apps Script, Properties and LockService

**Thumbnail concept:** A Workflows sheet with numbered steps beside a list of approved actions, text "Rows, not scripts".

**YouTube description:**

```text
A workflow builder where processes are rows in a sheet. Each workflow is a list of numbered steps that use actions from a small registry of reviewed code: require, check (with rules such as email, number>0, max:N or oneOf), set, copyTo and stamp. Owners approve actions in an Actions sheet. Validation checks every definition and records a fingerprint of each valid workflow in Script Properties; the runner only runs workflows whose definition still matches, resumes each item from its next step, records every finished step, and works under a lock with an hourly trigger.

In this lesson you will:
• Processes as rows
• A registry of approved actions
• Validate, then run
• Resume without repeating

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/98-automation-workflow-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-098-automation-workflow-builder

Chapters (add timestamps after recording):
00:00 A script for every process
00:00 Processes as rows
00:00 The registry of actions
00:00 Validate everything
00:00 Only the validated version
00:00 Run, record, resume
00:00 Copy once
00:00 Debug a double order
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Configurable Automation Workflow Builder. Every new process becomes a new script, and every small change needs a developer. In about 12 minutes you will processes as rows and resume without repeating. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/98-automation-workflow-builder/ #GoogleAppsScript #Automation
```

