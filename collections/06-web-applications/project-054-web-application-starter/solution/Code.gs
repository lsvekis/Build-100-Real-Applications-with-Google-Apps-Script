/**
 * Project 54 — Apps Script Web Application Starter
 * A small "Team Hub" web app served by doGet(). One layout template
 * (Page.html) shows three pages chosen with ?page=: Home, Schedule and About.
 * The Schedule page is filled on the server from the Schedule sheet; the Home
 * page also calls a server function from the browser with google.script.run.
 */
const APP = {
  title: "Team Hub",
  sheet: "Schedule",
  version: "1.0",
  dateFormat: "EEE d MMM",
  pages: { home: "Home", schedule: "Schedule", about: "About" },
};
// Columns of Schedule (0-based).
const SC = { date: 0, time: 1, session: 2, room: 3, host: 4 };

/** Runs when someone opens the web app URL. e.parameter holds the query string values. */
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
}

/** Server: the contents of another HTML file, for <?!= include("Styles") ?> in a template. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** The page to show: ?page=… in any capitals, home when missing, notfound when unknown. */
function pageFrom(e) {
  const value = e && e.parameter && e.parameter.page;
  const key = String(value || "home").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(APP.pages, key) ? key : "notfound";
}

function pageTitle(page) {
  return (APP.pages[page] || "Page not found") + " · " + APP.title;
}

/** The navigation: one link per page, built from the deployment's own URL. */
function navLinks(page, url) {
  return Object.keys(APP.pages).map(key => ({
    key: key,
    label: APP.pages[key],
    href: url + "?page=" + key,
    current: key === page,
  }));
}

/** Upcoming sessions (today or later), soonest first, as plain text values. */
function getSessions() {
  const today = today_();
  const tz = Session.getScriptTimeZone();
  return sheet_().getDataRange().getValues().slice(1)
    .filter(r => r[SC.date] instanceof Date && r[SC.date] >= today && String(r[SC.session]).trim())
    .sort(compareSessions)
    .map(r => toSession(r, tz));
}

/** Called from the Home page with google.script.run: one sentence about the next session. */
function getNextSession() {
  const next = getSessions()[0];
  return next ? "Next: " + next.session + ", " + next.date + " " + next.time + ", " + next.room : "Nothing scheduled.";
}

function compareSessions(a, b) {
  return (a[SC.date] - b[SC.date]) || String(a[SC.time]).localeCompare(String(b[SC.time]));
}

function toSession(r, tz) {
  return {
    date: Utilities.formatDate(r[SC.date], tz, APP.dateFormat),
    time: String(r[SC.time]).trim(),
    session: String(r[SC.session]).trim(),
    room: String(r[SC.room]).trim() || "To be confirmed",
    host: String(r[SC.host]).trim(),
  };
}

function today_() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(APP.sheet);
  if (!sh) throw new Error("Missing sheet " + APP.sheet + ". Run setupSchedule() first.");
  return sh;
}
