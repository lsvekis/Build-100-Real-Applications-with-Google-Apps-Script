/**
 * Project 89 — Scheduled Multi-Service Automation System.
 *
 * An hourly job with three steps: collect order emails from Gmail into the
 * Orders sheet, summarize them per day, and prepare one digest draft per day
 * for the manager. One trigger, one run at a time (LockService), a pause
 * switch, a batch limit so a run never grows too long, a Runs log, and a
 * retry policy: only safe, repeatable reads are retried automatically, with
 * growing waits; a step that creates something is tried once and resumed on
 * the next run. Nothing is sent.
 */
const JOB = {
  handler: "runJob",
  everyHours: 1,
  query: "label:orders newer_than:2d",
  maxPerRun: 4,
  digestHour: 8,
  attempts: 3,
  baseWaitMs: 1000,
  orderSheet: "Orders",
  summarySheet: "Summary",
  runSheet: "Runs",
  settingsSheet: "Settings",
};
const TRANSIENT = /timed out|temporarily|try again|too many times|service unavailable|rate limit/i;
const ORDER = /Order #(\d+).*\$([\d,]+\.\d\d)/;

/** Adds the Automation menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Automation")
    .addItem("Run now", "runJob")
    .addItem("Install the hourly trigger", "installTrigger")
    .addItem("Remove the trigger", "removeTrigger")
    .addToUi();
}

/** Trigger and menu: the three steps in order, one run at a time, stopping at the first failure. */
function runJob() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) {
    console.log("Skipped: the previous run is still working.");
    return "skipped";
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const settings = readSettings_(ss);
    if (settings.paused) {
      console.log("Paused: Settings says Paused = Yes. Nothing was done.");
      return "paused";
    }
    const now = new Date();
    const ctx = { ss: ss, settings: settings, now: now, runId: "run-" + Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyyMMdd-HHmm") };
    const steps = [["collect", collect_], ["summarize", summarize_], ["digest", digest_]];
    for (let i = 0; i < steps.length; i++) {
      const name = steps[i][0];
      try {
        const out = steps[i][1](ctx);
        logRun_(ctx, name, "Success", out.attempts || 1, out.detail);
      } catch (e) {
        logRun_(ctx, name, "Failed", e.attempts || 1, e.message);
        console.log(ctx.runId + " stopped at " + name + ": " + e.message + " The next run starts again from the first step; finished work is kept.");
        return "failed";
      }
    }
    console.log(ctx.runId + " finished: " + steps.map(s => s[0]).join(", ") + ".");
    return "ok";
  } finally {
    lock.releaseLock();
  }
}

/** Step 1: new order emails become Orders rows, oldest first, at most maxPerRun per run. Gmail is only read. */
function collect_(ctx) {
  const sh = ctx.ss.getSheetByName(JOB.orderSheet);
  const known = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { known[r[0]] = true; });
  const search = withRetry_(() => GmailApp.search(JOB.query));
  const fresh = [];
  search.value.forEach(t => t.getMessages().forEach(m => { if (!known[m.getId()]) fresh.push(m); }));
  fresh.sort((a, b) => a.getDate() - b.getDate());
  const batch = fresh.slice(0, JOB.maxPerRun);
  batch.forEach(m => {
    const p = ORDER.exec(m.getSubject());
    sh.appendRow([m.getId(), m.getDate(), p ? "#" + p[1] : "", m.getFrom(), p ? Number(p[2].replace(/,/g, "")) : "", p ? "New" : "Check: no order number or amount"]);
  });
  const left = fresh.length - batch.length;
  return { attempts: search.attempts, detail: batch.length + " new order email(s)" + (left ? "; " + left + " left for the next run" : "") };
}

