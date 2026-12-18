# Project 45 — Appointment Scheduling Assistant

A scheduling assistant that reads your Google Calendar and proposes up to three appointment times for each request: inside working hours, on the slot grid, with a buffer around every meeting, on different days and never overlapping a time already offered to someone else. The proposals are written into the request row for you to offer. Nothing is booked.

## Architecture

- **Settings and range** — From tomorrow for Days Ahead days. (input: Scheduling Settings; output: Working hours, slot, buffer, days)
- **Busy times** — All-day events included. (input: Calendar; output: [{ start, end }])
- **Free times** — Buffer around each event. (input: Busy times; output: Free windows)
- **Options** — Grid, preference, one per day, no clash. (input: Free windows, request; output: Up to 3 times)
- **Request rows** — Nothing booked. (input: Options; output: Status, options, notes)

## Code walkthrough

### 1. Free times with a buffer (Code.gs lines 98–114)

```javascript
function freeTimes(busy, settings, from, to) {
  const out = [];
  const buf = settings.buffer * 60000;
  for (let d = new Date(from); d < to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (settings.workingDays.indexOf(d.getDay()) < 0) continue;
    let windows = [{ start: at_(d, settings.dayStart), end: at_(d, settings.dayEnd) }];
    busy.forEach(b => {
      const bs = b.start.getTime() - buf, be = b.end.getTime() + buf;
      windows = windows.flatMap(w => {
        if (be <= w.start.getTime() || bs >= w.end.getTime()) return [w];
        const parts = [];
        if (bs > w.start.getTime()) parts.push({ start: w.start, end: new Date(bs) });
        if (be < w.end.getTime()) parts.push({ start: new Date(be), end: w.end });
        return parts;
      });
    });
    windows.forEach(w => out.push(w));
```

Each working day starts as one window from Day Start to Day End. Every busy time, widened by the buffer on both sides, is cut out of the windows: a window it misses stays, one it overlaps keeps the part before and the part after. An all-day event covers the whole day, so nothing is left.

- **Why:** Free time is what remains after removing busy time; the buffer gives you time to prepare and travel.
- **Input:** Tue: stand-up 09:00–10:00, review 13:00–14:30
- **Output:** 10:15–12:45 and 14:45–17:00
- **Watch out:** Skipping all-day events would offer times during a workshop or holiday.
- **Modify it:** Allow different hours on Fridays.

### 2. Options on the grid (Code.gs lines 120–130)

```javascript
function optionsFor(req, free, taken, settings) {
  const options = [], days = [];
  const step = settings.slotMinutes * 60000, len = req.minutes * 60000, buf = settings.buffer * 60000;
  for (const w of free) {
    if (options.length === APPT_CONFIG.options) break;
    const day = day_(w.start);
    if (w.start < req.earliest || w.start >= req.latestEnd || days.indexOf(day) >= 0) continue;
    const gridStart = at_(w.start, settings.dayStart).getTime();
    for (let t = gridStart + Math.ceil((w.start.getTime() - gridStart) / step) * step; t + len <= w.end.getTime(); t += step) {
      if (!fitsPreference(new Date(t), req.preferred)) continue;
      const clash = taken.concat(options).some(o => t < o.end.getTime() + buf && t + len > o.start.getTime() - buf);
```

Free windows are walked in order, skipping days outside the request's dates and days that already have an option. The first start is rounded up to the slot grid; each start must leave room for the full length, match the preferred part of the day and not clash with any time already taken or offered, including the buffer.

- **Why:** Options on different days give the person a real choice; the grid keeps times tidy.
- **Input:** Dana, 45 min, any
- **Output:** Tue 11:30, Thu 12:00, Fri 09:00
- **Watch out:** Testing clashes without the buffer proposes back-to-back meetings.
- **Modify it:** Allow two options on the same day.

### 3. Keep earlier proposals reserved (Code.gs lines 147–151)

```javascript
function reservedTimes(rows) {
  const out = [];
  rows.forEach(r => {
    if (!String(r[7]).trim()) return;
    [r[8], r[9], r[10]].forEach(v => { if (v instanceof Date) out.push({ start: v, end: new Date(v.getTime() + Number(r[3]) * 60000) }); });
```

Rows that already have a Status were handled on an earlier run. Their option times, with the request's length, go into the taken list, so new requests never get a time someone else may accept.

- **Why:** The calendar does not know about proposals yet; the sheet does.
- **Input:** Keiko: Tue 10:30, Thu 16:30, 30 min
- **Output:** Two reserved intervals
- **Watch out:** Without it Dana would be offered Keiko's time.
- **Modify it:** Ignore reservations older than a week.

### 4. Write the result into the row (Code.gs lines 57–59)

```javascript
    sh.getRange(i + 2, 8, 1, 5).setValues([out]);
  });
  if (rows.length) sh.getRange(2, 9, rows.length, APPT_CONFIG.options).setNumberFormat(APPT_CONFIG.cellFormat);
```

Status, the three option cells and Notes are written in one call per row. Option cells hold real dates, shown with a date format, so they can be read back as reservations and later turned into events.

- **Why:** Dates stay dates; the format is only how they look.
- **Input:** [Proposed, Date, Date, Date, ""]
- **Output:** H:L of the row
- **Watch out:** Writing the options as text would make them impossible to reserve or book later.
- **Modify it:** Write the options as text in a fourth column for email.

### 5. Settings in sheet language (Code.gs lines 171–183)

```javascript
function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const s = {
    calendarId: String(map["Calendar ID"] || "").trim(),
    dayStart: minutesOf_(map["Day Start"]),
    dayEnd: minutesOf_(map["Day End"]),
    slotMinutes: Number(map["Slot Minutes"]),
    buffer: Number(map["Buffer Minutes"] || 0),
    daysAhead: Number(map["Days Ahead"]),
    workingDays: String(map["Working Days"] || "Mon, Tue, Wed, Thu, Fri").split(",").map(x => DAY_NAMES.indexOf(x.trim().slice(0, 3))).filter(n => n >= 0),
  };
  if (s.dayEnd <= s.dayStart) throw new Error("Day End must be after Day Start.");
```

Times can be typed as 09:00 or entered as time values; both become minutes after midnight. Working Days are day names separated by commas. Impossible settings stop the run.

- **Why:** People edit settings, not code.
- **Input:** Day End: 08:00
- **Output:** Error: Day End must be after Day Start.
- **Watch out:** A typo like Monday-Friday silently leaves only Mondays; investigation 1 shows it.
- **Modify it:** Accept 9am as a time.

## Guided build

1. **Look at the week** — Open Scheduling Settings, Appointment Requests and the Calendar tab. Expected: Which day has no free time at all? Checkpoint: Settings and requests are loaded
2. **Find the free times** — Write freeTimes(). Click Check Step: it runs listFreeTimes. Expected: Seven free times from Tuesday to Friday. Checkpoint: Free times are right
3. **Choose options** — Write optionsFor(). Click Check Step: it proposes times. Expected: Options for Dana, Luis and Priya (Dana may still be offered Keiko's time: that is the next step). Checkpoint: Options are proposed
4. **Reserve earlier proposals** — Write reservedTimes(). Click Check Step. Expected: Dana is not offered Keiko's Tuesday 10:30. Checkpoint: Every row is right
5. **Run it again** — Click Check Step: it proposes twice. Expected: Nothing changes on the second run. Checkpoint: Repeated runs change nothing

## Reflection

- How long does finding a time take you today?
- How much buffer do you need between meetings?
- Should the script ever book directly?
- How would you handle two calendars?
- What would you tell someone who gets no options?

