# Project 89 — Scheduled Multi-Service Automation System

A scheduled job that coordinates Gmail, Sheets, Script Properties, LockService and a time-driven trigger. Every hour it collects new order emails into an Orders sheet, summarizes orders per day and, once a day after 8:00, prepares a digest draft for the manager. It is built to be left alone: exactly one trigger, one run at a time, a pause switch, a batch limit per run, a Runs log with attempts, and a retry policy that retries only safe reads with growing waits. A step that creates something is tried once and resumed on the next run. Nothing is sent.

## Architecture

- **One run, not paused** — Skipped or paused runs say so. (input: Trigger; output: Run ID)
- **Steps in order** — Stop at the first failure. (input: Step list; output: Runs rows)
- **Collect a batch** — Oldest first, 4 per run. (input: Gmail; output: Orders rows)
- **Retry safe reads** — 1 s, 2 s, then give up. (input: Transient error; output: Another attempt)
- **Once-a-day draft** — Never retried. (input: Summary; output: Gmail draft)

## Code walkthrough

### 1. One run at a time, and a pause switch (Code.gs lines 38–52)

```javascript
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
```

tryLock(1000) gives up after a second if another run holds the script lock, so overlapping triggers or a manual click never run the steps twice in parallel. Paused = Yes on the Settings sheet stops the job without touching the trigger. Each run gets an ID from the time.

- **Why:** Operators need a safe way to stop a job, and a slow run must never overlap the next one.
- **Input:** Paused = No, lock free
- **Output:** run-20260316-0900
- **Watch out:** Without the lock, two runs can collect the same emails before either writes them.
- **Modify it:** Pause the job (Experiment 1).

### 2. Steps in order, stop at the first failure (Code.gs lines 53–62)

```javascript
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
```

Each step runs in turn and its result is appended to Runs with the attempts it took. If a step fails, it is logged, later steps are skipped and the run ends; the next run starts again from the first step, and finished work (collected orders, the day's digest) is recognized and not repeated.

- **Why:** Later steps depend on earlier ones; a digest built from a failed collection would be wrong.
- **Input:** collect fails after 3 attempts
- **Output:** run-20260316-0900 stopped at collect: Service unavailable: try again later The next run starts again from the first step; finished work is kept.
- **Watch out:** Swallowing the error and continuing hides the failure.
- **Modify it:** Report the last run (Exercise 3).

### 3. A batch, oldest first (Code.gs lines 73–81)

```javascript
function collect_(ctx) {
  const sh = ctx.ss.getSheetByName(JOB.orderSheet);
  const known = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { known[r[0]] = true; });
  const search = withRetry_(() => GmailApp.search(JOB.query));
  const fresh = [];
  search.value.forEach(t => t.getMessages().forEach(m => { if (!known[m.getId()]) fresh.push(m); }));
  fresh.sort((a, b) => a.getDate() - b.getDate());
  const batch = fresh.slice(0, JOB.maxPerRun);
```

Messages already in Orders are skipped by message ID. The rest are sorted oldest first and only maxPerRun are taken; the detail says how many are left for the next run.

- **Why:** A backlog after a weekend must not make one run hit the execution time limit; small batches finish and the next run continues.
- **Input:** 5 new emails, maxPerRun 4
- **Output:** 4 new order email(s); 1 left for the next run
- **Watch out:** Taking newest first can leave the oldest orders waiting forever.
- **Modify it:** A bigger batch (Experiment 2).

### 4. Retry only what is safe and transient (Code.gs lines 127–136)

```javascript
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
```

fn runs; if it throws an error whose message looks temporary (timed out, try again, too many times, service unavailable, rate limit) and attempts are left, the script waits 1 s, then 2 s, and tries again. Any other error, or the last failure, is rethrown with the number of attempts.

- **Why:** Brief outages are common and a search can safely be repeated. Bad IDs or missing permissions will never succeed, so retrying them only wastes time.
- **Input:** Service unavailable twice, then success
- **Output:** { value, attempts: 3 }
- **Watch out:** Wrapping createDraft in withRetry_ could create two drafts if the first actually succeeded.
- **Modify it:** Make the search flaky (Experiment 3).

### 5. A once-a-day draft, never retried (Code.gs lines 111–122)

```javascript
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
```

After digestHour, the step checks the digest:<day> property; if it is missing, one draft is prepared and the property is set. The step is not wrapped in withRetry_: if the draft fails, the run stops and the next hourly run tries once more.

- **Why:** Something that creates or sends must happen once; the next run is the retry, after a person can see the failure in Runs.
- **Input:** 09:00, no digest:2026-03-16
- **Output:** Orders digest 2026-03-15 draft
- **Watch out:** Setting the property before creating the draft would skip the day if the draft fails.
- **Modify it:** Digest later in the day (Experiment 4).

## Guided build

1. **Look at the job** — Open Settings, Orders, Runs and the Gmail tab. Expected: Is the job paused? Checkpoint: The sheets are loaded
2. **Retries** — Write withRetry_(). Click Check Step. Expected: A flaky search succeeds on attempt 3. Checkpoint: Transient errors are retried
3. **The daily digest** — Write digest_(). Click Check Step. Expected: run-20260316-0900 finished: collect, summarize, digest. Checkpoint: One digest per day
4. **Exactly one trigger** — Write installTrigger(). Click Check Step. Expected: One hourly trigger, extras removed. Checkpoint: One trigger

## Reflection

- Which of your scheduled scripts could overlap?
- Which steps are safe to retry?
- How big can a backlog get after a weekend?
- Who should be able to pause the job?
- How would you know it stopped?

