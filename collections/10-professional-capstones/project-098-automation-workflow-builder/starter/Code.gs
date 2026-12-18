/**
 * Project 98 — Configurable Automation Workflow Builder (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const WF = {
  itemsSheet: "Items",
  workflowsSheet: "Workflows",
  actionsSheet: "Actions",
  validationSheet: "Validation",
  propPrefix: "WF_",
};

/**
 * The approved-action registry. A workflow can only use these, and only when
 * the Actions sheet says Approved = Yes. Each returns "" when the step passed
 * or a reason to stop, and only changes the item through `item.set`.
 */
const ACTIONS = {
  require: { needs: ["field"], run: (item, s) => String(item.get(s.field)).trim() ? "" : s.field + " is missing" },
  check: { needs: ["field", "value"], run: (item, s) => ruleProblem_(item.get(s.field), s.value, s.field) },
  set: { needs: ["field", "value"], run: (item, s) => { item.set(s.field, fill_(s.value, item)); return ""; } },
  copyTo: { needs: ["value"], run: (item, s) => { item.copyTo(s.value); return ""; } },
  stamp: { needs: ["field"], run: (item, s) => { if (!item.get(s.field)) item.set(s.field, new Date()); return ""; } },
};

/** Menu: checks every workflow and records the valid ones. */
function validateWorkflows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const defs = readWorkflows_(ss);
  const approved = readApproved_(ss);
  const fields = ss.getSheetByName(WF.itemsSheet).getRange(1, 1, 1, ss.getSheetByName(WF.itemsSheet).getLastColumn()).getValues()[0].map(String);
  const props = PropertiesService.getScriptProperties();
  const out = [["Workflow", "Step", "Problem"]];
  let valid = 0, invalid = 0;
  Object.keys(defs).sort().forEach(name => {
    const problems = workflowProblems_(defs[name], approved, fields, ss);
    problems.forEach(p => out.push([name, p.step, p.text]));
    if (problems.length) {
      props.deleteProperty(WF.propPrefix + name);
      invalid++;
    } else {
      props.setProperty(WF.propPrefix + name, fingerprint_(defs[name], approved));
      valid++;
    }
  });
  const sh = ss.getSheetByName(WF.validationSheet) || ss.insertSheet(WF.validationSheet);
  sh.clearContents();
  sh.getRange(1, 1, out.length, 3).setValues(out);
  console.log("Workflows: " + valid + " valid, " + invalid + " with problems (" + (out.length - 1) + " problem(s)). See the Validation sheet.");
  return { valid: valid, invalid: invalid };
}

/** Every problem in one workflow's steps, as [{ step, text }]. */
function workflowProblems_(steps, approved, fields, ss) {
  // Step 2: for each step: numbered 1..n without gaps; the action is in ACTIONS (else unknown action) and approved; every parameter in action.needs is filled; field is an Items column; check rules parse; copyTo names an existing sheet. Return [{ step, text }].
  return [];
}

/** Menu and hourly trigger: runs each item's workflow from its next step, under a lock. */
function runWorkflows() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("Another run is busy. Nothing was changed.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const defs = readWorkflows_(ss);
    const approved = readApproved_(ss);
    const props = PropertiesService.getScriptProperties();
    const sh = ss.getSheetByName(WF.itemsSheet);
    const values = sh.getDataRange().getValues();
    const head = values[0].map(String);
    const col = (name) => head.indexOf(name);
    const n = { done: 0, stopped: 0, waiting: 0, skipped: 0 };
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const status = String(row[col("Status")]);
      if (!String(row[col("ID")]).trim()) continue;
      if (status === "Done" || status.indexOf("Stopped") === 0) {
        n.skipped++;
        continue;
      }
      const name = String(row[col("Workflow")]).trim();
      const steps = defs[name];
      if (!steps || props.getProperty(WF.propPrefix + name) !== fingerprint_(steps, approved)) {
        writeCell_(sh, i + 1, col("Status"), "Waiting: validate the workflow " + (name || "(none)"));
        n.waiting++;
        continue;
      }
      const result = runItem_(ss, sh, i + 1, head, row, steps);
      n[result]++;
    }
    console.log("Items: " + n.done + " done, " + n.stopped + " stopped, " + n.waiting + " waiting for validation, " + n.skipped + " already finished or stopped.");
    return n;
  } finally {
    lock.releaseLock();
  }
}

