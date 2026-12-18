# Project 98 — Configurable Automation Workflow Builder

A workflow builder where processes are rows in a sheet. Each workflow is a list of numbered steps that use actions from a small registry of reviewed code: require, check (with rules such as email, number>0, max:N or oneOf), set, copyTo and stamp. Owners approve actions in an Actions sheet. Validation checks every definition and records a fingerprint of each valid workflow in Script Properties; the runner only runs workflows whose definition still matches, resumes each item from its next step, records every finished step, and works under a lock with an hourly trigger.

## Architecture

- **Definitions** — Processes as rows. (input: Workflows, Actions; output: Steps and approvals)
- **Approved actions** — Reviewed code only. (input: ACTIONS registry; output: What a step may do)
- **Validate** — All problems listed. (input: Definitions; output: Problems or a fingerprint)
- **Only the validated version** — Changed since? Wait. (input: Current definition; output: Run or wait)
- **Run and resume** — Done steps after each step. (input: Item, steps; output: Done or Stopped)

## Code walkthrough

### 1. The registry of approved actions (Code.gs lines 26–31)

```javascript
const ACTIONS = {
  require: { needs: ["field"], run: (item, s) => String(item.get(s.field)).trim() ? "" : s.field + " is missing" },
  check: { needs: ["field", "value"], run: (item, s) => ruleProblem_(item.get(s.field), s.value, s.field) },
  set: { needs: ["field", "value"], run: (item, s) => { item.set(s.field, fill_(s.value, item)); return ""; } },
  copyTo: { needs: ["value"], run: (item, s) => { item.copyTo(s.value); return ""; } },
  stamp: { needs: ["field"], run: (item, s) => { if (!item.get(s.field)) item.set(s.field, new Date()); return ""; } },
```

Each action declares the parameters it needs and a run function that returns "" when the step passes or a reason to stop. Actions only touch the item through get, set and copyTo.

- **Why:** A sheet can combine actions but never invent one. New abilities come through code review, and owners still approve each action before it is used.
- **Input:** A step: check Amount max:1000
- **Output:** "" or Amount 1800 is above 1000
- **Watch out:** Calling a function by a name from a sheet would let anyone with edit access run any code.
- **Modify it:** Add an upper action (Exercise 3).

### 2. Validate every definition (Code.gs lines 62–81)

```javascript
function workflowProblems_(steps, approved, fields, ss) {
  const out = [];
  steps.forEach((s, i) => {
    if (s.step !== i + 1) out.push({ step: s.step, text: "steps must be numbered 1 to " + steps.length + " without gaps" });
    const action = ACTIONS[s.action];
    if (!action) {
      out.push({ step: s.step, text: "unknown action " + s.action + " (the registry has " + Object.keys(ACTIONS).join(", ") + ")" });
      return;
    }
    if (approved.indexOf(s.action) < 0) out.push({ step: s.step, text: s.action + " is not approved in the Actions sheet" });
    action.needs.forEach(k => { if (!s[k]) out.push({ step: s.step, text: s.action + " needs a " + k }); });
    if (s.field && fields.indexOf(s.field) < 0) out.push({ step: s.step, text: "there is no column " + s.field + " in Items" });
    if (s.action === "check" && s.value) {
      try {
        parseRule_(s.value);
      } catch (e) {
        out.push({ step: s.step, text: e.message });
      }
    }
    if (s.action === "copyTo" && s.value && !ss.getSheetByName(s.value)) out.push({ step: s.step, text: "there is no sheet " + s.value });
```

Every step is checked: numbering, a known action, its approval, its parameters, the column it uses, its rule and its target sheet. All problems are collected, not only the first.

- **Why:** Owners fix everything in one pass, and nothing broken reaches the runner.
- **Input:** expenses: below:500, step 3, sendEmail
- **Output:** unknown rule, a gap, unknown action
- **Watch out:** Checking only at run time stops real items halfway.
- **Modify it:** Fix a typo in a column name (Investigation 1).

### 3. Only the validated version runs (Code.gs lines 111–114)

```javascript
      const name = String(row[col("Workflow")]).trim();
      const steps = defs[name];
      if (!steps || props.getProperty(WF.propPrefix + name) !== fingerprint_(steps, approved)) {
        writeCell_(sh, i + 1, col("Status"), "Waiting: validate the workflow " + (name || "(none)"));
```

The runner computes the workflow's fingerprint now and compares it with the one stored at validation. Any change to the steps or to the approval of an action they use makes the item wait.

- **Why:** An edit to a definition is never live until someone validates it again.
- **Input:** max:1000 changed to max:2000 after validation
- **Output:** Waiting: validate the workflow purchase
- **Watch out:** Skipping the comparison runs definitions nobody checked, including unapproved actions (Investigation 2).
- **Modify it:** Change a limit after validation (Experiment 1).

### 4. Run, record, resume (Code.gs lines 129–141)

```javascript
function runItem_(ss, sh, r, head, row, steps) {
  const col = (name) => head.indexOf(name);
  const item = itemOf_(ss, sh, r, head, row);
  for (let k = Number(row[col("Done steps")]) || 0; k < steps.length; k++) {
    const s = steps[k];
    const problem = ACTIONS[s.action].run(item, s);
    if (problem) {
      writeCell_(sh, r, col("Status"), "Stopped: step " + s.step + ": " + problem);
      return "stopped";
    }
    writeCell_(sh, r, col("Done steps"), k + 1);
  }
  writeCell_(sh, r, col("Status"), "Done");
```

Steps start after Done steps. A reason stops the item with its step number. After each passed step Done steps is written, so a run that stops halfway continues where it left off.

- **Why:** Long processes can stop and resume without repeating work.
- **Input:** I-6 with Done steps 5
- **Output:** step 6 only, then Done
- **Watch out:** Starting at step 1 would repeat every step.
- **Modify it:** Make I-3 a purchase (Experiment 5).

### 5. Copy once (Code.gs lines 153–158)

```javascript
    copyTo: (name) => {
      const target = ss.getSheetByName(name);
      const data = target.getDataRange().getValues();
      const id = row[head.indexOf("ID")];
      if (data.slice(1).some(x => x[0] === id)) return;
      target.appendRow(data[0].map(h => head.indexOf(String(h)) >= 0 ? row[head.indexOf(String(h))] : ""));
```

The target sheet's header decides which fields are copied. If the item's ID is already in the target, nothing is added.

- **Why:** A step that ran but was not recorded (because the run stopped) can run again safely.
- **Input:** I-6, already in Orders
- **Output:** no new row
- **Watch out:** Without the ID check, a resumed item is copied twice (Investigation 3).
- **Modify it:** Unapprove copyTo (Experiment 2).

## Guided build

1. **Look at the definitions** — Open Workflows, Actions and Items. Expected: Which action is not approved? Checkpoint: The sheets are loaded
2. **Validate the workflows** — Write workflowProblems_(). Click Check Step. Expected: Four problems; purchase is valid. Checkpoint: Problems are listed
3. **Check values against rules** — Write ruleProblem_(). Click Check Step. Expected: The rule functions give the documented reasons. Checkpoint: Rules give reasons
4. **Run and resume** — Write runItem_(). Click Check Step, then run it twice. Expected: I-1 and I-6 done, I-2 and I-4 stopped. Checkpoint: Items run once and resume

## Reflection

- Which processes in your work are combinations of the same few actions?
- Who should review new actions?
- Who should approve their use?
- How would you tell people a workflow is waiting for validation?
- Which action would you never add to the registry?

