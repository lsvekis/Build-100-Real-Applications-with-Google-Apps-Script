# Project 85 — Project Management and Status Reporting System

A project tracker with weekly status reports. Projects and milestones live in two sheets. One function works out each project's progress, next milestone, overdue milestones and a health word (On track, At risk, Overdue, Complete, On hold or Check). Another writes one status report document per week into a Drive folder and records it in a Report Log, so running it again the same week creates nothing. A weekly trigger can do both under a lock. Nothing is shared or sent.

## Architecture

- **Join projects and milestones** — By Project ID; unknown IDs are reported. (input: Two sheets; output: Projects with milestones)
- **Progress and dates** — By calendar day. (input: Milestones; output: Done %, next, overdue, soon)
- **Health rules** — First matching rule wins. (input: Project and stats; output: One health word)
- **One report per week** — Log first, folder checked first. (input: Week key; output: Status report document)
- **Weekly run** — One run at a time. (input: Trigger; output: Health and report)

## Code walkthrough

### 1. Join two sheets by ID (Code.gs lines 50–65)

```javascript
function readProjects_(ss, today) {
  const projects = [];
  const byId = {};
  ss.getSheetByName(PM.projectSheet).getDataRange().getValues().forEach((r, i) => {
    const id = String(r[PC.id]).trim();
    if (i === 0 || !id) return;
    const p = { row: i + 1, id: id, name: r[PC.name], owner: r[PC.owner], due: r[PC.due], status: String(r[PC.status]).trim(), milestones: [] };
    projects.push(p);
    byId[id] = p;
  });
  const unknown = [];
  ss.getSheetByName(PM.milestoneSheet).getDataRange().getValues().slice(1).forEach(r => {
    const id = String(r[MC.project]).trim();
    if (!id) return;
    if (!byId[id]) { if (unknown.indexOf(id) < 0) unknown.push(id); return; }
    byId[id].milestones.push({ name: r[MC.name], due: r[MC.due], completed: r[MC.completed], owner: r[MC.owner] });
```

Projects are read first and indexed by ID. Each milestone row then finds its project with byId[id]. A milestone that names an unknown project is collected and reported instead of silently dropped.

- **Why:** Two simple sheets are easier to edit than one sheet with milestones squeezed into cells.
- **Input:** Milestone P-9 Kick-off
- **Output:** reported: 1 milestone row names an unknown project
- **Watch out:** A typo in Project ID would otherwise make a milestone vanish from every report.
- **Modify it:** List projects that need attention (Exercise 3).

### 2. Next, overdue and soon by calendar day (Code.gs lines 75–85)

```javascript
function stats_(milestones, today) {
  const todayKey = dayKey_(today);
  const soonKey = dayKey_(addDays_(today, PM.horizonDays));
  const open = milestones.filter(m => !(m.completed instanceof Date));
  open.sort((a, b) => dayKey_(a.due) < dayKey_(b.due) ? -1 : 1);
  return {
    total: milestones.length,
    percent: milestones.length ? Math.round(100 * (milestones.length - open.length) / milestones.length) : 0,
    next: open.length ? open[0] : null,
    overdue: open.filter(m => dayKey_(m.due) < todayKey),
    soon: open.filter(m => dayKey_(m.due) >= todayKey && dayKey_(m.due) <= soonKey),
```

Open milestones are those without a completed date. They are sorted by due day so the first is the next milestone. Overdue means due before today; soon means due today up to horizonDays ahead.

- **Why:** Status reports are about days, not hours; day keys make the comparison exact in the script's time zone.
- **Input:** P-1: Launch listed before Visual design
- **Output:** next Visual design (20 March)
- **Watch out:** Without the sort the next milestone depends on row order (Investigation 3).
- **Modify it:** Look 14 days ahead (Experiment 4).

### 3. Health rules in a fixed order (Code.gs lines 90–97)

```javascript
function health_(p, s, today) {
  if (p.status === "On hold") return "On hold";
  if (!(p.due instanceof Date)) return "Check: due date missing";
  if (!s.total) return "Check: no milestones";
  if (s.percent === 100) return "Complete";
  if (dayKey_(p.due) < dayKey_(today)) return "Overdue";
  if (s.overdue.length) return "At risk";
  return "On track";
```

Each line is one rule and the first that matches wins: On hold, missing data, Complete, Overdue, At risk, On track. Reading the function top to bottom is reading the policy.

- **Why:** When health is a rule list instead of a colour someone picked, everyone agrees on what At risk means.
- **Input:** P-3 due 15 May, Data migration overdue
- **Output:** At risk
- **Watch out:** Moving Overdue above Complete makes finished projects look late (Exercise 4).
- **Modify it:** Resume an on-hold project (Experiment 3).

### 4. One report per week, folder checked first (Code.gs lines 110–119)

```javascript
  const week = mondayKey_(today);
  const name = "Status report " + week;
  const log = ss.getSheetByName(PM.logSheet);
  // Sheets may turn a typed week into a date, so compare day keys.
  const done = log.getDataRange().getValues().slice(1).filter(r => (r[0] instanceof Date ? dayKey_(r[0]) : String(r[0]).trim()) === week);
  if (done.length) {
    console.log(name + " already exists (" + done[0][1] + "); nothing was created.");
    return done[0][1];
  }
  const folder = reportsFolder_(ss);
```

The week's Monday is the report's key. If Report Log already has it, nothing is created. Otherwise the Reports folder is opened before the document exists, so a bad folder ID stops the run cleanly.

- **Why:** A trigger may run twice, and people click menus twice. The log makes the second run harmless; the early folder check makes a failure leave nothing behind.
- **Input:** Week 2026-03-16 not in the log
- **Output:** one Status report 2026-03-16
- **Watch out:** Without the log check every run adds another report (Investigation 2).
- **Modify it:** Add a Completed section (Exercise 5).

### 5. A weekly run under a lock (Code.gs lines 164–175)

```javascript
function weeklyRun() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("Another run is still working; this run was skipped.");
    return false;
  }
  try {
    updateHealth();
    weeklyReport();
    return true;
  } finally {
    lock.releaseLock();
```

The trigger calls weeklyRun(). It takes the script lock, updates health, creates the report and always releases the lock in finally. If another run holds the lock for 30 seconds, this run is skipped and says so.

- **Why:** A manual click while the trigger is running must not produce two reports or half-written health columns.
- **Input:** Monday 07:00 trigger
- **Output:** health updated, one report
- **Watch out:** Forgetting releaseLock() blocks later runs until the script ends.
- **Modify it:** Report on Fridays (Exercise 2).

## Guided build

1. **Look at the projects** — Open Projects, Milestones and Report Log. Expected: Which project is On hold? Checkpoint: The sheets are loaded
2. **Progress and health** — Write stats_() and health_(). Click Check Step. Expected: Health updated for 5 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 0 to check. Checkpoint: Health is worked out
3. **The weekly report** — Write weeklyReport(). Click Check Step. Expected: Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent. Checkpoint: One report per week
4. **Run it every week** — Write installWeeklyTrigger(); weeklyRun() is given. Click Check Step. Expected: One Monday trigger. Checkpoint: One weekly trigger

## Reflection

- What does At risk mean in your team today?
- Which projects would your rules mark wrongly?
- Who reads the weekly report, and what do they skip?
- Where should the reports be filed?
- What happens if the report is late one week?

