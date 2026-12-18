# Project 45 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build an appointment assistant with Google Calendar and Apps Script: free times with buffers, three fair options per request, and nothing booked until you decide.

**Learning objectives**

- Read busy times
- Calculate free times
- Choose options without clashes
- Propose, never book

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 45
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.
- Expected result verified: With the sample data the calendar for Tuesday 17 to Saturday 21 March has a stand-up, a client review, an all-day workshop on Wednesday, budget planning, a 1:1, a lunch and learn and the quarter close. Keiko already has two proposed times. Proposing times gives Dana three options on three days, Luis and Priya one each because their preferences are narrow, Omar none because Wednesday is taken by the workshop, and asks you to check Ivan's 300-minute request.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Scrolling the calendar. Expected: The preview paragraph.
2. **The week** — Show: Calendar tab. Click: Run tab → Calendar. Explain: Seven events. Expected: The simulated calendar.
3. **Free times** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Cut out busy time. Expected: freeTimes highlighted.
4. **List free times** — Show: Run tab. Click: Function menu → List free times → Run. Highlight: card 1. Explain: Seven windows. Expected: Free Times.
5. **Options** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Grid, preference, clash. Expected: optionsFor highlighted.
6. **Propose** — Show: Run tab. Click: Function menu → Propose times for new requests → Run. Highlight: card 4. Explain: Options in the rows. Expected: Appointment Requests.
7. **No buffer** — Show: Experiment 1. Click: Experiments → No buffer. Highlight: card 2. Explain: Back-to-back. Expected: Dana at 11:00.
8. **Reservations** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Never twice. Expected: reservedTimes highlighted.
9. **Debug** — Show: Investigation 3. Click: Debugging → A time during the workshop. Highlight: card 1. Explain: All-day events. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the scheduling assistant. Explain: Offer emails. Expected: The prompt with your code.

**Closing takeaway.** We've built an appointment assistant that proposes without booking. Next, we'll create and update approved events from a sheet.

**Optional extension.** Show the larger dataset: a request with Latest before Earliest.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an appointment assistant with Google Calendar and Apps Script: free times with buffers, three fair options per request, and nothing booked until you decide.
- Problem: Finding a time for a client means scrolling through the calendar, forgetting the break between meetings, and sometimes offering the same slot to two people. Typing three options into every email takes longer than the meeting.
- Who uses it: Consultants, advisers, recruiters, teachers with office hours and anyone who offers appointments.

### Architecture — Learn tab, about 2 min

- Click the Settings and range stage: From tomorrow for Days Ahead days.
- Click the Busy times stage: All-day events included.
- Click the Free times stage: Buffer around each event.
- Click the Options stage: Grid, preference, one per day, no clash.
- Click the Request rows stage: Nothing booked.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Appointment Requests sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.
- Data: Run setupScheduling() once: it creates Scheduling Settings and Appointment Requests with one practice request. Leave Calendar ID blank for your main calendar.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the week: Open Scheduling Settings, Appointment Requests and the Calendar tab. Expected: Which day has no free time at all?
- Step 2 — Find the free times: Write freeTimes(). Click Check Step: it runs listFreeTimes. Expected: Seven free times from Tuesday to Friday.
- Step 3 — Choose options: Write optionsFor(). Click Check Step: it proposes times. Expected: Options for Dana, Luis and Priya (Dana may still be offered Keiko's time: that is the next step).
- Step 4 — Reserve earlier proposals: Write reservedTimes(). Click Check Step. Expected: Dana is not offered Keiko's Tuesday 10:30.
- Step 5 — Run it again: Click Check Step: it proposes twice. Expected: Nothing changes on the second run.

### Code explanation — Code tab, about 4 min

- Card 1 Free times with a buffer (Code.gs lines 98–114): Free time is what remains after removing busy time; the buffer gives you time to prepare and travel.
- Card 2 Options on the grid (Code.gs lines 120–130): Options on different days give the person a real choice; the grid keeps times tidy.
- Card 3 Keep earlier proposals reserved (Code.gs lines 147–151): The calendar does not know about proposals yet; the sheet does.
- Card 4 Write the result into the row (Code.gs lines 57–59): Dates stay dates; the format is only how they look.
- Card 5 Settings in sheet language (Code.gs lines 171–183): People edit settings, not code.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the calendar for Tuesday 17 to Saturday 21 March has a stand-up, a client review, an all-day workshop on Wednesday, budget planning, a 1:1, a lunch and learn and the quarter close. Keiko already has two proposed times. Proposing times gives Dana three options on three days, Luis and Priya one each because their preferences are narrow, Omar none because Wednesday is taken by the workshop, and asks you to check Ivan's 300-minute request.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Every request gets the right result — Options, no times and check request.
- The calendar is never changed — Read-only.
- Free times are right — Working hours minus busy times.
- Impossible working hours stop the run — Fail before writing.

### Debugging — Debug tab, about 3 min

- Open Nobody gets a time. Scenario: Someone typed Working Days as Monday-Friday. Since then every new request says No times available.
- Click Run the Broken Application. Actual: Ran without an error, but every new request is No times available, although the calendar has free time on Tuesday, Thursday and Friday.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Validate Working Days and log the days the script understood.

### Independent extension — Overview tab, about 1 min

- Draft the offer email: Add prepareOfferDrafts(): for each Proposed row without a draft, create a Gmail draft to the requester listing the options as text, and write the draft ID into a new Offer Draft column.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupScheduling.
5. Run proposeAppointments and complete the read-only authorization.
6. Compare the options with your calendar.
7. Check that no event was created.
8. Clear the practice row.

## Publication resources

**Video title:** Google Apps Script Tutorial — Find Free Appointment Times in Google Calendar

**Alternative title:** Propose Appointment Slots from Google Calendar with Apps Script

**Thumbnail concept:** A week calendar with grey busy blocks and three green proposed slots, text "3 fair options, nothing booked".

**YouTube description:**

```text
A scheduling assistant that reads your Google Calendar and proposes up to three appointment times for each request: inside working hours, on the slot grid, with a buffer around every meeting, on different days and never overlapping a time already offered to someone else. The proposals are written into the request row for you to offer. Nothing is booked.

In this lesson you will:
• Read busy times
• Calculate free times
• Choose options without clashes
• Propose, never book

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/45-appointment-scheduling-assistant/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-045-appointment-scheduling-assistant

Chapters (add timestamps after recording):
00:00 Finding a time by hand
00:00 Reading busy times
00:00 Free times and buffers
00:00 The slot grid
00:00 Preferences and days
00:00 Reserving proposals
00:00 Writing the options
00:00 Debug the all-day event
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Appointment Scheduling Assistant. Finding a time for a client means scrolling through the calendar, forgetting the break between meetings, and sometimes offering the same slot to two people. In about 9 minutes you will read busy times and propose, never book. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/45-appointment-scheduling-assistant/ #GoogleAppsScript #Automation
```