/** Step 2: orders and totals per day, rewritten from the Orders sheet. */
function summarize_(ctx) {
  const tz = Session.getScriptTimeZone();
  const by = {}, days = [];
  ctx.ss.getSheetByName(JOB.orderSheet).getDataRange().getValues().slice(1).forEach(r => {
    if (typeof r[4] !== "number") return;
    const day = Utilities.formatDate(r[1], tz, "yyyy-MM-dd");
    if (!by[day]) { const start = new Date(r[1].getTime()); start.setHours(0, 0, 0, 0); by[day] = { start: start, orders: 0, total: 0 }; days.push(day); }
    by[day].orders++;
    by[day].total += r[4];
  });
  days.sort();
  const table = [["Day", "Orders", "Total"]].concat(days.map(d => [by[d].start, by[d].orders, Math.round(by[d].total * 100) / 100]));
  let sh = ctx.ss.getSheetByName(JOB.summarySheet);
  if (!sh) sh = ctx.ss.insertSheet(JOB.summarySheet);
  sh.clearContents();
  sh.getRange(1, 1, table.length, 3).setValues(table);
  return { detail: days.length + " day(s) summarized" };
}

/** Step 3: one digest draft per day after digestHour. Not retried: it creates something. */
function digest_(ctx) {
  const tz = Session.getScriptTimeZone();
  const day = Utilities.formatDate(ctx.now, tz, "yyyy-MM-dd");
  const props = PropertiesService.getScriptProperties();
  if (Number(Utilities.formatDate(ctx.now, tz, "H")) < JOB.digestHour) return { detail: "before " + JOB.digestHour + ":00; no digest yet" };
  if (props.getProperty("digest:" + day)) return { detail: "digest for " + day + " already prepared" };
  const yesterday = Utilities.formatDate(new Date(ctx.now.getTime() - 86400000), tz, "yyyy-MM-dd");
  const row = ctx.ss.getSheetByName(JOB.summarySheet).getDataRange().getValues()
    .find(r => (r[0] instanceof Date ? Utilities.formatDate(r[0], tz, "yyyy-MM-dd") : String(r[0])) === yesterday);
  const text = row ? row[1] + " order(s), total $" + Number(row[2]).toFixed(2) : "no orders";
  GmailApp.createDraft(ctx.settings.manager, "Orders digest " + yesterday, "Good morning,\n\nYesterday (" + yesterday + "): " + text + ".\n\nThe Summary sheet has every day.\n\nOrders automation");
  props.setProperty("digest:" + day, ctx.runId);
  return { detail: "digest draft for " + yesterday + " prepared" };
}

/** Runs fn, retrying only transient errors, waiting baseWaitMs, then twice as long. Returns { value, attempts }. */
function withRetry_(fn) {
  for (let attempt = 1; ; attempt++) {
    try {
      return { value: fn(), attempts: attempt };
    } catch (e) {
      if (!TRANSIENT.test(e.message) || attempt >= JOB.attempts) {
        e.attempts = attempt;
        throw e;
      }
      Utilities.sleep(JOB.baseWaitMs * Math.pow(2, attempt - 1));
    }
  }
}

function logRun_(ctx, step, result, attempts, detail) {
  ctx.ss.getSheetByName(JOB.runSheet).appendRow([ctx.now, ctx.runId, step, result, attempts, detail]);
}

/** Menu: exactly one hourly trigger for runJob (extra copies are removed). */
function installTrigger() {
  const mine = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === JOB.handler);
  mine.slice(1).forEach(t => ScriptApp.deleteTrigger(t));
  if (mine.length) {
    console.log("One " + JOB.handler + " trigger kept; " + (mine.length - 1) + " extra removed.");
    return mine.length - 1;
  }
  ScriptApp.newTrigger(JOB.handler).timeBased().everyHours(JOB.everyHours).create();
  console.log("Installed a trigger: " + JOB.handler + " every " + JOB.everyHours + " hour(s).");
  return 1;
}

/** Menu: removes every runJob trigger. */
function removeTrigger() {
  const mine = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === JOB.handler);
  mine.forEach(t => ScriptApp.deleteTrigger(t));
  console.log("Removed " + mine.length + " trigger(s).");
  return mine.length;
}

/** Settings: Manager Email and Paused (Yes/No). */
function readSettings_(ss) {
  const s = {};
  ss.getSheetByName(JOB.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = String(r[1]).trim(); });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s["Manager Email"] || "")) throw new Error("Manager Email on the Settings sheet is not a valid address. Nothing was done.");
  return { manager: s["Manager Email"], paused: /^yes$/i.test(s["Paused"] || "") };
}
