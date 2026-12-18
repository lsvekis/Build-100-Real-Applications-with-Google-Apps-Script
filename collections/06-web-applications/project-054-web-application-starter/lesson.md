# Project 54 — Apps Script Web Application Starter

A first complete Apps Script web app: Team Hub. doGet(e) reads ?page= from the address, evaluates one layout template (Page.html) with shared styles and scripts, and returns Home, Schedule, About or a Page not found page. The Schedule page is built on the server from a sheet; the Home page uses google.script.run to ask the server for the next session. The lesson covers deployment, who the code runs as, who can open it, test deployments and new versions.

## Architecture

- **A request arrives** — Apps Script runs doGet for every visit. (input: …/exec?page=schedule; output: doGet(e))
- **Choose the page** — Missing and unknown values handled. (input: e.parameter.page; output: home, schedule, about or notfound)
- **Read the schedule** — Only upcoming sessions. (input: Schedule sheet; output: Text values)
- **Render the layout** — One layout, three includes. (input: Template values; output: HTML with links)
- **Browser calls the server** — After the page loaded. (input: A button click; output: The next session)

## Code walkthrough

### 1. doGet() returns the page (Code.gs lines 19–32)

```javascript
function doGet(e) {
  const page = pageFrom(e);
  const template = HtmlService.createTemplateFromFile("Page");
  template.app = APP.title;
  template.page = page;
  template.version = APP.version;
  const url = ScriptApp.getService().getUrl();
  template.url = url;
  template.links = navLinks(page, url);
  template.sessions = page === "schedule" ? getSessions() : [];
  template.user = Session.getActiveUser().getEmail();
  return template.evaluate()
    .setTitle(pageTitle(page))
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
```

When someone opens the web app URL, Apps Script calls doGet(e) on the server. It picks the page, fills the template's variables (the app name, the links, the sessions and the visitor's email) and returns the evaluated HtmlOutput with a tab title and a viewport tag so the page fits phones.

- **Why:** One function answers every visit; everything the page shows is decided here.
- **Input:** e.parameter.page = "schedule"
- **Output:** HtmlOutput titled Schedule · Team Hub
- **Watch out:** Returning the template itself instead of evaluate()'s result shows nothing.
- **Modify it:** Add a favicon with setFaviconUrl().

### 2. Route with e.parameter (Code.gs lines 41–44)

```javascript
function pageFrom(e) {
  const value = e && e.parameter && e.parameter.page;
  const key = String(value || "home").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(APP.pages, key) ? key : "notfound";
```

e.parameter holds the query string: ?page=schedule gives { page: "schedule" }. e is undefined when doGet is run from the editor, so every step is guarded. The value is trimmed and lower-cased, and only real keys of APP.pages are accepted; hasOwnProperty() stops names such as constructor from counting as pages.

- **Why:** Anyone can type any address; the app must answer every one sensibly.
- **Input:** ?page=ABOUT, ?page=admin, no parameter
- **Output:** about, notfound, home
- **Watch out:** e.parameter.page without the guard crashes when run from the editor (investigation 3).
- **Modify it:** Accept ?p= as a short form.

### 3. Server data as text (Code.gs lines 62–68)

```javascript
function getSessions() {
  const today = today_();
  const tz = Session.getScriptTimeZone();
  return sheet_().getDataRange().getValues().slice(1)
    .filter(r => r[SC.date] instanceof Date && r[SC.date] >= today && String(r[SC.session]).trim())
    .sort(compareSessions)
    .map(r => toSession(r, tz));
```

Only rows with a real Date today or later and a session name are kept, sorted by date and time, and turned into plain text values. The same function feeds the Schedule page on the server and getNextSession() for the browser.

- **Why:** Text values are safe to print in a template and to send to the browser.
- **Input:** 5 rows
- **Output:** 4 sessions; Planning kickoff (12 Mar) is in the past
- **Watch out:** > instead of >= hides today's sessions (investigation 2).
- **Modify it:** Limit the list to the next 14 days.

### 4. One layout for every page (Page.html lines 11–13)

```javascript
        <? links.forEach(function (link) { ?>
        <a href="<?= link.href ?>" class="<?= link.current ? 'current' : '' ?>"><?= link.label ?></a>
        <? }); ?>
```

The navigation is built on the server by a scriptlet loop over links. Each href comes from ScriptApp.getService().getUrl() plus ?page=…, so the links keep working for /dev and /exec URLs. <?= ?> escapes every value; the CSS and the browser script are added with include().

- **Why:** Pages share one header and one style sheet, so a change is made once.
- **Input:** links from navLinks()
- **Output:** Three <a> elements, the current one marked
- **Watch out:** A link with the wrong parameter name always shows the home page (investigation 1).
- **Modify it:** Show the nav as a list on small screens.

### 5. The browser calls the server (Script.html lines 5–13)

```javascript
    button.addEventListener("click", function () {
      var out = document.getElementById("next");
      button.disabled = true;
      out.textContent = "Asking the server…";
      out.className = "";
      google.script.run
        .withSuccessHandler(function (text) { button.disabled = false; out.textContent = text; })
        .withFailureHandler(function (err) { button.disabled = false; out.textContent = err.message; out.className = "error"; })
        .getNextSession();
```

Script.html is browser-side JavaScript included at the end of the page. When the button is clicked it calls the server function getNextSession() with google.script.run. The page is already loaded; only the sentence changes when the answer arrives.

- **Why:** Parts of a web app can update without reloading the whole page.
- **Input:** A click
- **Output:** "Next: Weekly stand-up, Mon 16 Mar 15:30, Room 1"
- **Watch out:** Any top-level server function can be called like this by visitors, so it must not reveal or change more than intended.
- **Modify it:** Refresh the answer every minute with setInterval().

## Guided build

1. **Look at the schedule** — Open the Data tab and the Schedule sheet. Open Page.html in the Code tab. Expected: Which session is in the past? Checkpoint: The schedule is loaded
2. **Route the pages** — Write pageFrom(). Click Check Step: it opens ?page=About and ?page=admin. Expected: The About page, then Page not found. Checkpoint: ?page= chooses the page
3. **List upcoming sessions** — Write getSessions(). Click Check Step: it opens ?page=schedule and calls getNextSession() like the Home page. Expected: Four sessions; the stand-up is next. Checkpoint: The schedule shows upcoming sessions
4. **Build the navigation** — Write navLinks(). Click Check Step, then Run Application and click the links in the simulated web app. Expected: Three links to …/exec?page=…. Checkpoint: The pages link to each other

## Reflection

- Which information in your sheets do people ask you for again and again?
- Who should be able to open it, and should they see the spreadsheet?
- What should happen when the address is wrong?
- How will you test changes before publishing a new version?
- Which server functions would you not want visitors to call?