/** Runs the steps after Done steps; records each finished step so a stopped run resumes. */
function runItem_(ss, sh, r, head, row, steps) {
  // Step 4: from the step after Done steps, run each action; a reason stops the item (Status Stopped: step N: reason); after each passed step write Done steps; at the end write Status Done. Return "done" or "stopped".
  return "done";
}

/** The item as seen by actions: read and write fields by name, copy it to another sheet once. */
function itemOf_(ss, sh, r, head, row) {
  return {
    get: (field) => row[head.indexOf(field)],
    set: (field, value) => {
      row[head.indexOf(field)] = value;
      writeCell_(sh, r, head.indexOf(field), value);
    },
    copyTo: (name) => {
      const target = ss.getSheetByName(name);
      const data = target.getDataRange().getValues();
      const id = row[head.indexOf("ID")];
      if (data.slice(1).some(x => x[0] === id)) return;
      target.appendRow(data[0].map(h => head.indexOf(String(h)) >= 0 ? row[head.indexOf(String(h))] : ""));
    },
  };
}

function writeCell_(sh, r, c, value) {
  sh.getRange(r, c + 1).setValue(value);
}

/** Workflows as { name: [{ step, action, field, value }] } in step order. */
function readWorkflows_(ss) {
  const out = {};
  ss.getSheetByName(WF.workflowsSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).forEach(r => {
    const name = String(r[0]).trim();
    (out[name] = out[name] || []).push({ step: Number(r[1]), action: String(r[2]).trim(), field: String(r[3]).trim(), value: String(r[4]).trim() });
  });
  Object.keys(out).forEach(k => out[k].sort((a, b) => a.step - b.step));
  return out;
}

function readApproved_(ss) {
  return ss.getSheetByName(WF.actionsSheet).getDataRange().getValues().slice(1).filter(r => String(r[1]).trim() === "Yes").map(r => String(r[0]).trim());
}

/** Rules: number>0, email, max:N or oneOf:a|b|c. Anything else throws. */
function parseRule_(rule) {
  const r = String(rule).trim();
  if (r === "number>0" || r === "email") return { kind: r };
  let m = /^max:(\d+(?:\.\d+)?)$/.exec(r);
  if (m) return { kind: "max", n: Number(m[1]) };
  m = /^oneOf:(.+)$/.exec(r);
  if (m) return { kind: "oneOf", options: m[1].split("|").map(s => s.trim()) };
  throw new Error("unknown rule " + r + " (use number>0, email, max:N or oneOf:a|b)");
}

/** "" when value passes the rule, otherwise the reason. */
function ruleProblem_(value, rule, field) {
  // Step 3: parse the rule; number>0 → a number above 0; email → looks like an email address; max:N → a number not above N; oneOf → one of the options. Return "" or the reason (for example Amount 1800 is above 1000).
  return "";
}

/** Replaces {{Field}} with the item's value. */
function fill_(template, item) {
  return String(template).replace(/\x7B\x7B([^\x7D]+)\x7D\x7D/g, (m, k) => String(item.get(k.trim())));
}

/** A short code that changes when a workflow's steps or the approvals of its actions change. */
function fingerprint_(steps, approved) {
  const text = JSON.stringify(steps.map(s => [s.step, s.action, s.field, s.value, approved.indexOf(s.action) >= 0]));
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return "F" + (h >>> 0).toString(16);
}

/** Menu: exactly one hourly trigger for runWorkflows. */
function installHourlyTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "runWorkflows").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("runWorkflows").timeBased().everyHours(1).create();
  console.log("runWorkflows() will run every hour.");
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Workflows")
    .addItem("Validate workflows", "validateWorkflows")
    .addItem("Run workflows", "runWorkflows")
    .addItem("Install the hourly trigger", "installHourlyTrigger")
    .addToUi();
}
