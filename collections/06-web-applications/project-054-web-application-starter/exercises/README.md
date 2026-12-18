# Project 54 — Guided exercises

## 1. Requests and deployments (understand)

**Objective:** Explain how a web app is reached.

**Instructions:** Read Code.gs and the Deploy as a web app section of the Install guide, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which function has the event object e?
2. Where do query string values arrive?
3. One URL is for testing by editors.

<details><summary>Solution</summary>

doGet(e); e.parameter.page; /dev (test deployments).

**Why:** /exec runs a fixed version; /dev runs the latest saved code for editors only.

</details>

## 2. Rename the hub (modify)

**Objective:** Change the configuration.

**Instructions:** Call the app Project Hub by changing APP only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The tab title Home · Project Hub.

**Hints:**

1. Look at the top of Code.gs.
2. APP.title.
3. "Project Hub".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  title: "Team Hub",
```

with:

```javascript
  title: "Project Hub",
```

**Why:** One setting, every page.

</details>

## 3. A Contact page (build)

**Objective:** Add a page to the web app.

**Instructions:** Add contact: "Contact" to APP.pages and a block in Page.html (before the Page not found block) with <h1>Contact</h1> and a sentence.

**Starting point:** the complete solution with the `sample` data

**Expected result:** ?page=contact shows Contact · Team Hub.

**Hints:**

1. APP.pages controls the links and what pageFrom() accepts.
2. Copy the About block in Page.html.
3. <? } else if (page === "contact") { ?>

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  pages: { home: "Home", schedule: "Schedule", about: "About" },
```

with:

```javascript
  pages: { home: "Home", schedule: "Schedule", about: "About", contact: "Contact" },
```

In `Page.html` replace:

```javascript
      <? } else { ?>
      <h1>Page not found</h1>
```

with:

```javascript
      <? } else if (page === "contact") { ?>
      <h1>Contact</h1>
      <p>Questions about <?= app ?>? Ask in the team chat.</p>
      <? } else { ?>
      <h1>Page not found</h1>
```

**Why:** A page is a key in APP.pages plus a block in the layout.

</details>

## 4. Test an empty ?page= (test)

**Objective:** Protect pageFrom() with a test.

**Instructions:** Add a test: pageFrom({ parameter: { page: "" } }) returns "home". Verify runs your tests on the real code and on a version that treats an empty value as unknown.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. …/exec?page= sends an empty string.
2. assertEqual_(pageFrom({ parameter: { page: "" } }), "home").
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("page names ignore capitals and spaces"
```

with:

```javascript
    test_("an empty page value means the home page", () => {
      assertEqual_(pageFrom({ parameter: { page: "" } }), "home");
    }),
    test_("page names ignore capitals and spaces"
```

**Why:** Addresses are typed by people; test the odd ones.

</details>

## 5. Filter by host (extend)

**Objective:** Read a second parameter.

**Instructions:** ?page=schedule&host=Ana shows only Ana's sessions. Give getSessions() a host parameter (any capitals) and pass e.parameter.host from doGet() safely.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 1 upcoming sessions for Ana; 4 without host.

**Hints:**

1. (e && e.parameter && e.parameter.host).
2. Filter before sorting.
3. Compare lower-cased, trimmed names.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  template.sessions = page === "schedule" ? getSessions() : [];
```

with:

```javascript
  template.sessions = page === "schedule" ? getSessions(e && e.parameter && e.parameter.host) : [];
```

In `Code.gs` replace:

```javascript
function getSessions() {
```

with:

```javascript
function getSessions(host) {
```

In `Code.gs` replace:

```javascript
    .filter(r => r[SC.date] instanceof Date && r[SC.date] >= today && String(r[SC.session]).trim())
```

with:

```javascript
    .filter(r => r[SC.date] instanceof Date && r[SC.date] >= today && String(r[SC.session]).trim())
    .filter(r => !host || String(r[SC.host]).trim().toLowerCase() === String(host).trim().toLowerCase())
```

**Why:** Query parameters are text from the visitor: tidy them and never trust them.

</details>

## Debugging investigations

### Every link shows the home page

After someone tidied navLinks(), clicking Schedule or About always shows the Home page. The address bar changes, but the page does not.

**Expected:** …/exec?page=schedule shows the schedule

**Actual:** The links go to …/exec?Page=schedule and the Home page appears every time.

**Symptoms:**

- Typing ?page=schedule by hand works
- Every link shows Home
- No error

**Hints:**

1. Compare the link's parameter name with what pageFrom() reads.
2. Are query parameter names case-sensitive?
3. Look at e.parameter in the trace.

<details><summary>Cause and fix</summary>

The links send Page=, but pageFrom() reads e.parameter.page; parameter names are case-sensitive

Query parameter names must match exactly. Build links and read parameters from the same constant or function.

**Prevention:** Keep the test that checks links[0].href.

</details>

### Today's sessions are missing

After a change to getSessions(), the stand-up at 15:30 today no longer appears, and What's next? names tomorrow's design review.

**Expected:** Next: Weekly stand-up, Mon 16 Mar 15:30, Room 1

**Actual:** Next: Design review, Tue 17 Mar 10:00, Room 2

**Symptoms:**

- Only sessions dated today disappear
- Tomorrow's sessions are fine
- No error

**Hints:**

1. What time is stored in a date-only cell?
2. today_() is also midnight.
3. Is midnight > midnight?

<details><summary>Cause and fix</summary>

Dates are midnight values, so a session today equals today_() and > excludes it; it needs >=

Compare dates at midnight with >= when "today" should count.

**Prevention:** Add a test with a session dated today.

</details>

### doGet fails in the editor

After a shortcut in pageFrom(), the web app still works, but clicking Run on doGet in the editor stops with a TypeError.

**Expected:** The Home page

**Actual:** TypeError: Cannot read properties of undefined (reading 'parameter') — an exception when doGet runs without a request.

**Symptoms:**

- Only when run from the editor or a test
- The deployed app works
- The error names parameter

**Hints:**

1. Who passes e to doGet()?
2. What is e when you click Run?
3. Look at the guard in the solution.

<details><summary>Cause and fix</summary>

Only a real request passes an event object; from the editor e is undefined, so e.parameter throws

Guard every use of e so doGet() can also be run and tested without a request.

**Prevention:** Keep the test pageFrom(undefined) === "home".

</details>

## Experiments

1. **A coffee chat this morning** — Append 2026-03-16, 11:00, Coffee chat, Kitchen, Ben. Predict: A session today at 11:00 is added. What does What's next? answer? Expected: Next: Coffee chat, Mon 16 Mar 11:00, Kitchen
2. **Another name** — Set APP.title to "Project Hub". Predict: APP.title becomes Project Hub. What is the Home page's tab title? Expected: The header and the title change.
3. **A new page key** — Add faq: "FAQ" to APP.pages. Predict: faq: "FAQ" is added to APP.pages. What appears on every page? Expected: A link to ?page=faq (its content still needs a block in Page.html).
4. **No room for the stand-up** — Clear Schedule!D4. Predict: The stand-up's Room cell is cleared. What does What's next? say for the room? Expected: Next: Weekly stand-up, Mon 16 Mar 15:30, To be confirmed
5. **Long dates** — Set APP.dateFormat to "d MMMM". Predict: APP.dateFormat becomes "d MMMM". How does the stand-up's date read? Expected: Next: Weekly stand-up, 16 March 15:30, Room 1
